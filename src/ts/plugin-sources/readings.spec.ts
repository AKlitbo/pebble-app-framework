// @vitest-environment jsdom
/**
 * Specs for the phone side of the complication readings.
 *
 * The driver follows the wearer's picks and the watch's mask, holds one subscription a source, and
 * sends the strip and the icons. What is worth pinning is what a wearer would see go wrong: a reading
 * in the wrong panel, a panel blinking to dashes when the phone code restarts, a reading the watch
 * never gets back after it asks, a permission prompt for a panel the face does not show, and a
 * reading's subscription writing over the state a face's own weather page reads. The picks and the
 * sources come through the fake Pebble, and the hold is driven with fake timers.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { createReadingsDriver, HOLD_MS } from './readings';
import type { ReadingIcon, ReadingsControls } from './readings';
import { wantedKey } from './wanted';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble, FakeSourceSubscription } from '../testing/pebble';
import type { FeatureContext, FeatureHooks } from '../pkjs/feature';
import type { PackableReading } from '../pkjs/wire';
import { WIRE_CAPS } from '../pkjs/wire';

const REQUEST_KEY = 10;
const PREFERENCES = { uuid: 'prefs', name: 'Preferences', sources: [{ category: 'preferences', items: ['complications'] }], actions: [] };
const WEATHER = { uuid: 'weather', name: 'Weather', sources: [{ category: 'weather', items: ['location'] }], actions: [] };
const PHONE = { uuid: 'phone', name: 'Phone', sources: [{ category: 'phone', items: ['phone_state'] }], actions: [] };

let pebble: FakePebble;
let log: string[];
let strips: PackableReading[][];

/** A pick as the Preferences plugin sends it: [slot, category, item, index, property]. */
type PickRow = [string, string, string, number, string];

/** The picks' update holding the rows given. */
function picksUpdate(rows: PickRow[]) {
  return {
    pluginUuid: 'prefs',
    instances: rows.map(([slot, category, item, index, property]) => ({
      instanceId: slot,
      properties: {
        category: { shortText: { text: category } },
        item: { shortText: { text: item } },
        index: { numericValue: { value: index } },
        property: { shortText: { text: property } },
      },
    })),
  };
}

/** A weather update with one place per temperature given. */
function weatherUpdate(...temperatures: number[]) {
  return {
    pluginUuid: 'weather',
    instances: temperatures.map((value, place) => ({
      instanceId: String(place),
      properties: {
        name: { shortText: { text: `Place ${place}` } },
        temperature: { numericValue: { value, unit: 'C' } },
        condition: { shortText: { text: 'Rain' } },
      },
    })),
  };
}

/** A phone update with its battery, carrying an icon to tint. */
function phoneUpdate(level: number) {
  return {
    pluginUuid: 'phone',
    instances: [{ instanceId: 'phone', properties: { battery_level: { numericValue: { value: level, unit: '%', min: 0, max: 100 }, icon: { width: 2, height: 1, palette: 'wA==', pixels: 'AQ==' } } } }],
  };
}

/** The controls, recording each call in order. */
function controls(withIcons = false): ReadingsControls {
  return {
    sendStrip: (slots: PackableReading[]) => {
      strips.push(slots);
      log.push('strip');
    },
    sendIcon: (slot: number, icon: ReadingIcon | null) => log.push(`icon ${slot} ${icon ? 'set' : 'clear'}`),
    dropIcon: (slot) => log.push(`drop ${slot}`),
    forget: () => log.push('forget'),
    iconSize: withIcons ? { w: 14, h: 14 } : undefined,
    labelChars: '[ -~]',
    valueChars: '[ -~]',
    uppercase: true,
  };
}

/** A driver with the readings request key. */
function driver(withIcons = false): FeatureHooks {
  return createReadingsDriver({ messageKeys: { READINGS_REQUEST: REQUEST_KEY } } as unknown as FeatureContext, controls(withIcons));
}

/** The live subscription to one category. */
function live(category: string): FakeSourceSubscription | undefined {
  return pebble.live().find((subscription) => subscription.request.category === category);
}

/** The last strip sent. */
function lastStrip(): PackableReading[] {
  return strips[strips.length - 1];
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  pebble = withFakePebble();
  pebble.plugins = [PREFERENCES, WEATHER, PHONE];
  log = [];
  strips = [];
});

afterEach(() => {
  pebble.restore();
  vi.useRealTimers();
});

describe('readings driver', () => {
  /** Picks arrive in any order, so each has to land in the panel its slot number names. */
  test('places each pick by its slot id', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b111 });
    live('preferences')?.push(picksUpdate([['2', 'weather', 'location', 0, 'temperature'], ['0', 'phone', 'phone_state', 0, 'battery_level']]));

    live('weather')?.push(weatherUpdate(21));
    live('phone')?.push(phoneUpdate(74));

    expect(lastStrip().map((slot) => slot.value)).toEqual(['74', '', '21', '', '']);
  });

  /** Two picks from one place share one subscription, which has to carry what both read and reach the furthest one. */
  test('shares one subscription for two picks from one source', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });

    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature'], ['1', 'weather', 'location', 1, 'condition']]));

    const weather = pebble.live().filter((subscription) => subscription.request.category === 'weather');

    expect(weather).toHaveLength(1);
    expect(weather[0].request).toMatchObject({ properties: ['name', 'temperature', 'condition'], limit: 2 });
  });

  /** A new pick on a source already running starts it again with both properties, and the panel keeps its reading meanwhile. */
  test('keeps a reading while its source starts again for a new pick', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.push(weatherUpdate(21));

    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature'], ['1', 'weather', 'location', 0, 'condition']]));
    vi.advanceTimersByTime(HOLD_MS);

    expect(live('weather')?.request.properties).toEqual(['name', 'temperature', 'condition']);
    expect(lastStrip()[0].value).toBe('21');
  });

  /**
   * A source that fails as it starts answers while the groups are being sorted out, and a strip sent
   * then would show another panel as a dash while its own source starts again.
   */
  test('never sends a strip midway through a change of picks', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b111 });
    live('preferences')?.push(picksUpdate([['1', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.push(weatherUpdate(21));
    strips = [];

    // a new pick on a source nothing serves fails as it starts, in the same change that starts weather again
    live('preferences')?.push(picksUpdate([['0', 'finance', 'stock', 0, 'price'], ['1', 'weather', 'location', 0, 'temperature'], ['2', 'weather', 'location', 0, 'condition']]));
    vi.advanceTimersByTime(HOLD_MS);

    expect(strips.every((strip) => strip[1].value === '21')).toBe(true);
  });

  /** A layout change stops what it no longer shows and starts what it now shows, and a mask of 0 stops everything. */
  test('follows the mask, stopping every subscription at 0', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b01 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature'], ['1', 'phone', 'phone_state', 0, 'battery_level']]));
    const weatherBefore = live('weather');

    hooks.message?.({ [REQUEST_KEY]: 0b11 });
    const phoneAfterWiden = live('phone');

    hooks.message?.({ [REQUEST_KEY]: 0 });

    expect(phoneAfterWiden).toBeDefined();
    expect(weatherBefore?.ended).toBe(true);
    expect(pebble.live()).toHaveLength(0);
  });

  /** A restart of the phone code follows the mask the watch last sent, so the panels come back with no ask. */
  test('subscribes from the kept mask at ready', () => {
    localStorage.setItem(wantedKey('preferences', 'complications'), '1');
    const hooks = driver();

    hooks.ready?.();

    expect(live('preferences')).toBeDefined();
  });

  /** With no mask ever heard, subscribing would ask for permissions a panel the face does not show would need. */
  test('subscribes to nothing at ready with no mask ever heard', () => {
    const hooks = driver();

    hooks.ready?.();

    expect(pebble.live()).toHaveLength(0);
  });

  /** A restart of the phone code must not send dashes over the readings the watch holds while its sources start again. */
  test('waits for the sources before sending after a restart', () => {
    localStorage.setItem(wantedKey('preferences', 'complications'), '1');
    const hooks = driver();

    hooks.ready?.();
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    const beforeAnswer = strips.length;

    live('weather')?.push(weatherUpdate(21));

    expect(beforeAnswer).toBe(0);
    expect(lastStrip()[0].value).toBe('21');
  });

  /** The watch holds nothing after a launch, so every ask has to bring the strip and each icon again, the strip first. */
  test('resends the strip and then each icon on every ask', () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));
    live('phone')?.push(phoneUpdate(74));
    log = [];

    hooks.message?.({ [REQUEST_KEY]: 0b1 });

    expect(log).toEqual(['forget', 'strip', 'icon 0 set', 'drop 1', 'drop 2', 'drop 3', 'drop 4']);
  });

  /**
   * One face built for two watches draws its icons at each watch's size, so the phone asks the plugin
   * for the watch's own, held to the largest the face says it draws.
   */
  test("asks a source for icons at the watch's size, held to the face's largest", () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 10 * 0x100 + 20 * 0x10000 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));

    expect(live('phone')?.request.iconPixelSize).toEqual({ w: 10, h: 14 });
  });

  /** A layout with smaller panels kept getting icons at the old size, which no longer fit and cleared every icon. */
  test("starts a source again when the watch's icon size changes", () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 14 * 0x100 + 14 * 0x10000 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));
    const first = live('phone');

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 10 * 0x100 + 10 * 0x10000 });

    expect(first?.ended).toBe(true);
    expect(live('phone')?.request.iconPixelSize).toEqual({ w: 10, h: 10 });
  });

  /**
   * A source slow to answer at the new size left its old icons too big, so the phone cleared every
   * icon until it answered. The watch keeps the icon it holds meanwhile.
   */
  test('keeps the icon the watch holds while a source answers at a smaller size', () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 14 * 0x100 + 14 * 0x10000 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));
    live('phone')?.push(phoneUpdate(74));
    hooks.message?.({ [REQUEST_KEY]: 0b1 + 1 * 0x100 + 1 * 0x10000 });
    log = [];

    vi.advanceTimersByTime(HOLD_MS);

    expect(log).toContain('strip');
    expect(log).not.toContain('icon 0 clear');
  });

  /** A restart of the phone code that forgot the size sent the face's largest icons to a watch drawing smaller ones. */
  test("keeps the watch's icon size across a restart of the phone code", () => {
    driver(true).message?.({ [REQUEST_KEY]: 0b1 + 10 * 0x100 + 10 * 0x10000 });
    pebble.restore();
    pebble = withFakePebble();
    pebble.plugins = [PREFERENCES, WEATHER, PHONE];
    const hooks = driver(true);

    hooks.ready?.();
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));

    expect(live('phone')?.request.iconPixelSize).toEqual({ w: 10, h: 10 });
  });

  /** A permission the wearer has not given yet shows as waiting, and the subscription stays open so the reading follows the grant. */
  test('reads a permission not yet given as waiting and keeps the subscription', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));

    live('weather')?.fail({ code: 'PERMISSION_DENIED', message: 'Location' });

    expect(lastStrip()[0].kind).toBe(WIRE_CAPS.READINGS_KIND_WAITING);
    expect(live('weather')).toBeDefined();
  });

  /** With nothing serving the picks, each shown panel has to say so, since none can be read. */
  test('marks every shown slot as no plugin when nothing serves the picks', () => {
    pebble.plugins = [WEATHER];
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b101 });

    expect(lastStrip().map((slot) => slot.kind)).toEqual([
      WIRE_CAPS.READINGS_KIND_NO_PLUGIN, WIRE_CAPS.READINGS_KIND_EMPTY, WIRE_CAPS.READINGS_KIND_NO_PLUGIN,
      WIRE_CAPS.READINGS_KIND_EMPTY, WIRE_CAPS.READINGS_KIND_EMPTY,
    ]);
  });

  /** A pick of the second event when there is only one shows a dash, not someone else's reading. */
  test('shows an index past the instances as empty', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 1, 'temperature']]));

    live('weather')?.push(weatherUpdate(21));

    expect(lastStrip()[0].kind).toBe(WIRE_CAPS.READINGS_KIND_EMPTY);
  });

  /**
   * The settings page records where the picks stand under the kind's own name, which the builder's
   * warning and the face's marked row read. Recorded under the category, the warning would never show.
   */
  test('records the kind on the settings page as readings', () => {
    const hooks = driver();

    const result = hooks.page?.([]) || [];

    expect(JSON.parse(String(result.find((item) => item.type === 'pluginKinds')?.defaultValue))).toHaveProperty('readings');
  });

  /** A reading's weather subscription must not write over the state a face's own weather page warns from. */
  test('keeps a source state out of the key a face kind saves to', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));

    live('weather')?.fail({ code: 'PERMISSION_DENIED', message: 'Location' });

    expect(localStorage.getItem('pluginSource:weather/location')).toBeNull();
  });
});
