/**
 * Specs for the place search a face's own settings page asks the phone for.
 *
 * The value each choice carries is what a locationsearch row saves, and the weather and the second
 * clocks read it back later, so its shape is worth pinning. So is the zone, which a time zone field
 * reads its offset off on every send. A time zone field also has to find zones by name, UTC, and typed
 * offsets, which the geocoder knows nothing of, or the wearer cannot set a clock to UTC at all.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { PLACE_SEARCH_ZONE_WAIT_MS, placeChoices, searchPlaces } from './place-search';
import type { RequestFn } from './request';

/** A Wednesday in July, when London is an hour ahead of UTC. */
const SUMMER = Date.UTC(2026, 6, 1, 12, 0);

describe('placeChoices', () => {
  /** A choice in another shape would save a place the weather and the clocks cannot read back. */
  test('saves each place the way the Clay row saves it, with the zone and its offset', () => {
    const body = JSON.stringify({ results: [{ name: 'London', admin1: 'England', country: 'United Kingdom', latitude: 51.5, longitude: -0.13, timezone: 'Europe/London' }] });

    const result = placeChoices(body, SUMMER);

    expect(result).toEqual([{ label: 'London, England, United Kingdom', value: '{"lat":51.5,"lon":-0.13,"label":"London, England, United Kingdom","offset":60,"tz":"Europe/London"}' }]);
  });

  /** A place with no coordinates would save a location the weather can never fetch for. */
  test('leaves out a place with no coordinates', () => {
    const body = JSON.stringify({ results: [{ name: 'Nowhere' }] });

    const result = placeChoices(body, SUMMER);

    expect(result).toEqual([]);
  });
});

describe('searchPlaces', () => {
  /** One letter matches half the world and would spend a request on every keystroke. */
  test('makes no request for a search under two letters', async () => {
    const urls: string[] = [];
    const request: RequestFn = (url, callback) => {
      urls.push(url);
      callback(null, '{}');
    };

    const result = await searchPlaces('L', false, request, SUMMER);

    expect(result).toEqual([]);
    expect(urls).toEqual([]);
  });

  /** Offline is a normal way to open the page, and the search has to show nothing rather than fail the page. */
  test('offers nothing when the request fails', async () => {
    const request: RequestFn = (_url, callback) => callback('timeout');

    const result = await searchPlaces('London', false, request, SUMMER);

    expect(result).toEqual([]);
  });

  /** A clock set to a place with no zone reads UTC, so a time zone field looks the zone up the way the Clay row does. */
  test('looks up the zone of a place the geocoder named none for on a time zone field', async () => {
    const request: RequestFn = (url, callback) => {
      callback(null, url.includes('/v1/search') ? JSON.stringify({ results: [{ name: 'Smalltown', latitude: 51.5, longitude: -0.13 }] }) : JSON.stringify({ timezone: 'Europe/London' }));
    };

    const result = await searchPlaces('Smalltown', true, request, SUMMER);

    expect(result).toEqual([{ label: 'Smalltown', value: '{"lat":51.5,"lon":-0.13,"label":"Smalltown","offset":60,"tz":"Europe/London"}' }]);
  });
});

describe('zones on a time zone field', () => {
  /** A geocoder that knows nothing of the query, which is what it answers for a zone name or an offset. */
  const nothingFound: RequestFn = (_url, callback) => callback(null, JSON.stringify({}));

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  /** The geocoder finds no city called Europe/London, so without the zone rows a zone name finds nothing. */
  test('finds a zone typed by its full name', async () => {
    const result = await searchPlaces('Europe/London', true, nothingFound, SUMMER);

    expect(result[0]).toEqual({ label: 'Europe/London (UTC+01:00)', value: '{"label":"London","offset":60,"tz":"Europe/London","fixed":false}' });
  });

  /** A half hour offset has no zone behind it, so it saves the minutes alone and says that is meant. */
  test('finds a typed offset', async () => {
    const result = await searchPlaces('UTC+05:30', true, nothingFound, SUMMER);

    expect(result).toEqual([{ label: 'UTC+05:30', value: '{"label":"UTC+05:30","offset":330,"tz":"","fixed":true}' }]);
  });

  /** No city is called UTC, so this row is the only way a second clock can show it. */
  test('finds UTC', async () => {
    const result = await searchPlaces('UTC', true, nothingFound, SUMMER);

    expect(result[0]).toEqual({ label: 'UTC', value: '{"label":"UTC","offset":0,"tz":"UTC","fixed":false}' });
  });

  /** The zone rows go on top of the places, so a city search on a time zone field must still offer the city. */
  test('still offers the city after the zones', async () => {
    const request: RequestFn = (_url, callback) => {
      callback(null, JSON.stringify({ results: [{ name: 'London', admin1: 'England', country: 'United Kingdom', latitude: 51.5, longitude: -0.13, timezone: 'Europe/London' }] }));
    };

    const result = await searchPlaces('London', true, request, SUMMER);

    expect(result[0].label).toBe('Europe/London (UTC+01:00)');
    expect(result[result.length - 1]).toEqual({ label: 'London, England, United Kingdom', value: '{"lat":51.5,"lon":-0.13,"label":"London, England, United Kingdom","offset":60,"tz":"Europe/London"}' });
  });

  /** Offline is a normal way to open the page, and UTC needs nothing from the network. */
  test('keeps the zones when the geocoder fails', async () => {
    const request: RequestFn = (_url, callback) => callback('timeout');

    const result = await searchPlaces('UTC', true, request, SUMMER);

    expect(result[0].label).toBe('UTC');
  });

  /**
   * The zones need nothing from the network, so a stalled connection must not hold UTC back for as long
   * as the request takes to give up, which the Clay row never does.
   */
  test('offers the zones alone once the places take too long', async () => {
    vi.useFakeTimers();

    const stalled: RequestFn = () => {};

    const search = searchPlaces('UTC', true, stalled, SUMMER);

    vi.advanceTimersByTime(PLACE_SEARCH_ZONE_WAIT_MS);

    const result = await search;

    expect(result).toEqual([{ label: 'UTC', value: '{"label":"UTC","offset":0,"tz":"UTC","fixed":false}' }]);
  });

  /** The weather location wants a real place with coordinates, and a row like UTC has none. */
  test('offers no zones on a field that is not a time zone', async () => {
    const result = await searchPlaces('UTC', false, nothingFound, SUMMER);

    expect(result).toEqual([]);
  });

  /**
   * The zone list comes from the locale data a formatter needs, and the emulator's runtime dies outright
   * rather than throwing when a formatter is built without it. So where the check says there is none,
   * the search lists no zones and still offers a typed offset, which needs no locale data.
   */
  test('lists no zones where the runtime cannot build a formatter', async () => {
    vi.spyOn(Intl.DateTimeFormat, 'supportedLocalesOf').mockReturnValue([]);
    const lister = vi.spyOn(Intl as unknown as { supportedValuesOf(key: string): string[] }, 'supportedValuesOf');

    const result = await searchPlaces('UTC+05:30', true, nothingFound, SUMMER);

    expect(result.map((choice) => choice.label)).toEqual(['UTC+05:30']);
    expect(lister).not.toHaveBeenCalled();
  });
});
