// @vitest-environment jsdom
/**
 * Specs for the Clay location-search component.
 *
 * The component runs inside Clay's config webview, so its logic is pure DOM:
 * restoring a saved selection, debouncing the geocoder, rendering suggestions
 * safely, and persisting the chosen coordinates. A regression here either loses
 * the user's location or, worse, injects markup from an attacker-named place.
 *
 * The webview globals are provided by jsdom. The main suite stubs
 * XMLHttpRequest so the geocoder is never actually hit and the timing stays
 * deterministic. The opt-in live block (RUN_LIVE_WEATHER=1) hits the real API.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import component from './location-component';
import { offsetMinutes } from '../pkjs/timezone';
import { zoneChoices } from '../pkjs/place-search';
import type { ClayComponentContext } from './location-component';
import { fetchRequest } from '../testing/fetch-request';
import { LOCATION_SEARCH_HOSTS } from './location-hosts';
import { installFakeXhr } from '../testing/xhr';
import * as harness from './builder/ts/testing/harness';
import type { ClayComponentDefinition } from './builder/ts/testing/harness';

/**
 * Mounts the component the way Clay does, plus the elements the specs assert against.
 *
 * The component's own context type is narrower than the harness's, so the cast only widens it.
 */
function mount(config?: ClayComponentContext['config']) {
  const { ctx, root } = harness.mount(component as unknown as ClayComponentDefinition, config);

  return {
    ctx,
    root,
    query: root.querySelector('.pf-loc-query') as HTMLInputElement,
    hidden: root.querySelector('.pf-loc-value') as HTMLInputElement,
    list: root.querySelector('.pf-loc-list') as HTMLElement,
    note: root.querySelector('.pf-loc-note') as HTMLElement,
    unpicked: root.querySelector('.pf-loc-unpicked') as HTMLElement,
  };
}

/**
 * Types into the search box exactly as a user would.
 *
 * Sets the value, then fires input.
 */
function type(query: HTMLInputElement, text: string): void {
  query.value = text;
  query.dispatchEvent(new Event('input'));
}

describe('the hosts it calls', () => {
  /**
   * The plugin page build checks a plugin app's permissions against this list, and the search writes
   * its URLs out in full. A host the search calls that the list left out would pass the build and find
   * no place on Android.
   */
  test('names every host the search calls', () => {
    const named = String(component.initialize).match(/https:\/\/[^/'"]+/g) || [];

    const result = [...new Set(named.map((url) => url.slice('https://'.length)))].sort();

    expect(result).toEqual([...LOCATION_SEARCH_HOSTS].sort());
  });
});

describe('manipulator', () => {
  /** A saved selection must repopulate the box and round-trip its JSON, else the watch loses the chosen place. */
  test('restores the saved label and persists the value verbatim', () => {
    const { ctx, query, hidden } = mount();
    const saved = JSON.stringify({ lat: 33.4, lon: -112, label: 'Phoenix, Arizona, United States' });

    ctx.set(saved);

    expect(query.value).toBe('Phoenix, Arizona, United States');
    expect(hidden.value).toBe(saved);
    expect(ctx.get()).toBe(saved);
  });

  /**
   * A clock whose saved place carries no zone has only the offset it had that day, so it goes an hour
   * out when the clocks change. Picking the city again is the fix, so the picker says so there, and
   * nowhere else, or the wearer learns to ignore the prompt.
   */
  test.each([
    ['a timezone value saved before the zone was kept', true, '0,London, England, United Kingdom', 'block'],
    ['a timezone place with no zone in it', true, JSON.stringify({ lat: 51.5, lon: -0.1, label: 'London', offset: 0 }), 'block'],
    ['a timezone place that carries its zone', true, JSON.stringify({ lat: 51.5, lon: -0.1, label: 'London', offset: 0, tz: 'Europe/London' }), 'none'],
    ['a fixed offset, which has no zone to follow', true, JSON.stringify({ label: 'UTC+05:30', offset: 330, tz: '', fixed: true }), 'none'],
    ['a timezone field with nothing saved', true, '', 'none'],
    ['a weather location, which needs no zone', false, JSON.stringify({ lat: 33.4, lon: -112, label: 'Phoenix', offset: 0 }), 'none'],
  ])('sets the prompt to pick again for %s', (_label, timeZone, saved, expected) => {
    const { ctx, note } = mount({ messageKey: 'PLACE', timeZone });

    ctx.set(saved);

    const result = note.style.display;

    expect(result).toBe(expected);
  });

  /** Corrupt saved data must not throw and must leave the box empty, never printing garbage into it. */
  test('leaves the search box empty on malformed saved data', () => {
    const { ctx, query } = mount();

    const attemptSet = () => ctx.set('not json');

    expect(attemptSet).not.toThrow();
    expect(query.value).toBe('');
  });

  /** The timezone field persists as "offset,label", so reopening config must show the place name and not the raw "60,Berlin". */
  test('restores just the place name from an offset,label timezone value', () => {
    const { ctx, query } = mount();

    ctx.set('60,Europe/Berlin');

    expect(query.value).toBe('Europe/Berlin');
  });
});

describe('initialize', () => {
  let xhrs: ReturnType<typeof installFakeXhr>;

  beforeEach(() => {
    vi.useFakeTimers();
    xhrs = installFakeXhr();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** A 1-char query would spam the geocoder on every keystroke and show a stale dropdown. */
  test('makes no request for queries shorter than 2 chars', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'P');
    vi.advanceTimersByTime(300);

    expect(xhrs).toHaveLength(0);
    expect(mounted.list.classList.contains('show')).toBe(false);
  });

  /** A missed debounce floods the API, and a wrong endpoint geocodes against the wrong service. */
  test('debounces 300ms then queries the Open-Meteo geocoder with the typed term', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(299);

    expect(xhrs).toHaveLength(0);

    vi.advanceTimersByTime(1);

    expect(xhrs).toHaveLength(1);
    expect(xhrs[0].url).toContain('geocoding-api.open-meteo.com');
    expect(xhrs[0].url).toContain('name=Phoenix');
    expect(xhrs[0].url).toContain('count=5');
  });

  /** A place name containing HTML must render as inert text, never inject markup into the config page. */
  test('renders suggestions as text, not markup', () => {
    const evil = '<img src=x onerror=alert(1)>';

    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'evil');
    vi.advanceTimersByTime(300);

    xhrs[0].respond(200, JSON.stringify({ results: [{ name: evil, latitude: 1, longitude: 2 }] }));

    const images = mounted.list.querySelectorAll('img');
    const text = mounted.list.querySelector('.pf-loc-item').textContent;

    expect(images).toHaveLength(0);
    expect(text).toBe(evil);
  });

  /** A mis-joined label shows the wrong place or a comma-littered string when parts are missing. */
  test('formats the label as name, admin1, country and drops missing parts', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'city');
    vi.advanceTimersByTime(300);

    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 1, longitude: 2 },
      { name: 'Berlin', latitude: 3, longitude: 4 },
    ] }));

    const items = mounted.list.querySelectorAll('.pf-loc-item');

    expect(items[0].textContent).toBe('Phoenix, Arizona, United States');
    expect(items[1].textContent).toBe('Berlin');
  });

  /**
   * If selecting a result fails to persist its coordinates and offset, the watch loses the place. If
   * it loses the zone, the pkjs side has nothing to read a fresh offset off and the clock drifts an
   * hour every summer.
   */
  test('persists the chosen coordinates, label, and resolved offset on selection in a timezone field', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112 },
    ] }));

    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    xhrs[1].respond(200, JSON.stringify({ utc_offset_seconds: 3600, timezone: 'America/Phoenix' }));

    const saved = JSON.parse(mounted.ctx.get());

    expect(xhrs[1].url).toContain('api.open-meteo.com/v1/forecast');
    expect(saved).toEqual({
      lat: 33.4,
      lon: -112,
      label: 'Phoenix, Arizona, United States',
      offset: 60,
      tz: 'America/Phoenix',
    });
    expect(mounted.query.value).toBe('Phoenix, Arizona, United States');
    expect(mounted.list.classList.contains('show')).toBe(false);
    // a prompt still showing after the pick that answers it reads as a page that ignored them
    expect(mounted.note.style.display).toBe('none');
    expect(mounted.unpicked.style.display).toBe('none');
  });

  /**
   * A place the geocoder gave no zone for only gets one from a second request. Saving in that gap
   * keeps a place with no zone, whose clock reads UTC and can never be re-read, so the prompt has
   * to be up until the zone actually lands. Typing hid it, so the tap has to put it back.
   */
  test('shows the prompt when the picked place has no zone yet', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112 },
    ] }));
    // the place row, since a timezone field lists America/Phoenix above it and picking that one
    // would answer the prompt outright
    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(mounted.note.style.display).toBe('block');
  });

  /**
   * The geocoder names each place's zone. Waiting on a second request for it meant a save straight
   * after the tap, or one made offline, stored no zone, and the second clock read UTC under the
   * city's name.
   */
  test('keeps the zone the geocoder named before the lookup answers', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'Tokyo');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Tokyo', country: 'Japan', latitude: 35.7, longitude: 139.7, timezone: 'Asia/Tokyo' },
    ] }));
    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result.tz).toBe('Asia/Tokyo');
    expect(result.offset).toBe(540);
    expect(mounted.note.style.display).toBe('none');
  });

  /**
   * The zone lookup is a forecast call to api.open-meteo.com. A field that takes no zone, such as a
   * weather location or a plugin's added place, never reads it, so the call only spent the wearer's
   * Open-Meteo allowance.
   */
  test('makes no zone lookup and fires change once on a field that takes no zone', () => {
    const mounted = mount();

    mounted.ctx.initialize();
    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112, timezone: 'America/Phoenix' },
    ] }));
    mounted.list.querySelector('.pf-loc-item').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = [xhrs.length, mounted.ctx.trigger.mock.calls.length, JSON.parse(mounted.hidden.value).lat];

    expect(result).toEqual([1, 1, 33.4]);
  });

  /** A slow lookup for the first city tapped must not write that city over the one picked after it. */
  test('ignores a zone lookup that answers after a newer pick', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'Springfield');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Springfield', admin1: 'Illinois', latitude: 39.8, longitude: -89.6 },
      { name: 'Springfield', admin1: 'Missouri', latitude: 37.2, longitude: -93.3 },
    ] }));
    const items = mounted.list.querySelectorAll('.pf-loc-item:not(.pf-loc-item-zone)');

    items[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    items[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    xhrs[2].respond(200, JSON.stringify({ utc_offset_seconds: -18000, timezone: 'America/Chicago' }));
    xhrs[1].respond(200, JSON.stringify({ utc_offset_seconds: -18000, timezone: 'America/Chicago' }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result.label).toBe('Springfield, Missouri');
  });

  /**
   * Typing clears the saved place, so a city typed and saved without a tap on the list saved as
   * nothing while the box still showed the name. The prompt is the only sign of that.
   */
  test('prompts to pick from the list while typed text is not a pick', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');

    expect(mounted.unpicked.style.display).toBe('block');
  });

  /**
   * A tap on the list fires no change of its own, so page code waiting on the row to fill in a name
   * from the pick would never hear it. The pick has to be saved by the time the row says so.
   */
  test('fires change once a place pick is saved', () => {
    const mounted = mount();
    const seen: string[] = [];

    mounted.ctx.trigger.mockImplementation(() => void seen.push(mounted.hidden.value));
    mounted.ctx.initialize();
    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112, timezone: 'America/Phoenix' },
    ] }));

    mounted.list.querySelector('.pf-loc-item').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const result = [mounted.ctx.trigger.mock.calls, seen.map((value) => JSON.parse(value).label)];

    expect(result).toEqual([[['change']], ['Phoenix, Arizona, United States']]);
  });

  /**
   * A place the geocoder names no zone for saves with no zone and a 0 offset at the tap. Page code that
   * read the pick then, and never heard the lookup, kept a place with no clock.
   */
  test('fires change again once the zone lookup writes the zone', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });
    const seen: string[] = [];

    mounted.ctx.trigger.mockImplementation(() => void seen.push(mounted.hidden.value));
    mounted.ctx.initialize();
    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112 },
    ] }));
    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    xhrs[1].respond(200, JSON.stringify({ utc_offset_seconds: -25200, timezone: 'America/Phoenix' }));
    const result = seen.map((value) => [JSON.parse(value).tz, JSON.parse(value).offset]);

    expect(result).toEqual([['', 0], ['America/Phoenix', -420]]);
  });

  /**
   * The change from the zone lookup runs page code. Fired inside the catch kept for an answer that is
   * not JSON, a handler that threw was swallowed with nothing said, so the page went on as if its own
   * code had run.
   */
  test('lets a change handler that throws on the zone lookup be heard', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();
    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112 },
    ] }));
    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    mounted.ctx.trigger.mockImplementation(() => {
      throw new Error('page handler');
    });

    const result = () => xhrs[1].respond(200, JSON.stringify({ utc_offset_seconds: -25200, timezone: 'America/Phoenix' }));

    expect(result).toThrow('page handler');
  });

  /** A lookup that only agrees with the pick tells page code nothing new, so the row stays at the one change from the tap. */
  test('stays quiet when the zone lookup changes nothing', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();
    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112, timezone: 'America/Phoenix' },
    ] }));
    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    xhrs[1].respond(200, JSON.stringify({ utc_offset_seconds: -25200, timezone: 'America/Phoenix' }));
    const result = mounted.ctx.trigger.mock.calls.length;

    expect(result).toBe(1);
  });

  /**
   * Typing clears the saved place, and page code still showing the old pick would add a place the row
   * no longer holds. Only the keystroke that clears it says so, so typing on stays quiet.
   */
  test('fires change once when typing clears a pick', () => {
    const mounted = mount();
    const seen: string[] = [];

    mounted.ctx.trigger.mockImplementation(() => void seen.push(mounted.hidden.value));
    mounted.ctx.initialize();
    mounted.hidden.value = JSON.stringify({ lat: 33.4, lon: -112, label: 'Phoenix' });

    type(mounted.query, 'Phoeni');
    type(mounted.query, 'Phoen');
    const result = seen;

    expect(result).toEqual(['']);
  });

  /**
   * Page code that empties the row after a pick, as an Add button does, sets it with no pick of its
   * own. A lookup still out then wrote the place back under an empty box and fired change, and the page
   * filled its name in again from the place it had just added.
   */
  test('writes nothing and stays quiet for a lookup answering after the row was emptied', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();
    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);
    xhrs[0].respond(200, JSON.stringify({ results: [
      { name: 'Phoenix', admin1: 'Arizona', country: 'United States', latitude: 33.4, longitude: -112 },
    ] }));
    mounted.list.querySelector('.pf-loc-item:not(.pf-loc-item-zone)').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    mounted.ctx.set('');

    xhrs[1].respond(200, JSON.stringify({ utc_offset_seconds: -25200, timezone: 'America/Phoenix' }));
    const result = [mounted.hidden.value, mounted.ctx.trigger.mock.calls.length];

    expect(result).toEqual(['', 1]);
  });

  /**
   * The change for a cleared pick runs page code, and a handler that throws stops the keystroke where
   * it fires. Fired before the search was set going, it left the list for what was typed never coming
   * up, so the search has to be waiting already when the row says so.
   */
  test('sets the search going before it fires change for a cleared pick', () => {
    const mounted = mount();
    const waiting: number[] = [];

    mounted.ctx.trigger.mockImplementation(() => void waiting.push(vi.getTimerCount()));
    mounted.ctx.initialize();
    mounted.hidden.value = JSON.stringify({ lat: 33.4, lon: -112, label: 'Phoenix' });

    type(mounted.query, 'Phoeni');
    const result = waiting;

    expect(result).toEqual([1]);
  });

  /** An emptied box is how a place gets cleared on purpose, so it saves as nothing without a prompt. */
  test('stays quiet when the box is emptied', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');
    type(mounted.query, '');

    expect(mounted.unpicked.style.display).toBe('none');
  });

  /** Rapid keystrokes must collapse into one request, not one per character that floods the geocoder. */
  test('coalesces rapid keystrokes into a single request', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Ph');
    vi.advanceTimersByTime(200);

    type(mounted.query, 'Pho');
    vi.advanceTimersByTime(300);

    expect(xhrs).toHaveLength(1);
    expect(xhrs[0].url).toContain('name=Pho');
  });

  /** A slower earlier request resolving last must not overwrite the latest query's suggestions, or the user persists the wrong city. */
  test('ignores a stale response that resolves after a newer query', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Pho');
    vi.advanceTimersByTime(300);

    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);

    // the newer "Phoenix" request resolves first then the stale "Pho" one lands
    xhrs[1].respond(200, JSON.stringify({ results: [{ name: 'Phoenix', latitude: 1, longitude: 2 }] }));
    xhrs[0].respond(200, JSON.stringify({ results: [{ name: 'Phonsavan', latitude: 3, longitude: 4 }] }));

    const items = mounted.list.querySelectorAll('.pf-loc-item');

    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Phoenix');
  });

  /** A network failure must hide the list rather than leave a stale dropdown or throw. */
  test('hides the list when the geocoder request errors', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);

    const fail = () => xhrs[0].fail();

    expect(fail).not.toThrow();
    expect(mounted.list.classList.contains('show')).toBe(false);
  });

  /** Clicking outside the component must dismiss the dropdown, else a stale suggestion list lingers over the rest of the config webview. */
  test('dismisses the dropdown when clicking outside the component', () => {
    const mounted = mount();

    mounted.ctx.initialize();

    type(mounted.query, 'Phoenix');
    vi.advanceTimersByTime(300);

    xhrs[0].respond(200, JSON.stringify({ results: [{ name: 'Phoenix', latitude: 1, longitude: 2 }] }));

    expect(mounted.list.classList.contains('show')).toBe(true);

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(mounted.list.classList.contains('show')).toBe(false);
  });
});

/**
 * Zone rows on a timezone field.
 *
 * The geocoder only knows populated places, so before these rows existed there was no way to pick
 * UTC at all. The cases worth pinning are the ones a reader cannot check by eye: which words reach
 * UTC, the inverted sign on the Etc zones, and that none of this leaks into the weather location
 * field or takes the city search away.
 */
describe('zone search', () => {
  let xhrs: ReturnType<typeof installFakeXhr>;

  beforeEach(() => {
    vi.useFakeTimers();
    xhrs = installFakeXhr();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** The rows a query put up, as the text of each one. */
  function zoneRows(mounted: ReturnType<typeof mount>): string[] {
    const items = mounted.list.querySelectorAll('.pf-loc-item-zone');

    return Array.prototype.map.call(items, (item: HTMLElement) => item.firstChild.textContent) as string[];
  }

  /** The word the user asked for. Zulu is not a zone name, so nothing would match it on its own. */
  test('offers UTC for a query of zulu', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'zulu');

    const result = zoneRows(mounted);

    expect(result[0]).toBe('UTC');
  });

  /**
   * No city is called UTC, so without this row the watch can never show it, and a config page opened
   * offline still has to reach it. A zone that saved no tz would be stuck on today's offset. Page code
   * reading the row has to hear a zone pick the same way as a place.
   */
  test('persists the zone and its label and fires change on picking UTC, with no request', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'utc');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result).toEqual({ label: 'UTC', offset: 0, tz: 'UTC', fixed: false });
    expect(mounted.ctx.trigger.mock.calls).toEqual([['change']]);
    expect(xhrs).toHaveLength(0);
  });

  /**
   * The zone's wall clock and "now" have to come from one reading. Read twice across a minute
   * rollover, Berlin's hint came out as UTC+00:59 and stayed that way for the life of the page.
   */
  test('reads the clock once for a zone hint across a minute rollover', () => {
    // the last millisecond of a minute on a January morning, when Berlin is UTC+01:00. any
    // second read of the clock lands a millisecond on, in the next minute
    const lastMs = Date.UTC(2026, 0, 15, 11, 59, 59, 999);

    vi.setSystemTime(lastMs);
    const now = vi.spyOn(Date, 'now').mockReturnValue(lastMs + 1);
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'berlin');
    const row = mounted.list.querySelector('.pf-loc-item-zone');

    expect(row.textContent).toBe('Europe/BerlinUTC+01:00');
    now.mockRestore();
  });

  /**
   * The picker runs inside Clay's webview and cannot import, so it keeps its own copy of the offset
   * maths in ts/pkjs/timezone.ts. The two must agree, or the hint beside a zone says one time and
   * the watch shows another. Each zone here is one a simpler sum gets wrong.
   */
  test.each([
    ['berlin', 'Europe/Berlin', SUMMER],
    ['adelaide', 'Australia/Adelaide', WINTER],
    ['chatham', 'Pacific/Chatham', WINTER],
    ['st johns', 'America/St_Johns', SUMMER],
  ])('agrees with the phone on the offset for %s (%s) at %d', (query, zone, moment) => {
    vi.setSystemTime(moment as number);

    const result = hintFor(query as string, zone as string);

    expect(result).toBe(utcText(offsetMinutes(zone as string, moment as number) as number));
  });

  /**
   * A zone tapped inside the 300 ms debounce still had a search queued behind it. The search
   * reopened the list over the picked row, and a stray tap there overwrote the pick.
   */
  test('keeps the list shut when a zone is tapped before the search runs', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'utc');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    vi.advanceTimersByTime(300);

    expect(xhrs).toHaveLength(0);
    expect(mounted.list.classList.contains('show')).toBe(false);
  });

  /** The same reopening from a geocoder answer that lands after the zone was already tapped. */
  test('keeps the list shut when the geocoder answers after a zone is tapped', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'utc');
    vi.advanceTimersByTime(300);
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    xhrs[0].respond(200, JSON.stringify({ results: [{ name: 'Utcubamba', latitude: 1, longitude: 2 }] }));

    expect(mounted.list.classList.contains('show')).toBe(false);
    expect(mounted.list.children).toHaveLength(0);
  });

  /**
   * Etc zone names run the sign the other way round, so UTC+5 is Etc/GMT-5. Getting it backwards
   * puts the alternate clock ten hours out and looks like a plausible zone name either way. Showing
   * that name on the row read as UTC-5, so the row shows the UTC label and the right one looks right.
   */
  test('shows a whole hour offset as its UTC label and stores the Etc zone with the sign inverted', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'utc+5');
    const row = mounted.list.querySelector('.pf-loc-item-zone');
    const shown = row.textContent;

    row.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(shown).toBe('UTC+05:00');
    expect(result).toEqual({ label: 'UTC+05:00', offset: 300, tz: 'Etc/GMT-5', fixed: false });
  });

  /** West of UTC flips it the other way, and a reversed pair here is the same ten hour error. */
  test('stores a western whole hour offset as an Etc zone too', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'gmt-8');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result).toEqual({ label: 'UTC-08:00', offset: -480, tz: 'Etc/GMT+8', fixed: false });
  });

  /** There is no Etc zone for a half hour, so the minutes stand alone and fixed says that is meant. */
  test('stores a half hour offset as minutes with no zone', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'utc+5:30');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result).toEqual({ label: 'UTC+05:30', offset: 330, tz: '', fixed: true });
  });

  /** Picking a zone by name has to reach the watch as a word that fits, not as Australia/Adelaide. */
  test('labels a named zone with the city on the end of it', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'adelaide');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result.tz).toBe('Australia/Adelaide');
    expect(result.label).toBe('Adelaide');
  });

  /** The page marks a picker as a time zone, so a key that only looks like one gets a plain place search. */
  test('offers no zones on a field not marked timeZone even when its key names one', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1' });

    mounted.ctx.initialize();

    type(mounted.query, 'utc');

    const result = zoneRows(mounted);

    expect(result).toHaveLength(0);
  });

  /**
   * A face's own settings page saves a zone pick through the phone's place search, and the phone and the
   * watch read it back the same way whichever page saved it. A pick that saved another shape there would
   * leave a clock the Clay page set and one the face's page set disagreeing.
   */
  test('saves a zone pick the same as the place search the phone runs for a face page', () => {
    vi.setSystemTime(SUMMER);
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();
    type(mounted.query, 'Europe/London');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = mounted.hidden.value;

    expect(result).toBe(zoneChoices('Europe/London', SUMMER)[0].value);
  });

  /**
   * Clay writes initialize into its webview as source text, where no import reaches. A set-up that named
   * anything outside the text it writes out would throw there on the first keystroke, while every spec
   * calling it here still passed.
   */
  test('runs from the source Clay writes into the page, with nothing else in reach', () => {
    const fromSource = new Function('return (' + String(component.initialize) + ');')() as () => void;
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    fromSource.call(mounted.ctx);
    type(mounted.query, 'utc+5:30');
    mounted.list.querySelector('.pf-loc-item-zone').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const result = JSON.parse(mounted.hidden.value);

    expect(result).toEqual({ label: 'UTC+05:30', offset: 330, tz: '', fixed: true });
  });

  /** Offline is the normal way to open the config page, and UTC needs nothing from the network. */
  test('keeps the zone rows up when the geocoder request errors', () => {
    const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

    mounted.ctx.initialize();

    type(mounted.query, 'utc');
    vi.advanceTimersByTime(300);
    xhrs[0].fail();

    const result = zoneRows(mounted);

    expect(result[0]).toBe('UTC');
    expect(mounted.list.classList.contains('show')).toBe(true);
  });
});

/**
 * Live geocoding check against the real Open-Meteo geocoding API (no key).
 *
 * Opt-in via RUN_LIVE_WEATHER=1. Catches the upstream dropping the fields the
 * dropdown reads.
 */
describe.skipIf(process.env.RUN_LIVE_WEATHER !== '1')('live geocoding', () => {
  /**
   * Mirrors the url initialize() builds.
   *
   * Hit directly to assert the result shape.
   */
  const geocode = (query: string) => new Promise<{ results?: Array<Record<string, unknown>> }>((resolve) => {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?name=' +
      encodeURIComponent(query) + '&count=5&language=en&format=json';

    fetchRequest(url, (err, body) => resolve(err ? null : JSON.parse(body)));
  });

  /** The dropdown renders name and stores latitude, longitude, and zone. Upstream dropping them blanks the suggestions, saves no coords, or saves a city clock as UTC. */
  test('returns results carrying the fields the dropdown reads', async () => {
    const data = await geocode('Phoenix');

    expect(Array.isArray(data && data.results)).toBe(true);

    const top = data.results[0];

    expect(typeof top.name).toBe('string');
    expect(typeof top.latitude).toBe('number');
    expect(typeof top.longitude).toBe('number');
    expect(typeof top.timezone).toBe('string');
  });
});

/** Minutes ahead of UTC the way the picker writes them, so the two copies are compared as text. */
function utcText(minutes: number): string {
  const away = Math.abs(minutes);
  const hours = String(Math.floor(away / 60)).padStart(2, '0');
  const rest = String(away % 60).padStart(2, '0');

  return 'UTC' + (minutes < 0 ? '-' : '+') + hours + ':' + rest;
}

/** Mid January and mid July at noon UTC, so every zone is read once each side of daylight saving. */
const WINTER = Date.UTC(2026, 0, 15, 12, 0);
const SUMMER = Date.UTC(2026, 6, 15, 12, 0);

/** Types a query into a fresh time zone picker and reads the offset hint beside the named zone. */
function hintFor(query: string, zone: string): string {
  const mounted = mount({ messageKey: 'CLOCK_TIMEZONE_1', timeZone: true });

  mounted.ctx.initialize();
  type(mounted.query, query);

  const rows = Array.from(mounted.list.querySelectorAll('.pf-loc-item-zone'));
  const row = rows.find((item) => (item.textContent || '').indexOf(zone) === 0);

  return (row && row.querySelector('.pf-loc-hint') && (row.querySelector('.pf-loc-hint') as HTMLElement).textContent) || '';
}
