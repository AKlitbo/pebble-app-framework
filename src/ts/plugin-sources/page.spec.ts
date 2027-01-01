/**
 * Specs for the plugin source settings page.
 *
 * The page is the only place a wearer picks the Pebble app plugin, and the only place they learn why
 * it shows nothing. What is worth pinning is where the calendar select lands, that a select with no
 * real choice is dropped, that dropping one never leaves its rows hidden for good, that the marked
 * rows hide only while a plugin is picked, and that a page with no plugin on offer stays the face's
 * own.
 *
 * Two rules reach past the builder's own page. A face's select with no mark, such as one a family
 * core builds, is found by its key. A face's own condition on a select dropped with one option left
 * is settled against that option rather than dropped, so a row the face hides for that value stays
 * hidden.
 *
 * A kind with no source choice gets its notes with no select to hang them on. Those have to show
 * whatever is saved, sit where the face marked or else at the foot, and say plugins are off from the
 * plugin list alone, since a page opened before the feature ran has no saved error to go by.
 */

import { afterEach, describe, test, expect, vi } from 'vitest';
import { pluginKindState, pluginSourcePage, PLUGIN_KINDS_TYPE, PLUGIN_LABEL, PLUGINS_OFF_LABEL, PLUGINS_OFF_TEXT, PLUGIN_VALUE } from './page';
import type { PluginSourceInputs, PluginSourceTexts } from './page';
import { PANEL_INTRO, PANEL_TITLE } from './panel';
import { keepPluginTexts } from '../pkjs/plugin-texts';
import { WEATHER_TEXTS } from './weather';
import { CALENDAR_TEXTS } from './calendar';
import { STOCK_TEXTS } from './stocks';
import { MUSIC_TEXTS } from './music';
import { PHONE_TEXTS } from './phone';
import { CALENDAR_STANDARD, WEATHER_STANDARD } from './standard';
import { escapeHtml } from './escape';
import type { PluginSummary, SourceState } from './types';
import buildConfig, { locationSection } from '../pkjs/config-builder';
import { faceProvidersFor } from '../face-providers/narrow';
import { select } from '../pkjs/config-rows';
import type { ClayConfigItem } from '../clay/types';

// the built-in weather plugin, trimmed to the readings the standard check reads
const WEATHER_PLUGIN: PluginSummary = {
  uuid: 'weather-uuid',
  name: 'Weather',
  sources: [{ category: 'weather', items: ['location'], properties: { temperature: ['numericValue'], condition_code: ['longText'] } }],
};

// a second weather plugin, such as MET Norway, serving the same readings
const SECOND_WEATHER_PLUGIN: PluginSummary = { ...WEATHER_PLUGIN, uuid: 'met-uuid', name: 'MET Norway' };

// a weather plugin with its own name for the temperature
const ODD_WEATHER_PLUGIN: PluginSummary = {
  uuid: 'odd-uuid',
  name: 'Odd Weather',
  sources: [{ category: 'weather', items: ['location'], properties: { temp: ['numericValue'], condition_code: ['longText'] } }],
};

// the built-in calendar plugin, trimmed to the readings the standard check reads
const CALENDAR_PLUGIN: PluginSummary = {
  uuid: 'calendar-uuid',
  name: 'Calendar',
  sources: [{ category: 'calendar', items: ['event'], properties: { name: ['shortText', 'longText'], starts_at: ['timestamp'], ends_at: ['timestamp'] } }],
};

const KEYS = { WEATHER_PROVIDER: 10 };

// the weather kind's line for a Data Source the face gave no help of its own
const KIND_HELP = 'Where the weather comes from. Pick Preferred Source for the Pebble app.';

const NOTHING_SAVED: SourceState = { pluginUuid: null, lastError: null, lastEmpty: false };

/** What the weather page hook would hand the page, with a plugin on the phone and nothing saved yet. */
function weatherInputs(overrides: Partial<PluginSourceInputs> = {}): PluginSourceInputs {
  return {
    selectKey: 'WEATHER_PROVIDER',
    category: 'weather',
    item: 'location',
    plugins: [WEATHER_PLUGIN],
    messageKeys: KEYS,
    state: NOTHING_SAVED,
    standard: WEATHER_STANDARD,
    texts: {
      notStandard: (name) => `${name} sends weather this face cannot read.`,
      permissionDenied: 'Allow Location for this face in the Pebble app.',
    },
    ...overrides,
  };
}

/** What the calendar page hook would hand the page, with no select and a plugin on the phone and nothing saved yet. */
function calendarInputs(overrides: Partial<PluginSourceInputs> = {}): PluginSourceInputs {
  return {
    category: 'calendar',
    item: 'event',
    plugins: [CALENDAR_PLUGIN],
    messageKeys: KEYS,
    state: NOTHING_SAVED,
    standard: CALENDAR_STANDARD,
    texts: {
      notStandard: (name) => `${name} sends events this face cannot read.`,
      permissionDenied: 'Allow the calendar for this face in the Pebble app.',
      empty: 'If events are missing, the Pebble app may need to read your calendars.',
    },
    ...overrides,
  };
}

/** Every row on the page, sections and their rows included. */
function allRows(page: ClayConfigItem[]): ClayConfigItem[] {
  return page.flatMap((item) => [item, ...allRows(item.items || [])]);
}

/** The page without the plugin kinds store every kind's page hook puts first, so a spec reads the face's own rows. */
function faceRows(page: ClayConfigItem[]): ClayConfigItem[] {
  return page.filter((item) => item.type !== PLUGIN_KINDS_TYPE);
}

/** The row saving under a message key, at any depth. */
function rowByKey(page: ClayConfigItem[], messageKey: string): ClayConfigItem | undefined {
  return allRows(page).find((item) => item.messageKey === messageKey);
}

/** The rows of the section holding a message key. */
function sectionItems(page: ClayConfigItem[], messageKey: string): ClayConfigItem[] {
  return page.find((item) => (item.items || []).some((row) => row.messageKey === messageKey))?.items || [];
}

/** The page with a face's own visibleWhen on one row, as a face laying out its own section would write it. */
function withVisibleWhen(page: ClayConfigItem[], messageKey: string, visibleWhen: ClayConfigItem['visibleWhen']): ClayConfigItem[] {
  (rowByKey(page, messageKey) as ClayConfigItem).visibleWhen = visibleWhen;

  return page;
}

/** The rows of the section holding a message key, each named by its key or else its type. */
function sectionOf(page: ClayConfigItem[], messageKey: string): string[] {
  const section = page.find((item) => (item.items || []).some((row) => row.messageKey === messageKey));

  return (section?.items || []).map((row) => row.messageKey ?? row.type);
}

/** The rows shown only while a plugin is picked, which is every warning row and nothing else. */
function warningsOn(page: ClayConfigItem[]): ClayConfigItem[] {
  return allRows(page).filter((row) => row.type === 'pluginNote' && !Array.isArray(row.visibleWhen) && row.visibleWhen !== undefined && 'in' in row.visibleWhen && row.visibleWhen.in.includes(PLUGIN_VALUE));
}

// a weather face's page, with the provider select and the location rows the builder marks
/**
 * The builder's weather page, with two more providers on its select and a key row of the face's own
 * under it, as a face that still fetches from a keyed provider lays it out. The plugin page reads the
 * rows by their keys and marks, not by the providers table, so these pin the moves on a full section.
 */
function weatherPage(): ClayConfigItem[] {
  const page = buildConfig({ location: {}, weather: {}, temperature: {} });
  const items = (page.find((item) => item.items?.some((row) => row.messageKey === 'WEATHER_PROVIDER'))?.items || []) as ClayConfigItem[];
  const source = items.find((row) => row.messageKey === 'WEATHER_PROVIDER') as ClayConfigItem;

  source.options = [...(source.options || []), { label: 'OpenWeatherMap', value: 'owm' }, { label: 'WeatherAPI.com', value: 'weatherapi' }];
  items.splice(items.indexOf(source) + 1, 0, {
    type: 'input',
    messageKey: 'WEATHER_API_KEY',
    label: 'API Key',
    pluginSourceHides: 'WEATHER_PROVIDER',
    visibleWhen: { key: 'WEATHER_PROVIDER', notIn: ['openmeteo'] },
  });

  return page;
}

// a calendar face's page, with the row its notes go under marked for the calendar
const calendarPage = (): ClayConfigItem[] => [{ type: 'section', items: [{ type: 'heading', defaultValue: 'Calendar', pluginSourceRows: 'calendar' }] }];

// a weather select carrying words of its own about the providers, as a face's own select can
const DESCRIBED = 'Open-Meteo needs no key.';

/** The builder's weather page with a description on its select. */
function describedWeatherPage(): ClayConfigItem[] {
  const page = weatherPage();

  (rowByKey(page, 'WEATHER_PROVIDER') as ClayConfigItem).description = DESCRIBED;

  return page;
}

// the note the weather page hook puts under its select
const SOURCE_NOTE = 'The weather comes from the first place in the Pebble app.';

/** Where on the page the section holding a key sits, counting the page's own top rows. */
function placeOf(page: ClayConfigItem[], messageKey: string): number {
  return page.findIndex((item) => allRows([item]).some((row) => row.messageKey === messageKey));
}

/**
 * A weather page with Weather Location moved above Weather. The builder puts it under Weather, but a
 * page a face builds itself can have it either side, and this is the one the move has work on.
 */
function locationFirstPage(page = weatherPage()): ClayConfigItem[] {
  const location = page.splice(placeOf(page, 'LOCATION_USE_GPS'), 1)[0];

  page.splice(placeOf(page, 'WEATHER_PROVIDER'), 0, location);

  return page;
}

// a face's own lead line, which stays above the select while a plugin is picked
const LEAD_LINE = 'Choose where your watch pulls its weather data.';

/**
 * A weather page laid out as a face's own can be, with the unit above the Data Source and a lead line
 * marked for the select right above it. The builder already puts the select first, so this is the page
 * the move has work on.
 */
function unitFirstPage(): ClayConfigItem[] {
  const page = weatherPage();
  const items = sectionItems(page, 'WEATHER_PROVIDER');
  const source = rowByKey(page, 'WEATHER_PROVIDER') as ClayConfigItem;

  delete source.description;
  items.splice(0, items.length, items[0], rowByKey(page, 'WEATHER_TEMPERATURE_UNIT') as ClayConfigItem, { type: 'text', defaultValue: LEAD_LINE, pluginSourceLead: 'WEATHER_PROVIDER' }, source, rowByKey(page, 'WEATHER_API_KEY') as ClayConfigItem);

  return page;
}

// the providers the builder's select offers
const ALL_PROVIDERS = [
  { label: 'Open-Meteo (Free, No Key)', value: 'openmeteo' },
  { label: 'OpenWeatherMap', value: 'owm' },
  { label: 'WeatherAPI.com', value: 'weatherapi' },
];

// the key row a face writes for its keyed providers, shown only while one of them is picked
const KEY_ROW: ClayConfigItem = { type: 'input', messageKey: 'WEATHER_API_KEY', label: 'API Key', visibleWhen: { key: 'WEATHER_PROVIDER', in: ['owm', 'weatherapi'] } };

/**
 * A page laid out the way a family core builds its weather section, with the select made by
 * config-rows and no mark on it, beside the builder's location rows.
 */
function corePage(options = ALL_PROVIDERS, keyRow: ClayConfigItem = KEY_ROW): ClayConfigItem[] {
  return [
    locationSection({ location: {} }) as ClayConfigItem,
    {
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Weather Preferences' },
        select('WEATHER_PROVIDER', 'Data Source', options, String(options[0].value)),
        { ...keyRow },
      ],
    },
  ];
}

describe('pluginSourcePage the plugin choice', () => {
  /** The phone routes to the wearer's preferred plugin, so a second plugin must not add a second entry. */
  test('adds the Preferred Source option once however many plugins serve the item', () => {
    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [WEATHER_PLUGIN, SECOND_WEATHER_PLUGIN] }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.options).toEqual([
      { label: 'Open-Meteo (Free, No Key)', value: 'openmeteo' },
      { label: 'OpenWeatherMap', value: 'owm' },
      { label: 'WeatherAPI.com', value: 'weatherapi' },
      { label: PLUGIN_LABEL, value: PLUGIN_VALUE },
    ]);
  });

  /** A plugin serving another weather item would answer nothing the face subscribes to. */
  test('adds nothing when the only plugin serves another item in the same category', () => {
    const forecastOnly: PluginSummary = { uuid: 'forecast-uuid', name: 'Forecast', sources: [{ category: 'weather', items: ['forecast'] }] };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [forecastOnly] }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.options?.map((option) => option.value)).toEqual(['openmeteo', 'owm', 'weatherapi']);
  });

  /** Clay looks each saved name up in the face's keys, and one it cannot map puts the whole save to the watch at risk. */
  test('drops a select whose key the face does not declare, warns, and leaves its rows showing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const result = pluginSourcePage(weatherPage(), weatherInputs({ messageKeys: {} }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')).toBeUndefined();
    expect(rowByKey(result, 'WEATHER_API_KEY')?.visibleWhen).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('WEATHER_PROVIDER'));
    warn.mockRestore();
  });

  /**
   * With no plugin on offer nothing hides, so the page has to stay the face's own, with its order, its
   * select's description, and no note or card that hides. A wearer who saved the plugin before it
   * was disabled would otherwise find the location rows hidden under a blank select.
   */
  test('leaves the page as the face laid it out, its marks aside, when no plugin serves the item', () => {
    const texts = { ...weatherInputs().texts, source: SOURCE_NOTE };
    const expected = locationFirstPage(describedWeatherPage());

    allRows(expected).forEach((row) => delete row.pluginSourceHides);

    const result = faceRows(pluginSourcePage(locationFirstPage(describedWeatherPage()), weatherInputs({ plugins: [], texts, movesBelow: 'LOCATION_USE_GPS' })));

    expect(result).toEqual(expected);
  });

  /** The select is still there to read, so a face's own condition on it, such as a key row for keyed providers only, has to keep working. */
  test('keeps a face\'s own condition on the select when no plugin serves the item', () => {
    const page = withVisibleWhen(weatherPage(), 'WEATHER_API_KEY', { key: 'WEATHER_PROVIDER', in: ['owm', 'weatherapi'] });

    const result = pluginSourcePage(page, weatherInputs({ plugins: [] }));

    expect(rowByKey(result, 'WEATHER_API_KEY')?.visibleWhen).toEqual({ key: 'WEATHER_PROVIDER', in: ['owm', 'weatherapi'] });
    expect(rowByKey(result, 'WEATHER_API_KEY')?.pluginSourceHides).toBeUndefined();
  });
});

describe('pluginSourcePage the select description', () => {
  /** Clay draws a description inside its select, so left there it would describe the other providers under the plugin choice too. */
  test('moves the description into a plain note under the select, shown whenever the plugin is not picked', () => {
    const result = pluginSourcePage(describedWeatherPage(), weatherInputs());

    const rows = sectionItems(result, 'WEATHER_PROVIDER');
    const below = rows[rows.findIndex((row) => row.messageKey === 'WEATHER_PROVIDER') + 1];

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.description).toBeUndefined();
    expect(below).toEqual({ type: 'pluginNote', tone: 'plain', defaultValue: escapeHtml(DESCRIBED), visibleWhen: [{ key: 'WEATHER_PROVIDER', notIn: [PLUGIN_VALUE] }] });
  });

  /** The page builder leaves the help to the kind, which alone knows the Pebble app choice it describes is there. */
  test('gives a select with no description of its own the kind\'s help line', () => {
    const inputs = weatherInputs();

    const result = pluginSourcePage(buildConfig({ weather: {} }), { ...inputs, texts: { ...inputs.texts, help: KIND_HELP } });

    const plain = allRows(result).find((row) => row.tone === 'plain');

    expect(plain?.defaultValue).toBe(escapeHtml(KIND_HELP));
  });

  /** Clay hid the description with its select, so a select a face hides behind another setting has to take its words with it. */
  test('gives the moved description the conditions on its select too', () => {
    const page = withVisibleWhen(describedWeatherPage(), 'WEATHER_PROVIDER', { key: 'WEATHER_ENABLED', in: [true] });

    const result = pluginSourcePage(page, weatherInputs());

    const plain = allRows(result).find((row) => row.tone === 'plain');

    expect(plain?.visibleWhen).toEqual([{ key: 'WEATHER_ENABLED', in: [true] }, { key: 'WEATHER_PROVIDER', notIn: [PLUGIN_VALUE] }]);
  });
});

describe('pluginSourcePage the marked rows', () => {
  /** The heading needs it as well as its rows, or plugin mode leaves "Weather Location" standing over nothing. */
  test('hides every marked weather row while the plugin is picked', () => {
    const result = pluginSourcePage(weatherPage(), weatherInputs());

    // the select's help moves into a note that hides too, which the notes specs cover
    const hidden = allRows(result).filter((row) => row.visibleWhen !== undefined && row.type !== 'pluginNote');

    const pluginOff = { key: 'WEATHER_PROVIDER', in: ['openmeteo', 'owm', 'weatherapi'] };

    expect(hidden.map((row) => row.messageKey ?? row.defaultValue)).toEqual(['WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT', 'Weather Location', 'LOCATION_USE_GPS', 'LOCATION_GPS_FALLBACK', 'LOCATION_NAME']);
    // the key row and the GPS fallback keep the builder's own conditions, and both have to hold
    expect(hidden.map((row) => row.visibleWhen)).toEqual([
      [{ key: 'WEATHER_PROVIDER', notIn: ['openmeteo'] }, pluginOff],
      ...Array(3).fill([pluginOff]),
      [{ key: 'LOCATION_USE_GPS', in: [true] }, pluginOff],
      [pluginOff],
    ]);
  });

  /** Clay cannot hide a section, so with every row in it hidden the Weather Location card would sit empty. */
  test('marks a section whose rows all hide to hide when empty, and no other', () => {
    const result = pluginSourcePage(weatherPage(), weatherInputs());

    const marked = result.filter((item) => item.hideWhenEmpty);

    expect(marked.map((section) => section.items?.[0]?.defaultValue)).toEqual(['Weather Location']);
  });

  /** locationSection marks its rows without knowing, so a face with no provider select would lose its location rows. */
  test('leaves location rows marked for a provider select the page does not have showing', () => {
    const result = pluginSourcePage(buildConfig({ location: {} }), weatherInputs());

    // only the fallback's own wait on GPS is left
    expect(allRows(result).filter((row) => row.visibleWhen !== undefined || row.pluginSourceHides !== undefined).map((row) => [row.messageKey, row.visibleWhen])).toEqual([['LOCATION_GPS_FALLBACK', { key: 'LOCATION_USE_GPS', in: [true] }]]);
  });

  /** A face's own condition on a missing select would read as false and hide its row for good. */
  test('takes a condition on a missing select off a row and keeps its others', () => {
    const page = withVisibleWhen(buildConfig({ location: {} }), 'LOCATION_NAME', [{ key: 'WEATHER_PROVIDER', in: ['openmeteo'] }, { key: 'WEATHER_ON', in: [true] }]);

    const result = pluginSourcePage(page, weatherInputs());

    expect(rowByKey(result, 'LOCATION_NAME')?.visibleWhen).toEqual([{ key: 'WEATHER_ON', in: [true] }]);
  });

});

describe('pluginSourcePage finding the select by its key', () => {
  /** A face whose weather section comes from a family core would never be offered the Pebble app. */
  test('gives an unmarked select with the key the Preferred Source option and hides the marked rows under it', () => {
    const result = pluginSourcePage(corePage(), weatherInputs());

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.options?.map((option) => option.value)).toEqual(['openmeteo', 'owm', 'weatherapi', PLUGIN_VALUE]);
    expect(rowByKey(result, 'LOCATION_NAME')?.visibleWhen).toEqual([{ key: 'WEATHER_PROVIDER', in: ['openmeteo', 'owm', 'weatherapi'] }]);
  });

  /** A face that marks its own select chose that one, and the plugin choice joining another row would save under the wrong control. */
  test('takes a marked select over an unmarked one with the same key', () => {
    const marked = { ...select('WEATHER_PROVIDER', 'Data Source', [{ label: 'Open-Meteo', value: 'openmeteo' }], 'openmeteo'), pluginSource: { category: 'weather', item: 'location' } };
    const page: ClayConfigItem[] = [
      { type: 'section', items: [select('WEATHER_PROVIDER', 'Old Source', [{ label: 'OpenWeatherMap', value: 'owm' }, { label: 'WeatherAPI.com', value: 'weatherapi' }], 'owm')] },
      { type: 'section', items: [marked] },
    ];

    const result = faceRows(pluginSourcePage(page, weatherInputs()));

    expect(result.map((section) => section.items?.[0]?.options?.map((option) => option.value))).toEqual([['owm', 'weatherapi'], ['openmeteo', PLUGIN_VALUE]]);
  });

  /** A text box saving under the key has no choices to add to, and a plugin option on it would never draw. */
  test('leaves a row with the key and no options alone', () => {
    const page: ClayConfigItem[] = [{ type: 'section', items: [{ type: 'input', messageKey: 'WEATHER_PROVIDER', label: 'Source' }] }];

    const result = pluginSourcePage(page, weatherInputs());

    expect(rowByKey(result, 'WEATHER_PROVIDER')).toEqual({ type: 'input', messageKey: 'WEATHER_PROVIDER', label: 'Source' });
  });
});

describe('pluginSourcePage settling conditions on a dropped select', () => {
  /** The one value left is what every save carries, so a key row shown for it has to keep showing once its select is gone. */
  test('takes off a face\'s condition that holds for the one option left', () => {
    const page = corePage([{ label: 'OpenWeatherMap', value: 'owm' }]);

    const result = pluginSourcePage(page, weatherInputs({ plugins: [] }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')).toBeUndefined();
    expect(rowByKey(result, 'WEATHER_API_KEY')?.visibleWhen).toBeUndefined();
  });

  /** A keyless provider needs no key row, and showing it once the select is gone would ask for a key nothing reads. */
  test('keeps a face\'s condition that fails for the one option left, so its row stays hidden', () => {
    const page = corePage([{ label: 'Open-Meteo (Free, No Key Required)', value: 'openmeteo' }]);

    const result = pluginSourcePage(page, weatherInputs({ plugins: [] }));

    expect(rowByKey(result, 'WEATHER_API_KEY')?.visibleWhen).toEqual({ key: 'WEATHER_PROVIDER', in: ['owm', 'weatherapi'] });
  });

  /** A select the face declares no key for saves nothing, so no value is left to settle against and every condition on it has to come off. */
  test('takes off every condition on a select dropped for want of its key', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const result = pluginSourcePage(corePage(), weatherInputs({ messageKeys: { OTHER_KEY: 11 } }));

    expect(rowByKey(result, 'WEATHER_API_KEY')?.visibleWhen).toBeUndefined();
    warn.mockRestore();
  });

  /**
   * The feature fetches with the saved provider ahead of the one option left, so a wearer with
   * Open-Meteo saved must not be shown a key row for OpenWeatherMap.
   */
  test('settles against the saved value rather than the one option left', () => {
    const page = corePage([{ label: 'OpenWeatherMap', value: 'owm' }]);

    const result = pluginSourcePage(page, weatherInputs({ plugins: [], saved: 'openmeteo' }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')).toBeUndefined();
    expect(rowByKey(result, 'WEATHER_API_KEY')?.visibleWhen).toEqual({ key: 'WEATHER_PROVIDER', in: ['owm', 'weatherapi'] });
  });

  /** A select dropped to its one option leaves no choice, so a line asking the wearer to choose has nothing under it. */
  test('takes the lead line off with a select dropped to its one option', () => {
    const page: ClayConfigItem[] = [{
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Weather' },
        { type: 'text', defaultValue: LEAD_LINE, pluginSourceLead: 'WEATHER_PROVIDER' },
        select('WEATHER_PROVIDER', 'Data Source', [{ label: 'OpenWeatherMap', value: 'owm' }], 'owm'),
        select('WEATHER_TEMPERATURE_UNIT', 'Temperature Unit', [{ label: 'Celsius', value: 0 }, { label: 'Fahrenheit', value: 1 }], 0),
      ],
    }];

    const result = faceRows(pluginSourcePage(page, weatherInputs({ plugins: [] })));

    expect(result[0].items?.map((row) => row.messageKey ?? row.defaultValue)).toEqual(['Weather', 'WEATHER_TEMPERATURE_UNIT']);
  });

  /**
   * A face listing the plugin and Open-Meteo, with no temperature unit, on a phone where nothing
   * serves the weather. The select drops to Open-Meteo alone, so a Weather card left standing would
   * hold its heading and nothing else.
   */
  test('takes off a section the dropped select leaves holding only its heading', () => {
    const providers = faceProvidersFor({ weather: { offered: ['plugin', 'openmeteo'] } });
    const page = providers.narrow(buildConfig({ location: {}, weather: {} }));

    const result = pluginSourcePage(page, weatherInputs({ plugins: [] }));

    expect(result.filter((item) => item.type === 'section' && (item.items || []).every((row) => row.type === 'heading'))).toEqual([]);
    expect(allRows(result).some((row) => row.type === 'heading' && row.defaultValue === 'Weather')).toBe(false);
  });
});

describe('pluginSourcePage a saved plugin choice with plugins off', () => {
  /** A save from a page with no option carrying plugin stores it empty, and the face drops to a fetch the wearer never chose. */
  test('keeps the option, labelled as plugins off, so a save keeps the plugin', () => {
    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [], saved: PLUGIN_VALUE }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.options?.slice(-1)).toEqual([{ label: PLUGINS_OFF_LABEL, value: PLUGIN_VALUE }]);
  });

  /** The watch only shows No Plugin, so this row is the one place the wearer learns plugins have to be on. */
  test('puts the turn plugins on row under the select in place of the other warnings', () => {
    const state = { ...NOTHING_SAVED, lastError: 'PERMISSION_DENIED' };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [], saved: PLUGIN_VALUE, state }));

    expect(warningsOn(result)).toEqual([{ type: 'pluginNote', tone: 'warning', defaultValue: escapeHtml(PLUGINS_OFF_TEXT), visibleWhen: { key: 'WEATHER_PROVIDER', in: [PLUGIN_VALUE] } }]);
    expect(sectionOf(result, 'WEATHER_PROVIDER')).toEqual(['heading', 'WEATHER_PROVIDER', 'pluginNote', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT']);
  });

});

describe('pluginSourcePage moving the rows the select hides', () => {
  /** Rows hiding above the select make the page jump under the wearer's finger as they pick the plugin. */
  test('moves the location section to sit straight after the weather section while a plugin is on offer', () => {
    const before = locationFirstPage();

    const result = pluginSourcePage(locationFirstPage(), weatherInputs({ movesBelow: 'LOCATION_USE_GPS' }));

    expect(placeOf(before, 'LOCATION_USE_GPS')).toBeLessThan(placeOf(before, 'WEATHER_PROVIDER'));
    expect(placeOf(result, 'LOCATION_USE_GPS')).toBe(placeOf(result, 'WEATHER_PROVIDER') + 1);
  });

  /** A face's alternate time zone in the same section has nothing to do with weather, and moving it would carry it away from where the face put it. */
  test('leaves a section holding a row with no mark where it is', () => {
    const page = locationFirstPage();
    const location = page.find((item) => allRows([item]).some((row) => row.messageKey === 'LOCATION_USE_GPS')) as ClayConfigItem;

    location.items = [...(location.items || []), { type: 'locationsearch', messageKey: 'CLOCK_TIMEZONE_1', label: 'Second Clock', timeZone: true }];

    const result = pluginSourcePage(page, weatherInputs({ movesBelow: 'LOCATION_USE_GPS' }));

    expect(placeOf(result, 'LOCATION_USE_GPS')).toBeLessThan(placeOf(result, 'WEATHER_PROVIDER'));
  });

  /** The location rows vanish while the plugin is picked, so this row is what tells the wearer where the place now comes from, in the calmer look a fact takes. */
  test('puts the note on where the data comes from under the select, ahead of the warnings', () => {
    const state = { ...NOTHING_SAVED, lastError: 'PERMISSION_DENIED' };
    const texts = { ...weatherInputs().texts, source: SOURCE_NOTE };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ state, texts }));

    expect(warningsOn(result).map((row) => [row.tone, row.defaultValue])).toEqual([['info', SOURCE_NOTE], ['warning', 'Allow Location for this face in the Pebble app.']]);
    expect(sectionOf(result, 'WEATHER_PROVIDER')).toEqual(['heading', 'WEATHER_PROVIDER', 'pluginNote', 'pluginNote', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT']);
  });
});

describe('pluginSourcePage the select first in its section', () => {
  /** The control that shows and hides rows has to come before them, or picking it makes rows vanish above it and the page jumps. */
  test('puts the select after its heading and lead line, with the rows it hides under it and the other rows after those', () => {
    const result = pluginSourcePage(unitFirstPage(), weatherInputs());

    expect(sectionOf(result, 'WEATHER_PROVIDER')).toEqual(['heading', 'text', 'WEATHER_PROVIDER', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT']);
    expect(rowByKey(result, 'WEATHER_PROVIDER') === sectionItems(result, 'WEATHER_PROVIDER')[2]).toBe(true);
    expect(sectionItems(result, 'WEATHER_PROVIDER')[1].defaultValue).toBe(LEAD_LINE);
  });

  /**
   * A family core puts its unit selects above the Data Source and its key row, with no mark, under
   * it. The key row is for the select, so it has to stay next to it rather than drop below the units.
   */
  test('keeps an unmarked row that sat under the select next to it, ahead of the rows from above', () => {
    const page: ClayConfigItem[] = [{
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Weather Preferences' },
        select('WEATHER_TEMPERATURE_UNIT', 'Temperature Unit', [{ label: 'Celsius', value: 0 }], 0),
        select('WEATHER_PROVIDER', 'Data Source', ALL_PROVIDERS, 'openmeteo'),
        { type: 'input', messageKey: 'WEATHER_API_KEY', label: 'API Key' },
      ],
    }];

    const result = pluginSourcePage(page, weatherInputs());

    expect(sectionOf(result, 'WEATHER_PROVIDER')).toEqual(['heading', 'WEATHER_PROVIDER', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT']);
  });

  /** A row the face shows only for some of the select's values is about the select, wherever the face put it. */
  test('brings a row whose visibleWhen names the select up under it', () => {
    const page: ClayConfigItem[] = [{
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Weather Preferences' },
        { ...KEY_ROW },
        select('WEATHER_TEMPERATURE_UNIT', 'Temperature Unit', [{ label: 'Celsius', value: 0 }], 0),
        select('WEATHER_PROVIDER', 'Data Source', ALL_PROVIDERS, 'openmeteo'),
      ],
    }];

    const result = pluginSourcePage(page, weatherInputs());

    expect(sectionOf(result, 'WEATHER_PROVIDER')).toEqual(['heading', 'WEATHER_PROVIDER', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT']);
  });
});

describe('pluginSourcePage a plugin list the phone will not give', () => {
  /** An unreadable list says nothing about what is installed, and labelling a working plugin as switched off would send the wearer to fix nothing. */
  test.each([
    ['a saved plugin', PLUGIN_VALUE],
    ['nothing saved', undefined],
  ])('offers the plugin as usual, with no plugins off note, for %s', (_label, saved) => {
    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: null, saved }));

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.options?.slice(-1)).toEqual([{ label: PLUGIN_LABEL, value: PLUGIN_VALUE }]);
    expect(warningsOn(result).map((row) => row.defaultValue)).not.toContain(PLUGINS_OFF_TEXT);
  });
});

describe('pluginSourcePage the warning rows', () => {
  /** The phone only holds a plugin to its own manifest, so this row is the wearer's one clue the face sits on dashes. */
  test('warns about a last-answering plugin that does not declare the standard readings', () => {
    const state = { ...NOTHING_SAVED, pluginUuid: 'odd-uuid' };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [WEATHER_PLUGIN, ODD_WEATHER_PLUGIN], state }));

    expect(sectionOf(result, 'WEATHER_PROVIDER')).toEqual(['heading', 'WEATHER_PROVIDER', 'pluginNote', 'WEATHER_API_KEY', 'WEATHER_TEMPERATURE_UNIT']);
    expect(allRows(result).find((row) => row.defaultValue === 'Odd Weather sends weather this face cannot read.')?.visibleWhen).toEqual({ key: 'WEATHER_PROVIDER', in: [PLUGIN_VALUE] });
  });

  /** The phone's update and its plugin list can write one uuid in different cases, and the warning must not drop then. */
  test('warns about the plugin that answered whatever case its uuid is in', () => {
    const state = { ...NOTHING_SAVED, pluginUuid: 'ODD-UUID' };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [WEATHER_PLUGIN, ODD_WEATHER_PLUGIN], state }));

    expect(warningsOn(result).map((row) => row.defaultValue)).toEqual(['Odd Weather sends weather this face cannot read.']);
  });

  /**
   * The name comes from whoever wrote the plugin, so a tag left in it runs its script in the settings
   * page. Clay puts the page in with a plain string replace, which reads `$'` or `$$` as a pattern, so
   * one left in stops the settings opening. The note shows its words as text, so each is escaped once.
   */
  test('escapes the whole note once, tags, quotes, and dollar signs alike', () => {
    const hostile: PluginSummary = { ...ODD_WEATHER_PLUGIN, name: '<b>Sun</b> & "Rain$\'Check" $$S$$' };
    const state = { ...NOTHING_SAVED, pluginUuid: 'odd-uuid' };
    const texts = { notStandard: (name: string) => `${name} can't be read.` };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [hostile], state, texts }));

    expect(warningsOn(result).map((row) => row.defaultValue)).toEqual(['&lt;b&gt;Sun&lt;/b&gt; &amp; &quot;Rain&#36;&#39;Check&quot; &#36;&#36;S&#36;&#36; can&#39;t be read.']);
  });

  /** A long name would push the warning's own words off the row. An emoji is two UTF-16 units, so a cut through it would leave half a character that draws as a broken box. */
  test('cuts a long plugin name to 40 characters with an ellipsis, keeping an emoji at the cut whole', () => {
    const sunny: PluginSummary = { ...ODD_WEATHER_PLUGIN, name: `${'W'.repeat(38)}🌤${'W'.repeat(10)}` };
    const state = { ...NOTHING_SAVED, pluginUuid: 'odd-uuid' };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [sunny], state }));

    expect(warningsOn(result).map((row) => row.defaultValue)).toEqual([`${'W'.repeat(38)}🌤… sends weather this face cannot read.`]);
  });

  /** The built-in plugins must not get a warning they do not deserve, and nothing has answered before the first update. */
  test.each([
    ['the built-in plugin answered last', 'weather-uuid'],
    ['no plugin has answered yet', null],
    ['the plugin that answered is no longer installed', 'gone-uuid'],
  ])('adds no warning when %s', (_label, pluginUuid) => {
    const state = { ...NOTHING_SAVED, pluginUuid };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ state }));

    expect(warningsOn(result)).toEqual([]);
  });

  /** The calendar has no status line on the watch, so the page is the only place a denied permission shows, and an empty week drawn as a warning would read as broken. */
  test('adds the permission row after a PERMISSION_DENIED and the softer row after an empty update', () => {
    const state = { ...NOTHING_SAVED, lastError: 'PERMISSION_DENIED', lastEmpty: true };

    const result = faceRows(pluginSourcePage(calendarPage(), calendarInputs({ state })))[0].items;

    expect(result).toEqual([
      { type: 'heading', defaultValue: 'Calendar', pluginSourceRows: 'calendar' },
      { type: 'pluginNote', tone: 'warning', defaultValue: 'Allow the calendar for this face in the Pebble app.' },
      { type: 'pluginNote', tone: 'info', defaultValue: 'If events are missing, the Pebble app may need to read your calendars.' },
    ]);
  });

  /** Weather brings no empty text, so an empty update must not borrow a row meant for the calendar. */
  test('adds no row for a state the feature brings no text for', () => {
    const state = { ...NOTHING_SAVED, lastEmpty: true };

    const result = pluginSourcePage(weatherPage(), weatherInputs({ state }));

    expect(warningsOn(result)).toEqual([]);
  });
});

describe('pluginSourcePage the face\'s own wording', () => {
  afterEach(() => {
    keepPluginTexts(undefined);
  });

  /** Every note the page carries, with or without a select to hang on. */
  function notesOn(page: ClayConfigItem[]): unknown[] {
    return allRows(page).filter((row) => row.type === 'pluginNote').map((row) => row.defaultValue);
  }

  /** A face that keeps its old notes passes them in, and its wearers have to read the face's line rather than the framework's. */
  test('takes the face\'s own text for the kind over the feature\'s', () => {
    keepPluginTexts({ weather: { permissionDenied: 'Allow Location for this watchface in the Pebble app.' } });
    const state = { ...NOTHING_SAVED, lastError: 'PERMISSION_DENIED' };

    const result = warningsOn(pluginSourcePage(weatherPage(), weatherInputs({ state }))).map((row) => row.defaultValue);

    expect(result).toEqual(['Allow Location for this watchface in the Pebble app.']);
  });

  /** A face that changes one text keeps the feature's others, or a note it never touched would vanish. */
  test('keeps the feature\'s text for one the face leaves out', () => {
    keepPluginTexts({ weather: { permissionDenied: 'Allow Location for this watchface in the Pebble app.' } });
    const state = { ...NOTHING_SAVED, pluginUuid: 'odd-uuid' };

    const result = warningsOn(pluginSourcePage(weatherPage(), weatherInputs({ plugins: [WEATHER_PLUGIN, ODD_WEATHER_PLUGIN], state }))).map((row) => row.defaultValue);

    expect(result).toEqual(['Odd Weather sends weather this face cannot read.']);
  });

  /** Each kind reads only its own wording, so a face's weather line never turns up under the calendar. */
  test('leaves another kind\'s wording alone', () => {
    keepPluginTexts({ weather: { permissionDenied: 'Allow Location for this watchface in the Pebble app.' } });
    const state = { ...NOTHING_SAVED, lastError: 'PERMISSION_DENIED' };

    const result = notesOn(pluginSourcePage(calendarPage(), calendarInputs({ state })));

    expect(result).toEqual(['Allow the calendar for this face in the Pebble app.']);
  });

  /**
   * A page with no source select shows the feature's line for no select when it has one, so a face
   * that only changed notStandard would still see the framework's words there.
   */
  test('uses the face\'s own not standard line on a page with no select', () => {
    keepPluginTexts({ weather: { notStandard: (name) => `${name} sends weather this watchface cannot read.` } });
    const state = { ...NOTHING_SAVED, pluginUuid: 'odd-uuid' };
    const texts = { notStandard: (name: string) => `${name} sends weather this face cannot read.`, notStandardNoSelect: (name: string) => `${name} sends weather this face cannot read, so pick another.` };

    const result = notesOn(pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], weatherInputs({ selectKey: undefined, plugins: [WEATHER_PLUGIN, ODD_WEATHER_PLUGIN], state, texts })));

    expect(result).toEqual(['Odd Weather sends weather this watchface cannot read.']);
  });

  /** A face that changes the source line still has to tell the wearer only some plugins serve coordinates. */
  test('joins the extra source line on to the face\'s own source line', () => {
    keepPluginTexts({ weather: { source: 'Your watch shows the weather from the Pebble app.' } });
    const texts = { source: 'The feature\'s own source line.' };

    const result = notesOn(pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], weatherInputs({ selectKey: undefined, texts, sourceExtra: 'The coordinates show only from some plugins.' })));

    expect(result).toEqual(['Your watch shows the weather from the Pebble app. The coordinates show only from some plugins.']);
  });

  /** A line pointing the wearer at the panel has to name it as it reads, or the wearer looks for a heading that is not there. */
  test.each([
    ['the framework\'s title', undefined, 'Get one listed under Plugins This Face Supports.'],
    ['the face\'s own title', { title: 'Plugins My Face Reads' }, 'Get one listed under Plugins My Face Reads.'],
  ])('names the panel by %s in a line that points at it', (_name, panel, expected) => {
    keepPluginTexts(panel ? { panel } : undefined);
    const inputs = weatherInputs({ selectKey: undefined, category: 'finance', item: 'stock', rowKind: 'stocks', texts: { noPlugin: 'Get one listed under {panel}.' } });

    const result = notesOn(pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs));

    expect(result).toEqual([expected]);
  });

  /** A face that folds the source line into its own text needs a way to drop the box, or the wearer reads it twice. */
  test('leaves the source note off for a face that gives an empty one', () => {
    keepPluginTexts({ weather: { source: '' } });
    const inputs = weatherInputs({ selectKey: undefined, plugins: [WEATHER_PLUGIN], texts: { source: 'Your watch shows the weather from the Pebble app.' } });

    const result = noteTexts(allRows(pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs)));

    expect(result).toEqual([]);
  });

  /** The panel's title and intro are the face's to set too, so a face can keep the panel as its wearers knew it. */
  test('titles the supported plugins panel in the face\'s own words', () => {
    keepPluginTexts({ panel: { title: 'Plugins This Watchface Supports', intro: 'This watchface reads these plugins.' } });

    const result = allRows(pluginSourcePage(weatherPage(), weatherInputs({ panel: true }))).find((row) => row.type === 'pluginPanel')?.panel;

    expect(result).toMatchObject({ title: 'Plugins This Watchface Supports', intro: 'This watchface reads these plugins.' });
  });
});

describe('pluginSourcePage with the panel turned off', () => {
  afterEach(() => {
    keepPluginTexts(undefined);
  });

  /** A face whose page reads any plugin has no use for a list of the plugins it was made for, and it stayed at the foot of every page. */
  test('leaves the supported plugins panel off for a face that passes panel false', () => {
    keepPluginTexts({ panel: false });

    const result = allRows(pluginSourcePage(weatherPage(), weatherInputs({ panel: true }))).filter((row) => row.type === 'pluginPanel');

    expect(result).toEqual([]);
  });

  /**
   * With plugins off and no panel to open on its line about turning them on, the face's own line for no
   * plugin showed, telling the wearer to install a plugin they may already have switched off.
   */
  test('says how to turn plugins on when the panel is off and plugins are off', () => {
    keepPluginTexts({ panel: false, stocks: { noPlugin: 'Install a stock plugin.' } });
    const inputs = weatherInputs({ selectKey: undefined, category: 'finance', item: 'stock', rowKind: 'stocks', plugins: [], texts: { noPlugin: 'Get one.' }, panel: true });

    const result = noteTexts(allRows(pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs)));

    expect(result).toEqual([escapeHtml(PLUGINS_OFF_TEXT)]);
  });

  /** With plugins on and nothing serving the kind, the face's own line is the one that says where to get a plugin. */
  test('keeps the face\'s own no plugin line when the panel is off and other plugins are listed', () => {
    keepPluginTexts({ panel: false, stocks: { noPlugin: 'Install a stock plugin.' } });
    const inputs = weatherInputs({ selectKey: undefined, category: 'finance', item: 'stock', rowKind: 'stocks', plugins: [WEATHER_PLUGIN], texts: { noPlugin: 'Get one.' } });

    const result = noteTexts(allRows(pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs)));

    expect(result).toEqual(['Install a stock plugin.']);
  });
});

describe('the framework\'s plugin wording', () => {
  /** Every text a kind can show, with a plugin name filled into the ones that take one. */
  function textsOf(texts: PluginSourceTexts): string[] {
    return Object.values(texts).map((text) => (typeof text === 'function' ? text('Some Plugin') : String(text)));
  }

  /** A watchapp built on the framework shows these notes too, so none of them can call it a watchface. */
  test('never calls the app a watchface', () => {
    const shown = [WEATHER_TEXTS, CALENDAR_TEXTS, STOCK_TEXTS, MUSIC_TEXTS, PHONE_TEXTS].flatMap(textsOf).concat([PANEL_TITLE, PANEL_INTRO]);

    const result = shown.filter((text) => /watchface/i.test(text));

    expect(result).toEqual([]);
  });
});

describe('pluginSourcePage the supported plugins panel', () => {
  /** The labels of every panel on the page, one list per panel. */
  function panelsOn(page: ClayConfigItem[]): string[][] {
    return allRows(page).filter((row) => row.type === 'pluginPanel').map((row) => (row.panel?.kinds || []).map((kind) => kind.label));
  }

  /** With plugins off a kind only a plugin fills is when the wearer most needs to hear that turning plugins on brings it. */
  test('keeps the panel for a plugin only kind when plugins are off', () => {
    const result = pluginSourcePage(calendarPage(), calendarInputs({ plugins: [], panel: true }));

    expect(panelsOn(result)).toEqual([['Calendar']]);
  });

  /** A select dropped for want of its key can never save a plugin choice, so the panel would mislead. */
  test('adds no panel when the face declares no key for the select', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const result = pluginSourcePage(weatherPage(), weatherInputs({ messageKeys: {}, panel: true }));

    expect(panelsOn(result)).toEqual([]);
  });

  /** A face with weather and the calendar folds both hooks into one page, and two panels would say much the same twice. */
  test('lists both kinds in one panel when both hooks run', () => {
    const page = [...buildConfig({ location: {}, weather: {} }), ...calendarPage()];
    const plugins = [WEATHER_PLUGIN, CALENDAR_PLUGIN];

    const result = pluginSourcePage(pluginSourcePage(page, weatherInputs({ plugins, panel: true })), calendarInputs({ plugins, panel: true }));

    expect(panelsOn(result)).toEqual([['Weather', 'Calendar']]);
  });
});

// a music plugin serving the track, as the Pebble app's own does on Android
const MUSIC_PLUGIN: PluginSummary = {
  uuid: 'music-uuid',
  name: 'Music',
  sources: [{ category: 'music', items: ['track'], properties: { title: ['shortText', 'longText'], playing: ['boolean', 'shortText'] } }],
};

// the words the now playing notes use here, each standing for the feature's own
const NO_MUSIC_PLUGIN = 'Now playing needs a music plugin. Update the Pebble app.';
const ALLOW_MUSIC = 'Allow Music for this face in the Pebble app.';

/** What the now playing page hook would hand the page, with no select and a plugin on the phone. */
function musicInputs(overrides: Partial<PluginSourceInputs> = {}): PluginSourceInputs {
  return {
    category: 'music',
    item: 'track',
    plugins: [MUSIC_PLUGIN],
    messageKeys: {},
    state: NOTHING_SAVED,
    standard: { title: ['shortText', 'longText'], playing: ['boolean'] },
    texts: {
      notStandard: (name) => `${name} sends music this face cannot read.`,
      permissionDenied: ALLOW_MUSIC,
      noPlugin: NO_MUSIC_PLUGIN,
    },
    panel: true,
    ...overrides,
  };
}

/** A face's own now playing section, with its line marked for the music notes. */
function musicPage(): ClayConfigItem[] {
  return [
    {
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Now Playing' },
        { type: 'text', defaultValue: 'Shows what your phone is playing.', pluginSourceRows: 'music' },
        { type: 'toggle', messageKey: 'MUSIC_ARTIST_SHOWN' },
      ],
    },
    { type: 'submit', defaultValue: 'Save' },
  ];
}

/** The notes among some rows, by their words. */
function noteTexts(rows: ClayConfigItem[]): unknown[] {
  return rows.filter((row) => row.type === 'pluginNote').map((row) => row.defaultValue);
}

describe('pluginSourcePage with no select', () => {
  /** A note hidden behind a select's value would never show on a page that has no select to read. */
  test('puts its notes straight after the row marked for the kind, with no visibleWhen', () => {
    const result = faceRows(pluginSourcePage(musicPage(), musicInputs({ plugins: [WEATHER_PLUGIN] })));

    expect(result[0].items?.[2]).toEqual({ type: 'pluginNote', tone: 'warning', defaultValue: NO_MUSIC_PLUGIN });
  });

  /** A plugin serving the kind needs nothing from the wearer, and a stale note would send them looking. */
  test('adds no note while a plugin serves the kind, whatever error was saved', () => {
    const result = pluginSourcePage(musicPage(), musicInputs({ state: { pluginUuid: null, lastError: 'noPlugin', lastEmpty: false } }));

    expect(noteTexts(allRows(result))).toEqual([]);
  });

  /** A list the phone will not give says nothing about what is installed, so it is not read as plugins off. */
  test('adds no no plugin note for a plugin list the phone will not give', () => {
    const result = pluginSourcePage(musicPage(), musicInputs({ plugins: null }));

    expect(noteTexts(allRows(result))).toEqual([]);
  });

  /** A face that marks no row still has to tell the wearer, so the notes sit at the foot just above the panel. */
  test('puts its notes in the panel card above the panel when no row is marked', () => {
    const page: ClayConfigItem[] = [{ type: 'heading', defaultValue: 'A Face' }, { type: 'submit', defaultValue: 'Save' }];
    const inputs = weatherInputs({ selectKey: undefined, plugins: [CALENDAR_PLUGIN], texts: { noPlugin: PLUGINS_OFF_TEXT }, panel: true });

    const result = faceRows(pluginSourcePage(page, inputs));

    expect(result[1].items?.map((row) => row.type)).toEqual(['pluginNote', 'pluginPanel']);
    expect(result[2].type).toBe('submit');
  });

  /** Two kinds at the foot share one card, each kind's notes in turn, so the panel stays last. */
  test('stacks a second kind\'s notes after the first kind\'s, above the panel', () => {
    const page: ClayConfigItem[] = [{ type: 'submit', defaultValue: 'Save' }];
    const weather = pluginSourcePage(page, weatherInputs({ selectKey: undefined, plugins: [CALENDAR_PLUGIN], texts: { noPlugin: 'No weather plugin.' }, panel: true }));
    const calendar = calendarInputs({ plugins: [WEATHER_PLUGIN], texts: { noPlugin: 'No calendar plugin.' }, panel: true });

    const result = faceRows(pluginSourcePage(weather, calendar));

    expect(result[0].items?.map((row) => (row.type === 'pluginNote' ? row.defaultValue : row.type))).toEqual(['No weather plugin.', 'No calendar plugin.', 'pluginPanel']);
  });

  /**
   * A feature that brings no panel still gets its notes onto the page, in a card of their own above the
   * save button. A page opened before the feature has run has no saved error to go by, so the note comes
   * from the plugin list alone.
   */
  test('puts its notes in a card of their own at the foot with no panel', () => {
    const page: ClayConfigItem[] = [{ type: 'submit', defaultValue: 'Save' }];

    const result = faceRows(pluginSourcePage(page, musicInputs({ plugins: [WEATHER_PLUGIN], panel: false })));

    expect(result).toEqual([{ type: 'section', items: [{ type: 'pluginNote', tone: 'warning', defaultValue: NO_MUSIC_PLUGIN }] }, { type: 'submit', defaultValue: 'Save' }]);
  });

  /** A row marked for another kind is not this kind's place, or one kind's note would sit under another kind's line. */
  test('passes over a row marked for another kind', () => {
    const page = musicPage();
    const line = (page[0].items as ClayConfigItem[])[1];

    line.pluginSourceRows = 'phone';

    const result = faceRows(pluginSourcePage(page, musicInputs({ plugins: [WEATHER_PLUGIN] })));

    expect(noteTexts(result[0].items as ClayConfigItem[])).toEqual([]);
    expect(noteTexts(allRows(result))).toEqual([NO_MUSIC_PLUGIN]);
  });

  /** With no select key there is no choice to make, so a face's own select is left exactly as it is. */
  test('leaves a select on the page alone', () => {
    const page = buildConfig({ weather: {}, location: {} });
    const before = JSON.stringify(rowByKey(page, 'WEATHER_PROVIDER'));

    const result = pluginSourcePage(page, weatherInputs({ selectKey: undefined, texts: { noPlugin: PLUGINS_OFF_TEXT } }));

    expect(JSON.stringify(rowByKey(result, 'WEATHER_PROVIDER'))).toBe(before);
  });
});

describe('pluginSourcePage the notes with no select', () => {
  const SOURCE = 'Your watch shows the weather from the Pebble app.';

  /** With nothing serving the kind the watch shows nothing, so a note saying where its data comes from would mislead. */
  test('leaves out the source note while nothing serves the kind', () => {
    const inputs = weatherInputs({ selectKey: undefined, plugins: [CALENDAR_PLUGIN], texts: { source: SOURCE, noPlugin: PLUGINS_OFF_TEXT } });

    const result = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs);

    expect(noteTexts(allRows(result))).toEqual([escapeHtml(PLUGINS_OFF_TEXT)]);
  });

  /** The source note leads the warnings, so the wearer reads where the data comes from before what is wrong with it. */
  test('puts the source note before the warnings', () => {
    const state: SourceState = { pluginUuid: null, lastError: 'PERMISSION_DENIED', lastEmpty: false };
    const inputs = weatherInputs({ selectKey: undefined, plugins: [WEATHER_PLUGIN], state, texts: { source: SOURCE, permissionDenied: 'Allow it.' } });

    const result = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs);

    expect(noteTexts(allRows(result))).toEqual([escapeHtml(SOURCE), 'Allow it.']);
  });

  /** With plugins off the panel opens on the same instruction, and saying it twice reads as two problems. */
  test('leaves the no plugin note to a panel that says plugins are off', () => {
    const result = pluginSourcePage(musicPage(), musicInputs({ plugins: [] }));

    expect(noteTexts(allRows(result))).toEqual([]);
  });

  /** A page with no select has no other data source to point at, so the note has to point at the Pebble app alone. */
  test('uses the not standard wording for a page with no select', () => {
    const texts = { notStandard: (name: string) => `${name} or a source here.`, notStandardNoSelect: (name: string) => `${name} in the Pebble app.` };
    const inputs = weatherInputs({ selectKey: undefined, plugins: [ODD_WEATHER_PLUGIN], state: { pluginUuid: 'odd-uuid', lastError: null, lastEmpty: false }, texts });

    const result = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs);

    expect(noteTexts(allRows(result))).toEqual(['Odd Weather in the Pebble app.']);
  });

  /** A kind with one wording uses it on either page, so music and the phone need nothing more. */
  test('falls back to the one not standard wording', () => {
    const texts = { notStandard: (name: string) => `${name} in the Pebble app.` };
    const inputs = weatherInputs({ selectKey: undefined, plugins: [ODD_WEATHER_PLUGIN], state: { pluginUuid: 'odd-uuid', lastError: null, lastEmpty: false }, texts });

    const result = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs);

    expect(noteTexts(allRows(result))).toEqual(['Odd Weather in the Pebble app.']);
  });
});

describe('pluginKindState', () => {
  /** A face's layout builder warns from this, so plugins off read as missing would send a wearer to the store for a switch. */
  test.each([
    ['an empty list as off', [], 'off'],
    ['a list with nothing serving the kind as missing', [CALENDAR_PLUGIN], 'missing'],
    ['a list serving the kind as served', [WEATHER_PLUGIN], 'served'],
    ['a list the phone will not give as served', null, 'served'],
  ])('reads %s', (_label, plugins, expected) => {
    const result = pluginKindState(plugins, 'weather', 'location');

    expect(result).toBe(expected);
  });
});

describe('pluginSourcePage the plugin kinds store', () => {
  /** A face's components read where each kind stands from here, so a page without it gives them nothing to warn from. */
  test('puts the store first on the page holding the kind\'s state', () => {
    const result = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [] }));

    expect(result[0]).toEqual({ type: PLUGIN_KINDS_TYPE, defaultValue: JSON.stringify({ weather: 'off' }) });
  });

  /**
   * Clay builds rows in the order they are declared, so a store anywhere but first is not there yet
   * for a component above it. Every kind's hook adds to the one store rather than a second one.
   */
  test('gathers every kind into the one store at the top of the page', () => {
    const weather = pluginSourcePage(weatherPage(), weatherInputs());
    const music = musicInputs({ plugins: [WEATHER_PLUGIN] });

    const result = pluginSourcePage(weather, music);

    expect(result.filter((item) => item.type === PLUGIN_KINDS_TYPE)).toHaveLength(1);
    expect(JSON.parse(String(result[0].defaultValue))).toEqual({ weather: 'served', music: 'missing' });
  });

  /**
   * A weather select can be off the page, such as one narrowed to a single provider, while the face
   * reads its own provider. A builder reads a kind the store names with no select as plugin only, so the
   * weather left in the store warned that it needed plugins turned on while it read its own provider.
   */
  test('leaves out a kind whose select drops while the face is on its own source', () => {
    const page = pluginSourcePage(buildConfig({ location: {} }), weatherInputs({ plugins: [], saved: 'openmeteo' }));

    const result = JSON.parse(String(page[0].defaultValue));

    expect(result).toEqual({});
  });

  /** A face whose calendar is the plugin alone has no select at all, and its builder has to hear that plugins are off. */
  test('keeps a plugin only kind with no select', () => {
    const page = pluginSourcePage(calendarPage(), calendarInputs({ plugins: [] }));

    const result = JSON.parse(String(page[0].defaultValue));

    expect(result).toEqual({ calendar: 'off' });
  });

  /** A kind whose select stays keeps its state, since the builder reads that select to know whether the plugin is picked. */
  test('keeps a kind whose select stays on the page', () => {
    const page = pluginSourcePage(weatherPage(), weatherInputs({ plugins: [], saved: PLUGIN_VALUE }));

    const result = JSON.parse(String(page[0].defaultValue));

    expect(result).toEqual({ weather: 'off' });
  });

  /** A face's builder matches its panels against the kind's name, not the category the phone subscribes to. */
  test('names the kind by its kind name, not its category', () => {
    const inputs = weatherInputs({ selectKey: undefined, category: 'finance', item: 'stock', rowKind: 'stocks', plugins: [] });

    const result = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], inputs);

    expect(JSON.parse(String(result[0].defaultValue))).toEqual({ stocks: 'off' });
  });
});

describe('pluginSourcePage the suggested plugins', () => {
  afterEach(() => {
    keepPluginTexts(undefined);
    vi.restoreAllMocks();
  });

  /** A stock page hook with nothing on the phone serving stocks, named by its kind name. */
  function stockInputs(): PluginSourceInputs {
    return weatherInputs({ selectKey: undefined, category: 'finance', item: 'stock', rowKind: 'stocks', plugins: [] });
  }

  /** A builder's warning can only link a plugin the page code resolved, so a face naming one by its slug must reach the row with its name and listing. */
  test('writes the plugin a face suggests beside the kind\'s state', () => {
    keepPluginTexts({ stocks: { suggested: 'stocks-crypto' } });

    const page = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], stockInputs());

    const result = JSON.parse(String(page[0].suggested));

    expect(result).toEqual({ stocks: { name: 'Stocks + Crypto', listing: 'https://apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7' } });
  });

  /** A kind the face names no plugin for keeps the warning's own words, so the row carries nothing for the builder to read. */
  test('writes no suggestion for a kind the face names none for', () => {
    const page = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], stockInputs());

    const result = page[0].suggested;

    expect(result).toBeUndefined();
  });

  /** A slug missing from the table would point the wearer at nothing, so it is dropped with a line in the log saying which. */
  test('drops a slug no store plugin in the table has', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    keepPluginTexts({ stocks: { suggested: 'no-such-plugin' } });

    const page = pluginSourcePage([{ type: 'submit', defaultValue: 'Save' }], stockInputs());

    expect(page[0].suggested).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('pluginSourcePage the button to a suggested plugin', () => {
  const STOCKS_LISTING = 'https://apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7';

  afterEach(() => {
    keepPluginTexts(undefined);
  });

  /** A page with the face's Stocks line marked for the stock notes, and a bare mark for the crypto ones. */
  function stocksPage(): ClayConfigItem[] {
    return [
      {
        type: 'section',
        items: [
          { type: 'heading', defaultValue: 'Stocks' },
          { type: 'text', defaultValue: 'Stock panels show your watchlist.', pluginSourceRows: 'stocks' },
          { type: 'text', pluginSourceRows: 'crypto' },
        ],
      },
      { type: 'submit', defaultValue: 'Save' },
    ];
  }

  /** The stock or crypto page hook, named by its kind name. */
  function financeInputs(kind: 'stocks' | 'crypto'): PluginSourceInputs {
    return weatherInputs({ selectKey: undefined, category: 'finance', item: kind === 'stocks' ? 'stock' : 'crypto', rowKind: kind, plugins: [WEATHER_PLUGIN] });
  }

  /** The rows that carry a button, as the label and the address. */
  function links(page: ClayConfigItem[]): { label: string; url: string }[] {
    return allRows(page).flatMap((row) => (row.link ? [row.link] : []));
  }

  /** The wearer reads where to get the plugin under the line that names it, in the face's own label. */
  test('puts the button on the row marked for the kind, in the face\'s label', () => {
    keepPluginTexts({ stocks: { suggested: 'stocks-crypto' }, pluginLink: 'Get Our {plugin} Plugin' });

    const result = pluginSourcePage(stocksPage(), financeInputs('stocks'));

    expect(links(result)).toEqual([{ label: 'Get Our Stocks + Crypto Plugin', url: STOCKS_LISTING }]);
    expect(allRows(result).find((row) => row.link)?.defaultValue).toBe('Stock panels show your watchlist.');
  });

  /** Stocks and crypto suggest the same plugin, and two buttons to one listing would read as two plugins to get. */
  test('links a plugin once when two kinds suggest it, leaving a bare mark without one', () => {
    keepPluginTexts({ stocks: { suggested: 'stocks-crypto' }, crypto: { suggested: 'stocks-crypto' } });

    const result = pluginSourcePage(pluginSourcePage(stocksPage(), financeInputs('crypto')), financeInputs('stocks'));

    expect(links(result)).toEqual([{ label: 'Get Stocks + Crypto', url: STOCKS_LISTING }]);
  });

  /** The weather has a select, so the button goes under the Data Source the plugin is picked from. */
  test('puts the button on the select for a kind with a source choice', () => {
    keepPluginTexts({ weather: { suggested: 'weather-enhanced' } });

    const result = pluginSourcePage(buildConfig({ weather: {}, location: {} }), weatherInputs());

    expect(rowByKey(result, 'WEATHER_PROVIDER')?.link).toEqual({ label: 'Get Weather Enhanced', url: 'https://apps.repebble.com/weather-enhanced_f62c8e74dd3c4157abf09a49' });
  });
});
