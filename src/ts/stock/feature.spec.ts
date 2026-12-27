// @vitest-environment jsdom
/**
 * Specs for the stock feature.
 *
 * It drives the feature's hooks straight against the fake Pebble. The reading driver's ask and release
 * are pinned in the phone battery's specs, so what is worth pinning here is what is the stocks' own:
 * an offline phone's empty update leaves the watch its quotes, the first update after the watch lost
 * them goes out even when empty, a passing error leaves the quotes on the watch, a watch ask resends
 * what the watch was last handed, a phone with nothing serving stocks answers NO PLUGIN, the
 * subscription follows the watch's ask, the notes land in the row the face marks for stocks, and a
 * face built without the define runs none of it. localStorage comes from jsdom, since the
 * subscription saves its state there.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import stocks from './feature';
import stockUtil from './util';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble } from '../testing/pebble';
import type { FeatureContext } from '../pkjs/feature';
import { stockInstance } from '../plugin-app/stocks';
import { wantedKey } from '../plugin-sources/wanted';
import { escapeHtml } from '../plugin-sources/escape';
import type { ClayConfigItem } from '../clay/types';

// the plugin code a face built with PLUGIN_STOCKS finds, which a spec turns off to stand for a face
// built without it. the build writes null into the index then, which is what the getter hands back
const pluginCode = vi.hoisted(() => ({ off: false }));

vi.mock('../plugin-sources/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../plugin-sources/index')>();

  return {
    ...real,
    get stockPlugins() {
      return pluginCode.off ? null : real.stockPlugins;
    },
  };
});

// the keys a stock face declares, each standing for its own number, so a send reads by name
const STOCK_FACE_KEYS = { STOCK_STRIP: 'STOCK_STRIP', STOCK_REQUEST: 'STOCK_REQUEST' } as unknown as Record<string, number>;

// where the phone keeps whether the watch shows stocks
const WANTED = wantedKey('finance', 'stock');

// a plugin app serving finance/stock the way the framework's own does
const STOCK_PLUGIN = {
  uuid: 'stock-plugin-uuid',
  name: 'My Stocks',
  sources: [{ category: 'finance', items: ['stock'], properties: { ticker: ['shortText'], price: ['shortText', 'numericValue'] } }],
};

// a phone with plugins on, which lists the Pebble app's own weather and no stock plugin
const WEATHER_ONLY = { uuid: '00000000-0000-0000-0001-000000000002', name: 'Weather', sources: [{ category: 'weather', items: ['location'] }] };

/** The stock line for no plugin as the page shows it, with the panel's title in place of its mark. */
const NO_STOCK_PLUGIN = 'This face needs a stock plugin, and the Pebble app has none built in. Get one from the Pebble app store, such as those listed under Plugins This Face Supports, then pick it under Preferred Sources in the Pebble app.';

/** One update from the plugin, holding a good quote for each ticker. */
function update(...tickers: string[]) {
  return { pluginUuid: STOCK_PLUGIN.uuid, instances: tickers.map((ticker) => stockInstance(stockUtil.ok(ticker, 100, 1, 1), ticker)) };
}

/** A stock face with its sends recorded, each acked straight away, and with ready already run when asked. */
function startFace(ready = true) {
  const sends: Record<string, unknown>[] = [];
  const queueSend = vi.fn((dict: Record<string, unknown>, onOk?: () => void) => {
    sends.push(dict);
    onOk?.();
  });
  const hooks = stocks({
    messageKeys: STOCK_FACE_KEYS,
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

/** How many quotes each strip sent to the watch held, which is the strip's first byte. */
function stripCounts(sends: Record<string, unknown>[]): number[] {
  return sends.map((dict) => (dict.STOCK_STRIP as number[])[0]);
}

/** The ascii text a strip carries in its first slot, which is a status word on a failed slot. */
function firstLabel(strip: number[]): string {
  // [count][ok][price 4][pct 2][len][label]
  const length = strip[8];

  return String.fromCharCode(...strip.slice(9, 9 + length));
}

describe('stock feature', () => {
  let pebble: FakePebble;

  beforeEach(() => {
    localStorage.clear();
    pluginCode.off = false;
    pebble = withFakePebble();
    pebble.plugins = [STOCK_PLUGIN];
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    pebble.restore();
    vi.restoreAllMocks();
  });

  /**
   * Pebble's Stocks drops every ticker it could not fetch, so an offline phone answers with none.
   * Sending that would clear the watch's list for as long as the phone has no signal, and a watch ask
   * then has to resend the quotes rather than the empty update.
   */
  test('keeps the watch\'s quotes through an empty update after one with quotes', () => {
    const { hooks, sends } = startFace();

    pebble.live()[0].push(update('AAPL', 'MSFT'));
    pebble.live()[0].push(update());
    hooks.message?.({ STOCK_REQUEST: 1 });

    expect(stripCounts(sends)).toEqual([2, 2]);
    expect(sends[1]).toEqual(sends[0]);
  });

  /**
   * After the phone ended the plugin and the watch showed NO PLUGIN, the plugin's first empty update
   * on its return was held, so the watch kept NO PLUGIN while the plugin answered, and a watch ask then
   * put back quotes from before the outage.
   */
  test('sends the first empty update after the phone ended the plugin and it came back', () => {
    const { hooks, sends } = startFace();

    pebble.live()[0].push(update('AAPL', 'MSFT'));
    pebble.live()[0].fail({ code: 'PLUGIN_UNAVAILABLE', message: 'plugins turned off' });
    hooks.refresh?.(true);
    pebble.live()[0].push(update());
    hooks.message?.({ STOCK_REQUEST: 1 });

    expect(stripCounts(sends)).toEqual([2, 1, 0, 0]);
  });

  /**
   * After a layout with no stock panel ended the subscription, the plugin's first empty update on the
   * way back was held, and a watch ask then put back quotes from before the wearer emptied the list.
   */
  test('sends the first empty update after the watch stopped showing stocks and showed them again', () => {
    const { hooks, sends } = startFace();

    pebble.live()[0].push(update('AAPL', 'MSFT'));
    hooks.message?.({ STOCK_REQUEST: 0 });
    hooks.message?.({ STOCK_REQUEST: 1 });
    sends.length = 0;

    pebble.live()[0].push(update());
    hooks.message?.({ STOCK_REQUEST: 1 });

    expect(stripCounts(sends)).toEqual([0, 0]);
  });

  /** A plugin with no tickers set up has to say so on the first update, or the watch waits on a list that never comes. */
  test('sends an empty strip for a first update with no tickers', () => {
    const { sends } = startFace();

    pebble.live()[0].push(update());

    expect(stripCounts(sends)).toEqual([0]);
  });

  /** A passing error that blanked the strip to NO ACCESS would cost the wearer quotes the plugin still holds for them. */
  test('keeps the quotes on the watch through an error after an update', () => {
    const { sends } = startFace();

    pebble.live()[0].push(update('AAPL'));
    pebble.live()[0].fail({ code: 'PERMISSION_DENIED', message: 'not allowed' });

    expect(stripCounts(sends)).toEqual([1]);
    expect(firstLabel(sends[0].STOCK_STRIP as number[])).toBe('AAPL');
  });

  /** With nothing kept the watch would sit on an old strip, so it hears why it has no quotes. */
  test('sends NO PLUGIN on a watch ask when no plugin serves the quotes', () => {
    pebble.plugins = [];
    const { hooks, sends } = startFace();

    hooks.message?.({ STOCK_REQUEST: 1 });

    const result = sends.map((dict) => firstLabel(dict.STOCK_STRIP as number[]));

    expect(result[result.length - 1]).toBe('NO PLUGIN');
  });

  /**
   * A plugin only face lost its notes from the row it marked for stocks, since the notes looked for a
   * row marked with the category, finance, while a face marks it with the kind, stocks.
   */
  test('puts the notes after the row the face marks for stocks', () => {
    pebble.plugins = [WEATHER_ONLY];
    const { hooks } = startFace();
    const page: ClayConfigItem[] = [{ type: 'section', items: [{ type: 'heading', defaultValue: 'Stocks' }, { type: 'text', defaultValue: 'Quotes', pluginSourceRows: 'stocks' }] }];

    const card = hooks.page?.(page).find((item) => (item.items || []).some((row) => row.defaultValue === 'Stocks'));

    const result = (card?.items || []).map((row) => (row.type === 'pluginNote' ? String(row.defaultValue) : row.type));

    expect(result).toEqual(['heading', 'text', escapeHtml(NO_STOCK_PLUGIN)]);
  });

  /** A plugin sends on every quote, so a face whose watch shows no stock panel must not subscribe. */
  test("waits for the watch's ask when the watch last said it shows no stocks", () => {
    localStorage.setItem(WANTED, '0');

    startFace();

    expect(pebble.live()).toHaveLength(0);
  });

  /** A wearer who places a stock panel has the watch ask, and the quotes have to start flowing then. */
  test('subscribes once the watch asks, and keeps that for a restart', () => {
    localStorage.setItem(WANTED, '0');
    const { hooks } = startFace();

    hooks.message?.({ STOCK_REQUEST: 1 });

    expect(pebble.live()).toHaveLength(1);
    expect(localStorage.getItem(WANTED)).toBe('1');
  });

  /** A layout that dropped its stock panels says so with a 0, and the phone has to stop waking the watch for quotes. */
  test('drops the subscription when the watch sends a 0', () => {
    const { hooks, sends } = startFace();

    hooks.message?.({ STOCK_REQUEST: 0 });
    pebble.live()[0]?.push(update('AAPL'));

    expect(pebble.live()).toHaveLength(0);
    expect(sends).toEqual([]);
  });

  /** The define is the opt-in, so a face that lists the feature without it must subscribe to nothing and send nothing. */
  test('returns no hooks on a face built without PLUGIN_STOCKS', () => {
    pluginCode.off = true;
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { hooks: result, sends } = startFace(false);

    expect(result).toEqual({});
    expect(sends).toEqual([]);
    expect(pebble.live()).toHaveLength(0);
  });
});
