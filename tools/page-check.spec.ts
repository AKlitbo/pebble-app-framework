/**
 * Specs for the settings page check's own decisions.
 *
 * The browser part runs only under npm run check:pages. What can be checked here is how the check
 * reads a page against its scenario, how it reads a save and the custom function's text, that the words
 * it looks for are the page's own, and that the scenario table asks only about keys its fixtures
 * declare. A comparison that is wrong passes a broken page, and so does looking for a row to stay
 * hidden when the fixture never declares its key.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { ANDROID_ONLY, BUILT_IN_TAG, OFF_TAG, CALENDAR_EMPTY_TEXT, CALENDAR_NOT_STANDARD_TEXT, CALENDAR_PERMISSION_TEXT, CALENDAR_SOURCE_TEXT, DOLLAR_NAME, DOLLAR_NOT_STANDARD_TEXT, INSTALLED_TAG, COORDS_TEXT, MET_NORWAY_LISTING, STOCKS_CRYPTO_LISTING, PEBBLE_STOCKS_LISTING, WEATHER_PLUS_LISTING, WEATHER_ENHANCED_LISTING, MUSIC_NO_PLUGIN_TEXT, MUSIC_NOT_STANDARD_TEXT, MUSIC_PERMISSION_TEXT, NOT_STANDARD_TEXT, STOCK_NO_PLUGIN_TEXT, STOCK_SOURCE_TEXT, CRYPTO_NO_PLUGIN_TEXT, CRYPTO_SOURCE_TEXT, READINGS_NO_PLUGIN_TEXT, READINGS_SOURCE_TEXT, PANEL_OFF_TEXT, PANEL_TITLE, PERMISSION_TEXT, PHONE_NO_PLUGIN_TEXT, PLUGINS_OFF_TEXT, PLUGIN_KINDS_CLASS, PLUGIN_SUGGESTED_ATTRIBUTE, pluginKindsProblems, SCENARIOS, SOURCE_TEXT, customFnProblems, expectationProblems, locationFieldProblems, paddingProblems, themePickerProblems, panelProblems, pickScenarios, saveProblems, savedPayload, scenarioFace, withAndroidHead, type LocationField, type Observed, type ThemePicker, type ObservedPadding, type ObservedPanel, type PaddingRow, type PanelExpectation, type Scenario } from './page-check.ts';
import { COORDS_TEXT as WEATHER_COORDS_TEXT, WEATHER_TEXTS } from '../src/ts/plugin-sources/weather.ts';
import { CALENDAR_TEXTS } from '../src/ts/plugin-sources/calendar.ts';
import { CALENDAR_ICAL_LISTING } from './page-check.ts';
import { MUSIC_TEXTS } from '../src/ts/plugin-sources/music.ts';
import { PHONE_TEXTS } from '../src/ts/plugin-sources/phone.ts';
import { STOCK_TEXTS } from '../src/ts/plugin-sources/stocks.ts';
import { CRYPTO_TEXTS } from '../src/ts/plugin-sources/crypto.ts';
import { READINGS_TEXTS } from '../src/ts/plugin-sources/readings.ts';
import { PAGE_KEYS_FIELD } from '../src/ts/pkjs/provider-keys.ts';
import { PANEL_TITLE_MARK, PLUGIN_KINDS_CLASS as PAGE_PLUGIN_KINDS_CLASS, PLUGIN_SUGGESTED_ATTRIBUTE as PAGE_PLUGIN_SUGGESTED_ATTRIBUTE, PLUGINS_OFF_TEXT as PAGE_PLUGINS_OFF_TEXT } from '../src/ts/plugin-sources/page.ts';
import panel from '../src/ts/plugin-sources/panel.ts';
import { KNOWN_PLUGINS, storeListing } from '../src/ts/plugin-sources/directory.ts';

/** A page where the API key row is drawn but hidden, and the Data Source select offers two sources. */
const observed: Observed = {
  keys: { WEATHER_API_KEY: { exists: true, visible: false }, LOCATION_NAME: { exists: false, visible: false } },
  texts: { 'Location Settings': false },
  notes: { 'Allow Location.': { visible: true, badged: false }, 'From the Pebble app.': { visible: false, badged: false } },
  options: { WEATHER_PROVIDER: ['openmeteo', 'plugin'], CALENDAR_SOURCE: null },
  order: ['WEATHER_PROVIDER', 'LOCATION_USE_GPS'],
  places: { 'Add a Calendar panel.': { CALENDAR_SOURCE: 'above', CALENDAR_POLL: null } },
};

describe('expectationProblems', () => {
  /** A marked row that stays hidden once a plugin is unpicked is the bug a wearer would see as a lost setting. */
  test('names a row that is hidden but should show', () => {
    const result = expectationProblems(observed, { visible: ['WEATHER_API_KEY'] }, 'on load');

    expect(result).toEqual(['on load, WEATHER_API_KEY is hidden but should show']);
  });

  /** A row the page dropped is not a row that shows, so a check for it showing has to fail. */
  test('names a row that is not on the page at all', () => {
    const result = expectationProblems(observed, { visible: ['LOCATION_NAME'] }, 'on load');

    expect(result).toEqual(['on load, LOCATION_NAME is not on the page']);
  });

  /** A row the page dropped cannot show, so a check for it hiding passes. */
  test('counts a row that is not on the page as hidden', () => {
    const result = expectationProblems(observed, { hidden: ['LOCATION_NAME', 'WEATHER_API_KEY'] }, 'on load');

    expect(result).toEqual([]);
  });

  /** Every listed text has to show, so one showing does not cover another that never appears. */
  test('names each listed text that does not show, even beside one that does', () => {
    const page: Observed = { ...observed, texts: { 'Location Settings': true, 'Allow the plugin.': false } };

    const result = expectationProblems(page, { textsVisible: ['Location Settings', 'Allow the plugin.'] }, 'on load');

    expect(result).toEqual(['on load, no row showing "Allow the plugin."']);
  });

  /** A Preferred Source offered with no plugin on the phone saves a source that can never answer. */
  test('names an option that should be left out', () => {
    const result = expectationProblems(observed, { options: [{ key: 'WEATHER_PROVIDER', has: ['openmeteo'], lacks: ['plugin'] }] }, 'on load');

    expect(result).toEqual(['on load, WEATHER_PROVIDER offers plugin but should not']);
  });

  /** A note found only as a plain text row would mean the component never drew it, so a note has to be found as a note. */
  test('names a note that should show and does not', () => {
    const result = expectationProblems(observed, { notesVisible: ['From the Pebble app.', 'Never drawn.'] }, 'on load');

    expect(result).toEqual(['on load, no note showing "From the Pebble app."', 'on load, no note showing "Never drawn."']);
  });

  /** A warning note shown while no plugin is picked tells the wearer about a source they are not using. */
  test('names a note that shows but should be hidden', () => {
    const result = expectationProblems(observed, { notesHidden: ['Allow Location.', 'From the Pebble app.'] }, 'on load');

    expect(result).toEqual(['on load, a note shows "Allow Location." but should be hidden']);
  });

  /** A warning without its badge reads as a plain line the wearer skims past. */
  test('names a warning note drawn without its badge', () => {
    const result = expectationProblems(observed, { badged: ['Allow Location.'] }, 'on load');

    expect(result).toEqual(['on load, the note "Allow Location." carries no badge']);
  });

  /** An empty week drawn as a warning reads as something broken the wearer has to fix. */
  test('names a calm note drawn with the warning badge', () => {
    const page: Observed = { ...observed, notes: { 'Events may be missing.': { visible: true, badged: true } } };

    const result = expectationProblems(page, { unbadged: ['Events may be missing.'] }, 'on load');

    expect(result).toEqual(['on load, the note "Events may be missing." carries the warning badge but should not']);
  });

  /** A calm note that never shows is missing, not calm, so the check has to say so rather than pass it. */
  test('names a calm note that does not show', () => {
    const result = expectationProblems(observed, { unbadged: ['From the Pebble app.'] }, 'on load');

    expect(result).toEqual(['on load, no note showing "From the Pebble app."']);
  });

  /** A select landing above the section's lead line puts the line about the panel under a choice it has nothing to do with. */
  test('names a text row on the wrong side of a row', () => {
    const result = expectationProblems(observed, { textsBelow: [{ text: 'Add a Calendar panel.', key: 'CALENDAR_SOURCE' }] }, 'on load');

    expect(result).toEqual(['on load, the row "Add a Calendar panel." sits above CALENDAR_SOURCE, not below it']);
  });

  /** A row that is not on the page has no side to be on, which is a problem of its own rather than a pass. */
  test('names a text row placed against a row that is not on the page', () => {
    const result = expectationProblems(observed, { textsAbove: [{ text: 'Add a Calendar panel.', key: 'CALENDAR_POLL' }] }, 'on load');

    expect(result).toEqual(['on load, the row "Add a Calendar panel." or CALENDAR_POLL is not on the page to place']);
  });

  /** Rows hiding above the select the wearer just changed make the page jump under their finger. */
  test('names rows that run in another order than expected', () => {
    const result = expectationProblems(observed, { order: ['LOCATION_USE_GPS', 'WEATHER_PROVIDER'] }, 'on load');

    expect(result).toEqual(['on load, the rows run WEATHER_PROVIDER then LOCATION_USE_GPS, not LOCATION_USE_GPS then WEATHER_PROVIDER']);
  });

  /** A select the page dropped cannot offer anything, which is a problem of its own rather than a missing option. */
  test('names a select that is not on the page', () => {
    const result = expectationProblems(observed, { options: [{ key: 'CALENDAR_SOURCE', has: ['plugin'] }] }, 'on load');

    expect(result).toEqual(['on load, the CALENDAR_SOURCE select is not on the page']);
  });
});

describe('pluginKindsProblems', () => {
  /** A store built after the face's builder is one the builder never finds, so its panels would never warn. */
  test('names a store that is not the first row Clay builds', () => {
    const result = pluginKindsProblems({ first: false, states: { music: 'off' } }, { music: 'off' });

    expect(result).toEqual(['the plugin kinds store is not the first row Clay builds, so a component above it cannot read it']);
  });

  /** A kind read as served on a phone with plugins off is a warning the wearer never gets. */
  test('names a kind holding another state', () => {
    const result = pluginKindsProblems({ first: true, states: { music: 'served' } }, { music: 'off' });

    expect(result).toEqual(['the plugin kinds store holds {"music":"served"}, not {"music":"off"}']);
  });

  /** A page with no store gives a face's components nothing to read. */
  test('names a page with no store', () => {
    const result = pluginKindsProblems({ first: false, states: null }, { music: 'off' });

    expect(result).toEqual(['the page holds no plugin kinds store a component can read']);
  });

  /** A suggestion missing from the store is a warning that never names the plugin the face picked. */
  test('names a store missing the suggested plugin', () => {
    const suggested = { crypto: { name: 'Stocks + Crypto', listing: STOCKS_CRYPTO_LISTING } };

    const result = pluginKindsProblems({ first: true, states: { crypto: 'missing' }, suggested: null }, { crypto: 'missing' }, suggested);

    expect(result).toEqual([`the plugin kinds store suggests {}, not ${JSON.stringify(suggested)}`]);
  });
});

describe('savedPayload', () => {
  /** Clay sends the settings as URI-encoded JSON after the #, each key holding its value in an object. */
  test('reads the settings out of the close address', () => {
    const url = 'pebblejs://close#' + encodeURIComponent(JSON.stringify({ WEATHER_PROVIDER: { value: 'plugin' } }));

    const result = savedPayload(url);

    expect(result).toEqual({ WEATHER_PROVIDER: { value: 'plugin' } });
  });

  /** Chromium also navigates to about:blank once pebblejs:// fails, and that is not a save. */
  test('reads any other address as no save', () => {
    const result = savedPayload('about:blank');

    expect(result).toBeNull();
  });

  /** A save cut short is not a save, rather than a crash that hides the page's own problems. */
  test('reads settings that do not parse as no save', () => {
    const result = savedPayload('pebblejs://close#%7B%22WEATHER');

    expect(result).toBeNull();
  });
});

describe('saveProblems', () => {
  /** A select the page dropped saves nothing, and the watch keeps a source the wearer thinks they changed. */
  test('names a key the save leaves out', () => {
    const result = saveProblems({}, { WEATHER_PROVIDER: 'plugin' });

    expect(result).toEqual(['the save carries no WEATHER_PROVIDER']);
  });

  /** Clay saves a select's value as text, so a number where text belongs is a different value on the watch. */
  test('tells a number from the same number as text', () => {
    const result = saveProblems({ CALENDAR_POLL: { value: '1' } }, { CALENDAR_POLL: 1 });

    expect(result).toEqual(['the save carries CALENDAR_POLL as "1", not 1']);
  });
});

describe('saveProblems with values the save must not carry', () => {
  /** A save carrying plugin with no plugin on offer puts the face on a source the phone cannot serve. */
  test('names a value the save must not carry', () => {
    const result = saveProblems({ WEATHER_PROVIDER: { value: 'plugin' } }, {}, { WEATHER_PROVIDER: ['plugin'] });

    expect(result).toEqual(['the save carries WEATHER_PROVIDER as "plugin", which it must not']);
  });

  /** A key the save leaves out carries nothing, so it carries none of the values it must not. */
  test('passes a save that leaves the key out', () => {
    const result = saveProblems({}, {}, { WEATHER_PROVIDER: ['plugin'] });

    expect(result).toEqual([]);
  });
});

describe('customFnProblems', () => {
  /** The page as Clay writes it around a custom function's text. */
  function pageWith(source: string): string {
    return `<script>window.customFn=${source},window.clayComponents={}</script>`;
  }

  /** A replacement pattern in the text is read by Clay's string replace, and the page script breaks. */
  test.each(['$$', '$&', '$`', '$\''])('names %s in the text', (pattern) => {
    const source = `function () { var text = '${pattern}'; }`;

    const result = customFnProblems(pageWith(source), source);

    expect(result).toEqual([`the custom function's text holds ${pattern}, which Clay's string replace reads as a pattern`]);
  });

  /** A page whose custom function was changed on the way in runs code nobody wrote. */
  test('names text the page does not carry whole', () => {
    const source = 'function () { var price = 1; }';

    const result = customFnProblems(pageWith('function () { var price = 2; }'), source);

    expect(result).toEqual(['the page does not carry the custom function text exactly as Clay was handed it']);
  });

  /** A lone dollar sign before a letter is no pattern, and a row element named with one is everywhere in Clay code. */
  test('passes text carried whole with a plain dollar sign in it', () => {
    const source = 'function () { this.$element = null; }';

    const result = customFnProblems(pageWith(source), source);

    expect(result).toEqual([]);
  });
});

describe('pickScenarios', () => {
  /** With no names the check runs everything, which is what npm run check:pages does. */
  test('runs every scenario when none is named', () => {
    const result = pickScenarios([], SCENARIOS);

    expect(result).toBe(SCENARIOS);
  });

  /** A typo would otherwise run nothing and report every scenario passed. */
  test('refuses a scenario name it does not know', () => {
    const result = () => pickScenarios(['no-defiens'], SCENARIOS);

    expect(result).toThrow('no scenario called no-defiens');
  });
});

describe('the words the scenarios look for', () => {
  /** The address the directory gives a plugin's store listing. */
  function listingOf(name: string): string | null {
    return storeListing(KNOWN_PLUGINS.find((plugin) => plugin.name === name) as (typeof KNOWN_PLUGINS)[number]);
  }

  /** A line for no plugin names the panel by its title, which the page puts in for its mark. */
  function withPanelTitle(text: unknown): string {
    return String(text).split(PANEL_TITLE_MARK).join(panel.PANEL_TITLE);
  }

  /**
   * A copy that drifted from the page's own words would have the check look for a row that never shows,
   * read every page as having no store, or pass links to a listing the panel does not open.
   */
  test('match the words, names, and listings the page uses', () => {
    const result = {
      NOT_STANDARD_TEXT, DOLLAR_NOT_STANDARD_TEXT, PERMISSION_TEXT, SOURCE_TEXT, PLUGINS_OFF_TEXT, COORDS_TEXT,
      CALENDAR_NOT_STANDARD_TEXT, CALENDAR_PERMISSION_TEXT, CALENDAR_EMPTY_TEXT, CALENDAR_SOURCE_TEXT,
      MUSIC_NO_PLUGIN_TEXT, MUSIC_PERMISSION_TEXT, MUSIC_NOT_STANDARD_TEXT, PHONE_NO_PLUGIN_TEXT,
      STOCK_SOURCE_TEXT, STOCK_NO_PLUGIN_TEXT, CRYPTO_SOURCE_TEXT, CRYPTO_NO_PLUGIN_TEXT,
      READINGS_SOURCE_TEXT, READINGS_NO_PLUGIN_TEXT,
      PLUGIN_KINDS_CLASS, PLUGIN_SUGGESTED_ATTRIBUTE,
      PANEL_TITLE, PANEL_OFF_TEXT, BUILT_IN_TAG, OFF_TAG, INSTALLED_TAG, ANDROID_ONLY,
      MET_NORWAY_LISTING, WEATHER_PLUS_LISTING, WEATHER_ENHANCED_LISTING, PEBBLE_STOCKS_LISTING, STOCKS_CRYPTO_LISTING, CALENDAR_ICAL_LISTING,
    };

    expect(result).toEqual({
      NOT_STANDARD_TEXT: WEATHER_TEXTS.notStandard?.('<img src=x onerror=alert(1)>'),
      DOLLAR_NOT_STANDARD_TEXT: WEATHER_TEXTS.notStandard?.(DOLLAR_NAME),
      PERMISSION_TEXT: WEATHER_TEXTS.permissionDenied,
      SOURCE_TEXT: WEATHER_TEXTS.source,
      PLUGINS_OFF_TEXT: PAGE_PLUGINS_OFF_TEXT,
      COORDS_TEXT: WEATHER_COORDS_TEXT,
      CALENDAR_NOT_STANDARD_TEXT: CALENDAR_TEXTS.notStandardNoSelect?.('Odd Calendar'),
      CALENDAR_PERMISSION_TEXT: CALENDAR_TEXTS.permissionDenied,
      CALENDAR_EMPTY_TEXT: CALENDAR_TEXTS.empty,
      CALENDAR_SOURCE_TEXT: CALENDAR_TEXTS.source,
      MUSIC_NO_PLUGIN_TEXT: MUSIC_TEXTS.noPlugin,
      MUSIC_PERMISSION_TEXT: MUSIC_TEXTS.permissionDenied,
      MUSIC_NOT_STANDARD_TEXT: MUSIC_TEXTS.notStandard?.('Odd Music'),
      PHONE_NO_PLUGIN_TEXT: PHONE_TEXTS.noPlugin,
      STOCK_SOURCE_TEXT: STOCK_TEXTS.source,
      STOCK_NO_PLUGIN_TEXT: withPanelTitle(STOCK_TEXTS.noPlugin),
      CRYPTO_SOURCE_TEXT: CRYPTO_TEXTS.source,
      CRYPTO_NO_PLUGIN_TEXT: withPanelTitle(CRYPTO_TEXTS.noPlugin),
      READINGS_SOURCE_TEXT: READINGS_TEXTS.source,
      READINGS_NO_PLUGIN_TEXT: READINGS_TEXTS.noPlugin,
      PLUGIN_KINDS_CLASS: PAGE_PLUGIN_KINDS_CLASS,
      PLUGIN_SUGGESTED_ATTRIBUTE: PAGE_PLUGIN_SUGGESTED_ATTRIBUTE,
      PANEL_TITLE: panel.PANEL_TITLE,
      PANEL_OFF_TEXT: panel.PANEL_OFF_TEXT,
      BUILT_IN_TAG: panel.BUILT_IN_TAG,
      OFF_TAG: panel.OFF_TAG,
      INSTALLED_TAG: panel.INSTALLED_TAG,
      ANDROID_ONLY: KNOWN_PLUGINS.find((plugin) => plugin.name === 'Music')?.where,
      MET_NORWAY_LISTING: listingOf('MET Norway Weather'),
      WEATHER_PLUS_LISTING: listingOf('Weather+'),
      WEATHER_ENHANCED_LISTING: listingOf('Weather Enhanced'),
      PEBBLE_STOCKS_LISTING: listingOf('Stocks'),
      STOCKS_CRYPTO_LISTING: listingOf('Stocks + Crypto'),
      CALENDAR_ICAL_LISTING: listingOf('Calendar Enhanced + iCal'),
    });
  });
});

describe('panelProblems', () => {
  // a weather panel listing the built-in plugin and MET Norway Weather
  const EXPECTED: PanelExpectation = { kinds: [{ label: 'Weather', plugins: [{ name: 'Weather', tag: BUILT_IN_TAG }, { name: 'MET Norway Weather', listing: MET_NORWAY_LISTING }] }], off: false };

  /** The open panel as the browser would read it, linked or not. */
  function observedPanel(linked: boolean, overrides: Partial<ObservedPanel> = {}): ObservedPanel {
    return {
      count: 1,
      open: true,
      bodyShows: true,
      title: PANEL_TITLE,
      off: false,
      kinds: [{
        label: 'Weather',
        plugins: [
          { name: 'Weather', tag: BUILT_IN_TAG, href: null, address: '' },
          { name: 'MET Norway Weather', tag: '', href: linked ? MET_NORWAY_LISTING : null, address: linked ? '' : 'apps.repebble.com/met-norway-weather_6972cb1f33e343d69e5b788e' },
        ],
      }],
      ...overrides,
    };
  }

  /** A right panel that failed would teach everyone to ignore the check. */
  test('passes a panel that lists what it should, linked and plain', () => {
    const result = [...panelProblems(observedPanel(true), EXPECTED, true), ...panelProblems(observedPanel(false), EXPECTED, false)];

    expect(result).toEqual([]);
  });

  /** A link on a page with no openUrl loads the listing inside the settings page and loses the wearer's changes. */
  test('names a store plugin linked where the page has no openUrl', () => {
    const result = panelProblems(observedPanel(true), EXPECTED, false);

    expect(result).toContain(`the panel links MET Norway Weather to ${MET_NORWAY_LISTING}, but should not link it`);
  });

  /** A link to the wrong listing sends the wearer to a store page for some other plugin, or none. */
  test('names a link to the wrong listing', () => {
    const wrong = observedPanel(true);

    wrong.kinds[0].plugins[1].href = 'https://apps.repebble.com/other_0';

    const result = panelProblems(wrong, EXPECTED, true);

    expect(result).toEqual([`the panel links MET Norway Weather to https://apps.repebble.com/other_0, not ${MET_NORWAY_LISTING}`]);
  });

  /** A wearer with plugins off who is never told to turn them on cannot reach any plugin the panel lists. */
  test('names a missing line to turn plugins on', () => {
    const result = panelProblems(observedPanel(true), { ...EXPECTED, off: true }, true);

    expect(result).toEqual(['the panel does not open on the line to turn plugins on']);
  });

  /** A kind missing from the panel hides from the wearer that its plugins work with the face. */
  test('names the kinds when they differ', () => {
    const result = panelProblems(observedPanel(true), { kinds: [...EXPECTED.kinds, { label: 'Calendar', plugins: [] }], off: false }, true);

    expect(result).toEqual(['the panel lists Weather, not Weather, Calendar']);
  });
});

describe('paddingProblems', () => {
  // what the base sheet gives a row in a card, as Chromium computes it
  const PADDED = '0px 12px 11.2px 12px';
  const HEADING = '11.2px 12px 11.2px 12px';
  const RADIO = '11.2px 6px 11.2px 12px';
  const NONE = '0px 0px 0px 0px';

  /** One row as the browser reads it, with no class of its own beyond its kind. */
  function row(kind: string, padding: string, without: string, usual: string): PaddingRow {
    return { kind, classes: ['component', kind], padding, without, usual };
  }

  /** A page laid out the usual way, where the rules set what Clay's own rules already set. */
  function usualPage(overrides: Partial<ObservedPadding> = {}): ObservedPadding {
    return {
      ruleSheets: 1,
      baseFound: true,
      baseFirst: true,
      rows: [
        row('component-heading', HEADING, HEADING, HEADING),
        row('component-select', NONE, NONE, NONE),
        row('component-radio', RADIO, RADIO, RADIO),
      ],
      ...overrides,
    };
  }

  /** The same page laid out the way the Android app leaves it, where the rules are what keep the rows where they belong. */
  function androidPage(overrides: Partial<ObservedPadding> = {}): ObservedPadding {
    return {
      ruleSheets: 1,
      baseFound: true,
      baseFirst: false,
      rows: [
        row('component-heading', HEADING, HEADING, HEADING),
        row('component-select', NONE, PADDED, NONE),
        row('component-radio', RADIO, HEADING, RADIO),
      ],
      ...overrides,
    };
  }

  /** A right page that failed would teach everyone to ignore the check. */
  test('passes a page in either order whose rows sit as they should', () => {
    const result = [...paddingProblems(usualPage(), false), ...paddingProblems(androidPage(), true)];

    expect(result).toEqual([]);
  });

  /** A rule that moved a row in the usual order would change the look of every face on every phone. */
  test('names a row the rules move in the usual order', () => {
    const moved = usualPage();

    moved.rows[0].padding = NONE;

    const result = paddingProblems(moved, false);

    expect(result).toEqual([`the row rules move a component-heading row's padding from ${HEADING} to ${NONE}`]);
  });

  /** A page without the rules shows the Android gaps again, and a page holding them twice is carrying them from somewhere it should not. */
  test('names a page holding the rules other than once', () => {
    const result = [...paddingProblems(usualPage({ ruleSheets: 0 }), false), ...paddingProblems(usualPage({ ruleSheets: 2 }), false)];

    expect(result).toEqual([
      'the page holds the framework\'s row rules in 0 style sheets, which should be one',
      'the page holds the framework\'s row rules in 2 style sheets, which should be one',
    ]);
  });

  /** A Clay that wrote its base sheet another way would leave every order check reading nothing. */
  test('names a page whose base sheet the check cannot find', () => {
    const result = paddingProblems(usualPage({ baseFound: false }), false);

    expect(result).toEqual(['the check finds no style sheet holding Clay\'s .section > .component rule, so it cannot tell where Clay\'s base sheet sits']);
  });

  /** The bug itself. A row that sits differently in the Android order is the gap the wearer sees under or beside it. */
  test('names a row that sits differently in the Android order', () => {
    const padded = androidPage();

    padded.rows[2].padding = HEADING;

    const result = paddingProblems(padded, true);

    expect(result).toEqual([`a component-radio row has ${HEADING} of padding with the component styles ahead of Clay's base sheet, and ${RADIO} in the usual order`]);
  });

  /** A page that still opens with the base sheet first is the usual order, so it passing would prove nothing about the Android app. */
  test('names an Android page whose base sheet still comes first', () => {
    const result = paddingProblems(androidPage({ baseFirst: true }), true);

    expect(result).toEqual(['the component styles sit behind Clay\'s base sheet, so the page is not laid out the way the Android app leaves it']);
  });

  /** Rows that sit the same with the rules off never showed the bug, so the rules being on proves nothing either. */
  test('names an Android page whose rows never moved', () => {
    const result = paddingProblems(usualPage({ baseFirst: false }), true);

    expect(result).toEqual(['with the row rules off no row Clay takes padding off picks up the base sheet\'s padding, so the page shows nothing']);
  });
});

describe('locationFieldProblems', () => {
  /** What Clay's text box style gives the search's label and field. */
  const STYLED: LocationField = { label: 'block', field: 'block' };

  /** A styled search that failed would teach everyone to ignore the check. */
  test('passes a location search laid out the way Clay\'s text box style lays it out', () => {
    const result = locationFieldProblems([STYLED, STYLED]);

    expect(result).toEqual([]);
  });

  /**
   * Without the style the wearer sees the name beside a plain white field rather than over a dark one, or
   * the field inline at the end of its label rather than across the row under it.
   */
  test('names a location search whose label or field is not laid out as a block', () => {
    const result = locationFieldProblems([STYLED, { label: 'flex', field: 'block' }, { label: 'block', field: 'inline-block' }]);

    expect(result).toEqual([
      'a location search draws without Clay\'s text box style, with its label laid out as flex and its field as block',
      'a location search draws without Clay\'s text box style, with its label laid out as block and its field as inline-block',
    ]);
  });
});

describe('themePickerProblems', () => {
  /** What Clay's select style gives the picker's name and its native dropdown. */
  const STYLED: ThemePicker = { value: 'block', dropdown: '0' };

  /** A styled picker that failed would teach everyone to ignore the check. */
  test('passes a theme picker laid out the way Clay\'s select style lays it out', () => {
    const result = themePickerProblems([STYLED]);

    expect(result).toEqual([]);
  });

  /** Without the style the wearer sees the bare native dropdown on top of the theme's name. */
  test('names a theme picker whose native dropdown shows', () => {
    const result = themePickerProblems([STYLED, { value: 'inline', dropdown: '1' }]);

    expect(result).toEqual(['a theme picker draws without Clay\'s select style, with its name laid out as inline and its dropdown at opacity 1']);
  });
});

describe('withAndroidHead', () => {
  /** The script has to run ahead of the base sheet, or the empty head lands after the page's own and nothing moves. */
  test('puts the script just inside the page\'s own head', () => {
    const result = withAndroidHead('<html><head><style>.base{}</style></head><body></body></html>');

    expect(result).toBe('<html><head><script>document.documentElement.insertBefore(document.createElement(\'head\'), document.head);</script><style>.base{}</style></head><body></body></html>');
  });
});

describe('the scenario table', () => {
  /** The appinfo of the fixture face a scenario previews. */
  function appinfoOf(scenario: Scenario): { messageKeys: string[] } {
    return JSON.parse(fs.readFileSync(path.join(scenarioFace(scenario), 'pebble.appinfo.json'), 'utf8'));
  }

  /**
   * Every message key one scenario asks the page about, on load and after each change. The store the
   * phone adds for each provider's API key is no face's, so a save asked about it counts for none.
   */
  function keysAskedAbout(scenario: Scenario): string[] {
    return [scenario.load, ...(scenario.changes || [])].flatMap((expected) => [
      ...(expected.visible || []),
      ...(expected.hidden || []),
      ...(expected.options || []).map((option) => option.key),
      ...(expected.order || []),
      ...Object.keys(expected.values || {}),
      ...[...(expected.textsAbove || []), ...(expected.textsBelow || [])].map((place) => place.key),
    ]).concat((scenario.changes || []).map((change) => change.key), Object.keys(scenario.save || {}), Object.keys(scenario.saveNot || {})).filter((key) => key !== PAGE_KEYS_FIELD);
  }

  /**
   * A key the fixture never declares is a row the page can never show, so a scenario that expects it
   * hidden passes whatever the page does.
   */
  test('asks only about keys the fixture declares', () => {
    const result = SCENARIOS.flatMap((scenario) => {
      const declared = appinfoOf(scenario).messageKeys;

      return keysAskedAbout(scenario).filter((key) => !declared.includes(key)).map((key) => `${scenario.name} asks about ${key}`);
    });

    expect(result).toEqual([]);
  });
});
