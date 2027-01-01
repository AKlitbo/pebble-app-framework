/**
 * WeatherAPI.com readings for a plugin app, with the wearer's own API key.
 *
 * Takes coordinates only, sent as a "lat,lon" query, so this module never geocodes.
 */

import util from '../util';
import type { RequestFn, WeatherCoords } from '../util';
import { fetchPairedReading } from './paired-reading';
import type { ProviderCurrent } from './paired-reading';
import type { SendHook } from '../../pkjs/request';
import { readingStatus, valueOrGap } from '../reading';
import type { ReadingCondition, ReadingResult, ReadingStatus } from '../reading';

const WEATHER_API_URL = 'https://api.weatherapi.com/v1/forecast.json';

// WeatherAPI's numeric condition.code is stable across locales unlike the text
// which is localized. map it to our tokens directly and an unlisted code falls back
// to text aliasing via shorten(). codes come from WeatherAPI's published list
const WEATHERAPI_CODE: Record<number, string> = {
  1000: 'CLEAR',
  1003: 'PCLDY',
  1006: 'CLDY', 1009: 'CLDY',
  1030: 'FOGGY', 1135: 'FOGGY', 1147: 'FOGGY',
  1063: 'RAIN', 1180: 'RAIN', 1183: 'RAIN', 1186: 'RAIN', 1189: 'RAIN', 1192: 'RAIN', 1195: 'RAIN',
  1240: 'SHWR', 1243: 'SHWR', 1246: 'SHWR',
  1150: 'DRZL', 1153: 'DRZL',
  1072: 'FZDZ', 1168: 'FZDZ', 1171: 'FZDZ',
  1066: 'SNOW', 1210: 'SNOW', 1213: 'SNOW', 1216: 'SNOW', 1219: 'SNOW', 1222: 'SNOW', 1225: 'SNOW',
  1114: 'SNOW', 1117: 'SNOW',
  1255: 'SNSH', 1258: 'SNSH',
  1069: 'FZRN', 1198: 'FZRN', 1201: 'FZRN', 1204: 'FZRN', 1207: 'FZRN', 1249: 'FZRN', 1252: 'FZRN',
  1237: 'FZRN', 1261: 'FZRN', 1264: 'FZRN',
  1087: 'STRM', 1273: 'STRM', 1276: 'STRM', 1279: 'STRM', 1282: 'STRM',
};

/**
 * The nearest WMO weather code for each condition code WeatherAPI publishes, from the codes
 * Open-Meteo uses.
 *
 * Each code keeps to the token `WEATHERAPI_CODE` gives, so sleet and ice pellets read as freezing rain
 * and snow with thunder as a thunderstorm. Haze, smoke, dust, sand, and smog take fog, the nearest sky
 * that hides the view. The face has no token for most of those, so a reading takes fog's token with
 * the code.
 */
export const WEATHERAPI_WMO: Record<number, number> = {
  1000: 0, 1003: 2, 1006: 3, 1009: 3,
  1012: 45, 1015: 45, 1018: 45, 1021: 45, 1024: 45, 1027: 45, 1030: 45, 1033: 45, 1036: 45, 1039: 45, 1042: 45, 1045: 45, 1048: 45,
  1135: 45, 1147: 48,
  1063: 61, 1180: 61, 1183: 61, 1186: 63, 1189: 63, 1192: 65, 1195: 65,
  1240: 80, 1243: 81, 1246: 82,
  1150: 51, 1153: 51,
  1072: 56, 1168: 56, 1171: 57,
  1066: 71, 1210: 71, 1213: 71, 1216: 73, 1219: 73, 1222: 75, 1225: 75, 1114: 73, 1117: 75,
  1255: 85, 1258: 86,
  1069: 66, 1198: 66, 1201: 67, 1204: 66, 1207: 67, 1249: 66, 1252: 67, 1237: 66, 1261: 66, 1264: 67,
  1087: 95, 1273: 95, 1276: 95, 1279: 95, 1282: 95,
};

/** The subset of a WeatherAPI forecast.json response this provider reads. */
export interface WeatherApiResponse {
  error?: { message?: string; code?: number };
  location?: { name?: string; lat?: number; lon?: number; localtime?: string; localtime_epoch?: number };
  current?: {
    last_updated_epoch?: number;
    condition?: { code?: number; text?: string };
    temp_f?: number; temp_c?: number; is_day?: number;
    humidity?: number; wind_kph?: number; wind_degree?: number; wind_dir?: string; uv?: number;
    feelslike_f?: number; feelslike_c?: number; pressure_mb?: number;
    dewpoint_f?: number; dewpoint_c?: number;
  };
}

/**
 * The status word for a WeatherAPI error body. 1006 is a place it cannot find, 1002, 2006, and 2008 are
 * forms of an invalid or disabled key, and 2007 is the key's monthly quota used up, which another try
 * seconds later only spends more of.
 *
 * @param error The error object the answer carries.
 * @return The status word, such as `Invalid Key`.
 */
function errorWord(error: { code?: number | string; message?: string }): string {
  console.log('weatherapi error:', error.message);

  const code = Number(error.code);

  if (code === 1006) {
    return 'Loc Not Found';
  }

  if ([1002, 2006, 2008].includes(code)) {
    return 'Invalid Key';
  }

  return code === 2007 ? 'Rate Limit' : 'API Error';
}

/** What one place costs against WeatherAPI.com's limits in `fetchReading`, one call. */
export const READING_WEIGHT = 1;

/**
 * The place's offset from UTC in seconds, from its local time beside the UTC moment, or null. Every
 * zone sits on a quarter hour, so the gap is rounded to 15 minutes, which also covers a local time a
 * minute or so behind its moment.
 */
function offsetOf(localtime: unknown, epochSeconds: unknown): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{1,2}):(\d{2})$/.exec(String(localtime || ''));
  const epoch = valueOrGap(epochSeconds);

  if (!match || epoch === null) {
    return null;
  }

  const wall = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]));

  return Math.round((wall / 1000 - epoch) / 900) * 900;
}

/**
 * The sky from WeatherAPI's current condition, as the token its code or its text gives. Where neither
 * gives a token but the code has a WMO code, the token is the code's, so the two never name different
 * skies.
 */
function weatherApiCondition(condition: { code?: number; text?: string }, isDay: unknown): ReadingCondition {
  const code = Number(condition.code);
  const wmo = Object.prototype.hasOwnProperty.call(WEATHERAPI_WMO, code) ? WEATHERAPI_WMO[code] : null;

  const token = util.applyNight(WEATHERAPI_CODE[code] || condition.text || '', true);

  return {
    token: token === 'UNKNOWN' && wmo !== null ? util.wmoToCondition(wmo) : token,
    wmo,
    isDay: isDay === 1 ? true : isDay === 0 ? false : null,
  };
}

/**
 * Reads a WeatherAPI answer, or its error, into a place's current values.
 *
 * A 429 is `RATE LIMIT` whatever the body says. An error body is read by its code, so an invalid or
 * disabled key is `INVALID KEY` and a spent monthly quota is `RATE LIMIT` with its `limit` set to
 * `month`.
 */
function parseWeatherApiCurrent(err: string | null, json: WeatherApiResponse | null): ProviderCurrent | ReadingStatus {
  if (err === 'http 429') {
    return readingStatus('Rate Limit');
  }

  if (!json) {
    return readingStatus(err ? 'NET ERROR' : 'BAD WX DATA');
  }

  if (json.error) {
    const status = readingStatus(errorWord(json.error));

    // 2007 is the month's calls spent, so the key answers nothing until the 1st
    if (Number(json.error.code) === 2007) {
      status.limit = 'month';
    }

    return status;
  }

  const current = json.current;
  const temperature = valueOrGap(current?.temp_c);

  if (!current || !current.condition || temperature === null) {
    return readingStatus('No Wx Data');
  }

  return {
    time: valueOrGap(current.last_updated_epoch) ?? valueOrGap(json.location?.localtime_epoch),
    utcOffset: offsetOf(json.location?.localtime, json.location?.localtime_epoch),
    temperature,
    feelsLike: valueOrGap(current.feelslike_c),
    condition: weatherApiCondition(current.condition, current.is_day),
    humidity: valueOrGap(current.humidity),
    windSpeed: valueOrGap(current.wind_kph),
    windDirection: valueOrGap(current.wind_degree),
    uvIndex: valueOrGap(current.uv),
    pressure: valueOrGap(current.pressure_mb),
    dewPoint: valueOrGap(current.dewpoint_c),
  };
}

/**
 * Fetches a reading for several places from WeatherAPI.com, with the series, the offset, and the
 * sun times from one batched Open-Meteo request.
 *
 * It asks for one day of forecast, the least the forecast endpoint takes, since only the current
 * values are read from it.
 *
 * @param places Each place's coordinates, in the order the readings come back.
 * @param key The wearer's WeatherAPI.com key.
 * @param request The function that performs the actual network request.
 * @param done Called once with a reading or a status for each place, in the order asked.
 * @param onSend Hears each request go out, so a plugin can stamp it then, as `fetchPairedReading` says.
 */
export function fetchReading(places: Array<WeatherCoords | null | undefined>, key: string, request: RequestFn, done: (results: ReadingResult[]) => void, onSend?: SendHook): void {
  fetchPairedReading<WeatherApiResponse>({
    source: 'weatherapi',
    urlFor: (coords, apiKey) => `${WEATHER_API_URL}?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(`${coords.lat},${coords.lon}`)}&days=1`,
    parse: parseWeatherApiCurrent,
  }, places, key, request, done, onSend);
}

export default { fetchReading };
