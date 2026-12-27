// @vitest-environment jsdom
/**
 * Specs for which placed panels a builder warns about.
 *
 * The warning is the wearer's one chance to hear a panel will sit empty before saving. Worth pinning
 * are the rules a reader cannot check by eye: a panel that only reads a plugin warns whatever else is
 * picked, a weather panel only warns while its source is the plugin, a served kind and a face
 * with no plugin kinds never warn, and plugins off folds every kind into one warning.
 * The kinds with a choice and the kinds with words are written out here, so they are checked against
 * the build's own tables, and the box reads the framework's plugin kinds row and redraws on the hook
 * the page code calls.
 *
 * A face can name a store plugin for a kind, and the warning then ends by naming it. Worth pinning are
 * that a plugin two kinds suggest is named once, that a kind with no suggestion keeps its words as
 * they were, and that the name only links where the page has `Pebble.openUrl`, since a plain link
 * would load the listing over the settings page and lose the wearer's changes.
 */

import { describe, test, expect, expectTypeOf, beforeEach, afterEach, vi } from 'vitest';
import { CHOSEN_KINDS, KIND_NEEDS, createPluginWarnings, pluginWarnings, warningText } from './plugin-warnings';
import type { KindState, PluginKind, PluginSourcesHost, SuggestedPlugin } from './plugin-warnings';
import type { PluginKindState, SuggestedPlugin as PageSuggestedPlugin } from '../../../../plugin-sources/page';
import { PLUGIN_KINDS_CLASS, PLUGIN_SUGGESTED_ATTRIBUTE } from '../../../../plugin-sources/kinds-component';
import { PROVIDERS } from '../../../../../tools/manifest/providers.ts';
import { PLUGIN_KINDS } from '../../../../../tools/manifest/plugin-kinds.ts';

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

beforeEach(() => {
  document.body.innerHTML = '';
});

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
    const result = PROVIDERS.filter((provider) => provider.plugin && provider.plugin.selectKey).map((provider) => provider.kind);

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

describe('createPluginWarnings', () => {
  afterEach(() => {
    delete (window as unknown as { Pebble?: unknown }).Pebble;
  });

  /** Builds a page holding the framework's kinds row with the given value and suggestions, and a builder with its watch in it. */
  function mountBuilder(kindsValue: string | null, suggested?: string) {
    if (kindsValue !== null) {
      const store = document.createElement('input');

      store.type = 'hidden';
      store.className = PLUGIN_KINDS_CLASS;
      store.value = kindsValue;

      if (suggested !== undefined) {
        store.setAttribute(PLUGIN_SUGGESTED_ATTRIBUTE, suggested);
      }

      document.body.appendChild(store);
    }

    const root = document.createElement('div') as PluginSourcesHost;
    const watch = document.createElement('div');
    const palette = document.createElement('div');

    root.appendChild(watch);
    root.appendChild(palette);
    document.body.appendChild(root);

    const view = createPluginWarnings({ root, after: watch, panelKinds: PANEL_KINDS });

    return { root, watch, view };
  }

  /** The words on show, one per warning. */
  function shown(): string[] {
    return Array.from(document.querySelectorAll('.pf-plugin-warning')).map((note) => note.lastChild.textContent);
  }

  /** The warnings belong under the watch and above the palette, where the wearer is looking as they drag. */
  test('puts the box straight after the watch', () => {
    const { watch } = mountBuilder('{"music":"off"}');

    const result = (watch.nextSibling as HTMLElement).className;

    expect(result).toBe('pf-plugin-warnings');
  });

  /** The page code finds a builder by this hook, so a builder that never hung it would never hear the sources. */
  test('redraws when the page code hands the picked sources to the hook', () => {
    const { root, view } = mountBuilder('{"weather":"missing"}');

    view.update(['Weather']);
    root._pfPluginSources({ weather: true });
    const result = shown();

    expect(result).toEqual(['Weather needs a weather plugin in the Pebble app, and your phone has none yet.']);
  });

  /** Until the page code says otherwise, a weather panel's source is not known to be the plugin, so it is not named. */
  test('names no chosen kind before the picked sources arrive', () => {
    const { view } = mountBuilder('{"weather":"missing","music":"missing"}');

    view.update(['Weather', 'Now Playing']);
    const result = shown();

    expect(result).toEqual(['Now Playing needs a music plugin in the Pebble app, and your phone has none yet.']);
  });

  /** An empty box would still take up room between the watch and the palette. */
  test('hides the box while every placed panel can fill', () => {
    mountBuilder('{"music":"served"}').view.update(['Now Playing']);

    const result = document.querySelector<HTMLElement>('.pf-plugin-warnings').hidden;

    expect(result).toBe(true);
  });

  /** With plugins on the Pebble app gives the page openUrl, which asks before leaving, so the name links and a tap opens the listing there. */
  test('links the suggested plugin through openUrl where the page has it', () => {
    const openUrl = vi.fn(() => Promise.resolve());

    (window as unknown as { Pebble: unknown }).Pebble = { openUrl };

    const { root, view } = mountBuilder('{"stocks":"missing"}', JSON.stringify({ stocks: STOCKS_CRYPTO }));

    view.update(['Stock']);
    root._pfPluginSources({ stocks: true });

    const link = document.querySelector<HTMLAnchorElement>('.pf-plugin-warning a.pf-plugin-link');

    link.click();

    expect(link.textContent).toBe('Stocks + Crypto');
    expect(openUrl).toHaveBeenCalledWith(STOCKS_CRYPTO.listing);
    expect(document.querySelector('.pf-plugin-address')).toBeNull();
  });

  /** A plain link would load the listing over the settings page and lose every change, so without openUrl the name is text and the address sits under it. */
  test('writes the listing address under a plain name where the page has no openUrl', () => {
    const { view } = mountBuilder('{"crypto":"off"}', JSON.stringify({ crypto: STOCKS_CRYPTO }));

    view.update(['Crypto']);

    expect(document.querySelector('.pf-plugin-link')).toBeNull();
    expect(document.querySelector('.pf-plugin-name').textContent).toBe('Stocks + Crypto');
    expect(document.querySelector('.pf-plugin-address').textContent).toBe('apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7');
  });

  /** A javascript: address would run script when tapped, so a suggestion that is not https is dropped and the words read as they would with none. */
  test('drops a suggestion whose address is not https', () => {
    const { view } = mountBuilder('{"crypto":"off"}', JSON.stringify({ crypto: { name: 'Elsewhere', listing: 'javascript:alert(1)' } }));

    view.update(['Crypto']);
    const result = shown();

    expect(result).toEqual(['Crypto needs a newer Pebble app, or its plugins enabled from its Apps list.']);
  });

  /** A kinds row that does not hold an object of states must leave the builder working, with nothing to warn about. */
  test.each([['not json'], ['["off"]'], ['null']])('reads a kinds row holding %s as no kinds', (value) => {
    mountBuilder(value).view.update(['Now Playing', 'Phone Battery']);

    const result = shown();

    expect(result).toEqual([]);
  });
});
