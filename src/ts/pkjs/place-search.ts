/**
 * The place search a face's own settings page asks the phone for.
 *
 * The page makes no requests of its own, so the phone asks Open-Meteo's geocoder, the same one the Clay
 * locationsearch row asks, and hands back each place with the value that row saves for it. The phone
 * code already reaches open-meteo.com for a face with a picker, since the build lists it in the face's
 * permissions. A time zone field also offers the zone names, UTC, and typed offsets the Clay row
 * matches, from the same `zone-search.ts`.
 */

import { LOCATION_GEOCODER_HOST, LOCATION_ZONE_HOST } from '../clay/location-hosts';
import { zoneSearch } from '../clay/zone-search';
import { intlUsable } from './intl-usable';
import { safeParse } from './request';
import type { RequestFn } from './request';
import timezone from './timezone';
import type { PlaceChoice } from './settings-host';

/** How many places a search offers, the same as the Clay row. */
export const PLACE_SEARCH_COUNT = 5;

/**
 * How long a time zone field's search waits on the places before it offers its zones alone, in
 * milliseconds. The zones need nothing from the network, and a stalled connection would otherwise hold
 * UTC back for as long as the request takes to give up. A slower answer loses its places, which
 * searching again brings back.
 */
export const PLACE_SEARCH_ZONE_WAIT_MS = 5000;

/** One place in the geocoder's answer, with only the fields the search reads. */
interface GeoPlace {
  name?: unknown;
  admin1?: unknown;
  country?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  timezone?: unknown;
}

/** The place's name, region, and country joined into one label, leaving out any it lacks. */
function labelFor(place: GeoPlace): string {
  return [place.name, place.admin1, place.country].filter((part) => typeof part === 'string' && part).join(', ');
}

/**
 * Turns the geocoder's answer into the choices a location search offers. A place with no coordinates
 * is left out, since the watch could do nothing with it.
 *
 * @param body The geocoder's answer as text.
 * @param nowMs The moment to read each place's zone offset at.
 * @return The choices, each with the JSON a locationsearch row saves.
 */
export function placeChoices(body: string, nowMs: number): PlaceChoice[] {
  const data = safeParse(body) as { results?: unknown } | null;
  const results = data && Array.isArray(data.results) ? (data.results as GeoPlace[]) : [];

  return results
    .filter((place) => typeof place.latitude === 'number' && typeof place.longitude === 'number')
    .map((place) => {
      const zone = typeof place.timezone === 'string' ? place.timezone : '';
      const label = labelFor(place);

      return {
        label,
        value: JSON.stringify({ lat: place.latitude, lon: place.longitude, label, offset: zone ? timezone.offsetMinutes(zone, nowMs) || 0 : 0, tz: zone }),
      };
    });
}

/**
 * The zone rows a time zone field offers for what was typed, each with the value the Clay row saves
 * for it.
 *
 * A zone row shows its full name with its offset now, such as Europe/London (UTC+01:00), and a typed
 * offset or UTC shows its UTC label alone, the same words the Clay row puts on the row. The zone list
 * comes from the same locale data a formatter needs, so a runtime that cannot build one, such as the
 * emulator's, offers UTC and typed offsets only.
 *
 * @param text What the wearer typed.
 * @param nowMs The moment to read each zone's offset at.
 * @return The zone choices, likeliest first and five at most.
 */
export function zoneChoices(text: string, nowMs: number): PlaceChoice[] {
  const zones = zoneSearch((zone) => timezone.offsetMinutes(zone, nowMs) || 0, intlUsable());

  return zones.matches(text).map((choice) => {
    const row = zones.rowText(choice);

    return { label: row.hint ? `${row.name} (${row.hint})` : row.name, value: zones.value(choice) };
  });
}

/**
 * Fills in the zone of a place the geocoder named none for, from Open-Meteo's forecast call, the way the
 * Clay row looks it up. A lookup that fails leaves the place as it was, with no zone.
 */
function withZone(choice: PlaceChoice, request: RequestFn, nowMs: number): Promise<PlaceChoice> {
  const place = safeParse(choice.value) as { lat: number; lon: number; label: string; tz: string } | null;

  if (!place || place.tz) {
    return Promise.resolve(choice);
  }

  const url = `https://${LOCATION_ZONE_HOST}/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&timezone=auto`;

  return new Promise((resolve) => {
    request(url, (error, body) => {
      const data = !error && typeof body === 'string' ? (safeParse(body) as { timezone?: unknown; utc_offset_seconds?: unknown } | null) : null;
      const zone = data && typeof data.timezone === 'string' ? data.timezone : '';

      if (!zone) {
        resolve(choice);
        return;
      }

      const offset = timezone.offsetMinutes(zone, nowMs) ?? (typeof data?.utc_offset_seconds === 'number' ? Math.round(data.utc_offset_seconds / 60) : 0);

      resolve({ label: choice.label, value: JSON.stringify({ lat: place.lat, lon: place.lon, label: place.label, offset, tz: zone }) });
    });
  });
}

/**
 * Searches Open-Meteo's geocoder for what the wearer typed.
 *
 * A search shorter than two letters offers nothing, and one that fails offers nothing rather than an
 * error, the way the Clay row shows an empty list. A time zone field offers the matching zones first and
 * the places after them, the order the Clay row lists them in, and keeps the zones when the geocoder
 * fails, since UTC needs nothing from the network. When there are zones to offer, the places get
 * `PLACE_SEARCH_ZONE_WAIT_MS` to arrive before the zones go out alone. A place the geocoder named no
 * zone for gets its zone from the forecast call before it is offered, since a clock with no zone reads
 * UTC.
 *
 * @param text What the wearer typed.
 * @param timeZone Whether the search is for a time zone field, which offers zones too and needs every
 * place's zone.
 * @param request The GET every fetch goes through.
 * @param nowMs The moment to read each place's zone offset at.
 * @return The zones and places to offer.
 */
export function searchPlaces(text: string, timeZone: boolean, request: RequestFn, nowMs: number): Promise<PlaceChoice[]> {
  const wanted = text.trim();

  if (wanted.length < 2) {
    return Promise.resolve([]);
  }

  const url = `https://${LOCATION_GEOCODER_HOST}/v1/search?name=${encodeURIComponent(wanted)}&count=${PLACE_SEARCH_COUNT}&language=en&format=json`;
  const found = new Promise<PlaceChoice[]>((resolve) => {
    request(url, (error, body) => {
      resolve(error || typeof body !== 'string' ? [] : placeChoices(body, nowMs));
    });
  });

  if (!timeZone) {
    return found;
  }

  const zones = zoneChoices(wanted, nowMs);
  const places = found.then((choices) => Promise.all(choices.map((choice) => withZone(choice, request, nowMs))));

  if (!zones.length) {
    return places;
  }

  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(zones), PLACE_SEARCH_ZONE_WAIT_MS);

    places.then((list) => {
      clearTimeout(timer);
      resolve(zones.concat(list));
    });
  });
}

export default { searchPlaces, placeChoices, zoneChoices, PLACE_SEARCH_COUNT, PLACE_SEARCH_ZONE_WAIT_MS };
