/**
 * Specs for the place search a face's own settings page asks the phone for.
 *
 * The value each choice carries is what a locationsearch row saves, and the weather and the second
 * clocks read it back later, so its shape is worth pinning. So is the zone, which a time zone field
 * reads its offset off on every send.
 */

import { describe, test, expect } from 'vitest';
import { placeChoices, searchPlaces } from './place-search';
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
