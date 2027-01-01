/**
 * Specs for which placed panels a settings page warns about.
 *
 * The warning is the wearer's one chance to hear a panel will sit empty before saving. Worth pinning
 * are the rules a reader cannot check by eye: a panel that only reads a plugin warns whatever else is
 * picked, a weather panel only warns while its source is the plugin, a served kind and a face
 * with no plugin kinds never warn, and plugins off folds every kind into one warning.
 * The kinds with a choice and the kinds with words are written out here, so they are checked against
 * the build's own tables.
 *
 * A face can name a store plugin for a kind, and the warning then ends by naming it. Worth pinning are
 * that a plugin two kinds suggest is named once, and that a kind with no suggestion keeps its words as
 * they were.
 */

import { describe, test, expect, expectTypeOf } from 'vitest';
import { CHOSEN_KINDS, KIND_NEEDS, pluginWarnings, warningText } from './warnings';
import type { KindState, PluginKind, SuggestedPlugin } from './warnings';
import type { PluginKindState, SuggestedPlugin as PageSuggestedPlugin } from './page';
import { PROVIDERS } from '../../tools/manifest/providers.ts';
import { PLUGIN_KINDS } from '../../tools/manifest/plugin-kinds.ts';

/** A face's panels and the kind each reads. Battery reads none, so it is left out. */
const PANEL_KINDS: Record<string, PluginKind> = {
  'Phone Battery': 'phone',
  'Battery Battery': 'phone',
  'Now Playing': 'music',
  'Weather': 'weather',
  'Humidity': 'weather',
  'Stock': 'stocks',
  'Watchlist': 'stocks',
  'Agenda': 'calendar',
  'Crypto': 'crypto',
};

/** One store plugin suggested for both stocks and crypto, as a face would name it. */
const STOCKS_CRYPTO: SuggestedPlugin = { name: 'Stocks + Crypto', listing: 'https://apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7' };

/** A second plugin, suggested for weather. */
const WEATHER_ENHANCED: SuggestedPlugin = { name: 'Weather Enhanced', listing: 'https://apps.repebble.com/weather-enhanced_f62c8e74dd3c4157abf09a49' };

describe('pluginWarnings', () => {
  /** With plugins off the phone and music panels sit empty, so both are named in the one warning. */
  test('folds every panel into one warning while plugins are off', () => {
    const states = { phone: 'off', music: 'off', weather: 'off' } as const;

    const result = pluginWarnings(['Phone Battery', 'Now Playing', 'Battery Battery'], PANEL_KINDS, states, {});

    expect(result).toEqual([{ state: 'off', kind: null, panels: ['Phone Battery', 'Now Playing', 'Battery Battery'] }]);
  });

  /** A weather panel on a fetched source fills with plugins off, so warning there would send the wearer looking for nothing. */
  test('leaves out a weather panel whose source is not the plugin', () => {
    const states = { weather: 'off' } as const;

    const result = pluginWarnings(['Weather', 'Humidity'], PANEL_KINDS, states, { weather: false });

    expect(result).toEqual([]);
  });

  /**
   * Stocks and the calendar come only from a plugin, so their panels warn with no select picked for
   * them. Counting either as a kind with a choice kept its panels quiet while the watch showed NO PLUGIN
   * or an empty agenda.
   */
  test.each([
    ['stocks', ['Weather', 'Stock', 'Watchlist', 'Stock'], ['Stock', 'Watchlist']],
    ['calendar', ['Weather', 'Agenda'], ['Agenda']],
  ] as const)('warns about a %s panel when the phone has no plugin for it, with no choice picked', (kind, placed, panels) => {
    const states = { [kind]: 'missing', weather: 'served' } as const;

    const result = pluginWarnings([...placed], PANEL_KINDS, states, { weather: true });

    expect(result).toEqual([{ state: 'missing', kind, panels: [...panels] }]);
  });

  /** Each missing kind needs its own plugin, so each gets its own warning, in the same order every time. */
  test('gives each missing kind its own warning in the kinds order', () => {
    const states = { calendar: 'missing', phone: 'missing' } as const;

    const result = pluginWarnings(['Agenda', 'Phone Battery'], PANEL_KINDS, states, { calendar: true });

    expect(result.map((warning) => warning.kind)).toEqual(['phone', 'calendar']);
  });

  /** Stocks and crypto both pointing at one plugin under plugins off would otherwise tell the wearer to get it twice. */
  test('suggests a plugin two kinds share once under plugins off', () => {
    const states = { stocks: 'off', crypto: 'off', weather: 'off' } as const;
    const suggestions = { stocks: STOCKS_CRYPTO, crypto: STOCKS_CRYPTO, weather: WEATHER_ENHANCED };

    const result = pluginWarnings(['Crypto', 'Stock', 'Weather'], PANEL_KINDS, states, { stocks: true, weather: true }, suggestions);

    expect(result).toEqual([{ state: 'off', kind: null, panels: ['Crypto', 'Stock', 'Weather'], suggested: [STOCKS_CRYPTO, WEATHER_ENHANCED] }]);
  });

  /** A plugin suggested for a kind whose panels are not warned about would point the wearer at something the face is not short of. */
  test('suggests only the plugins of the kinds it warns about', () => {
    const states = { weather: 'missing', phone: 'missing' } as const;

    const result = pluginWarnings(['Phone Battery', 'Weather'], PANEL_KINDS, states, { weather: false }, { weather: WEATHER_ENHANCED });

    expect(result).toEqual([{ state: 'missing', kind: 'phone', panels: ['Phone Battery'] }]);
  });

  /** The watch's own battery reads no plugin, so naming it under plugins off would send the wearer looking for nothing. */
  test('says nothing about a panel the face gives no kind', () => {
    const states = { phone: 'off' } as const;

    const result = pluginWarnings(['Battery'], PANEL_KINDS, states, {});

    expect(result).toEqual([]);
  });
});

describe('the kinds tables', () => {
  /**
   * A kind given a source select in the build without a place here would warn even while the
   * wearer picked a fetched source for it, and one here with no select would never warn at all.
   */
  test('the chosen kinds are the kinds whose plugin has a source select', () => {
    const result = PROVIDERS.filter((provider) => provider.plugin && provider.plugin.selectKey).map(() => 'weather');

    expect([...CHOSEN_KINDS]).toEqual(result);
  });

  /** A state the plugin page records that this does not know would never warn, and a suggestion in another shape would be dropped. npm run typecheck fails on either drift. */
  test('knows every state the plugin page records and the shape of its suggestions', () => {
    expectTypeOf<KindState>().toEqualTypeOf<PluginKindState>();
    expectTypeOf<SuggestedPlugin>().toEqualTypeOf<PageSuggestedPlugin>();
  });

  /** A kind with no words here would tell the wearer only that the panel needs "a plugin". */
  test('every plugin kind has its own words', () => {
    const result = KIND_NEEDS.map((entry) => entry[0]).sort();

    expect(result).toEqual(PLUGIN_KINDS.map((kind) => kind.file).sort());
  });
});

describe('warningText', () => {
  /** Three or more panels read as a list, and the verb agrees with more than one. */
  test('names the kind\'s plugin and lists three panels with a serial comma', () => {
    const result = warningText({ state: 'missing', kind: 'weather', panels: ['Weather', 'Humidity', 'UV'] });

    expect(result).toBe('Weather, Humidity, and UV need a weather plugin in the Pebble app, and your phone has none yet.');
  });

  /** Plugins off covering two suggesting kinds names both plugins as one list. */
  test('names two suggested plugins as a list under plugins off', () => {
    const result = warningText({ state: 'off', kind: null, panels: ['Stock', 'Weather'], suggested: [STOCKS_CRYPTO, WEATHER_ENHANCED] });

    expect(result).toBe('Stock and Weather need a newer Pebble app, or its plugins enabled from its Apps list. Get Stocks + Crypto and Weather Enhanced.');
  });
});
