/**
 * Weather, as a feature a face opts into.
 *
 * Picks the location (GPS or the city saved in settings), fetches the weather through the chosen
 * provider, and sends it to the watch. A face that shows coordinates opts in with
 * `weather.withCoords(formatCoords)`, and its formatter adds them to every weather message. A face
 * missing any of the WEATHER_MESSAGE_KEYS gets nothing from it, even when it opts in, and the log
 * names the missing key.
 *
 * A face built with `PLUGIN_WEATHER` can also read its weather from a Pebble app plugin. The saved
 * `WEATHER_PROVIDER` picks the mode, and `plugin` subscribes rather than fetching. Each update is
 * sent through the same deduped sender a fetch uses, and a watch ask resends the last one. The page
 * hook adds the plugin to the Data Source select, and the seeded hook checks a choice the watch brings
 * back after a reset. All of that lives behind plugin-sources/index, so a face built without the
 * define reads null there, carries none of it, and fetches exactly as it always has.
 */

// the `any`s that remain in this file sit at two genuinely-dynamic boundaries: the provider result
// and the Clay settings the user saved to localStorage, which getManualLocation reads
/* eslint-disable @typescript-eslint/no-explicit-any */
import weather from './weather';
import weatherUtil from './util';
import type { WeatherResult } from './util';
import wire from '../pkjs/wire';
import { createDedupedSender } from '../pkjs/send-queue';
import { request } from '../pkjs/request';
import { getConfig, readBool, readChoice, readFahrenheit, readText, readValue, watchSettings } from '../pkjs/settings-store';
import { WEATHER_FALLBACK } from '../pkjs/providers';
import type { Feature, FeatureContext, FeatureHooks } from '../pkjs/feature';
import { weatherPlugins } from '../plugin-sources/index';
import { readPlace } from '../pkjs/place';
import { phoneZone } from '../pkjs/timezone';
import conditions from './conditions';

export { validCoord } from '../pkjs/place';
import { ASK_GAP_MS, askShouldFetch, createAsks, fetchFinished, refetchAfterSave, slowTickShouldFetch } from '../pkjs/asks';
import { createRound, finishRound, roundIsCurrent, shutOutRound, startRound } from '../pkjs/round';
import type { RoundState } from '../pkjs/round';
import { cleanKey } from '../quota/ledger';

/** The weather round state runWeatherRound carries between calls. */
export type WeatherState = RoundState;

/** The helpers runWeatherRound needs, passed in so the specs can swap them. */
export interface WeatherDeps {
  fetchWeather: (onResult: (result: any) => void) => void;
  sendWeather: (result: any) => void;
  timeoutMs: number;
}

/**
 * Turns a weather result into the coordinate keys a face shows. It runs on every result, a failed
 * one included, so a face can show its own "no fix" text when the result carries no coordinates.
 */
export type CoordsFormatter = (messageKeys: Record<string, number>, result: WeatherResult) => AppMessageDict;

/** The weather feature, plus the form of it that also sends coordinates. */
export interface WeatherFeature extends Feature {
  /**
   * The weather feature for a face that shows coordinates.
   *
   * On a face built with `PLUGIN_WEATHER` this form is offered the plugin like the plain one. Its
   * formatter gets the `latitude` and `longitude` a weather plugin serves, and a reading with no
   * coordinates from a plugin that serves none, so the readout shows its no fix text.
   *
   * @param formatCoords Builds the face's coordinate keys from each weather result.
   * @return A feature to pass to startPebbleApp in place of the plain one.
   */
  withCoords(formatCoords: CoordsFormatter): Feature;
}

/**
 * The message keys weather cannot run without, which the feature carries so paf build adds them. The
 * watch asks with the first and reads a reading off the other three, so a face missing any of them
 * gets no weather on either side. The ok flag is what tells a failed fetch's status text from a real
 * reading.
 */
export const WEATHER_MESSAGE_KEYS = ['WEATHER_REQUEST', 'WEATHER_TEMPERATURE', 'WEATHER_CONDITIONS', 'WEATHER_OK'];

/** The weather settings that mean a refetch is worth it after the config closes. */
export const WEATHER_KEYS = ['WEATHER_PROVIDER', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT', 'LOCATION_USE_GPS', 'LOCATION_GPS_FALLBACK', 'LOCATION_NAME'];

// extra weather readings that map a message key to its field on the provider result
const EXTRA_WEATHER_FIELDS = [
  { key: 'WEATHER_HUMIDITY', field: 'humidity' },
  { key: 'WEATHER_WIND_SPEED', field: 'windKmh' },
  { key: 'WEATHER_WIND_DIR', field: 'windDir' },
  { key: 'WEATHER_SUNRISE', field: 'sunrise' },
  { key: 'WEATHER_SUNSET', field: 'sunset' },
  { key: 'WEATHER_UV_INDEX', field: 'uvIndex' },
  { key: 'WEATHER_FEELS_LIKE', field: 'feelsLike' },
  { key: 'WEATHER_PRESSURE', field: 'pressure' },
  { key: 'WEATHER_DEW_POINT', field: 'dewPoint' },
  { key: 'WEATHER_TEMP_MAX', field: 'tempMax' },
  { key: 'WEATHER_TEMP_MIN', field: 'tempMin' },
  { key: 'WEATHER_PRECIP_CHANCE', field: 'precipChance' },
];

// how long each failed weather fetch waits before the next try. a cold launch (gps still warming
// and network not up yet) misses the first fetch so a couple of spaced retries let it recover instead
// of sitting blank until the watch's next poll
export const WEATHER_RETRY_DELAYS_MS = [5000, 15000];

// how long to wait on a geolocation lookup before giving up and using the fallback. shorter than
// the 15s native timeout since that timeout isn't reliably honoured on the pebble app
export const GPS_WATCHDOG_MS = 10000;

// how long one weather attempt gets before its round is given up on. covers the gps watchdog plus
// a provider that chains a few requests at the 15s request timeout each
const WEATHER_ROUND_TIMEOUT_MS = 60 * 1000;

/**
 * Reads the manual location the user picked in settings.
 *
 * @param config The parsed Clay settings.
 * @return The saved coordinates and label, or null when nothing is saved or the
 *   saved value does not hold a valid coordinate pair.
 */
export function getManualLocation(config: any): { coords: { lat: number; lon: number }; label: string } | null {
  // a corrupt or out-of-range blob comes back without coordinates, so bad coords never go on
  const place = readPlace(readValue(config.LOCATION_NAME, ''));

  if (!place || place.lat === undefined || place.lon === undefined) {
    return null;
  }

  return { coords: { lat: place.lat, lon: place.lon }, label: place.label };
}

// the failures a retry seconds later cannot fix, since they wait on the wearer's settings or on the
// provider's quota coming back. each retry of one would spend a call on that quota, and a paired
// Open-Meteo call with it
const SETTINGS_FAILURES = ['NO API KEY', 'INVALID KEY', 'NO LOCATION', 'LOC NOT FOUND', 'RATE LIMIT'];

/**
 * Decides how long to wait before retrying a weather fetch, or null when no retry
 * should run. A successful fetch never retries, nor does one that failed on the wearer's
 * settings, such as a bad key, and the attempts are capped.
 *
 * @param resultOk Whether the fetch that just finished succeeded.
 * @param attempt How many retries have already run.
 * @param condition The failed fetch's status word, such as NET ERROR or INVALID KEY.
 * @return The delay in milliseconds before the next retry, or null when no retry should run.
 */
export function weatherRetryDelayMs(resultOk: boolean, attempt: number, condition = ''): number | null {
  if (resultOk || attempt >= WEATHER_RETRY_DELAYS_MS.length || SETTINGS_FAILURES.includes(condition)) {
    return null;
  }

  return WEATHER_RETRY_DELAYS_MS[attempt];
}

/**
 * The sky in words for a condition token, such as "Partly Cloudy" for PCLDY or PCLDY_NIGHT.
 *
 * @param condition The condition token, with or without its night suffix.
 * @return The words, or the vocabulary's fallback for a token it does not know.
 */
export function conditionLabel(condition: unknown): string {
  const base = String(condition || '').replace(/_NIGHT$/, '');
  const entry = conditions.conditions.find((item) => item.token === base);

  return entry ? entry.labelLong : conditions.fallback.labelLong;
}

/**
 * The sky in words for a weather result, as the phone sends it in WEATHER_CONDITION_LABEL.
 *
 * A result that carries its own words sends those, since a token can be coarser than its source.
 * The plugin weather maps rain and snow to FZRN, which would otherwise read "Freezing Rain". A
 * result without them sends the words for its token.
 *
 * @param result The weather result, read for its own words and its condition token.
 * @return The words to send.
 */
export function weatherLabel(result: Pick<WeatherResult, 'condition' | 'conditionLabel'>): string {
  if (typeof result.conditionLabel === 'string' && result.conditionLabel !== '') {
    return result.conditionLabel;
  }

  return conditionLabel(result.condition);
}

/**
 * Runs one weather round: fetches, sends the result on, and retries a failed fetch a few times.
 *
 * The watch re-asks every few seconds until its first reading lands, so without a gate every ask
 * would start its own gps fix and provider fetch with its own retries and burn the provider quota.
 * A round stays in flight while it fetches or waits on a retry, and an unforced call in that time
 * is dropped. A forced round (a weather setting changed) replaces a running one, and the old
 * round's late result or pending retry is ignored. A watchdog closes a round whose fetch never
 * calls back.
 *
 * @param state The round state to read and update in place.
 * @param force Whether to start a new round even when one is already in flight.
 * @param deps The fetch, send, and timeout helpers to use.
 */
export function runWeatherRound(state: WeatherState, force: boolean, deps: WeatherDeps): void {
  const started = startRound(state, force);

  if (started === null) {
    return;
  }

  const round = started;

  // every attempt shares the one round, so a retry is still this round and its watchdog closes it
  function attempt(retry: number) {
    // a fetch that never calls back would hold off every later ask, so give up on it after a cap.
    // a round a forced one has taken over is left alone
    const watchdog = setTimeout(() => finishRound(state, round), deps.timeoutMs);

    deps.fetchWeather((result) => {
      clearTimeout(watchdog);

      if (!roundIsCurrent(state, round)) {
        return; // a forced round replaced this one, or the watchdog already closed it
      }

      // the round closes or retries even when the send throws
      // a round left in flight would drop every later ask until the JS restarts
      try {
        deps.sendWeather(result);
      } catch (error) {
        console.error('Error sending weather info to Pebble: ' + error);
      }

      const retryMs = weatherRetryDelayMs(result.ok, retry, result.condition);

      if (retryMs === null) {
        finishRound(state, round);
        return;
      }

      // the retry only runs while this round is still the one out. a forced round, or a save's
      // shut-out, in the wait drops it
      setTimeout(() => {
        if (roundIsCurrent(state, round)) {
          attempt(retry + 1);
        }
      }, retryMs);
    });
  }

  attempt(0);
}

/**
 * Starts the weather feature for a face, with or without the coordinate keys.
 *
 * @param context What the app shares: the face's message keys, its config defaults, the send queue,
 *   the refetch delay after a settings save, and the providers the face lists.
 * @param formatCoords The face's coordinate formatter, or null for a face that shows none.
 * @return The hooks the app calls on ready, on a watch message, on each refresh tick, and around the
 *   settings page.
 */
function startWeather(context: FeatureContext, formatCoords: CoordsFormatter | null): FeatureHooks {
  const { messageKeys, defaults, queueSend, refetchDelayMs } = context;

  // the watch only asks for and reads weather when every one of WEATHER_MESSAGE_KEYS is declared,
  // so the phone goes by the same list. without them a fetch would spend provider quota on a
  // reading nothing shows, so the feature does nothing and says why
  const missing = WEATHER_MESSAGE_KEYS.filter((key) => messageKeys[key] === undefined);

  if (missing.length) {
    console.warn(`Weather is on, but this face does not declare ${missing.join(', ')}, so no weather is fetched`);

    // it still counts as answering the request, since the line above already says why nothing comes back
    return { requests: ['WEATHER_REQUEST'] };
  }

  // weather round state mutated in place by runWeatherRound
  const state: WeatherState = createRound();

  // who asked lately, so a slow tick or a watch ask does not fetch what another just did. the gap
  // has the watch's ask at launch resend the reading the phone fetched as it came up
  const asks = createAsks(ASK_GAP_MS);

  // the last good reading a fetch sent, which an ask inside the gap sends again
  let lastReading: any = null;

  // the weather dict the watch holds, so an unchanged refresh skips the redundant BLE wake.
  // forgotten on ready and on a watch-initiated request so the watch always gets a fresh answer
  const sender = createDedupedSender(queueSend, 'Weather');

  // only faces that declare a forecast key pay to fetch the strips. everyone else skips the extra
  // hourly block and the supplemental provider call
  const wantForecast = messageKeys.WEATHER_FORECAST_HOURLY !== undefined || messageKeys.WEATHER_FORECAST_DAILY !== undefined;

  // the readings this face has keys for, so a provider can skip a request that only brings others
  const fields = EXTRA_WEATHER_FIELDS.filter(({ key }) => messageKeys[key] !== undefined).map(({ field }) => field);

  // the unit a fetch asks for when the plugin mode hands one over, for a face with no unit of its own
  let unitFrom: (() => boolean) | null = null;

  /** Sends a weather result to the watch. */
  function sendWeather(result: any) {
    const dict: Record<string, any> = {
      [messageKeys.WEATHER_TEMPERATURE]: result.temperature,
      [messageKeys.WEATHER_CONDITIONS]: result.condition,
      [messageKeys.WEATHER_OK]: result.ok ? 1 : 0,
    };

    // the sky in words, for a face that shows it. the watch has no table of its own for these
    if (messageKeys.WEATHER_CONDITION_LABEL !== undefined) {
      dict[messageKeys.WEATHER_CONDITION_LABEL] = weatherLabel(result);
    }

    // extra readings only sent for faces that declare the keys
    // a missing value is left out so the watch keeps its placeholder
    EXTRA_WEATHER_FIELDS.forEach(({ key, field }) => {
      const value = result[field];

      if (messageKeys[key] !== undefined && value !== undefined && value !== '') {
        dict[messageKeys[key]] = value;
      }
    });

    // the forecast strips ride as packed byte arrays. only for faces that
    // declare the keys and only when the provider actually supplied a strip
    if (messageKeys.WEATHER_FORECAST_HOURLY !== undefined) {
      const bytes = wire.packForecastHourly(result.forecastHourly);

      if (bytes) {
        dict[messageKeys.WEATHER_FORECAST_HOURLY] = bytes;
      }
    }

    if (messageKeys.WEATHER_FORECAST_DAILY !== undefined) {
      const bytes = wire.packForecastDaily(result.forecastDaily);

      if (bytes) {
        dict[messageKeys.WEATHER_FORECAST_DAILY] = bytes;
      }
    }

    // on a face built with plugins a reading brings the units it is in as the face's unit settings.
    // the watch takes settings before readings, so it converts the reading it holds and then takes
    // this one as it is
    if (result.units) {
      weatherUtil.putUnits(dict, messageKeys, result.units);
    }

    // a failed result carries no coordinates, and the formatter still runs on it so the face can
    // show its own "no fix" text rather than keep the last one
    if (formatCoords) {
      Object.assign(dict, formatCoords(messageKeys, result));
    }

    sender.push(dict);
  }

  /**
   * Fetches the weather once using GPS or the stored manual coordinates, and hands the
   * result to onResult. The config is read on every call so a retry sees the latest settings.
   */
  function fetchWeatherOnce(onResult: (result: any) => void) {
    const config = getConfig();

    const opts: any = {
      provider: String(readValue(config.WEATHER_PROVIDER, defaults.WEATHER_PROVIDER || WEATHER_FALLBACK)),
      key: cleanKey(readText(config.WEATHER_API_KEY, String(defaults.WEATHER_API_KEY || ''))),
      fahrenheit: unitFrom ? unitFrom() : readFahrenheit(config, defaults),
      coords: null,
      label: undefined,
      wantForecast,
      fields,
      // the watch keeps the phone's clock, so a provider that can answer in the phone's zone does
      zone: phoneZone(Date.now()) || undefined,
    };

    const useGps = readBool(config.LOCATION_USE_GPS, defaults.LOCATION_USE_GPS as boolean);
    const gpsFallback = readBool(config.LOCATION_GPS_FALLBACK, defaults.LOCATION_GPS_FALLBACK as boolean);
    const manual = getManualLocation(config);

    const fetchFor = (coords: any, label: any) => {
      opts.coords = coords;
      opts.label = label;
      console.log(`Fetching Weather: ${opts.provider} @ ${coords.lat},${coords.lon} (${label})`);

      weather.fetchWeather(opts, request, (result: any) => {
        console.log(`Weather: ${result.condition} ${result.temperature} (ok=${result.ok})`);

        // a plugin's reading leaves its units on the watch, and a fetch can take over with no save
        // between, such as when plugins go off. so on a face built with plugins a fetched reading
        // carries the face's own units too, and the watch converts what it holds to them
        if (weatherPlugins && result.ok) {
          result.units = { fahrenheit: opts.fahrenheit, wind: readChoice(config.WEATHER_WIND_UNIT, readChoice(defaults.WEATHER_WIND_UNIT, 0)) };
        }

        onResult(result);
      });
    };

    const useManual = () => {
      if (manual) {
        return fetchFor(manual.coords, manual.label);
      }

      onResult(weatherUtil.status('No Location'));
    };

    // what to do when gps can't place us: the manual city if the user allowed the fallback
    // otherwise a status the panel can show
    const gpsFail = () => {
      if (gpsFallback) {
        useManual();
      } else {
        onResult(weatherUtil.status('No GPS'));
      }
    };

    // skip gps entirely when the user disabled it
    if (!useGps) {
      return useManual();
    }

    // fall back to the manual location if the phone has no geolocation API
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return gpsFail();
    }

    // getCurrentPosition on the pebble app can hang and never call back (the timeout option isn't
    // reliably honoured) which would strand a fallback user with nothing sent. the watchdog runs
    // the fallback if neither callback lands and the located flag keeps whichever fires first
    let located = false;
    const watchdog = setTimeout(() => {
      if (located) {
        return;
      }

      located = true;
      gpsFail();
    }, GPS_WATCHDOG_MS);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (located) {
          return;
        }

        located = true;
        clearTimeout(watchdog);
        fetchFor({ lat: pos.coords.latitude, lon: pos.coords.longitude }, 'My Location');
      },
      () => {
        if (located) {
          return;
        }

        located = true;
        clearTimeout(watchdog);
        gpsFail();
      },
      // a cold wake has no fresh fix so accept a position up to 10 min old rather than block on a
      // slow new acquisition that can time out. weather barely moves over that window anyway
      { timeout: 15000, maximumAge: 600000 }
    );
  }

  /**
   * Fetches the weather and forwards the result to the watch, retrying a failed fetch a few
   * times. A round already in flight drops an unforced call, and a forced one replaces it.
   */
  function getWeather(force?: boolean) {
    runWeatherRound(state, Boolean(force), {
      fetchWeather: fetchWeatherOnce,
      sendWeather: (result) => {
        // only a good reading opens the gap, so an ask after a failed fetch still fetches
        if (result.ok) {
          lastReading = result;
          fetchFinished(asks, Date.now());
        }

        sendWeather(result);
      },
      timeoutMs: WEATHER_ROUND_TIMEOUT_MS,
    });
  }

  /** Sends the last good reading again, for an ask inside the gap. */
  function resendWeather() {
    console.log('Weather: fetched a moment ago, so the watch gets that reading again');
    sendWeather(lastReading);
  }

  // a face built with PLUGIN_WEATHER runs its plugin mode, which runs the fetch above whenever the
  // plugin is not picked. a face that shows coordinates and lists more than the plugin gets none
  const driven = weatherPlugins ? weatherPlugins.driver(context, {
    send: sendWeather,
    forget: () => sender.forget(),
    shutOut: () => shutOutRound(state),
    fetch: (force) => getWeather(force),
    askFetch: () => {
      if (askShouldFetch(asks, Date.now(), resendWeather)) {
        getWeather();
      }
    },
    slowFetch: () => {
      if (slowTickShouldFetch(asks)) {
        getWeather();
      }
    },
    afterSave: (run) => refetchAfterSave(asks, refetchDelayMs, run),
    fields,
    wantForecast,
    withCoords: formatCoords !== null,
    settingKeys: WEATHER_KEYS,
    useUnit: (fahrenheit) => {
      unitFrom = fahrenheit;
    },
    savePending: () => asks.savePending,
  }) : null;

  if (driven) {
    return driven;
  }

  const weatherSettings = watchSettings(WEATHER_KEYS, defaults);

  return {
    requests: ['WEATHER_REQUEST'],

    ready() {
      // clear the dedupe cache so a watch that just rebooted with empty stores gets a fresh send
      sender.forget();

      if (askShouldFetch(asks, Date.now(), resendWeather)) {
        getWeather();
      }
    },

    message(payload) {
      // the watch only asks when it needs data so clear the dedupe cache to force a fresh send. a
      // round already in flight starts no second fetch, but its own result still goes out once it lands
      if (payload[messageKeys.WEATHER_REQUEST]) {
        sender.forget();

        if (askShouldFetch(asks, Date.now(), resendWeather)) {
          getWeather();
        }
      }
    },

    // weather changes slowly, so it only refreshes on the slow ticks nothing else has covered
    refresh(slow) {
      if (slow && slowTickShouldFetch(asks)) {
        getWeather();
      }
    },

    // the page's settings are saved once it closes, so the old values are captured here while
    // they are still in place
    configOpened() {
      weatherSettings.opened();
    },

    // only refetch when a weather setting actually changed, since refetching on every save (theme
    // or vibe) is wasted. the watch asks too once it takes a changed weather setting, and that ask
    // is folded into this refetch
    configSaved() {
      if (weatherSettings.changed()) {
        // a round still out for the old settings would land in the moment before the forced
        // refetch, and a reading in the old unit would reach the watch after the switch. shutting
        // it out drops that answer, a retry it is waiting on, and its own close
        shutOutRound(state);

        // forced so it replaces a round still fetching with the old location or provider
        refetchAfterSave(asks, refetchDelayMs, () => getWeather(true));
      }
    },
  };
}

const weatherFeature = ((context: FeatureContext) => startWeather(context, null)) as WeatherFeature;

weatherFeature.messageKeys = WEATHER_MESSAGE_KEYS;

weatherFeature.withCoords = (formatCoords) => {
  const withCoords: Feature = (context) => startWeather(context, formatCoords);

  withCoords.messageKeys = WEATHER_MESSAGE_KEYS;
  return withCoords;
};

export default weatherFeature;
