// @vitest-environment jsdom
/**
 * Specs for the calendar feature.
 *
 * It drives the feature's hooks straight against the fake Pebble. What is worth pinning is that an
 * error never clears the agenda while an empty update does, what a watch ask resends, that a resend
 * leaves off an event that ended since, that the subscription comes back after the phone ended it,
 * where the notes land on the settings page, and that a face built without the define runs none of it.
 *
 * localStorage comes from jsdom, and the plugin code is swapped for null where a spec needs a face
 * without the define. Vitest runs every spec on a Toronto phone, and the usual now is Wednesday 4
 * November 2026 at 12:00 there, on standard time at UTC-5.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import calendar from './feature';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble } from '../testing/pebble';
import type { FeatureContext, FeatureHooks } from '../pkjs/feature';
import type { ClayConfigItem } from '../clay/types';
import { PLUGIN_KINDS_TYPE, PLUGINS_OFF_TEXT } from '../plugin-sources/page';
import { escapeHtml } from '../plugin-sources/escape';
import { CALENDAR_TEXTS } from '../plugin-sources/calendar';

// a plugin serving neither the weather nor the calendar, so the phone's list is readable and not empty
const OTHER_PLUGIN = { uuid: 'other-uuid', name: 'Other', sources: [{ category: 'music', items: ['track'] }] };

// the plugin code a face built with PLUGIN_CALENDAR finds, which a spec turns off to stand for a
// face built without it. the build writes null into the index then, which is what the getter hands back
const pluginCode = vi.hoisted(() => ({ off: false }));

vi.mock('../plugin-sources/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../plugin-sources/index')>();

  return {
    ...real,
    get calendarPlugins() {
      return pluginCode.off ? null : real.calendarPlugins;
    },
  };
});

// the keys a calendar face declares, each standing for its own number, so a send reads by name
const CALENDAR_FACE_KEYS = {
  CALENDAR_REQUEST: 'CALENDAR_REQUEST',
  CALENDAR_STRIP: 'CALENDAR_STRIP',
} as unknown as Record<string, number>;

// the built-in calendar plugin, trimmed to the readings the standard check reads
const BUILT_IN_CALENDAR = {
  uuid: '00000000-0000-0000-0001-000000000004',
  name: 'Calendar',
  sources: [{ category: 'calendar', items: ['event'], properties: { name: ['shortText', 'longText'], starts_at: ['timestamp'], ends_at: ['timestamp'] } }],
};

/** Epoch seconds for a moment on 4 November 2026 given in Toronto, five hours behind UTC that day. */
function toronto(hour: number, minute = 0): number {
  return Date.UTC(2026, 10, 4, hour + 5, minute) / 1000;
}

/** One timed event as the built-in plugin sends it. */
function event(title: string, start: number, end: number) {
  return {
    instanceId: title,
    properties: {
      name: { shortText: { text: title.slice(0, 7) }, longText: { text: title } },
      starts_at: { timestamp: { value: start } },
      ends_at: { timestamp: { value: end } },
      all_day: { boolean: { value: false } },
    },
  };
}

// a dentist at 12:30 and a meeting at 15:00, both later today
const DENTIST = event('Dentist', toronto(12, 30), toronto(13, 0));
const MEETING = event('Team meeting', toronto(15, 0), toronto(16, 0));

/** One update from the built-in plugin. */
function update(...instances: unknown[]) {
  return { pluginUuid: BUILT_IN_CALENDAR.uuid, instances };
}

/** A calendar face with its sends recorded, each acked straight away, and with ready already run when asked. */
function startFace(ready = true) {
  const sends: Record<string, unknown>[] = [];
  const queueSend = vi.fn((dict: Record<string, unknown>, onOk?: () => void) => {
    sends.push(dict);
    onOk?.();
  });
  const hooks = calendar({
    messageKeys: CALENDAR_FACE_KEYS,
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

/** How many events each strip sent to the watch held, which is the strip's first byte. */
function stripCounts(sends: Record<string, unknown>[]): number[] {
  return sends.map((dict) => (dict.CALENDAR_STRIP as number[])[0]);
}

/** A page visit that saves, as the phone runs the hooks around it. */
function saveFromPage(hooks: FeatureHooks): void {
  hooks.configOpened?.();
  hooks.configSaved?.();
}

/** The page without the plugin kinds store every kind's page hook puts first, so a spec reads the face's own rows. */
function faceRows(page: ClayConfigItem[]): ClayConfigItem[] {
  return page.filter((item) => item.type !== PLUGIN_KINDS_TYPE);
}

describe('calendar feature', () => {
  let pebble: FakePebble;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(toronto(12) * 1000);
    localStorage.clear();
    pluginCode.off = false;
    pebble = withFakePebble();
    pebble.plugins = [BUILT_IN_CALENDAR];
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    pebble.restore();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  /** A second ready in one session that left the first subscription running would send every update twice. */
  test('leaves one subscription running after a second ready', () => {
    const { hooks } = startFace();

    hooks.ready?.();

    expect(pebble.subscriptions).toHaveLength(2);
    expect(pebble.live()).toHaveLength(1);
  });

  /**
   * The Pebble app gives the next 10 events unless asked for more, and the ones that end before the
   * plugin's next update drop off a resend, so the agenda's six slots can run short without a margin.
   */
  test('asks the calendar plugin for 18 events', () => {
    startFace();

    const result = pebble.live()[0].request.limit;

    expect(result).toBe(18);
  });

  /** The watch takes plugin events through the agenda strip, so events sent anywhere else would never show. */
  test('sends an update to the watch as the agenda strip', () => {
    const { sends } = startFace();

    pebble.live()[0].push(update(MEETING, DENTIST));

    expect(stripCounts(sends)).toEqual([2]);
  });

  /** An empty update is how the watch hears the last event was deleted, so holding it back would keep a deleted event on the agenda. */
  test('sends an empty strip for an empty update', () => {
    const { sends } = startFace();

    pebble.live()[0].push(update(DENTIST));
    pebble.live()[0].push(update());

    expect(sends.map((dict) => dict.CALENDAR_STRIP)).toEqual([expect.any(Array), [0]]);
  });

  /** The plugin sends once a minute when anything changed, and an unchanged strip would wake the watch for nothing. */
  test('skips an update that would send the watch what it already holds', () => {
    const { sends } = startFace();

    pebble.live()[0].push(update(DENTIST));
    pebble.live()[0].push(update(DENTIST));

    expect(sends).toHaveLength(1);
  });

  /** A watch that rebooted asks with an empty agenda, and the plugin only sends again on a change. */
  test('resends the kept events on a watch ask without starting a new subscription', () => {
    const { hooks, sends } = startFace();

    pebble.live()[0].push(update(DENTIST));

    hooks.message?.({ CALENDAR_REQUEST: 1 });

    expect(sends).toHaveLength(2);
    expect(sends[1]).toEqual(sends[0]);
    expect(pebble.subscriptions).toHaveLength(1);
  });

  /** Before the first update there is nothing to say, and an empty strip would clear an agenda the watch still holds. */
  test('sends nothing for a watch ask before the first update', () => {
    const { hooks, sends } = startFace();

    hooks.message?.({ CALENDAR_REQUEST: 1 });

    expect(sends).toEqual([]);
    expect(pebble.subscriptions).toHaveLength(1);
  });

  /** A resend of the update as it came would put an event that already ended back on the agenda. */
  test('leaves off a resend an event that ended since the update', () => {
    const { hooks, sends } = startFace();

    pebble.live()[0].push(update(DENTIST, MEETING));
    vi.setSystemTime(toronto(13, 30) * 1000);

    hooks.message?.({ CALENDAR_REQUEST: 1 });

    expect(stripCounts(sends)).toEqual([2, 1]);
  });

  /** The watch has no status line for the calendar, so an error that cleared the strip would empty a good agenda for nothing. */
  test.each([
    ['PERMISSION_DENIED'],
    ['PLUGIN_UNAVAILABLE'],
  ])('keeps the agenda and sends nothing for %s', (code) => {
    const { sends } = startFace();

    pebble.live()[0].push(update(DENTIST));

    pebble.live()[0].fail({ code, message: 'Calendar' });

    expect(sends).toHaveLength(1);
  });

  /** A phone with no calendar plugin yet has to pick the plugin up on the slow tick once one is back, or the agenda waits for the next ready. */
  test('sends nothing with no plugin on the phone, and subscribes on a later slow tick once one is back', () => {
    pebble.plugins = [];
    const { hooks, sends } = startFace();

    pebble.plugins = [BUILT_IN_CALENDAR];

    hooks.refresh?.(true);

    expect(sends).toEqual([]);
    expect(pebble.live()).toHaveLength(1);
  });

  /** The plugin sends on every change, so a quick tick that subscribed again would only churn the phone's bridge. */
  test('starts nothing on a tick that is not a slow one', () => {
    const { hooks } = startFace();

    pebble.live()[0].fail({ code: 'PLUGIN_UNAVAILABLE', message: 'gone' });

    hooks.refresh?.(false);

    expect(pebble.subscriptions).toHaveLength(1);
  });

  /** A wearer who saves the settings after the phone ended the plugin would otherwise wait for the slow tick, half an hour away. */
  test('starts a subscription the phone ended again for a save', () => {
    const { hooks } = startFace();

    pebble.live()[0].fail({ code: 'PLUGIN_UNAVAILABLE', message: 'gone' });

    saveFromPage(hooks);

    expect(pebble.live()).toHaveLength(1);
    expect(pebble.subscriptions).toHaveLength(2);
  });
});

describe('calendar feature on the settings page', () => {
  let pebble: FakePebble;

  beforeEach(() => {
    localStorage.clear();
    pluginCode.off = false;
    pebble = withFakePebble();
    pebble.plugins = [BUILT_IN_CALENDAR];
  });

  afterEach(() => {
    pebble.restore();
    vi.restoreAllMocks();
  });

  /** The notes and the supported plugins panel are drawn by components the app has to register, and a face without the define must never be handed them. */
  test('hands the app the note and panel components along with the page hook', () => {
    const { hooks } = startFace(false);

    const result = (hooks.components || []).map((component) => (component as { name: string }).name);

    expect(result).toEqual(['pluginNote', 'pluginPanel', 'pluginKinds']);
  });

  /**
   * The note under the face's marked line is the only thing saying that plugins have to be on. A page
   * opened before the feature ever ran has no saved error, so the note has to come from the plugin
   * list. The watch shows nothing then, so no note says where its data comes from.
   */
  test('puts only the note to turn plugins on under its marked line while nothing serves the calendar', () => {
    pebble.plugins = [OTHER_PLUGIN];
    const { hooks } = startFace(false);
    const line: ClayConfigItem = { type: 'heading', defaultValue: 'Calendar', pluginSourceRows: 'calendar' };

    const result = faceRows(hooks.page?.([{ type: 'section', items: [line] }]) || [])[0].items;

    expect(result).toEqual([line, { type: 'pluginNote', tone: 'warning', defaultValue: escapeHtml(PLUGINS_OFF_TEXT) }]);
  });

  /** With plugins off the panel at the foot already says to turn them on, so the note is not said twice. */
  test('leaves the note to turn plugins on to the panel with plugins off', () => {
    pebble.plugins = [];
    const { hooks } = startFace(false);
    const line: ClayConfigItem = { type: 'heading', defaultValue: 'Calendar', pluginSourceRows: 'calendar' };

    const result = faceRows(hooks.page?.([{ type: 'section', items: [line] }]) || [])[0].items;

    expect(result).toEqual([line]);
  });

  /** A plugin serving the calendar needs nothing from the wearer, so the page only says where the data comes from. */
  test('adds only the source note while a plugin serves the calendar', () => {
    const { hooks } = startFace(false);
    const line: ClayConfigItem = { type: 'heading', defaultValue: 'Calendar', pluginSourceRows: 'calendar' };

    const result = faceRows(hooks.page?.([{ type: 'section', items: [line] }]) || [])[0].items;

    expect(result).toEqual([line, { type: 'pluginNote', tone: 'info', defaultValue: escapeHtml(CALENDAR_TEXTS.source as string) }]);
  });
});

describe('calendar on a face built without PLUGIN_CALENDAR', () => {
  let pebble: FakePebble;

  beforeEach(() => {
    pluginCode.off = true;
    localStorage.clear();
    pebble = withFakePebble();
    pebble.plugins = [BUILT_IN_CALENDAR];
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
