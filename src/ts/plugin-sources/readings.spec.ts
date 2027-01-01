// @vitest-environment jsdom
/**
 * Specs for the phone side of the complication readings.
 *
 * The driver follows the wearer's picks and the watch's mask, holds one subscription a source, and
 * sends the strip and the icons. What is worth pinning is what a wearer would see go wrong: a reading
 * in the wrong panel, a panel blinking to dashes when the phone code restarts, a reading the watch
 * never gets back after it asks, a preview answered from the panels before it, a permission prompt
 * for a panel the face does not show, and a reading's subscription writing over the state a face's
 * own weather page reads. The picks and the
 * sources come through the fake Pebble, and the hold is driven with fake timers.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { cappedCopy, createReadingsDriver, HOLD_MS, READ_PLUGIN_MS } from './readings';
import type { ReadingIcon, ReadingsControls } from './readings';
import { wantedKey } from './wanted';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble, FakeSourceSubscription } from '../testing/pebble';
import type { FeatureContext, FeatureHooks } from '../pkjs/feature';
import type { PackableReading } from '../pkjs/wire';
import wire, { WIRE_CAPS } from '../pkjs/wire';
import type { PanelPlace } from '../pkjs/wire';
import { loadCopy } from './plugin-copy';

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
    forgetStrip: () => log.push('forget strip'),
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

/** The catalogue as the page hook writes it. */
function catalogueOf(hooks: FeatureHooks) {
  const page = [{ type: 'pluginPanelCatalogue', defaultValue: '' }];

  return JSON.parse(String((hooks.page?.(page) || []).find((item) => item.type === 'pluginPanelCatalogue')?.defaultValue));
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

  /** The watch holds nothing after a launch, so a fresh ask has to bring the strip and each icon again, the strip first. */
  test('resends the strip and then each icon on a fresh ask', () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));
    live('phone')?.push(phoneUpdate(74));
    log = [];

    hooks.message?.({ [REQUEST_KEY]: 0b1 + WIRE_CAPS.READINGS_ASK_FRESH });

    expect(log).toEqual(['forget', 'strip', 'icon 0 set', 'drop 1', 'drop 2', 'drop 3', 'drop 4']);
  });

  /**
   * One face built for two watches draws its icons at each watch's size, so the phone asks the plugin
   * for the watch's own, held to the largest the face says it draws.
   */
  test("asks a source for icons at the watch's size, held to the face's largest", () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 10 * 0x10000 + 20 * 0x1000000 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));

    expect(live('phone')?.request.iconPixelSize).toEqual({ w: 10, h: 14 });
  });

  /** A layout with smaller panels kept getting icons at the old size, which no longer fit and cleared every icon. */
  test("starts a source again when the watch's icon size changes", () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 14 * 0x10000 + 14 * 0x1000000 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));
    const first = live('phone');

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 10 * 0x10000 + 10 * 0x1000000 });

    expect(first?.ended).toBe(true);
    expect(live('phone')?.request.iconPixelSize).toEqual({ w: 10, h: 10 });
  });

  /**
   * A source slow to answer at the new size left its old icons too big, so the phone cleared every
   * icon until it answered. The watch keeps the icon it holds meanwhile.
   */
  test('keeps the icon the watch holds while a source answers at a smaller size', () => {
    const hooks = driver(true);

    hooks.message?.({ [REQUEST_KEY]: 0b1 + 14 * 0x10000 + 14 * 0x1000000 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level']]));
    live('phone')?.push(phoneUpdate(74));
    hooks.message?.({ [REQUEST_KEY]: 0b1 + 1 * 0x10000 + 1 * 0x1000000 });
    log = [];

    vi.advanceTimersByTime(HOLD_MS);

    expect(log).toContain('strip');
    expect(log).not.toContain('icon 0 clear');
  });

  /** A restart of the phone code that forgot the size sent the face's largest icons to a watch drawing smaller ones. */
  test("keeps the watch's icon size across a restart of the phone code", () => {
    driver(true).message?.({ [REQUEST_KEY]: 0b1 + 10 * 0x10000 + 10 * 0x1000000 });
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

  /**
   * A face without Plugin panels draws a complication's icon from what it is. With the property in both
   * texts, a phone's battery and a watch's both read BATTERY LEVEL and the face could not tell them apart.
   */
  test('names each complication by its category and labels it by its field', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });
    live('preferences')?.push(picksUpdate([['0', 'phone', 'phone_state', 0, 'battery_level'], ['1', 'weather', 'location', 0, 'temperature']]));
    live('phone')?.push(phoneUpdate(74));
    live('weather')?.push(weatherUpdate(21));

    const result = lastStrip().slice(0, 2).map((slot) => [slot.name, slot.label]);

    expect(result).toEqual([['PHONE', 'BATTERY LEVEL'], ['WEATHER', 'TEMPERATURE']]);
  });

  /** A complication waiting on a permission shows dashes, and without its category the face could not draw the icon beside them. */
  test('keeps the category on a complication waiting on a permission', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.fail({ code: 'PERMISSION_DENIED', message: 'Location' });

    const result = lastStrip()[0];

    expect([result.kind, result.name, result.label]).toEqual([WIRE_CAPS.READINGS_KIND_WAITING, 'WEATHER', 'TEMPERATURE']);
  });

  /** The page's read of the picks went unanswered on a face without Plugin panels, so its settings could only say Complication 2 and never what it was. */
  test('answers the page with the picks', async () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0 });
    const reply = hooks.configMessage?.({ readPicks: true }) as Promise<{ complications: { value: string }[] }>;

    live('preferences')?.push(picksUpdate([['1', 'phone', 'phone_state', 0, 'battery_level']]));

    const result = (await reply).complications.map((entry) => entry.value);

    expect(result).toEqual(['', 'Phone: Battery Level', '', '', '']);
  });

  /** A page opened while a shown slot follows a complication names it and shows what it reads now, in the catalogue row it opens with. */
  test('writes the complications alone into the catalogue row', () => {
    const hooks = driver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.push(weatherUpdate(21));

    const result = catalogueOf(hooks);

    expect(result.plugins).toEqual([]);
    expect(result.copy).toEqual({});
    expect(result.complications[0]).toMatchObject({ value: 'Weather: Temperature', reading: '21 C' });
  });

  /** With no editor to list it in, a plugin read would wake every source of the plugin for nothing. */
  test('leaves a plugin read unanswered', () => {
    const hooks = driver();
    const before = pebble.subscriptions.length;

    const result = hooks.configMessage?.({ readPlugin: 'weather' });

    expect(result).toBeUndefined();
    expect(pebble.subscriptions.length).toBe(before);
  });
});

describe('readings driver with Plugin panels', () => {
  const HOME_UUID = '0b5c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d';
  const HOME = { uuid: HOME_UUID, name: 'Home', sources: [{ category: 'home', items: ['entity'] }], actions: [] };
  const CALENDAR_UUID = '1c6d2e3f-4051-4b6c-9d7e-8f9a0b1c2d3e';
  const CALENDAR = { uuid: CALENDAR_UUID, name: 'Calendar', sources: [{ category: 'calendar', items: ['event'], callerPermissions: ['Calendar'] }], actions: [] };
  const LIBRARY_KEY = 30;

  /** A plugin panel record for READINGS_PANELS. */
  function plugin(fields: number, firstSlot: number, header: PanelPlace['header'] = 'name'): PanelPlace {
    return { fields, complication: 0, firstSlot, style: 'rows', header, colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 } };
  }

  /** A record for a panel following complication n. */
  function follows(complication: number, firstSlot: number): PanelPlace {
    return { fields: 1, complication, firstSlot, style: 'big', header: 'name', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 } };
  }

  /** A library panel of home entity fields, at its watch number. */
  function homePanel(number: number, instance: string, fields: string[], extra: Record<string, unknown> = {}) {
    return { name: 'Home', size: '2x2', style: 'rows', header: 'name', ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' }, number, from: { plugin: { uuid: HOME_UUID, name: 'Home' }, source: 'home/entity', instance: { id: instance, label: '' }, fields }, ...extra };
  }

  /** Saves the panels and their library the way the page saves them. */
  function savePanels(places: (PanelPlace | null)[], library: unknown[]): Record<string, unknown> {
    const config = { READINGS_PANELS: wire.packReadingsPanels(places), READINGS_PANEL_LIBRARY: JSON.stringify({ panels: library }) };

    localStorage.setItem('clay-settings', JSON.stringify(config));

    return config;
  }

  /** A home update holding the entities given, in that order. */
  function homeUpdate(entities: [string, string, string][], uuid = HOME_UUID) {
    return {
      pluginUuid: uuid,
      instances: entities.map(([id, name, state]) => ({ instanceId: id, properties: { name: { shortText: { text: name } }, state: { shortText: { text: state } }, battery: { numericValue: { value: 80, unit: '%' } } } })),
    };
  }

  /** A driver for a face with Plugin panels. */
  function panelDriver(): FeatureHooks {
    return createReadingsDriver({ messageKeys: { READINGS_REQUEST: REQUEST_KEY, READINGS_PANEL_LIBRARY: LIBRARY_KEY } } as unknown as FeatureContext, { ...controls(), pluginPanels: true });
  }

  beforeEach(() => {
    pebble.plugins = [PREFERENCES, WEATHER, PHONE, HOME, CALENDAR];
  });

  /** A panel following complication 2 has to show that pick in the slot the page gave it, or it shows another panel's reading. */
  test('writes a complication into the slot its panel reads', () => {
    savePanels([follows(2, 6)], []);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 1 << 6 });
    live('preferences')?.push(picksUpdate([['1', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.push(weatherUpdate(18));

    const result = lastStrip()[6];

    expect(result.value).toBe('18');
  });

  /**
   * The picks stayed after their subscription stopped, so a complication panel shown again subscribed
   * at once to a pick the wearer may have changed, which can ask for a permission they no longer need.
   */
  test('waits for the picks again before reading a complication shown again', () => {
    savePanels([follows(2, 6)], []);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 1 << 6 });
    live('preferences')?.push(picksUpdate([['1', 'weather', 'location', 0, 'temperature']]));
    hooks.message?.({ [REQUEST_KEY]: 0 });

    hooks.message?.({ [REQUEST_KEY]: 1 << 6 });

    expect(live('weather')).toBeUndefined();
  });

  /**
   * A restart of the phone code kept the last session's picks, so a complication panel subscribed at once
   * to a pick the wearer may have changed while the code slept.
   */
  test('waits for the picks again after the phone code restarts', () => {
    savePanels([follows(2, 6)], []);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 1 << 6 });
    live('preferences')?.push(picksUpdate([['1', 'weather', 'location', 0, 'temperature']]));

    hooks.ready?.();

    expect(live('weather')).toBeUndefined();
  });

  /** A home plugin reorders its entities as they change, and the garage door has to stay the garage door. */
  test('finds a field by its instance id after the plugin reorders its list', () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'binary_sensor.garage_door', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['light.porch', 'Porch', 'ON'], ['binary_sensor.garage_door', 'Garage Door', 'OPEN']]));

    const result = lastStrip()[0];

    expect(result.value).toBe('OPEN');
  });

  /**
   * The editor's list leaves the built-in Preferences plugin out, but a panel already saved on it is the
   * wearer's to keep, so it still reads the plugin rather than going blank.
   */
  test('still reads a panel saved on the built-in Preferences plugin', () => {
    const prefsUuid = '00000000-0000-0000-0001-000000000009';

    pebble.plugins = [{ uuid: prefsUuid, name: 'Preferences', sources: [{ category: 'preferences', items: ['units', 'complications'] }], actions: [] }, HOME];
    savePanels([plugin(1, 0)], [{ ...homePanel(1, 'units', ['distance']), from: { plugin: { uuid: prefsUuid, name: 'Preferences' }, source: 'preferences/units', instance: { id: 'units', label: 'Units 1' }, fields: ['distance'] } }]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push({ pluginUuid: prefsUuid, instances: [{ instanceId: 'units', properties: { distance: { shortText: { text: 'mi' } } } }] });

    const result = lastStrip()[0];

    expect(result.value).toBe('MI');
  });

  /** A panel saved by position reads that position, the second instance for #1, rather than the first. */
  test('reads a #1 panel from the second instance', () => {
    savePanels([plugin(1, 0)], [homePanel(1, '#1', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['', 'Porch', 'ON'], ['', 'Garage Door', 'OPEN']]));

    const result = lastStrip()[0];

    expect(result.value).toBe('OPEN');
  });

  /**
   * The caption was fitted to the value font's characters, which on a face whose big numbers hold only
   * digits cut OF and the word away. The watch draws captions in the system font, which holds them all.
   */
  test('writes the whole caption on a face whose value font holds only digits', () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['battery'], { gauges: [{ mode: 'goal', goal: 10000, word: 'goal' }] })]);
    const hooks = createReadingsDriver({ messageKeys: { READINGS_REQUEST: REQUEST_KEY, READINGS_PANEL_LIBRARY: LIBRARY_KEY } } as unknown as FeatureContext, { ...controls(), valueChars: "[0-9.']", digitGroup: "'", pluginPanels: true });

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));

    const result = lastStrip()[0].note;

    expect(result).toBe("OF 10'000%|GOAL");
  });

  /**
   * A face's label set can hold no %, and fitting the caption with it would put OF 90 LEFT under a
   * battery whose goal is 90%.
   */
  test('keeps a percentage goal\'s % in the caption on a face whose label set has none', () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['battery'], { gauges: [{ mode: 'goal', goal: 90, word: 'left' }] })]);
    const hooks = createReadingsDriver({ messageKeys: { READINGS_REQUEST: REQUEST_KEY, READINGS_PANEL_LIBRARY: LIBRARY_KEY } } as unknown as FeatureContext, { ...controls(), labelChars: "[A-Z0-9 /.'+:-]", pluginPanels: true });

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));

    const result = lastStrip()[0].note;

    expect(result).toBe('OF 90%|LEFT');
  });

  /** The built-in calendar sends ten events unless asked for more, so a panel on the fifteenth would show a dash for good. */
  test('asks for every instance a panel could name', () => {
    savePanels([plugin(1, 0)], [homePanel(1, '14', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });

    expect(live('home')?.request.limit).toBe(200);
  });

  /** Own header text rides the first field's name, which the panel draws its header from. */
  test('writes the own header text into the first field\'s name', () => {
    savePanels([plugin(2, 0, 'own')], [homePanel(1, 'binary_sensor.garage_door', ['state', 'battery'], { header: 'own', ownText: 'GARAGE' })]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });
    live('home')?.push(homeUpdate([['binary_sensor.garage_door', 'Garage Door', 'OPEN']]));

    const result = lastStrip().map((slot) => slot.name);

    expect(result).toEqual(['GARAGE', 'GARAGE DOOR']);
  });

  /**
   * A panel behind a permission the wearer has not given got blank slots, with no header text and no
   * field names, so the watch drew the face's own fallback header over rows of bare dashes.
   */
  test('keeps the header text and field names on a panel waiting on a permission', () => {
    savePanels([plugin(2, 0, 'own')], [homePanel(1, 'a', ['state', 'battery'], { header: 'own', ownText: 'Garage' })]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });
    live('home')?.fail({ code: 'PERMISSION_DENIED', message: 'Home' });

    const result = lastStrip().map((slot) => [slot.kind, slot.name, slot.label]);

    expect(result).toEqual([
      [WIRE_CAPS.READINGS_KIND_WAITING, 'GARAGE', 'STATE'],
      [WIRE_CAPS.READINGS_KIND_WAITING, '', 'BATTERY'],
    ]);
  });

  /**
   * Every field on one plugin's source costs one subscription, not one each, so the plugin runs once,
   * and the subscription names its plugin, so a second plugin serving the same source never answers it.
   */
  test('shares one subscription between every field on a plugin\'s source, named with its plugin', () => {
    savePanels([plugin(2, 0), plugin(1, 2)], [homePanel(1, 'a', ['state', 'battery']), homePanel(2, 'b', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b111 });

    const result = pebble.live().filter((subscription) => subscription.request.category === 'home');

    expect(result).toHaveLength(1);
    expect(result[0].request.plugin).toBe(HOME_UUID);
  });

  /** A face showing only plugin fields would otherwise subscribe to the complications and hold every strip for the wait. */
  test('reads no complications and sends without the wait when no shown panel follows one', () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });

    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));

    expect(live('preferences')).toBeUndefined();
    expect(lastStrip()[0].value).toBe('ON');
  });

  /** A disabled Preferences plugin stops the complications, and only those, so a home panel keeps reading. */
  test('keeps the plugin fields reading while nothing serves the complications', () => {
    pebble.plugins = [WEATHER, HOME];
    savePanels([follows(1, 0), plugin(1, 1)], [homePanel(2, 'a', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });

    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));

    expect(lastStrip().map((slot) => slot.kind)).toEqual([WIRE_CAPS.READINGS_KIND_NO_PLUGIN, WIRE_CAPS.READINGS_KIND_TEXT]);
  });

  /** The picks carry only the five complications, so an update to them must leave a plugin field's slot as it was. */
  test('leaves the plugin fields alone when the complications change', () => {
    savePanels([follows(1, 0), plugin(1, 1)], [homePanel(2, 'a', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b11 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));
    live('weather')?.push(weatherUpdate(18));

    live('preferences')?.push(picksUpdate([['1', 'weather', 'location', 0, 'temperature']]));

    expect(lastStrip()[1].value).toBe('ON');
  });

  /** At 48 panels the library would not fit the watch's inbox, and a save carrying it would be dropped whole. */
  test('takes the library out of what goes to the watch', () => {
    const dict = { [LIBRARY_KEY]: '{"panels":[]}', 5: 1 };

    panelDriver().settingsOut?.(dict);

    expect(dict).toEqual({ 5: 1 });
  });

  /**
   * The restored settings are saved after the seeded hook runs, so a driver reading the old saved
   * settings would leave every panel on the slots from before the reinstall.
   */
  test('reads the panels a restore brings from what seeded is given', () => {
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    const restored = savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);

    localStorage.removeItem('clay-settings');

    hooks.seeded?.(restored, () => undefined);

    expect(live('home')).toBeDefined();
  });

  /** An unchanged mask brings no ask, so a reused slot would keep the old panel's reading until some later strip. */
  test('sends a reused slot blank at once after a save', () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON'], ['b', 'Garage', 'OPEN']]));
    savePanels([plugin(1, 0)], [homePanel(1, 'b', ['battery'])]);
    const before = strips.length;

    hooks.configSaved?.();

    expect(strips.length).toBe(before + 1);
    expect(lastStrip()[0].kind).toBe(WIRE_CAPS.READINGS_KIND_EMPTY);
  });

  /**
   * A preview from the settings page is saved on the phone before the watch asks, and the commit comes
   * seconds later. Answered from the plans of the last commit, a panel the preview added stayed a dash
   * until then.
   */
  test('answers an ask from the panels a preview saved', () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON'], ['b', 'Garage', 'OPEN']]));
    savePanels([plugin(1, 0), plugin(1, 1)], [homePanel(1, 'a', ['state']), homePanel(2, 'b', ['state'])]);

    hooks.message?.({ [REQUEST_KEY]: 0b11 });

    expect(lastStrip()[1].value).toBe('OPEN');
  });

  /** The editor lists what a plugin answers, so a read has to hand back its instances, end its subscription, and keep them in the copy. */
  test('answers the editor with a plugin\'s instances, ends the read, and keeps the copy', async () => {
    const hooks = panelDriver();
    const reply = hooks.configMessage?.({ readPlugin: HOME_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(0);
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));

    const result = await reply;

    expect(result).toEqual({ plugin: HOME_UUID, name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: { name: 'Porch', state: 'ON', battery: '80 %' }, kinds: { battery: 'percent' } }] } });
    expect(live('home')).toBeUndefined();
    expect(loadCopy(localStorage)[HOME_UUID].sources['home/entity']).toHaveLength(1);
  });

  /**
   * A plugin slower than the wait gave the editor an empty list and wrote it over the copy, so every
   * entity the wearer had seen for it vanished from the pick list until it answered again.
   */
  test('keeps the copy when a later read gets no answer in time', async () => {
    const hooks = panelDriver();
    const first = hooks.configMessage?.({ readPlugin: HOME_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(0);
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));
    await first;
    const second = hooks.configMessage?.({ readPlugin: HOME_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(READ_PLUGIN_MS);
    await second;

    const result = loadCopy(localStorage)[HOME_UUID].sources['home/entity'];

    expect(result).toHaveLength(1);
  });

  /** A permission check that never answers left the Pebble app waiting its full 30 seconds for a reply the page had given up on. */
  test('answers the editor inside the wait when a permission check never answers', async () => {
    (Pebble as unknown as { permissions: unknown }).permissions = { query: () => new Promise(() => undefined) };
    const hooks = panelDriver();
    const reply = hooks.configMessage?.({ readPlugin: CALENDAR_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(READ_PLUGIN_MS);

    await expect(reply).resolves.toEqual({ plugin: CALENDAR_UUID, name: 'Calendar', sources: {} });
  });

  /** A placed panel that had not answered yet handed the read an empty list, which wiped the copy the editor lists from. */
  test('keeps the copy when a placed panel has not answered yet', async () => {
    const hooks = panelDriver();
    const first = hooks.configMessage?.({ readPlugin: HOME_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(0);
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));
    await first;
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);
    hooks.configSaved?.();
    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    await hooks.configMessage?.({ readPlugin: HOME_UUID });

    const result = loadCopy(localStorage)[HOME_UUID].sources['home/entity'];

    expect(result).toHaveLength(1);
  });

  /** A guarded source is left unread, so the wearer is never asked for a permission they only looked at. */
  test('leaves a source behind a permission unread', async () => {
    (Pebble as unknown as { permissions: unknown }).permissions = { query: async () => 'prompt' };
    const hooks = panelDriver();

    const result = await hooks.configMessage?.({ readPlugin: CALENDAR_UUID });

    expect(result).toEqual({ plugin: CALENDAR_UUID, name: 'Calendar', sources: {} });
    expect(live('calendar')).toBeUndefined();
  });

  /**
   * The Pebble app lists a source's permissions as objects, and asking about the object asked about
   * "[object Object]", which is never granted, so the editor never listed a guarded source's instances.
   */
  test('asks about a permission listed as an object by its name', async () => {
    const asked: string[] = [];

    (Pebble as unknown as { permissions: unknown }).permissions = {
      query: async (permission: string) => {
        asked.push(permission);

        return 'granted';
      },
    };
    pebble.plugins = [PREFERENCES, WEATHER, PHONE, HOME, { ...CALENDAR, sources: [{ category: 'calendar', items: ['event'], callerPermissions: [{ name: 'Calendar', reason: 'To show your next event' }] }] }];
    const hooks = panelDriver();

    const reply = hooks.configMessage?.({ readPlugin: CALENDAR_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(READ_PLUGIN_MS);
    await reply;

    expect(asked).toEqual(['Calendar']);
  });

  /** A permission with no name was dropped, so the source read as needing nothing and the read could have the Pebble app ask the wearer. */
  test('leaves a source unread when one of its permissions has no name', async () => {
    (Pebble as unknown as { permissions: unknown }).permissions = { query: async () => 'granted' };
    pebble.plugins = [PREFERENCES, WEATHER, PHONE, HOME, { ...CALENDAR, sources: [{ category: 'calendar', items: ['event'], callerPermissions: [{ reason: 'To show your next event' }] }] }];
    const hooks = panelDriver();

    const result = await hooks.configMessage?.({ readPlugin: CALENDAR_UUID });

    expect(result).toEqual({ plugin: CALENDAR_UUID, name: 'Calendar', sources: {} });
  });

  /** A damaged library entry is read at start, and a throw there would stop every feature on the face, weather included. */
  test('starts with a damaged library entry without throwing', () => {
    savePanels([plugin(1, 0)], [{ size: '2x2', number: 1, from: { source: 'home/entity' } }]);

    const call = () => panelDriver().message?.({ [REQUEST_KEY]: 0b1 });

    expect(call).not.toThrow();
  });

  /**
   * A library entry whose own header text is not text, from a damaged save, made every strip build
   * throw, so every panel on the face stayed on dashes.
   */
  test('still sends the strip with an own header text that is not text', () => {
    savePanels([plugin(1, 0, 'own')], [homePanel(1, 'a', ['state'], { header: 'own', ownText: 5 })]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));

    const result = lastStrip();

    expect(result).toHaveLength(1);
  });

  /** A reinstalled Pebble app has no page rows saved, so panels the seed leaves out come from what the watch sent back. */
  test('takes the panels a restore leaves out of the seed from what the watch sent', () => {
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    const kept = 'x';
    const echoed: Record<string, string> = { READINGS_PANELS: wire.packReadingsPanels([plugin(1, 0)]), READINGS_PANELS_KEPT: kept };
    const config: Record<string, unknown> = { READINGS_PANEL_LIBRARY: JSON.stringify({ panels: [homePanel(1, 'a', ['state'])] }) };

    hooks.seeded?.(config, (name) => echoed[name]);

    expect(config.READINGS_PANELS).toBe(echoed.READINGS_PANELS);
    expect(live('home')).toBeDefined();
  });

  /** A placed panel reads only its own fields, and taking that as the whole copy would drop the fields the editor listed. */
  test('keeps the fields an earlier read listed when a placed panel sends fewer', async () => {
    const hooks = panelDriver();
    const reply = hooks.configMessage?.({ readPlugin: HOME_UUID }) as Promise<unknown>;

    await vi.advanceTimersByTimeAsync(0);
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));
    await reply;
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);
    hooks.configSaved?.();
    hooks.message?.({ [REQUEST_KEY]: 0b1 });

    live('home')?.push({ pluginUuid: HOME_UUID, instances: [{ instanceId: 'a', properties: { state: { shortText: { text: 'OFF' } } } }] });

    expect(loadCopy(localStorage)[HOME_UUID].sources['home/entity'][0].values).toEqual({ name: 'Porch', state: 'OFF', battery: '80 %' });
  });

  /** An editor read beside a placed panel would wake the plugin a second time for what the panel already has. */
  test('answers an editor read from a placed panel\'s own subscription', async () => {
    savePanels([plugin(1, 0)], [homePanel(1, 'a', ['state'])]);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('home')?.push(homeUpdate([['a', 'Porch', 'ON']]));
    const before = pebble.subscriptions.length;

    await hooks.configMessage?.({ readPlugin: HOME_UUID });

    expect(pebble.subscriptions.length).toBe(before);
    expect(live('home')).toBeDefined();
  });

  /**
   * The picks were only read while a shown panel followed a complication, so a wearer who had picked
   * complications in the Pebble app saw all five as Not picked until they placed one.
   */
  test('reads the picks for the page when no panel follows a complication', async () => {
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0 });
    const reply = hooks.configMessage?.({ readPicks: true }) as Promise<{ complications: { value: string }[] }>;

    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'pressure']]));

    const result = (await reply).complications.map((entry) => entry.value);

    expect(result).toEqual(['Weather: Pressure', '', '', '', '']);
  });

  /**
   * A complication panel set to show its instance's name draws a weather place on the watch, and the page
   * had no way to know it, so its picture drew another header.
   */
  test('names the instance a complication reads for the page', () => {
    savePanels([follows(1, 0)], []);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.push(weatherUpdate(18));

    const result = catalogueOf(hooks).complications[0].name;

    expect(result).toBe('PLACE 0');
  });

  /** A picks read left running would keep the Preferences plugin awake after the page had its answer. */
  test('ends its own picks subscription once the page has the picks', async () => {
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0 });
    const reply = hooks.configMessage?.({ readPicks: true }) as Promise<unknown>;

    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'pressure']]));
    await reply;

    const result = live('preferences');

    expect(result).toBeUndefined();
  });

  /** A second picks subscription beside the running one would wake the Preferences plugin twice for one answer. */
  test('waits on the running picks rather than opening a second subscription', async () => {
    savePanels([follows(1, 6)], []);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 1 << 6 });
    const reply = hooks.configMessage?.({ readPicks: true }) as Promise<{ complications: { value: string }[] }>;
    const opened = pebble.live().filter((subscription) => subscription.request.category === 'preferences').length;

    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'pressure']]));

    const result = (await reply).complications[0].value;

    expect(opened).toBe(1);
    expect(result).toBe('Weather: Pressure');
  });

  /** The phone code restarts whenever the phone likes, and the page opened after one has to still name the picks. */
  test('keeps the picks it read for a page opened after the phone code restarts', async () => {
    const first = panelDriver();

    first.message?.({ [REQUEST_KEY]: 0 });
    const reply = first.configMessage?.({ readPicks: true }) as Promise<unknown>;

    live('preferences')?.push(picksUpdate([['1', 'phone', 'phone_state', 0, 'battery_level']]));
    await reply;

    const result = catalogueOf(panelDriver()).complications.map((entry: { value: string }) => entry.value);

    expect(result).toEqual(['', 'Phone: Battery Level', '', '', '']);
  });

  /**
   * A weather complication's instance is a place, so a header naming it read BUCKEYE over a pressure. A
   * panel draws its header from the name, so it stays the field's even though a face without panels
   * gets the category there.
   */
  test('names a complication by its field rather than its instance', () => {
    savePanels([{ ...follows(1, 0), header: 'field' }], []);
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0b1 });
    live('preferences')?.push(picksUpdate([['0', 'weather', 'location', 0, 'temperature']]));
    live('weather')?.push(weatherUpdate(21));

    const result = lastStrip()[0];

    expect(result.name).toBe('TEMPERATURE');
    expect(result.label).toBe('TEMPERATURE');
  });

  /** A face with Plugin panels lists every plugin in its editor, so its catalogue has to keep them beside the complications. */
  test('keeps the plugins in the catalogue beside the complications', () => {
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0 });

    const result = catalogueOf(hooks);

    expect(result.plugins.map((listed: { name: string }) => listed.name)).toContain('Home');
    expect(result.complications).toHaveLength(5);
  });

  /** The editor lists from the catalogue the page opens with, so a page without it offers the wearer nothing to pick. */
  test('writes the plugins, the copy, and the complications into the catalogue row', () => {
    const hooks = panelDriver();

    hooks.message?.({ [REQUEST_KEY]: 0 });
    const page = [{ type: 'section', items: [{ type: 'pluginPanelCatalogue', defaultValue: '' }] }];
    const built = hooks.page?.(page) || [];
    const section = built.find((item) => item.type === 'section');

    const result = JSON.parse(String(section?.items?.find((item) => item.type === 'pluginPanelCatalogue')?.defaultValue));

    expect(result.plugins.map((listed: { name: string }) => listed.name)).toContain('Home');
    expect(result.complications).toHaveLength(5);
    expect(result.copy).toEqual({});
  });

  /** A plugin's entity named with a closing script tag would cut Clay's page script short, or run script the plugin sent. */
  test('escapes plugin text in the catalogue', () => {
    pebble.plugins = [PREFERENCES, { ...HOME, name: '</script><b>$&' }];
    const hooks = panelDriver();
    const page = [{ type: 'pluginPanelCatalogue', defaultValue: '' }];

    const result = String((hooks.page?.(page) || []).find((item) => item.type === 'pluginPanelCatalogue')?.defaultValue);

    expect(result).not.toMatch(/[<>&$]/);
    expect(JSON.parse(result).plugins.find((listed: { uuid: string }) => listed.uuid === HOME_UUID).name).toBe('</script><b>$&');
  });

  /**
   * The copy's cap counted characters before the page escapes them, so text full of angle brackets,
   * each written as six characters, rode the page at several times the cap.
   */
  test('measures the copy as the page escapes it', () => {
    const instances = Array.from({ length: 20 }, (_unused, index) => ({ id: `e${index}`, name: '', values: { state: '<'.repeat(1000) } }));

    const result = cappedCopy({ [HOME_UUID]: { name: 'Home', sources: { 'home/entity': instances } } })[HOME_UUID].sources;

    expect(result['home/entity']).toBeUndefined();
  });

  /** A plugin's own name rode the page uncut, so one plugin could make the settings page too big to open. */
  test('cuts a long plugin name in the catalogue', () => {
    pebble.plugins = [PREFERENCES, { ...HOME, name: 'H'.repeat(5000) }];
    const hooks = panelDriver();
    const page = [{ type: 'pluginPanelCatalogue', defaultValue: '' }];

    const result = JSON.parse(String((hooks.page?.(page) || []).find((item) => item.type === 'pluginPanelCatalogue')?.defaultValue)).plugins.find((listed: { uuid: string }) => listed.uuid === HOME_UUID).name;

    expect(result).toHaveLength(32);
  });

  /**
   * Every plugin's declarations rode the page uncapped, so a plugin declaring thousands of sources made
   * the page too big to open. Only that plugin is cut to its name, and a small one after it still lists.
   */
  test('leaves a plugin\'s sources off the page past the declarations cap', () => {
    const huge = Array.from({ length: 2000 }, (_unused, index) => ({ category: `c${index}`, items: ['item_with_a_long_name'], properties: { state: ['shortText'] } }));

    pebble.plugins = [PREFERENCES, { ...HOME, sources: huge }, CALENDAR];
    const hooks = panelDriver();
    const page = [{ type: 'pluginPanelCatalogue', defaultValue: '' }];

    const result = JSON.parse(String((hooks.page?.(page) || []).find((item) => item.type === 'pluginPanelCatalogue')?.defaultValue)).plugins.map((listed: { sources: unknown[] }) => listed.sources.length);

    expect(result).toEqual([1, 0, 1]);
  });

  /** A Clay page past about 1 MB fails to open, so a big copy is cut to what the page can carry. */
  test('cuts a big copy down before it goes into the page', () => {
    const instances = Array.from({ length: 60 }, (_unused, index) => ({ id: `e${index}`, name: `Entity ${index}`, values: Object.fromEntries(Array.from({ length: 100 }, (_v, at) => [`field_${at}`, 'ON'])) }));

    localStorage.setItem('readings:pluginCopy', JSON.stringify({ [HOME_UUID]: { name: 'Home', sources: { 'home/entity': instances, 'home/area': instances } } }));
    const hooks = panelDriver();
    const page = [{ type: 'pluginPanelCatalogue', defaultValue: '' }];

    const result = JSON.parse(String((hooks.page?.(page) || []).find((item) => item.type === 'pluginPanelCatalogue')?.defaultValue)).copy;

    expect(JSON.stringify(result).length).toBeLessThan(64 * 1024 + 1024);
    expect(result[HOME_UUID].sources['home/entity'].length).toBeLessThanOrEqual(20);
  });
});

