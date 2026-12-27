/**
 * Specs for keeping an API key per provider through real Clay pages, opened and saved the way the
 * phone does.
 *
 * The page code and the phone's filing each have specs of their own. What these pin is the round
 * trip on the page Clay really writes: a launch whose providers list drops the provider picked, a
 * keyless provider saved with a key left on its row, a list that takes the key row away, and a saved
 * provider the select does not offer. Each is a way the old provider's key reached the new one, or a
 * key was kept where nothing could change it.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { createClay, faceStart, prepareSettingsPage, seedConfigFromWatch } from './app';
import { stubModuleLoad } from '../testing/module-load';
import { getConfig } from './settings-store';
import { fileSavedRows, forgetOwners, hasKeyRows, loadProviderKeys, mergeProviderKeys, recordOwners, saveProviderKeys, takePageKeys } from './provider-keys';
import { faceProvidersFor } from '../face-providers/narrow';
import type { WrittenProviders } from '../face-providers/narrow';
import type { ClayConfigItem } from '../clay/types';
import type { StartOptions } from './app';

const MESSAGE_KEYS: Record<string, number> = { WEATHER_PROVIDER: 1, WEATHER_API_KEY: 2, FACE_NOTE: 3 };

/** The weather providers the select offers unless a spec gives its own. */
const PROVIDERS: ClayConfigItem['options'] = [
  { label: 'OpenWeatherMap', value: 'owm' },
  { label: 'Open-Meteo', value: 'openmeteo' },
  { label: 'WeatherAPI', value: 'weatherapi' },
  { label: 'Tomorrow.io', value: 'tomorrow' },
];

/** A weather section the way the builder lays one out, its key row hiding for Open-Meteo, with the select's options and default given or the usual ones. */
function weatherPage(options: unknown = PROVIDERS, defaultValue: string | null = 'owm'): ClayConfigItem[] {
  return [
    {
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Weather' },
        {
          type: 'select',
          messageKey: 'WEATHER_PROVIDER',
          label: 'Data Source',
          defaultValue: defaultValue ?? undefined,
          options: options as ClayConfigItem['options'],
        },
        { type: 'input', messageKey: 'WEATHER_API_KEY', label: 'API Key', visibleWhen: { key: 'WEATHER_PROVIDER', notIn: ['openmeteo'] } },
        { type: 'input', messageKey: 'FACE_NOTE', label: 'Note', defaultValue: 'Home' },
      ],
    },
    { type: 'submit', defaultValue: 'Save' },
  ];
}

let restore: (() => void) | null = null;

/** A phone with the given localStorage, and the Pebble bridge Clay reads as it builds the page. */
function phoneWith(initial: Record<string, string>) {
  const store: Record<string, string> = { ...initial };
  const writes: string[] = [];
  const restoreLoad = stubModuleLoad((id) => (id === 'message_keys' ? MESSAGE_KEYS : undefined));

  vi.stubGlobal('Pebble', { platform: 'emery', addEventListener() {}, getAccountToken: () => '', getWatchToken: () => '', getActiveWatchInfo: () => ({ platform: 'emery', firmware: { major: 4, minor: 3, patch: 0 } }) });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      writes.push(key);
      store[key] = String(value);
    },
    removeItem: (key: string) => { delete store[key]; },
  });
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});

  restore = () => {
    restoreLoad();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  };

  return {
    settings: () => JSON.parse(store['clay-settings'] || '{}'),
    keys: () => JSON.parse(store['pf-provider-keys'] || 'null'),
    writes,
  };
}

/** One launch of the phone code, as startPebbleApp sets it up, with the open and close it runs. */
function launch(written: WrittenProviders | null = null, page: ClayConfigItem[] = weatherPage()) {
  const start = faceStart({ settingsConfig: page } as StartOptions, written ? faceProvidersFor(written) : null);
  const clay = createClay(start.options);
  const built = { config: start.fallbackPage(start.options.settingsConfig), customFn: clay.customFn };

  // the launch's own lines, which record whose a saved key row is when nothing says
  const owners = hasKeyRows(start.options.settingsConfig) ? recordOwners(loadProviderKeys(localStorage), getConfig(), start.defaults, start.options.settingsConfig) : null;

  if (owners) {
    saveProviderKeys(localStorage, owners);
  }

  return {
    open() {
      prepareSettingsPage(clay, start.options, [...start.hooks], built);

      const url = clay.generateUrl();

      return openPage(decodeURIComponent(url.slice(url.indexOf(',') + 1)));
    },
    close(response: string) {
      const taken = takePageKeys(response);

      clay.getSettings(taken.response);

      if (hasKeyRows(start.options.settingsConfig)) {
        saveProviderKeys(localStorage, fileSavedRows(mergeProviderKeys(loadProviderKeys(localStorage), taken.keys), getConfig(), start.defaults, start.options.settingsConfig));
      }
    },
    // the restore's own lines, with the watch's reply keyed by number
    seed(payload: Record<string, unknown>) {
      saveProviderKeys(localStorage, forgetOwners(loadProviderKeys(localStorage)));
      seedConfigFromWatch(MESSAGE_KEYS, payload, start.options.settingsConfig, [...start.hooks]);
      saveProviderKeys(localStorage, fileSavedRows(loadProviderKeys(localStorage), getConfig(), start.defaults, start.options.settingsConfig));
    },
  };
}

/** The page Clay wrote, running in a DOM, with the select and the key row by their place on the page. */
function openPage(html: string) {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'https://page.invalid/',
    beforeParse(window) {
      Object.defineProperty(window, 'returnTo', { get: () => '#', set: () => {} });
    },
  });
  const document = dom.window.document;
  const select = () => document.querySelector('.component-select select') as HTMLSelectElement;
  // the key row is the first input, the one before the tickers
  const keyRow = () => document.querySelector('.component-input input') as HTMLInputElement;
  const fire = (element: Element, name: string) => element.dispatchEvent(new dom.window.Event(name, { bubbles: true }));

  return {
    select,
    keyRow,
    pick(value: string) {
      select().value = value;
      fire(select(), 'change');
    },
    type(value: string) {
      keyRow().value = value;
      fire(keyRow(), 'input');
      fire(keyRow(), 'change');
    },
    typeAt(index: number, value: string) {
      const input = document.querySelectorAll('.component-input input')[index] as HTMLInputElement;

      input.value = value;
      fire(input, 'input');
      fire(input, 'change');
    },
    save(): string {
      fire(document.querySelector('#main-form') as Element, 'submit');
      return dom.window.location.hash.slice(1);
    },
  };
}

afterEach(() => {
  restore?.();
  restore = null;
});

describe('a key for each provider on a real Clay page', () => {
  /**
   * The bug this exists for. One key row served every provider, so OpenWeatherMap and WeatherAPI got the
   * Tomorrow.io key and the watch showed INVALID KEY.
   */
  test('brings each provider\'s key back after a save and a reopen', () => {
    const phone = phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'owm', WEATHER_API_KEY: 'OWM-KEY' }) });
    const app = launch();
    const page = app.open();

    page.pick('weatherapi');
    page.type('TD-KEY');
    app.close(page.save());

    const again = app.open();
    const onWeatherApi = again.keyRow().value;

    again.pick('owm');

    const result = [onWeatherApi, again.keyRow().value, phone.settings().WEATHER_API_KEY];

    expect(result).toEqual(['TD-KEY', 'OWM-KEY', 'TD-KEY']);
  });

  /**
   * A face update whose list dropped OpenWeatherMap moved the saved provider to WeatherAPI with OpenWeatherMap's
   * key still on the row, so WeatherAPI was asked with OpenWeatherMap's key and the wearer's own
   * WeatherAPI key was written over on the next save.
   */
  test('gives the new provider its own key when a list drops the one picked', () => {
    const phone = phoneWith({
      'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'owm', WEATHER_API_KEY: 'OWM-KEY' }),
      'pf-provider-keys': JSON.stringify({ WEATHER_PROVIDER: { keys: { owm: 'OWM-KEY', weatherapi: 'TD-KEY' }, spare: '', owner: 'owm' } }),
    });
    const app = launch({ weather: { offered: ['weatherapi', 'tomorrow'], needsKey: true } });
    const settled = phone.settings().WEATHER_API_KEY;

    const page = app.open();
    const opened = page.keyRow().value;

    app.close(page.save());

    const result = [settled, opened, phone.keys().WEATHER_PROVIDER.keys];

    expect(result).toEqual(['TD-KEY', 'TD-KEY', { owm: 'OWM-KEY', weatherapi: 'TD-KEY' }]);
  });

  /** The same update on a phone that kept one key, which has to stay OpenWeatherMap's rather than become WeatherAPI's. */
  test('keeps a single saved key with its provider when a list drops it', () => {
    const phone = phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'owm', WEATHER_API_KEY: 'OWM-KEY' }) });
    const app = launch({ weather: { offered: ['weatherapi', 'tomorrow'], needsKey: true } });

    const page = app.open();
    const opened = page.keyRow().value;

    app.close(page.save());

    const result = [opened, phone.keys().WEATHER_PROVIDER.keys];

    expect(result).toEqual(['', { owm: 'OWM-KEY', weatherapi: '' }]);
  });

  /**
   * A wearer on Open-Meteo with a key left on the hidden row lost it, since it was filed under Open-Meteo, which
   * never takes one. It goes to the first provider picked that needs a key and has none.
   */
  test('hands a key saved under a keyless provider to the first keyed provider picked', () => {
    const phone = phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'openmeteo', WEATHER_API_KEY: 'LEFTOVER' }) });
    const app = launch();
    const page = app.open();

    page.pick('owm');
    const onOpenWeatherMap = page.keyRow().value;

    app.close(page.save());

    const result = [onOpenWeatherMap, phone.keys().WEATHER_PROVIDER];

    expect(result).toEqual(['LEFTOVER', { keys: { owm: 'LEFTOVER' }, spare: '', owner: 'owm' }]);
  });

  /** A list that takes the key row away left its keys on the phone for good, with nothing on the page to clear them. */
  test('lets go of the keys when a list takes the key row away', () => {
    const phone = phoneWith({
      'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'owm', WEATHER_API_KEY: 'OWM-KEY' }),
      'pf-provider-keys': JSON.stringify({ WEATHER_PROVIDER: { keys: { owm: 'OWM-KEY' }, spare: '', owner: 'owm' } }),
    });

    launch({ weather: { offered: ['openmeteo'], needsKey: false } });

    const result = phone.keys();

    expect(result).toEqual({ WEATHER_PROVIDER: { keys: {}, spare: '' } });
  });

  /**
   * A saved provider the select does not offer, such as `OWM` against `owm`, opens on a blank
   * select with the key row showing. The row opened blank and a save that touched nothing wrote a blank
   * key, so the weather lost its key. It keeps the key, files it under the provider it was saved with
   * rather than a blank name, and brings it back when that provider is picked.
   */
  test('keeps the key on a blank select through a save that touches nothing', () => {
    const phone = phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'OWM', WEATHER_API_KEY: 'CAP-KEY' }) });
    const app = launch();
    const page = app.open();
    const opened = [page.select().value, page.keyRow().value];

    app.close(page.save());

    const again = app.open();

    again.pick('owm');

    const result = [opened, phone.settings().WEATHER_API_KEY, phone.keys().WEATHER_PROVIDER.keys, again.keyRow().value];

    expect(result).toEqual([['', 'CAP-KEY'], 'CAP-KEY', { owm: 'CAP-KEY' }, 'CAP-KEY']);
  });

  /**
   * A page that offered OpenWeatherMap alone had no select, so its save left the provider out. A list that
   * then put WeatherAPI first moved the face with OpenWeatherMap's key still on the row, and WeatherAPI was
   * asked with it until the next save.
   */
  test('moves the key row with the default when a page with no select saved none', () => {
    const phone = phoneWith({});
    const before = launch({ weather: { offered: ['owm'], needsKey: true } });
    const page = before.open();

    page.typeAt(0, 'FH-ONLY');
    before.close(page.save());

    const after = launch({ weather: { offered: ['weatherapi'], needsKey: true } });
    const settled = phone.settings().WEATHER_API_KEY;
    const opened = after.open().keyRow().value;

    const result = [settled, opened, phone.keys().WEATHER_PROVIDER.keys];

    expect(result).toEqual([undefined, '', { owm: 'FH-ONLY' }]);
  });

  /** A restore from the watch sends the key row and its provider together, so the watch's provider owns the row whatever the phone recorded before. */
  test('files a restored key under the provider the watch sent', () => {
    const phone = phoneWith({ 'pf-provider-keys': JSON.stringify({ WEATHER_PROVIDER: { keys: { tomorrow: 'AV-OWN' }, spare: '', owner: 'tomorrow' } }) });
    const app = launch({ weather: { offered: ['weatherapi', 'tomorrow'], needsKey: true } });

    app.seed({ [MESSAGE_KEYS.WEATHER_PROVIDER]: 'owm', [MESSAGE_KEYS.WEATHER_API_KEY]: 'FH-WATCH' });

    const result = phone.keys().WEATHER_PROVIDER.keys;

    expect(result).toEqual({ tomorrow: 'AV-OWN', owm: 'FH-WATCH' });
  });

  /**
   * A select that no longer offers the saved provider opens blank. The owner's key went to the spare,
   * and the first provider picked was handed it, so WeatherAPI was asked with Tomorrow.io's key.
   */
  test.each([
    ['a provider the select dropped', { WEATHER_PROVIDER: 'tomorrow', WEATHER_API_KEY: 'TM' }, { keys: { tomorrow: 'TM' }, spare: '', owner: 'tomorrow' }, [{ label: 'OpenWeatherMap', value: 'owm' }, { label: 'Open-Meteo', value: 'openmeteo' }, { label: 'WeatherAPI', value: 'weatherapi' }]],
    ['a provider saved in another case', { WEATHER_PROVIDER: 'OWM', WEATHER_API_KEY: 'CAP' }, { keys: { owm: 'CAP' }, spare: '', owner: 'OWM' }, PROVIDERS],
  ])('keeps the owner\'s key from the next provider picked on %s', (_label, settings, held, options) => {
    phoneWith({ 'clay-settings': JSON.stringify(settings), 'pf-provider-keys': JSON.stringify({ WEATHER_PROVIDER: held }) });
    const page = launch(null, weatherPage(options)).open();

    page.pick('weatherapi');

    const result = page.keyRow().value;

    expect(result).toBe('');
  });

  /** On a blank select the row is the spare, so emptying it and saving has to clear the key rather than bring it back on the next open. */
  test('clears the kept key when the row on a blank select is emptied', () => {
    const phone = phoneWith({});
    const options = [{ label: 'Pick One', value: '' }, { label: 'OpenWeatherMap', value: 'owm' }, { label: 'Open-Meteo', value: 'openmeteo' }];
    const app = launch(null, weatherPage(options, null));
    const typed = app.open();

    typed.type('TYPED');
    app.close(typed.save());

    const cleared = app.open();

    cleared.type('');
    app.close(cleared.save());

    const again = app.open();
    const opened = again.keyRow().value;

    again.pick('owm');

    const result = [opened, again.keyRow().value, phone.keys().WEATHER_PROVIDER.spare];

    expect(result).toEqual(['', '', '']);
  });

  /** Clay draws an option whose value is a list as a group. Read as one blank option, the picked provider's key went to the spare and on to the next provider picked. */
  test('reads a provider select with option groups', () => {
    phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'owm', WEATHER_API_KEY: 'OWM' }), 'pf-provider-keys': JSON.stringify({ WEATHER_PROVIDER: { keys: { owm: 'OWM' }, spare: '', owner: 'owm' } }) });
    const grouped = [{ label: 'Free', value: [{ label: 'OpenWeatherMap', value: 'owm' }, { label: 'Open-Meteo', value: 'openmeteo' }] }, { label: 'Paid', value: [{ label: 'WeatherAPI', value: 'weatherapi' }] }];
    const page = launch(null, weatherPage(grouped)).open();
    const opened = page.keyRow().value;

    page.pick('weatherapi');

    const result = [opened, page.keyRow().value];

    expect(result).toEqual(['OWM', '']);
  });

  /**
   * A phone that kept one key on a page with no select recorded no owner, so a list that later moved
   * the default had nothing to move the row from, and WeatherAPI was asked with the OpenWeatherMap key.
   */
  test('moves a key saved with no owner when a later list moves the default', () => {
    const phone = phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_API_KEY: 'OWM-LEGACY', FACE_NOTE: 'Home' }) });

    launch({ weather: { offered: ['owm'], needsKey: true } });
    launch({ weather: { offered: ['weatherapi', 'tomorrow'], needsKey: true } });

    const result = [phone.settings().WEATHER_API_KEY, phone.keys().WEATHER_PROVIDER.keys];

    expect(result).toEqual([undefined, { owm: 'OWM-LEGACY' }]);
  });

  /** A default that moved to Open-Meteo and back to OpenWeatherMap left the row blank for good, with OpenWeatherMap's key still held. */
  test('gives the row its key back when the default returns to a provider that takes one', () => {
    const phone = phoneWith({});
    const first = launch({ weather: { offered: ['owm'], needsKey: true } });
    const page = first.open();

    page.typeAt(0, 'FH-ONLY');
    first.close(page.save());
    launch({ weather: { offered: ['openmeteo', 'weatherapi'], needsKey: true } });
    launch({ weather: { offered: ['owm'], needsKey: true } });

    const result = phone.settings().WEATHER_API_KEY;

    expect(result).toBe('FH-ONLY');
  });

  /** A page with a key row and no select files nothing, so the key saved there has to win over an older held one when the select comes back. */
  test('opens on the key saved by a page with no select', () => {
    phoneWith({ 'clay-settings': JSON.stringify({ WEATHER_PROVIDER: 'openmeteo', WEATHER_API_KEY: '' }), 'pf-provider-keys': JSON.stringify({ WEATHER_PROVIDER: { keys: { owm: 'OLD-OWM' }, spare: '', owner: '' } }) });
    const keyOnly = launch(null, [{ type: 'section', items: [{ type: 'input', messageKey: 'WEATHER_API_KEY', label: 'API Key' }] }, { type: 'submit', defaultValue: 'Save' }]);
    const page = keyOnly.open();

    page.type('NEW-FH');
    keyOnly.close(page.save());

    const result = launch().open().keyRow().value;

    expect(result).toBe('NEW-FH');
  });

  /**
   * A default that moved to Open-Meteo left a blank owner, and each later launch moved the row again,
   * rewriting the settings and sending the watch a restore it did not need.
   */
  test('writes nothing on a second launch with nothing changed', () => {
    const phone = phoneWith({});
    const first = launch({ weather: { offered: ['owm'], needsKey: true } });
    const page = first.open();

    page.typeAt(0, 'FH-ONLY');
    first.close(page.save());
    launch({ weather: { offered: ['openmeteo', 'weatherapi'], needsKey: true } });
    phone.writes.length = 0;

    launch({ weather: { offered: ['openmeteo', 'weatherapi'], needsKey: true } });

    const result = phone.writes;

    expect(result).toEqual([]);
  });
});
