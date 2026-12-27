// @vitest-environment jsdom
/**
 * Specs for the readings feature.
 *
 * The driver's following of the picks is pinned in plugin-sources/readings.spec.ts. What is worth
 * pinning here is what the feature adds around it: a strip that never lands has every icon go again,
 * an unchanged icon is not sent on every update, the icon form of the feature brings its key, an icon
 * size past the watch's cap is held to it, and a face that asked for icons with no key for them gets
 * none rather than a throw. The picks and the plugins come through the fake Pebble.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import readings from './feature';
import { HOLD_MS, RESEND_MS } from '../plugin-sources/readings';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble, FakeSourceSubscription } from '../testing/pebble';
import type { Feature, FeatureContext, FeatureHooks } from '../pkjs/feature';
import { WIRE_CAPS } from '../pkjs/wire';

// the keys a face with readings declares, each standing for its own name, so a send reads by name
const KEYS = { READINGS_STRIP: 'READINGS_STRIP', READINGS_REQUEST: 'READINGS_REQUEST', READINGS_ICON: 'READINGS_ICON' } as unknown as Record<string, number>;
const PREFERENCES = { uuid: 'prefs', name: 'Preferences', sources: [{ category: 'preferences', items: ['complications'] }], actions: [] };
const PHONE = { uuid: 'phone', name: 'Phone', sources: [{ category: 'phone', items: ['phone_state'] }], actions: [] };

// the battery pick in the first slot, as the Preferences plugin sends it
const BATTERY_PICK = {
  pluginUuid: 'prefs',
  instances: [{
    instanceId: '0',
    properties: {
      category: { shortText: { text: 'phone' } },
      item: { shortText: { text: 'phone_state' } },
      index: { numericValue: { value: 0 } },
      property: { shortText: { text: 'battery_level' } },
    },
  }],
};

/** The phone's battery with its icon to tint, as a fresh object each time, the way each update arrives. */
function battery(level: number) {
  return {
    pluginUuid: 'phone',
    instances: [{ instanceId: 'phone', properties: { battery_level: { numericValue: { value: level, unit: '%', min: 0, max: 100 }, icon: { width: 2, height: 1, palette: 'wA==', pixels: 'AQ==' } } } }],
  };
}

let pebble: FakePebble;
let sends: Record<string, unknown>[];
let stripFails: (() => void)[];

/** A face running the feature given, with its strip sends held so a spec can fail one late. */
function startFace(feature: Feature, keys: Record<string, number> = KEYS): FeatureHooks {
  const queueSend = vi.fn((dict: Record<string, unknown>, onOk?: () => void, onFail?: () => void) => {
    sends.push(dict);

    if ('READINGS_STRIP' in dict) {
      stripFails.push(() => onFail?.());
    } else {
      onOk?.();
    }
  });

  return feature({ messageKeys: keys, defaults: {}, queueSend: queueSend as unknown as FeatureContext['queueSend'], refetchDelayMs: 250, providers: null });
}

/** The live subscription to one category. */
function live(category: string): FakeSourceSubscription | undefined {
  return pebble.live().find((subscription) => subscription.request.category === category);
}

/** How many icon messages went out. */
function iconSends(): number {
  return sends.filter((dict) => 'READINGS_ICON' in dict).length;
}

/** Starts a face showing the first slot with the battery picked and answered. */
function showBattery(feature: Feature, keys?: Record<string, number>): FeatureHooks {
  const hooks = startFace(feature, keys);

  hooks.message?.({ READINGS_REQUEST: 1 } as unknown as Record<string, number>);
  live('preferences')?.push(BATTERY_PICK);
  live('phone')?.push(battery(74));

  return hooks;
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  pebble = withFakePebble();
  pebble.plugins = [PREFERENCES, PHONE];
  sends = [];
  stripFails = [];
});

afterEach(() => {
  pebble.restore();
  vi.useRealTimers();
});

describe('readings feature', () => {
  /**
   * A strip that fails all its tries never reached the watch, which then drops the icon that did, since
   * its slot shows nothing there. The next strip has to bring the icon again with it.
   */
  test('sends each icon again after a strip that never landed', () => {
    showBattery(readings.with({ iconSize: { w: 14, h: 14 } }));
    stripFails.forEach((fail) => fail());

    live('phone')?.push(battery(75));

    expect(iconSends()).toBe(2);
  });

  /**
   * A reading that rarely changes brings no update to carry a failed strip again, so the strip goes
   * again by itself once. A second failure is left there, so a watch out of reach is not kept awake.
   */
  test('sends a failed strip again once', () => {
    showBattery(readings.with({ iconSize: { w: 14, h: 14 } }));
    // the wait for the sources at launch runs out first, so only a send again can bring the strip back
    vi.advanceTimersByTime(HOLD_MS);
    const before = sends.filter((dict) => 'READINGS_STRIP' in dict).length;

    stripFails.splice(0).forEach((fail) => fail());
    vi.advanceTimersByTime(RESEND_MS);
    stripFails.splice(0).forEach((fail) => fail());

    vi.advanceTimersByTime(RESEND_MS * 3);

    expect(sends.filter((dict) => 'READINGS_STRIP' in dict).length - before).toBe(1);
  });

  /** An icon read afresh but drawing the same must not wake the watch on every update. */
  test('sends an unchanged icon once', () => {
    showBattery(readings.with({ iconSize: { w: 14, h: 14 } }));

    live('phone')?.push(battery(75));

    expect(iconSends()).toBe(1);
  });

  /** The icon form has to bring its key, or the build leaves it out and no icon ever lands. */
  test('brings READINGS_ICON with an icon size', () => {
    const result = readings.with({ iconSize: { w: 14, h: 14 } }).messageKeys;

    expect(result).toEqual(['READINGS_ICON']);
  });

  /** Asked at a size past the cap, a plugin would answer at it and the watch would refuse every icon. */
  test('holds an icon size past the cap to it', () => {
    showBattery(readings.with({ iconSize: { w: 64, h: 64 } }));

    const result = live('phone')?.request.iconPixelSize;

    expect(result).toEqual({ w: WIRE_CAPS.READINGS_ICON_SIDE_MAX, h: WIRE_CAPS.READINGS_ICON_SIDE_MAX });
  });

  /** A face that asked for icons but never declared the key gets none rather than a throw on every update. */
  test('sends no icons for a face with no icon key', () => {
    const keys = { READINGS_STRIP: 'READINGS_STRIP', READINGS_REQUEST: 'READINGS_REQUEST' } as unknown as Record<string, number>;

    showBattery(readings.with({ iconSize: { w: 14, h: 14 } }), keys);

    expect(iconSends()).toBe(0);
  });
});
