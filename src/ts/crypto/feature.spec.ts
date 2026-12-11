// @vitest-environment jsdom
/**
 * Specs for the crypto feature.
 *
 * It drives the feature's hooks straight against the fake Pebble. The reading driver's ask and release
 * are pinned in the phone battery's specs, so what is worth pinning here is what is crypto's own: the
 * strip goes out with each quote's places, an ask before the first update sends nothing, a
 * permission the wearer has not allowed reads NO ACCESS rather than NO PLUGIN, a phone with nothing
 * serving crypto answers the watch with NO PLUGIN, and a face built without the define runs none of
 * it. localStorage comes from jsdom, since the
 * subscription saves its state there.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import crypto from './feature';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble } from '../testing/pebble';
import type { FeatureContext } from '../pkjs/feature';
import { wantedKey } from '../plugin-sources/wanted';

// the plugin code a face built with PLUGIN_CRYPTO finds, which a spec turns off to stand for a face
// built without it. the build writes null into the index then, which is what the getter hands back
const pluginCode = vi.hoisted(() => ({ off: false }));

vi.mock('../plugin-sources/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../plugin-sources/index')>();

  return {
    ...real,
    get cryptoPlugins() {
      return pluginCode.off ? null : real.cryptoPlugins;
    },
  };
});

// the keys a crypto face declares, each standing for its own number, so a send reads by name
const CRYPTO_FACE_KEYS = { CRYPTO_STRIP: 'CRYPTO_STRIP', CRYPTO_REQUEST: 'CRYPTO_REQUEST' } as unknown as Record<string, number>;

// Stocks + Crypto, as its manifest lists the crypto pairs
const STOCKS_CRYPTO = {
  uuid: '77e6eeb3-340a-46f8-ba39-5e2000b6fce3',
  name: 'Stocks + Crypto',
  sources: [{ category: 'finance', items: ['stock', 'crypto'], properties: { ticker: ['shortText'], price: ['shortText', 'numericValue'] } }],
};

/** One update from Stocks + Crypto holding a single pair, with its price as a number. */
function update(ticker: string, price: number, percent: number) {
  return {
    pluginUuid: STOCKS_CRYPTO.uuid,
    instances: [{
      instanceId: ticker,
      properties: {
        ticker: { shortText: { text: ticker } },
        price: { shortText: { text: price.toFixed(2) }, numericValue: { value: price } },
        day_change_percent: { shortText: { text: `${percent}%` }, numericValue: { value: percent, unit: '%' } },
      },
    }],
  };
}

/** A face with the crypto keys whose watch shows crypto, its sends recorded. */
function startFace(ready = true) {
  localStorage.setItem(wantedKey('finance', 'crypto'), '1');

  const sends: Record<string, unknown>[] = [];
  const queueSend = vi.fn((dict: Record<string, unknown>, onOk?: () => void) => {
    sends.push(dict);
    onOk?.();
  });
  const hooks = crypto({
    messageKeys: CRYPTO_FACE_KEYS,
    defaults: {},
    queueSend: queueSend as unknown as FeatureContext['queueSend'],
    refetchDelayMs: 250,
    providers: null,
  });

  if (ready) {
    hooks.ready?.();
  }

  return { hooks, sends };
}

/** The strips the watch was sent, in order. */
function strips(sends: Record<string, unknown>[]): unknown[] {
  return sends.map((dict) => dict.CRYPTO_STRIP);
}

// a strip holding one status quote and nothing else, as the packer lays it out with places
const NO_PLUGIN_STRIP = [1, 0, 2, 0, 0, 0, 0, 0, 0, 9, ...Array.from('NO PLUGIN', (letter) => letter.charCodeAt(0))];
const NO_ACCESS_STRIP = [1, 0, 2, 0, 0, 0, 0, 0, 0, 9, ...Array.from('NO ACCESS', (letter) => letter.charCodeAt(0))];

describe('crypto feature', () => {
  let pebble: FakePebble;

  beforeEach(() => {
    localStorage.clear();
    pebble = withFakePebble();
    pebble.plugins = [STOCKS_CRYPTO];
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    pebble.restore();
    vi.restoreAllMocks();
  });

  /** A coin under a cent reads 0.00 unless its strip carries the places, so the crypto strip always does. */
  test('sends an update as a strip with places', () => {
    const { sends } = startFace();

    pebble.live()[0].push(update('SHIB', 0.00001234, -1.5));

    expect(strips(sends)).toEqual([[1, 1, 8, 0xd2, 0x04, 0x00, 0x00, 0x6a, 0xff, 4, 83, 72, 73, 66]]);
  });

  /** The wearer fixes a permission in the Pebble app, not by installing a plugin, so the watch has to say which it is. */
  test('sends NO ACCESS for a permission the wearer has not allowed', () => {
    const { sends } = startFace();

    pebble.live()[0].fail({ code: 'PERMISSION_DENIED', message: 'not allowed' });

    expect(strips(sends)).toEqual([NO_ACCESS_STRIP]);
  });

  /** A watch that rebooted after the permission was taken away asks again, and must not be told to install a plugin. */
  test('answers an ask after a permission error with NO ACCESS', () => {
    const { hooks, sends } = startFace();

    pebble.live()[0].fail({ code: 'PERMISSION_DENIED', message: 'not allowed' });
    hooks.message?.({ CRYPTO_REQUEST: 1 });

    expect(strips(sends)).toEqual([NO_ACCESS_STRIP, NO_ACCESS_STRIP]);
  });

  /**
   * The phone code restarts whenever the phone likes, and the watch asks again. An empty strip sent
   * before the plugin's first update would replace the pairs the watch restored and save the blank over
   * them, so an offline phone or a slow plugin would blank the crypto panels on every launch.
   */
  test('sends nothing on an ask before the plugin\'s first update', () => {
    const { hooks, sends } = startFace();

    hooks.message?.({ CRYPTO_REQUEST: 1 });

    expect(sends).toEqual([]);
  });

  /** A phone with nothing serving crypto has to say so, or the crypto panels wait on quotes that never come. */
  test('answers an ask with NO PLUGIN when nothing serves crypto', () => {
    pebble.plugins = [];
    const { hooks, sends } = startFace(false);

    hooks.message?.({ CRYPTO_REQUEST: 1 });

    expect(strips(sends)).toEqual([NO_PLUGIN_STRIP]);
  });

  /** Asking for the crypto pairs rather than the stocks is what keeps the two panel sets apart. */
  test('subscribes to the crypto pairs', () => {
    startFace();

    const result = pebble.live()[0].request;

    expect([result.category, result.item]).toEqual(['finance', 'crypto']);
  });
});

describe('crypto on a face built without PLUGIN_CRYPTO', () => {
  let pebble: FakePebble;

  beforeEach(() => {
    pluginCode.off = true;
    localStorage.clear();
    pebble = withFakePebble();
    pebble.plugins = [STOCKS_CRYPTO];
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    pluginCode.off = false;
    pebble.restore();
    vi.restoreAllMocks();
  });

  /** The define is the opt-in, so a face that lists the feature without it must subscribe to nothing and send nothing. */
  test('returns no hooks and says why', () => {
    const { hooks: result, sends } = startFace(false);

    expect(result).toEqual({});
    expect(sends).toEqual([]);
    expect(pebble.live()).toHaveLength(0);
  });
});
