/**
 * Specs for the provider table and the providers list a face's appinfo carries.
 *
 * The list narrows the sites a face asks for, so a list the build misreads costs a wearer either a
 * fetch the phone blocks or a site the face never needed on its install prompt. Worth pinning are
 * each refusal, since a typo that slipped through would leave the face on its full list with no word
 * about why, and the table itself against the providers the phone code really has and the hosts each
 * one really calls, since nothing else ties the two together. The same goes for the default the watch
 * keeps for a plugin source choice, which has to be the page's own and fit the buffer the watch keeps
 * it in, since the C and the phone code each have their own copy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { PROVIDERS, checkProviderKeys, pluginSourceDefaults, readProviders } from './providers';
import { PLUGIN_KINDS } from './plugin-kinds';
import { WEATHER_DOMAINS } from './permissions';
import { WEATHER_PROVIDERS } from '../../ts/weather/weather';
import { weatherSection } from '../../ts/pkjs/config-builder';
import { faceProvidersFor } from '../../ts/face-providers/narrow';
import { allItems } from '../../ts/clay/rows';
import type { ClayConfigItem } from '../../ts/clay/types';

const TS = path.join(import.meta.dirname, '..', '..', 'ts');

// the header holding the buffer the watch keeps the weather source choice in
const PLUGIN_SOURCE_H = path.join(import.meta.dirname, '..', '..', 'c', 'pebble', 'system', 'settings', 'plugin_source.h');

// every key a face with weather, the calendar, and the weather's select key declares
const ALL_KEYS = ['WEATHER_REQUEST', 'WEATHER_TEMPERATURE', 'WEATHER_CONDITIONS', 'WEATHER_OK', 'WEATHER_PROVIDER', 'CALENDAR_STRIP', 'CALENDAR_REQUEST'];

/** An appinfo with every feature key and the given providers. */
function appinfo(providers: unknown, messageKeys: string[] = ALL_KEYS): { providers: unknown; messageKeys: string[] } {
  return { providers, messageKeys };
}

/** The keys a face with no select key declares, for the plugin only lists. */
function withoutSelects(): string[] {
  return ALL_KEYS.filter((key) => key !== 'WEATHER_PROVIDER');
}

/** The table's sites, each once. */
function tableSites(): string[] {
  return [...new Set(PROVIDERS.flatMap((provider) => provider.sites))];
}

/** Every host a provider's file calls, and the files it takes values from in its own providers/ folder. */
function hostsReachedBy(folder: string, name: string, seen = new Set<string>()): string[] {
  if (seen.has(name)) {
    return [];
  }

  seen.add(name);

  const source = fs.readFileSync(path.join(TS, folder, 'providers', `${name}.ts`), 'utf8');
  const hosts = [...source.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((match) => match[1].toLowerCase());
  const imported = [...source.matchAll(/^import (?!type )[^;]*from '\.\/([\w-]+)';/gm)].map((match) => match[1]);

  return [...new Set([...hosts, ...imported.flatMap((file) => hostsReachedBy(folder, file, seen))])];
}

/** True when a site lets the phone reach the host, the way the Pebble app matches them. */
function covers(site: string, host: string): boolean {
  return host === site || host.endsWith('.' + site);
}

/** A buffer size the watch's plugin_source.h defines, such as PLUGIN_SOURCE_WEATHER_LEN. */
function watchBuffer(name: string): number {
  const match = fs.readFileSync(PLUGIN_SOURCE_H, 'utf8').match(new RegExp(`^#define ${name} ([0-9]+)`, 'm'));

  if (!match) {
    throw new Error(`plugin_source.h defines no ${name}`);
  }

  return Number(match[1]);
}

/** The default the framework's weather section gives its Data Source, once a list has narrowed it. */
function narrowedWeatherDefault(list: string[]): unknown {
  const page = [weatherSection({ weather: {} }) as ClayConfigItem];
  const narrowed = faceProvidersFor({ weather: { offered: list } }).narrow(page);

  return allItems(narrowed).find((item) => item.messageKey === 'WEATHER_PROVIDER')?.defaultValue;
}

describe('readProviders', () => {
  /** A face's lists come back as written, so the permissions narrow to exactly what it named. */
  test('gives back the lists a face writes', () => {
    const config = appinfo({ weather: ['plugin', 'openmeteo'] });

    const result = readProviders(config, 'my-face', { PLUGIN_WEATHER: 1 });

    expect(result).toEqual({ weather: ['plugin', 'openmeteo'] });
  });

  /** A list written without its map around it would be read key by key into nonsense. */
  test.each([[['openmeteo']], ['openmeteo'], [null]])('refuses a providers that is not a map, such as %j', (providers) => {
    const call = () => readProviders(appinfo(providers), 'my-face', {});

    expect(call).toThrow("my-face's appinfo providers has to be a map of kind to a list of providers");
  });

  /** A typo such as stock would leave the face on every stock provider with no word about why. */
  test('refuses a kind it does not know, such as stock', () => {
    const call = () => readProviders(appinfo({ stock: ['plugin'] }), 'my-face', {});

    expect(call).toThrow("my-face's appinfo providers names stock, which is not a kind it knows. Only weather takes a providers list");
  });

  /** A list that does not read as names leaves the build guessing what the face meant to offer. */
  test.each([
    ['a bare name', 'openmeteo', 'has to be a list of names as text'],
    ['a number in it', ['openmeteo', 3], 'has to be a list of names as text'],
    ['nothing in it', [], 'is empty. List at least one provider, or leave weather out'],
    ['a name twice', ['openmeteo', 'openmeteo'], 'names openmeteo twice. Take the second one out'],
  ])('refuses a weather list with %s', (_name, list, message) => {
    const call = () => readProviders(appinfo({ weather: list }), 'my-face', {});

    expect(call).toThrow(`my-face's appinfo providers.weather ${message}`);
  });

  /** A typo such as openweather would ship a face that offers a provider the phone has no code for, and so would a keyed provider the phone no longer fetches from. */
  test.each(['openweather', 'owm', 'weatherapi'])('refuses %s, naming the providers the table has', (name) => {
    const call = () => readProviders(appinfo({ weather: [name] }), 'my-face', {});

    expect(call).toThrow(`my-face's appinfo providers.weather names ${name}, which is not a weather provider. The weather providers are openmeteo and plugin`);
  });

  /**
   * A list for a kind only a plugin serves changes nothing, so a face keeping one has to hear that its
   * define does the work. The kinds come from the plugin kinds table, so a kind added there without a
   * refusal here reads as one the build does not know.
   */
  test.each(PLUGIN_KINDS.filter((kind) => kind.define !== 'PLUGIN_WEATHER').map((kind) => [kind.file, kind.define]))('refuses a %s list, naming the define that turns it on', (kind, define) => {
    const call = () => readProviders(appinfo({ [kind]: ['plugin'] }), 'my-face', { [define]: 1 });

    expect(call).toThrow(`my-face's appinfo lists providers.${kind}, but that kind comes only from a plugin, which ${define} in its defines turns on. Take ${kind} out of providers`);
  });

  /**
   * The phone build reads the list before the build knows the keys the features bring, so a weather list
   * on a face that leaves WEATHER_REQUEST to the weather feature has to pass here.
   */
  test('reads a list without looking at the message keys', () => {
    const result = readProviders(appinfo({ weather: ['openmeteo'] }, []), 'my-face', {});

    expect(result).toEqual({ weather: ['openmeteo'] });
  });

  /** A face whose page offers the plugin while its bundle has no plugin code is the bug this catches. */
  test.each([
    ['weather list without the define', { weather: ['plugin', 'openmeteo'] }, {}, 'providers.weather without PLUGIN_WEATHER'],
    ['weather list with the define at 0', { weather: ['plugin', 'openmeteo'] }, { PLUGIN_WEATHER: 0 }, 'providers.weather without PLUGIN_WEATHER'],
  ])('refuses plugin in a %s', (_name, providers, defines, message) => {
    const call = () => readProviders(appinfo(providers), 'my-face', defines);

    expect(call).toThrow(`my-face's appinfo lists plugin in ${message} turned on`);
  });

  /** A define whose list never offers the plugin ships the plugin code with nothing on the page to pick it. */
  test('refuses a define on with a list lacking plugin', () => {
    const call = () => readProviders(appinfo({ weather: ['openmeteo'] }), 'my-face', { PLUGIN_WEATHER: 1 });

    expect(call).toThrow("my-face's appinfo defines PLUGIN_WEATHER, but providers.weather does not list plugin");
  });

  /** A plugin only face without its select key is the shape the refusal asks for, so it has to build. */
  test('takes plugin only weather without its select key', () => {
    const config = appinfo({ weather: ['plugin'] }, withoutSelects());

    const result = readProviders(config, 'my-face', { PLUGIN_WEATHER: 1, PLUGIN_CALENDAR: 1 });

    expect(result).toEqual({ weather: ['plugin'] });
  });

  /** A face that listed hosts for its own iCal link has to hear that the link is gone and what to do instead, not that calendarHosts is an unknown kind. */
  test('refuses calendarHosts, naming the plugin app for an iCal feed', () => {
    const call = () => readProviders(appinfo({ calendarHosts: ['google.com'] }), 'my-face', {});

    expect(call).toThrow("my-face's appinfo lists providers.calendarHosts, the hosts for an iCal link, but the calendar comes only from a Pebble app plugin, such as Calendar Enhanced + iCal for a feed. Take calendarHosts out of providers");
  });
});

describe('checkProviderKeys', () => {
  /**
   * A list for a kind the face does not have narrows nothing, and says the face offers something it
   * never shows. The feature brings the key, so the refusal says to pass it.
   */
  test('refuses weather without its feature key', () => {
    const keys = ALL_KEYS.filter((declared) => declared !== 'WEATHER_REQUEST');
    const lists = readProviders(appinfo({ weather: ['openmeteo'] }, keys), 'my-face', {});

    const call = () => checkProviderKeys(lists, keys, 'my-face');

    expect(call).toThrow("my-face's appinfo lists providers.weather without the WEATHER_REQUEST message key");
    expect(call).toThrow("Pass weather from ts/weather/feature in startPebbleApp's features, which brings the key");
  });

  /** A plugin only face that keeps its select key logs the reset-field error at every launch. */
  test('refuses a plugin only weather list beside its select key', () => {
    const lists = readProviders(appinfo({ weather: ['plugin'] }), 'my-face', { PLUGIN_WEATHER: 1 });

    const call = () => checkProviderKeys(lists, ALL_KEYS, 'my-face');

    expect(call).toThrow('my-face\'s appinfo lists providers.weather as ["plugin"] and still declares WEATHER_PROVIDER. A plugin only list keeps no choice on the watch, so take WEATHER_PROVIDER out of messageKeys');
  });

  /** A face whose keys back every list it gives builds. */
  test('passes every kind with its keys', () => {
    const lists = readProviders(appinfo({ weather: ['plugin', 'openmeteo'] }), 'my-face', { PLUGIN_WEATHER: 1, PLUGIN_CALENDAR: 1 });

    const call = () => checkProviderKeys(lists, ALL_KEYS, 'my-face');

    expect(call).not.toThrow();
  });
});

describe('PROVIDERS', () => {
  /** A face listing every provider has to get today's bytes, which holds only while the table's sites are exactly the framework's lists. */
  test('lists exactly the weather sites the permissions know', () => {
    const result = tableSites().sort();

    expect(result).toEqual([...WEATHER_DOMAINS].sort());
  });

  /** A provider added to the phone code and not here could never be listed, and one here and not there fetches nothing. */
  test('names the weather providers the phone code has', () => {
    const result = PROVIDERS.filter((provider) => !provider.plugin).map((provider) => provider.name).sort();

    expect(result).toEqual([...WEATHER_PROVIDERS].sort());
  });

  /** The weather is the one kind a face lists providers for, so a plugin row for another kind would take a list that changes nothing. */
  test('has a plugin row for the weather alone', () => {
    const result = PROVIDERS.filter((provider) => provider.plugin).map((provider) => provider.plugin.define);

    expect(result).toEqual(['PLUGIN_WEATHER']);
  });

  /** A narrowed face is held to its providers' own sites, so a host a provider calls outside them is blocked on the phone. */
  test.each(PROVIDERS.filter((provider) => !provider.plugin).map((provider) => [provider.name, provider.sites] as const))('covers every host weather provider %s calls', (name, sites) => {
    const result = hostsReachedBy('weather', name).filter((host) => !sites.some((site) => covers(site, host)));

    expect(result).toEqual([]);
  });

  /** A site its provider never calls shows on the install prompt of every face that lists it. */
  test.each(PROVIDERS.filter((provider) => !provider.plugin).map((provider) => [provider.name, provider.sites] as const))('names only sites weather provider %s calls', (name, sites) => {
    const hosts = hostsReachedBy('weather', name);

    const result = sites.filter((site) => !hosts.some((host) => covers(site, host)));

    expect(result).toEqual([]);
  });
});

describe('pluginSourceDefaults', () => {
  /**
   * A face with no list keeps the page's own defaults. A watch that never got a save sends back its
   * default, so one that differed from the page would put a choice the wearer never made back on
   * the phone after a reinstall. A kind with its define at 0 is off, so it gets no default.
   */
  test('gives a face with no list the defaults the framework page shows', () => {
    const result = pluginSourceDefaults({ PLUGIN_WEATHER: 1, PLUGIN_CALENDAR: 1, PLUGIN_STOCKS: 0 }, {});

    expect(result).toEqual({ PLUGIN_SOURCE_WEATHER_DEFAULT: 'openmeteo' });
    expect(weatherSection({ weather: {} })?.items?.find((item) => item.messageKey === 'WEATHER_PROVIDER')?.defaultValue).toBe('openmeteo');
  });

  /** The page defaults to the first custom provider listed wherever plugin sits, so the watch has to as well. */
  test.each([
    [['plugin', 'openmeteo']],
    [['openmeteo', 'plugin']],
  ])('gives a weather list of %j the default the narrowed page shows', (list) => {
    const result = pluginSourceDefaults({ PLUGIN_WEATHER: 1 }, { weather: list }).PLUGIN_SOURCE_WEATHER_DEFAULT;

    expect(result).toBe(narrowedWeatherDefault(list));
  });

  /** A plugin only weather list and a kind with no select keep no choice on the watch, so a default for either would ask the C for a field that is not there. */
  test('gives plugin only weather, and a kind with no select, no default', () => {
    const result = pluginSourceDefaults({ PLUGIN_WEATHER: 1, PLUGIN_CALENDAR: 1, PLUGIN_STOCKS: 1, PLUGIN_MUSIC: 1 }, { weather: ['plugin'] });

    // strict, since a key set to undefined still counts as one when the manifest decides whether to write the list
    expect(result).toStrictEqual({});
  });

  /**
   * The watch keeps the choice in a fixed buffer, so a provider name that does not fit is kept cut
   * short. The phone then reads it back after a reinstall as a provider no page offers.
   */
  test('fits every weather value the page saves in the buffer the watch keeps it in', () => {
    const size = watchBuffer('PLUGIN_SOURCE_WEATHER_LEN');

    const result = PROVIDERS.filter((provider) => provider.name.length + 1 > size).map((provider) => provider.name);

    expect(result).toEqual([]);
  });
});
