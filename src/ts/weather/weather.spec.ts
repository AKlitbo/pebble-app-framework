/**
 * Specs for the provider dispatcher.
 *
 * fetchWeather routes the configured provider name to its module and falls back to Open-Meteo for
 * anything unknown, such as a saved provider the phone no longer fetches from. Worth pinning is that
 * fallback, since a wearer whose saved choice went would otherwise get no weather at all.
 */

import { describe, test, expect } from 'vitest';
import weather from './weather';
import { replying } from '../testing/routing';

// the path Open-Meteo's forecast requests go to
const OPEN_METEO = '/v1/forecast';

const BASE = { coords: { lat: 40, lon: -73 }, fahrenheit: false };

describe('fetchWeather dispatcher', () => {
  /** A saved OpenWeatherMap choice from an older release must still get weather, from Open-Meteo. */
  test.each(['definitely-not-a-provider', 'owm'])('falls back to Open-Meteo for %s', (provider) => {
    const calls: string[] = [];

    weather.fetchWeather({ ...BASE, provider }, replying('{}', calls), () => {});

    expect(calls[0]).toContain(OPEN_METEO);
  });

  /** A name that only exists on every object's prototype must fall back too, not crash calling .fetch on a built-in. */
  test.each(['constructor', '__proto__'])('falls back to Open-Meteo for %s', (provider) => {
    const calls: string[] = [];

    weather.fetchWeather({ ...BASE, provider }, replying('{}', calls), () => {});

    expect(calls[0]).toContain(OPEN_METEO);
  });
});
