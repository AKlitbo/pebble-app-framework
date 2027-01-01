/**
 * OpenWeatherMap readings for a plugin app, with the wearer's own API key.
 *
 * Takes resolved coordinates only, so this module never geocodes.
 */

import util from '../util';
import type { RequestFn, WeatherCoords } from '../util';
import { fetchPairedReading } from './paired-reading';
import type { ProviderCurrent } from './paired-reading';
import type { SendHook } from '../../pkjs/request';
import { readingStatus, valueOrGap } from '../reading';
import type { ReadingCondition, ReadingResult, ReadingStatus } from '../reading';

const OWM_WEATHER_API = 'https://api.openweathermap.org/data/2.5/weather';

interface OwmMain { temp?: number; humidity?: number; feels_like?: number; pressure?: number }
interface OwmWind { speed?: number | null; deg?: number }
interface OwmSys { sunrise?: number; sunset?: number }

/** The subset of an OpenWeatherMap current-weather response this provider reads. */
interface OwmResponse {
  cod?: number | string;
  message?: string;
  name?: string;
  timezone?: number;
  dt?: number;
  main?: OwmMain;
  weather?: Array<{ id?: number; icon?: string; main?: string }>;
  wind?: OwmWind;
  sys?: OwmSys;
}

/**
 * The nearest WMO weather code for each condition id OpenWeatherMap publishes, from the codes
 * Open-Meteo uses.
 *
 * The sky token comes from OpenWeatherMap's group name, so every rain id reads as `RAIN` and every
 * snow id as `SNOW`. Each code here keeps to the token its group name gives, so a shower reads as rain
 * of the same strength, freezing rain as light rain, sleet as snow grains, and scattered cloud as
 * overcast. Dust, sand, and ash have no token, so they take fog, the nearest sky that hides the view,
 * and a reading takes fog's token with it. Squalls and tornadoes have no code near them, so they have
 * none and stay `UNKNOWN`.
 */
export const OWM_WMO: Record<number, number> = {
  200: 95, 201: 95, 202: 95, 210: 95, 211: 95, 212: 95, 221: 95, 230: 95, 231: 95, 232: 95,
  300: 51, 301: 53, 302: 55, 310: 51, 311: 53, 312: 55, 313: 53, 314: 55, 321: 53,
  500: 61, 501: 63, 502: 65, 503: 65, 504: 65, 511: 61, 520: 61, 521: 63, 522: 65, 531: 63,
  600: 71, 601: 73, 602: 75, 611: 77, 612: 77, 613: 77, 615: 71, 616: 73, 620: 71, 621: 73, 622: 75,
  701: 45, 711: 45, 721: 45, 731: 45, 741: 45, 751: 45, 761: 45, 762: 45,
  800: 0, 801: 1, 802: 3, 803: 3, 804: 3,
};

/** What one place costs against OpenWeatherMap's limits in `fetchReading`, one call. */
export const READING_WEIGHT = 1;

/**
 * The sky from OpenWeatherMap's first weather entry, as the token its group name gives. Where the group
 * name has no token but the id has a WMO code, the token is the code's, so the two never name different
 * skies.
 */
function owmCondition(weather: { id?: number; icon?: string; main?: string }): ReadingCondition {
  const icon = weather.icon || '';
  let cond = weather.main || '';

  // the Clouds group splits by its icon, partly cloudy for 02 and cloudy for 03 and 04
  if (String(cond).toLowerCase() === 'clouds') {
    cond = icon.slice(0, 2) === '02' ? 'PCLDY' : 'CLDY';
  }

  const wmo = typeof weather.id === 'number' && Object.prototype.hasOwnProperty.call(OWM_WMO, weather.id) ? OWM_WMO[weather.id] : null;

  const token = util.applyNight(cond, true);

  return { token: token === 'UNKNOWN' && wmo !== null ? util.wmoToCondition(wmo) : token, wmo, isDay: icon ? !icon.endsWith('n') : null };
}

/**
 * Reads an OpenWeatherMap answer, or its error, into a place's current values.
 *
 * A 429 is `RATE LIMIT` whatever the body says, and a 401 is `INVALID KEY`, with a body or without.
 * Otherwise the answer's own `cod` decides, and a failed request whose body carries no `cod` is
 * `NET ERROR`. Wind comes in m/s and leaves in km/h, and OpenWeatherMap's free call has no UV or dew
 * point, so both come from Open-Meteo.
 */
function parseOwmCurrent(err: string | null, json: OwmResponse | null): ProviderCurrent | ReadingStatus {
  if (err === 'http 429') {
    return readingStatus('Rate Limit');
  }

  if (!json) {
    return readingStatus(err === 'http 401' ? 'Invalid Key' : err ? 'NET ERROR' : 'BAD WX DATA');
  }

  const cod = Number(json.cod);

  if (Number.isFinite(cod) && cod !== 200) {
    console.log('owm api error:', json.message);
    return readingStatus(cod === 401 ? 'Invalid Key' : cod === 429 ? 'Rate Limit' : 'API Error');
  }

  // a server error page in JSON with no cod of its own is a failed request, not an empty reading
  if (err && !Number.isFinite(cod)) {
    return readingStatus('NET ERROR');
  }

  const temperature = valueOrGap(json.main?.temp);

  if (!json.main || !json.weather || !json.weather.length || temperature === null) {
    return readingStatus('No Wx Data');
  }

  const speed = valueOrGap(json.wind?.speed);

  return {
    time: valueOrGap(json.dt),
    utcOffset: valueOrGap(json.timezone),
    temperature,
    feelsLike: valueOrGap(json.main.feels_like),
    condition: owmCondition(json.weather[0]),
    humidity: valueOrGap(json.main.humidity),
    windSpeed: speed === null ? null : speed * 3.6,
    windDirection: valueOrGap(json.wind?.deg),
    uvIndex: null,
    pressure: valueOrGap(json.main.pressure),
    dewPoint: null,
  };
}

/**
 * Fetches a reading for several places from OpenWeatherMap, with the series, the offset, the sun
 * times, the UV, and the dew point from one batched Open-Meteo request.
 *
 * It asks in metric units whatever the wearer's, since a reading keeps °C and km/h.
 *
 * @param places Each place's coordinates, in the order the readings come back.
 * @param key The wearer's OpenWeatherMap key.
 * @param request The function that performs the actual network request.
 * @param done Called once with a reading or a status for each place, in the order asked.
 * @param onSend Hears each request go out, so a plugin can stamp it then, as `fetchPairedReading` says.
 */
export function fetchReading(places: Array<WeatherCoords | null | undefined>, key: string, request: RequestFn, done: (results: ReadingResult[]) => void, onSend?: SendHook): void {
  fetchPairedReading<OwmResponse>({
    source: 'owm',
    urlFor: (coords, apiKey) => `${OWM_WEATHER_API}?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${encodeURIComponent(apiKey)}`,
    parse: parseOwmCurrent,
  }, places, key, request, done, onSend);
}

export default { fetchReading };
