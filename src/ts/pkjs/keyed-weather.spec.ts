/**
 * Specs for the move off the keyed weather providers.
 *
 * The phone runs the settle on every launch and every seed, so what is worth pinning is that it moves
 * each way the provider can be saved and leaves every other one alone. The clear runs on every save,
 * so it has to write nothing on a phone that has nothing to clear.
 */

import { describe, test, expect } from 'vitest';
import { forgetWeatherKeys, PROVIDER_KEYS_STORE, settleKeyedWeather } from './keyed-weather';
import type { KeyedStorage } from './keyed-weather';

/** A localStorage stand in that counts its writes. */
function fakeStorage(items: Record<string, string>): KeyedStorage & { items: Record<string, string>; writes: number } {
  return {
    items,
    writes: 0,
    getItem(key) {
      return key in this.items ? this.items[key] : null;
    },
    setItem(key, value) {
      this.writes++;
      this.items[key] = value;
    },
    removeItem(key) {
      this.writes++;
      delete this.items[key];
    },
  };
}

describe('settleKeyedWeather', () => {
  /** The watch echoes a provider in its own case and Clay can keep it wrapped, and each left alone opens a blank Data Source. */
  test.each([
    ['owm', 'owm'],
    ['weatherapi', 'weatherapi'],
    ['a capitalized name', 'OWM'],
    ['a wrapped value', { value: 'weatherapi' }],
  ])('moves %s to Open-Meteo', (_label, saved) => {
    const settings: Record<string, unknown> = { WEATHER_PROVIDER: saved };

    const result = settleKeyedWeather(settings);

    expect(result).toBe(true);
    expect(settings.WEATHER_PROVIDER).toBe('openmeteo');
  });

  /** A move on any other provider would take a wearer off the plugin they picked, and a write on every launch. */
  test.each(['openmeteo', 'plugin', undefined])('leaves %s alone', (saved) => {
    const settings: Record<string, unknown> = saved === undefined ? {} : { WEATHER_PROVIDER: saved };

    const result = settleKeyedWeather(settings);

    expect(result).toBe(false);
    expect(settings).toEqual(saved === undefined ? {} : { WEATHER_PROVIDER: saved });
  });
});

describe('forgetWeatherKeys', () => {
  /** The key and every provider's key go, and the wearer's other settings stay. */
  test('clears the saved key row and the key for each provider', () => {
    const storage = fakeStorage({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'openmeteo', WEATHER_API_KEY: 'k' }), [PROVIDER_KEYS_STORE]: '{}' });

    forgetWeatherKeys(storage);

    expect(storage.items).toEqual({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'openmeteo' }) });
  });

  /** Every save runs this, so a phone with nothing to clear must not pay a write for it. */
  test('writes nothing when there is nothing to clear', () => {
    const storage = fakeStorage({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'openmeteo' }) });

    forgetWeatherKeys(storage);

    expect(storage.writes).toBe(0);
  });
});
