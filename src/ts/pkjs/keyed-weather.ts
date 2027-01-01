/**
 * Moves a wearer off the keyed weather providers, OpenWeatherMap and WeatherAPI.com.
 *
 * The weather has neither provider, but a phone or a watch saved by an earlier release of a face can
 * still hold `owm` or `weatherapi`, with the API key that went with it. The select would open blank on
 * a provider it cannot show. The phone moves the saved provider to Open-Meteo as it reads the
 * settings, at launch and on a seed from the watch, so the wearer has nothing to do. The key goes on
 * the wearer's next save, from the saved settings and from the store that kept a key for each provider.
 *
 * A face with a providers list gets the same move from the settle in face-providers/narrow.ts, which
 * moves any provider its list leaves out. This covers a face that lists none, which never carries that file.
 */

/** The providers that took a key, as the select saved them. */
const KEYED_PROVIDERS = ['owm', 'weatherapi'];

/** Where the moved provider lands, which takes no key. */
const MOVED_TO = 'openmeteo';

/** The select a provider is saved under. */
const PROVIDER_KEY = 'WEATHER_PROVIDER';

/** The row the picked provider's key was saved under. */
export const WEATHER_KEY_ROW = 'WEATHER_API_KEY';

/** Where the phone kept a key for each provider, in localStorage, beside Clay's own settings. */
export const PROVIDER_KEYS_STORE = 'pf-provider-keys';

/** The slice of localStorage the save clears, passed in so the specs can hand it a fake. */
export interface KeyedStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Moves a saved OpenWeatherMap or WeatherAPI.com to Open-Meteo. The name is read without regard to
 * case, bare or wrapped as `{ value }`, the way the weather feature reads it.
 *
 * @param saved The saved settings, by name. Changed in place.
 * @return True when it moved the provider, so the caller knows to save the settings and tell the watch.
 */
export function settleKeyedWeather(saved: Record<string, unknown>): boolean {
  const value = saved[PROVIDER_KEY];
  const name = value && typeof value === 'object' && 'value' in value ? (value as { value: unknown }).value : value;

  if (typeof name !== 'string' || !KEYED_PROVIDERS.includes(name.toLowerCase())) {
    return false;
  }

  saved[PROVIDER_KEY] = MOVED_TO;
  return true;
}

/**
 * Clears the keys keyed weather left on the phone, for a save from the settings page. The saved key
 * row comes out of Clay's settings and the store of every provider's key goes. Each is written only
 * when it is there, so a save on a phone with neither writes nothing more.
 *
 * @param storage Where the settings live, normally localStorage.
 */
export function forgetWeatherKeys(storage: KeyedStorage): void {
  let saved: Record<string, unknown> | null;

  try {
    saved = JSON.parse(storage.getItem('clay-settings') as string);
  } catch (error) {
    saved = null;
  }

  if (saved && typeof saved === 'object' && WEATHER_KEY_ROW in saved) {
    delete saved[WEATHER_KEY_ROW];
    storage.setItem('clay-settings', JSON.stringify(saved));
  }

  if (storage.getItem(PROVIDER_KEYS_STORE) !== null) {
    storage.removeItem(PROVIDER_KEYS_STORE);
  }
}
