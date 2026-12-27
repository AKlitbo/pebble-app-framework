// @vitest-environment jsdom
/**
 * Specs for the readings feature.
 *
 * The driver's following of the picks is pinned in plugin-sources/readings.spec.ts. What is worth
 * pinning here is what the feature adds around it: a strip that never lands has every icon go again,
 * an unchanged icon is not sent on every update or on an ask from a layout change, a fresh ask and a
 * slot shown again bring their icons back, the icon form of the feature brings its key, an icon
 * size past the watch's cap is held to it, and a face that asked for icons with no key for them gets
 * none rather than a throw. The picks and the plugins come through the fake Pebble.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import readings, { isDigitGroup } from './feature';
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

// the battery picked in the first two slots
const TWO_BATTERY_PICKS = {
  pluginUuid: 'prefs',
  instances: ['0', '1'].map((slot) => ({ ...BATTERY_PICK.instances[0], instanceId: slot })),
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

/** How many strip messages went out. */
function stripSends(): number {
  return sends.filter((dict) => 'READINGS_STRIP' in dict).length;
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

  /**
   * Adding a panel while the wearer edits the layout has the watch ask with its new mask, and it keeps
   * the icons of the slots still shown. Sending every icon again on each ask woke the watch with
   * bitmaps it already held, up to 2.5 times a second.
   */
  test('sends only the icon of a slot a plain ask adds', () => {
    const hooks = startFace(readings.with({ iconSize: { w: 14, h: 14 } }));

    hooks.message?.({ READINGS_REQUEST: 0b1 } as unknown as Record<string, number>);
    live('preferences')?.push(TWO_BATTERY_PICKS);
    live('phone')?.push(battery(74));
    const before = iconSends();

    hooks.message?.({ READINGS_REQUEST: 0b11 } as unknown as Record<string, number>);

    expect(iconSends() - before).toBe(1);
  });

  /** A watch that launched holds nothing, so its fresh ask has to bring every icon again, even ones that have not changed. */
  test('sends every icon again on a fresh ask', () => {
    const hooks = startFace(readings.with({ iconSize: { w: 14, h: 14 } }));

    hooks.message?.({ READINGS_REQUEST: 0b11 } as unknown as Record<string, number>);
    live('preferences')?.push(TWO_BATTERY_PICKS);
    live('phone')?.push(battery(74));
    const before = iconSends();

    hooks.message?.({ READINGS_REQUEST: 0b11 + WIRE_CAPS.READINGS_ASK_FRESH } as unknown as Record<string, number>);

    expect(iconSends() - before).toBe(2);
  });

  /**
   * The watch lets a slot's reading and icon go when the slot leaves the mask. A slot shown again with
   * the same reading must still get both, or its panel sits on a dash until the reading moves.
   */
  test('sends the strip and the icon again for a slot shown again', () => {
    const hooks = showBattery(readings.with({ iconSize: { w: 14, h: 14 } }));

    hooks.message?.({ READINGS_REQUEST: 0 } as unknown as Record<string, number>);
    const strips = stripSends();
    const icons = iconSends();

    hooks.message?.({ READINGS_REQUEST: 0b1 } as unknown as Record<string, number>);
    live('preferences')?.push(BATTERY_PICK);
    live('phone')?.push(battery(74));

    expect([stripSends() - strips, iconSends() - icons]).toEqual([1, 1]);
  });

  /** An icon read afresh but drawing the same must not wake the watch on every update. */
  test('sends an unchanged icon once', () => {
    showBattery(readings.with({ iconSize: { w: 14, h: 14 } }));

    live('phone')?.push(battery(75));

    expect(iconSends()).toBe(1);
  });

  /**
   * Each option has to bring its keys, or the build leaves them out: no icon ever lands without
   * READINGS_ICON, and Plugin panels ride their own keys and only come back in the settings reply.
   */
  test.each([
    [{ iconSize: { w: 14, h: 14 } }, ['READINGS_ICON']],
    [{ pluginPanels: true }, ['READINGS_PANELS', 'READINGS_PANELS_KEPT', 'READINGS_PANEL_LIBRARY', 'SETTINGS_REQUEST', 'SETTINGS_FRESH']],
  ])('brings the keys %o needs', (options, keys) => {
    const result = readings.with(options).messageKeys;

    expect(result).toEqual(keys);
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

describe('isDigitGroup', () => {
  /**
   * A group of |, the caption's break, would split OF 10|000|GOAL at the first one, and a % inside a
   * number reads as a percentage, while the apostrophe a face groups by has to pass.
   */
  test.each([['|', false], ['%', false], ["'", true]])('reads %s as a group: %s', (group, expected) => {
    const result = isDigitGroup(group);

    expect(result).toBe(expected);
  });
});
