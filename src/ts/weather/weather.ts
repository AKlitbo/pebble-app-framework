/**
 * Weather lookup dispatcher.
 *
 * Routes a request to the configured provider module. Each provider hands back
 * a WeatherResult through `done`, already in the user's unit.
 */

import { providers } from './providers/index';
import { pickProvider, WEATHER_FALLBACK } from '../pkjs/providers';
import type { RequestFn, DoneFn, WeatherOpts } from './util';

/** The data sources a settings page can offer, which are the ones fetchWeather has a provider for. */
export const WEATHER_PROVIDERS = Object.keys(providers);

/**
 * Looks up current weather using the configured provider and location.
 *
 * @param opts The weather request options, read for the provider name and passed through to it.
 * @param request The function that performs the actual network request.
 * @param done Called with the weather result.
 */
function fetchWeather(opts: WeatherOpts, request: RequestFn, done: DoneFn): void {
  // each provider attaches its own forecast strip when the face asks for one so the
  // dispatcher just routes and hands the result straight back
  pickProvider(providers, opts.provider, WEATHER_FALLBACK, 'weather').fetch(opts, request, done);
}

export default { fetchWeather };
