/**
 * A generic Clay settings-page builder.
 *
 * buildConfig stamps out the common sections (theme, date, weather, location, and
 * so on) from a small per-section description, so a plain face gets a settings page
 * without hand-assembling one. Each section is its own exported builder taking the
 * same description, so a face whose layout or theme picker needs its own sections in
 * between can lay out its page from the builders it wants. buildConfig stays as the
 * starting point a copied face would reach for first.
 */

import type { ClayConfigItem, ThemePreviewPictures } from '../clay/types';
import { warnMissingPictures } from '../clay/preview-pictures';
import { VIBE_OPTIONS, WIND_UNIT_OPTIONS } from './config-rows';
import { goalRows, type GoalRowsOptions } from './goal-rows';
import { appName } from '../app-name';
import { escapeHtml } from '../clay/escape-html';

/** The per-section description a face hands buildConfig. Each section is optional.
 * Present means "include it", and its own fields tune it. */
export interface ConfigBuilderOptions {
  /** The page's title. Left out, it is the app's displayName from its appinfo, or Settings where the
   * build has not written one. */
  heading?: string;
  /** The lead line under the heading. Left out, the page gets the default one. */
  intro?: string;
  /** The lead line for a page with no Weather section, including one the phone's folds leave without it,
   * such as on a face whose weather comes from a plugin alone and that shows no unit. Left out, the
   * lead line is the same either way. */
  introWithoutWeather?: string;
  /** previews shows a picture of the chosen theme under the dropdown, keyed by the option's value as
   * a string, each a list of one or more pictures (such as a day and a night shot), or a map of such
   * a list per platform so each watch shows its own shots. It comes from the file
   * `paf gen <face> theme-previews` writes. It can also be a function that hands that map back, which
   * the framework calls as the settings page opens, so the pictures only load then. Without it the
   * picker is the plain select. */
  theme?: { label?: string; description?: string; options?: Array<{ label: string; value: string | number }>; previews?: Record<string, ThemePreviewPictures> | (() => Record<string, ThemePreviewPictures>) };
  /** Extra controls to sit inside the Appearance section, under the theme picker. For a setting
   * that belongs with the look of the face rather than in a section of its own. */
  appearanceItems?: ClayConfigItem[];
  /** Extra controls to sit inside the Clock section, under the time format. For a setting that
   * qualifies how the time itself is written. */
  clockItems?: ClayConfigItem[];
  /** description replaces the connection icon's help line. disconnectVibe is on unless set to false,
   * which leaves Vibrate on Disconnect off the page, for a face that keeps no CONNECTION_VIBE_DISCONNECT
   * and leaves the disconnect buzz to the watch's own setting. */
  bluetooth?: { description?: string; disconnectVibe?: boolean };
  quietTime?: { description?: string };
  hourlyVibe?: { label?: string; description?: string };
  /** beats adds the .beat date formats to the end of the list. Only a face whose date line runs
   * through readout_date asks for them, since that is what fills the token in. */
  date?: { label?: string; description?: string; default?: string; beats?: boolean; options?: Array<{ label: string; value: string | number }> };
  /** capabilities is Clay's own item filter. A face that shows no step count on some watch
   * passes e.g. ['NOT_PLATFORM_GABBRO'] and Clay drops the control on that platform for it,
   * rather than every face losing it. */
  steps?: { label?: string; description?: string; capabilities?: string[] };
  /** The daily movement goals, the Distance Unit, and the Goal Met Vibration, in the Health section
   * under the steps and battery controls. heartRate adds the Heart Rate Limit, with its own help line
   * and Clay filter. distanceUnit and alerts are on unless set to false, and each takes its own help
   * line. alerts also takes the face's own vibePicks, and custom to offer the wearer's own pattern.
   * The watch reads them through the `KNOWN_GOAL_*` entries and `KNOWN_DISTANCE_UNIT`, and
   * `vibe_goal` plays the buzz. */
  goals?: GoalRowsOptions;
  /** timeZone adds the alternate time zone picker to the Clock section, for a face with a second
   * clock. It needs the CLOCK_TIMEZONE_1 key, and works with or without weather. timeZonePlaceholder
   * replaces the hint shown in its empty box. */
  clock?: { timeZone?: boolean; timeZonePlaceholder?: string };
  /** placeholder replaces the hint shown in the empty Manual Location box. */
  location?: { gpsDefault?: boolean; placeholder?: string };
  weather?: unknown;
  temperature?: unknown;
  /** A marker that adds the wind speed unit to the Weather section, on WEATHER_WIND_UNIT. The watch
   * reads it through KNOWN_WIND_UNIT. */
  wind?: unknown;
  battery?: { label?: string; description?: string };
  /** Stock quotes: the data source, its key, and the tickers. description replaces the lead line, and
   * items adds a face's own controls under the tickers, such as a refresh interval its watch reads.
   * paidPlan adds the Paid Plan toggle under the key, on STOCK_PAID_PLAN, which the face declares. */
  stocks?: { description?: string; items?: ClayConfigItem[]; paidPlan?: boolean };
  /** The calendar feed: the private iCal link. description replaces the lead line, and items adds a
   * face's own controls under it, such as reminders its watch buzzes for. */
  calendar?: { description?: string; items?: ClayConfigItem[] };
  layoutSections?: ClayConfigItem[];
}

/** The stock date-format choices, shared by faces that don't override them. */
const defaultDateOptions = [
  { 'label': '2026.0618 (yyyy.mmdd)', 'value': '%Y.%m%d' },
  { 'label': '2026.06.18 (yyyy.mm.dd)', 'value': '%Y.%m.%d' },
  { 'label': '06.18.2026 (mm.dd.yyyy)', 'value': '%m.%d.%Y' },
  { 'label': '18.06.2026 (dd.mm.yyyy)', 'value': '%d.%m.%Y' },
  { 'label': '2026-06-18 (yyyy-mm-dd)', 'value': '%Y-%m-%d' },
  { 'label': '06-18-2026 (mm-dd-yyyy)', 'value': '%m-%d-%Y' },
  { 'label': '18-06-2026 (dd-mm-yyyy)', 'value': '%d-%m-%Y' },
  { 'label': '2026/06/18 (yyyy/mm/dd)', 'value': '%Y/%m/%d' },
  { 'label': '06/18/2026 (mm/dd/yyyy)', 'value': '%m/%d/%Y' },
  { 'label': '18/06/2026 (dd/mm/yyyy)', 'value': '%d/%m/%Y' },
  { 'label': 'JUN 18 (mmm dd)', 'value': '%b %d' },
  { 'label': 'JUN 18 2026 (mmm dd yyyy)', 'value': '%b %d %Y' },
  { 'label': '18 JUN 2026 (dd mmm yyyy)', 'value': '%d %b %Y' },
  { 'label': 'THU JUN 18 (ddd mmm dd)', 'value': '%a %b %d' },
  { 'label': 'THU 18 JUN (ddd dd mmm)', 'value': '%a %d %b' },
  { 'label': '2026.169 (yyyy.dayofyear)', 'value': '%Y.%j' },
  { 'label': '2026-169 (yyyy-dayofyear)', 'value': '%Y-%j' },
];

/** The .beat date-format choices, tacked onto the list above by a face that opts in.
 * {B} is not a strftime token. It is the marker readout_date swaps for a .beats reading,
 * so a date line can end in one while the clock stays on normal time. Only a face whose
 * date line runs through readout_date can offer these, since nothing else fills them in. */
const beatsDateOptions = [
  { 'label': '0618.672 (mmdd.beat)', 'value': '%m%d.{B}' },
  { 'label': '2026.0618.672 (yyyy.mmdd.beat)', 'value': '%Y.%m%d.{B}' },
];

/** The weather providers that need no API key, so the key row hides for them. Like the stock one
 * below, they are written out rather than read from the feature, since this file is in every face's
 * phone bundle. A spec checks both lists against the providers table. */
const KEYLESS_WEATHER = ['openmeteo'];

/** The stock providers that need no API key. */
const KEYLESS_STOCKS = ['yahoo'];

/** The default intro under the page heading. */
const DEFAULT_INTRO = 'Choose how your watch looks and what it shows.';

/** The page heading for a build that has not written the app's name. */
const DEFAULT_HEADING = 'Settings';

/** The default date format, which a fresh watch opens on too, from SETTINGS_DEFAULT_CLOCK_DATE_FORMAT in settings_catalog.h. */
const DEFAULT_DATE_FORMAT = '%a %d %b';

/** The hint in the empty Manual Location box. */
const LOCATION_PLACEHOLDER = 'Search a city, e.g. Tokyo';

/** The hint in the empty Alternate Time Zone box. */
const TIME_ZONE_PLACEHOLDER = 'e.g. Tokyo, UTC, or Europe/London';

/**
 * The theme picker: rows with a picture beside each name when the face has previews, the plain
 * select otherwise. Either way the value saves under APPEARANCE_THEME with 0 as the default.
 *
 * @param theme The theme section description, read for its label, description, options, and previews.
 * @return The picker item.
 */
function themePicker(theme: NonNullable<ConfigBuilderOptions['theme']>): ClayConfigItem {
  const picker: ClayConfigItem = {
    'type': 'select',
    'messageKey': 'APPEARANCE_THEME',
    'label': theme.label || 'Theme',
    'description': theme.description || 'The face\'s colours.',
    'defaultValue': 0,
    'options': theme.options,
  };

  const previews = theme.previews;

  // a function only hands its pictures over as the page opens, so it is the picker whatever it holds,
  // and its missing pictures are warned about once it has loaded them
  if (typeof previews === 'function') {
    return { ...picker, 'type': 'themePreview', 'previews': previews };
  }

  if (!previews || !Object.keys(previews).length) {
    return picker;
  }

  warnMissingPictures(theme.options, previews, 'buildConfig: theme.previews');

  return { ...picker, 'type': 'themePreview', 'previews': previews };
}

/**
 * The Appearance section: the theme picker when the face has one, its own appearance controls, and
 * the Quiet Time icon toggle when asked for.
 *
 * It always returns a section, so a face with no theme, no appearanceItems, and no quietTime gets the
 * heading alone. buildConfig leaves that out, and a face laying out its own page checks
 * hasAppearance first.
 *
 * @param options The per-section description, read for theme, appearanceItems, and quietTime.
 * @return The section.
 */
export function appearanceSection(options: ConfigBuilderOptions): ClayConfigItem {
  return {
    'type': 'section',
    'items': [
      {
        'type': 'heading',
        'defaultValue': 'Appearance',
      },
      // a face that colours itself from individual pickers rather than a preset list omits
      // theme entirely, and the section is then just its own appearanceItems
      ...(options.theme ? [themePicker(options.theme)] : []),
      // a face's own appearance controls sit with the theme picker rather than in a section
      // of their own, because a section per setting reads as a longer page than it is
      ...(options.appearanceItems || []),
      ...(options.quietTime ? [{
        'type': 'toggle',
        'messageKey': 'APPEARANCE_QUIET_TIME_ICON',
        'label': 'Show Quiet Time Icon',
        'description': options.quietTime.description || 'Show an icon while Quiet Time is on.',
        'defaultValue': false,
      }] : []),
    ],
  };
}

/**
 * Whether the Appearance section has anything to show: a theme picker, at least one of the face's own
 * appearance controls, or the Quiet Time icon toggle.
 *
 * @param options The per-section description, read for theme, appearanceItems, and quietTime.
 * @return True when appearanceSection would hold more than its heading.
 */
export function hasAppearance(options: ConfigBuilderOptions): boolean {
  return Boolean(options.theme || options.appearanceItems?.length || options.quietTime);
}

/**
 * The Bluetooth section: the connection icon, the buzz on connect, and the buzz on disconnect unless
 * bluetooth.disconnectVibe is false.
 *
 * @param options The per-section description, read for bluetooth.
 * @return The section.
 */
export function bluetoothSection(options: ConfigBuilderOptions): ClayConfigItem {
  const bluetooth = options.bluetooth || {};

  return {
    'type': 'section',
    'items': [
      {
        'type': 'heading',
        'defaultValue': 'Bluetooth',
      },
      {
        'type': 'toggle',
        'messageKey': 'CONNECTION_BLUETOOTH_ICON',
        'label': 'Show Connection Icon',
        'description': bluetooth.description || 'Display a bluetooth glyph showing whether the watch is connected to your phone.',
        'defaultValue': true,
      },
      {
        'type': 'select',
        'messageKey': 'CONNECTION_VIBE_CONNECT',
        'label': 'Vibrate on Connect',
        'description': 'Buzz the watch when the phone reconnects.',
        'defaultValue': 0,
        'options': VIBE_OPTIONS,
      },
      ...(bluetooth.disconnectVibe === false ? [] : [{
        'type': 'select',
        'messageKey': 'CONNECTION_VIBE_DISCONNECT',
        'label': 'Vibrate on Disconnect',
        'description': 'Buzz the watch when the phone disconnects.',
        'defaultValue': 0,
        'options': VIBE_OPTIONS,
      }]),
    ],
  };
}

/**
 * The format the Date Format opens on. A face's own list with no default of its own opens on the first
 * of its formats, since the stock default may not be one of them and the page cannot open on a choice
 * it does not offer.
 */
function dateDefault(date: NonNullable<ConfigBuilderOptions['date']>): string | number {
  if (date.default) {
    return date.default;
  }

  return date.options && date.options.length ? date.options[0].value : DEFAULT_DATE_FORMAT;
}

/**
 * The Clock section: the date and time formats, the face's own clock controls, and the alternate
 * time zone picker and hourly buzz when asked for.
 *
 * @param options The per-section description, read for date, clockItems, clock, and hourlyVibe.
 * @return The section.
 */
export function clockSection(options: ConfigBuilderOptions): ClayConfigItem {
  const date = options.date || {};

  const dateDescription = date.beats
    ? 'How the date line is written. The .beat formats add Swatch Internet Time, so you can read both at once.'
    : 'How the date line is written.';

  const clockItems: ClayConfigItem[] = [
    {
      'type': 'heading',
      'defaultValue': 'Clock',
    },
    {
      'type': 'select',
      'messageKey': 'CLOCK_DATE_FORMAT',
      'label': date.label || 'Date Format',
      'description': date.description || dateDescription,
      'defaultValue': dateDefault(date),
      'options': [...(date.options || defaultDateOptions), ...(date.beats ? beatsDateOptions : [])],
    },
    {
      'type': 'select',
      'messageKey': 'CLOCK_TIME_FORMAT',
      'label': 'Time Format',
      'description': 'How the main time is shown. .beats is Swatch Internet Time (Biel Mean Time).',
      'defaultValue': 0,
      'options': [
        { label: 'System Default', value: 0 },
        { label: '12-hour (08:30)', value: 1 },
        { label: '12-hour (8:30)', value: 4 },
        { label: '24-hour (20:30)', value: 2 },
        { 'label': '.beats (Swatch Internet Time)', 'value': 3 },
      ],
    },
    // a face's own clock controls follow the time format, since that is what they usually qualify
    ...(options.clockItems || []),
  ];

  // the search writes the place or zone it saved, and the pkjs side turns that into the minutes
  // from UTC and the name a second clock needs. only faces with a readout for it ask for the
  // control
  if (options.clock && options.clock.timeZone) {
    clockItems.push({
      'type': 'locationsearch',
      'messageKey': 'CLOCK_TIMEZONE_1',
      'timeZone': true,
      'label': 'Alternate Time Zone',
      'description': 'Sets the time shown by the alternate time zone readout. Search a city, a zone name such as Europe/London, or type UTC or an offset like UTC+05:30.',
      'attributes': {
        'placeholder': options.clock.timeZonePlaceholder || TIME_ZONE_PLACEHOLDER,
      },
    });
  }

  if (options.hourlyVibe) {
    clockItems.push({
      'type': 'select',
      'messageKey': 'CLOCK_HOURLY_VIBE',
      'label': options.hourlyVibe.label || 'Hourly Vibration',
      'description': options.hourlyVibe.description || 'Buzz at the top of every hour. Silenced automatically during Quiet Time.',
      'defaultValue': 0,
      'options': VIBE_OPTIONS,
    });
  }

  return {
    'type': 'section',
    'items': clockItems,
  };
}

/**
 * The Health section: what the steps readout shows, the battery readout, and the daily goals, each when
 * asked for. A face that shows none of them gets no section, and so declares no health keys.
 *
 * @param options The per-section description, read for steps, battery, and goals.
 * @return The section, or null for a face that asks for none of them.
 */
export function healthSection(options: ConfigBuilderOptions): ClayConfigItem | null {
  if (!options.steps && !options.battery && !options.goals) {
    return null;
  }

  const steps = options.steps || {};

  // when the steps control is the only thing in this section and it is filtered out, the heading
  // goes with it. a lone section title with nothing under it reads as a control that failed to
  // load rather than one that does not apply
  const healthHeadingCapabilities = steps.capabilities && !options.battery && !options.goals ? steps.capabilities : undefined;

  const healthItems: ClayConfigItem[] = [
    {
      'type': 'heading',
      // with only the battery control the section is titled for it
      'defaultValue': options.steps || options.goals ? 'Health' : 'Battery',
      ...(healthHeadingCapabilities ? { 'capabilities': healthHeadingCapabilities } : {}),
    },
  ];

  if (options.steps) {
    healthItems.push({
      'type': 'select',
      'messageKey': 'HEALTH_STEPS_MODE',
      'label': steps.label || 'Steps Readout',
      'description': steps.description || 'Whether the steps readout shows steps or the distance walked.',
      'defaultValue': 0,
      'options': [
        { 'label': 'Steps', 'value': 0 },
        { 'label': 'Distance (Miles)', 'value': 1 },
        { 'label': 'Distance (Kilometers)', 'value': 2 },
      ],
      ...(steps.capabilities ? { 'capabilities': steps.capabilities } : {}),
    });
  }

  if (options.battery) {
    healthItems.push({
      'type': 'select',
      'messageKey': 'BATTERY_DISPLAY',
      'label': options.battery.label || 'Battery',
      'description': options.battery.description || 'What the battery readout shows.',
      'defaultValue': 0,
      'options': [
        { 'label': 'Icon + Percent', 'value': 0 },
        { 'label': 'Icon Only', 'value': 1 },
        { 'label': 'Percent Only', 'value': 2 },
      ],
    });
  }

  // the goals open with their own subheadings, so they come after the plain rows above
  if (options.goals) {
    healthItems.push(...goalRows(options.goals));
  }

  return {
    'type': 'section',
    'items': healthItems,
  };
}

/**
 * The Location Settings section: the GPS toggles and the manual city the weather fetch reads.
 *
 * @param options The per-section description, read for location.
 * @return The section, or null for a face that asks for no location.
 */
export function locationSection(options: ConfigBuilderOptions): ClayConfigItem | null {
  // the type leaves timeZone out of location, but an options object built in a variable gets past
  // that check, and the picker would then vanish from the page without a word
  if (options.location && (options.location as { timeZone?: unknown }).timeZone) {
    console.warn('buildConfig: location.timeZone is gone. Pass clock: { timeZone: true } for the time zone picker');
  }

  if (!options.location) {
    return null;
  }

  // every row here only feeds a weather fetch, so each one hides while the weather comes from a
  // Pebble app plugin. the heading goes too, or it would stand alone over nothing
  const locationItems: ClayConfigItem[] = [
    {
      'type': 'heading',
      'defaultValue': 'Location Settings',
      'pluginSourceHides': 'WEATHER_PROVIDER',
    },
    {
      'type': 'toggle',
      'messageKey': 'LOCATION_USE_GPS',
      'pluginSourceHides': 'WEATHER_PROVIDER',
      'label': 'Enable Phone GPS',
      'description': 'Automatically fetch weather for your current location.',
      'defaultValue': options.location.gpsDefault !== undefined ? options.location.gpsDefault : false,
    },
    {
      'type': 'toggle',
      'messageKey': 'LOCATION_GPS_FALLBACK',
      'pluginSourceHides': 'WEATHER_PROVIDER',
      'label': 'Fallback to Manual Location',
      'description': 'If GPS is on but cannot find you, use the city picked below.',
      'defaultValue': true,
    },
    {
      'type': 'locationsearch',
      'messageKey': 'LOCATION_NAME',
      'label': 'Manual Location',
      'pluginSourceHides': 'WEATHER_PROVIDER',
      'attributes': {
        'placeholder': options.location.placeholder || LOCATION_PLACEHOLDER,
      },
    },
  ];

  return {
    'type': 'section',
    'items': locationItems,
  };
}

/**
 * The Weather section: the temperature unit, the wind speed unit, and the provider picker, each when
 * asked for.
 *
 * @param options The per-section description, read for temperature, wind, and weather.
 * @return The section, or null for a face that asks for none of them.
 */
export function weatherSection(options: ConfigBuilderOptions): ClayConfigItem | null {
  if (!(options.weather || options.temperature || options.wind)) {
    return null;
  }

  const weatherItems: ClayConfigItem[] = [
    {
      'type': 'heading',
      'defaultValue': 'Weather',
    },
  ];

  // a plugin's weather comes in the plugin's own units, so the unit rows hide while one is picked
  if (options.temperature) {
    weatherItems.push({
      'type': 'select',
      'messageKey': 'WEATHER_TEMPERATURE_UNIT',
      'pluginSourceHides': 'WEATHER_PROVIDER',
      'label': 'Temperature Unit',
      'defaultValue': 0,
      'options': [
        { 'label': 'Celsius (°C)', 'value': 0 },
        { 'label': 'Fahrenheit (°F)', 'value': 1 },
      ],
    });
  }

  if (options.wind) {
    weatherItems.push({
      'type': 'select',
      'messageKey': 'WEATHER_WIND_UNIT',
      'pluginSourceHides': 'WEATHER_PROVIDER',
      'label': 'Wind Speed Unit',
      'defaultValue': 0,
      'options': WIND_UNIT_OPTIONS,
    });
  }

  if (options.weather) {
    weatherItems.push(
      // the lead line sits right above the select and stays while a plugin is picked, since hiding it
      // would move the select under the wearer's finger. its mark lets a page with no select at all
      // take it away with the select
      {
        'type': 'text',
        'defaultValue': 'Choose where your watch pulls its weather data. Open-Meteo works right out of the box with no setup required.',
        'pluginSourceLead': 'WEATHER_PROVIDER',
      },
      {
        'type': 'select',
        'messageKey': 'WEATHER_PROVIDER',
        'label': 'Data Source',
        'defaultValue': 'openmeteo',
        // a face built with plugin sources adds the Pebble app's weather to this list
        'pluginSource': { 'category': 'weather', 'item': 'location' },
        'options': [
          { 'label': 'Open-Meteo (Free, No Key Required)', 'value': 'openmeteo' },
          { 'label': 'OpenWeatherMap', 'value': 'owm' },
          { 'label': 'WeatherAPI.com', 'value': 'weatherapi' },
        ],
      },
      {
        'type': 'input',
        'messageKey': 'WEATHER_API_KEY',
        'label': 'API Key',
        'pluginSourceHides': 'WEATHER_PROVIDER',
        // hidden only for a provider known to need no key, so a blank or unknown choice still shows it
        'visibleWhen': { 'key': 'WEATHER_PROVIDER', 'notIn': [...KEYLESS_WEATHER] },
        'description': 'Grab a free key from your chosen provider and paste it here.',
        'attributes': {
          'placeholder': 'Paste your private API key here...',
          'maxlength': 64,
        },
      }
    );
  }

  return {
    'type': 'section',
    'items': weatherItems,
  };
}

/**
 * The Stock section: where quotes come from, the key that source needs, and the tickers to show.
 *
 * @param options The per-section description, read for stocks.
 * @return The section, or null for a face that shows no stocks.
 */
export function stocksSection(options: ConfigBuilderOptions): ClayConfigItem | null {
  if (!options.stocks) {
    return null;
  }

  return {
    'type': 'section',
    'items': [
      {
        'type': 'heading',
        'defaultValue': 'Stock Preferences',
      },
      // the lead line, the key, the plan, and the tickers only mean something for a provider, so all
      // four hide while the quotes come from a Pebble app plugin, which keeps its own tickers. the
      // select goes under the heading, above them
      {
        'type': 'text',
        'defaultValue': options.stocks.description || 'Set your ticker or tickers below. Most sources need a free API key, and Yahoo does not.',
        'pluginSourceHides': 'STOCK_PROVIDER',
      },
      {
        'type': 'select',
        'messageKey': 'STOCK_PROVIDER',
        'label': 'Data Source',
        'description': 'Finnhub gives real-time US quotes. Yahoo is real-time too and needs no key, with the widest market coverage, but it is an unofficial feed that can change without notice. Twelve Data covers US markets on a free key that allows 800 quotes a day, and 20+ markets on a paid plan. Alpha Vantage is end-of-day only, with 25 quotes a day on a free key, so it grabs the day\'s close once after the closing bell.',
        'defaultValue': 'finnhub',
        // a face built with plugin sources adds the Pebble app's stocks to this list
        'pluginSource': { 'category': 'finance', 'item': 'stock' },
        // the sources are listed here rather than read from ts/stock, since this file is in every face's
        // phone bundle and importing the stock feature would bundle its providers into faces without
        // stocks. a spec checks the list against the providers the feature has
        'options': [
          { 'label': 'Finnhub (Real-Time, Free Key)', 'value': 'finnhub' },
          { 'label': 'Yahoo (Real-Time, No Key)', 'value': 'yahoo' },
          { 'label': 'Twelve Data (Free Key)', 'value': 'twelvedata' },
          { 'label': 'Alpha Vantage (End-of-Day, Free Key)', 'value': 'alphavantage' },
        ],
      },
      {
        'type': 'input',
        'messageKey': 'STOCK_API_KEY',
        'label': 'API Key',
        'pluginSourceHides': 'STOCK_PROVIDER',
        // hidden only for a provider known to need no key, so a blank or unknown choice still shows it
        'visibleWhen': { 'key': 'STOCK_PROVIDER', 'notIn': [...KEYLESS_STOCKS] },
        'description': 'Grab a free key from your chosen provider and paste it here.',
        'attributes': {
          'placeholder': 'Paste your private API key here...',
          'maxlength': 64,
        },
      },
      ...(options.stocks.paidPlan ? [{
        'type': 'toggle',
        'messageKey': 'STOCK_PAID_PLAN',
        'label': 'Paid Plan',
        'pluginSourceHides': 'STOCK_PROVIDER',
        'visibleWhen': { 'key': 'STOCK_PROVIDER', 'notIn': [...KEYLESS_STOCKS] },
        'description': 'Turn on if your key is on a paid plan. The face then fetches on your watch\'s interval rather than holding to the free plan\'s limits.',
        'defaultValue': false,
      }] : []),
      {
        'type': 'input',
        'messageKey': 'STOCK_SYMBOLS',
        'label': 'Tickers',
        'pluginSourceHides': 'STOCK_PROVIDER',
        'description': 'Up to four symbols, separated by commas (e.g. AAPL, MSFT, TSLA, NVDA).',
        'attributes': {
          'placeholder': 'AAPL, MSFT, TSLA, NVDA',
          'maxlength': 64,
        },
      },
      ...(options.stocks.items || []),
    ],
  };
}

/**
 * The Calendar section: the private iCal link the phone fetches events from.
 *
 * @param options The per-section description, read for calendar.
 * @return The section, or null for a face that shows no calendar.
 */
export function calendarSection(options: ConfigBuilderOptions): ClayConfigItem | null {
  if (!options.calendar) {
    return null;
  }

  return {
    'type': 'section',
    'items': [
      {
        'type': 'heading',
        'defaultValue': 'Calendar Preferences',
      },
      // the lead line and the link only mean something for an iCal link, so both hide while the
      // events come from a Pebble app plugin. the source select a face built with plugin sources
      // adds goes under the heading, above them
      {
        'type': 'text',
        'defaultValue': options.calendar.description || 'Paste your private iCal link below to show your upcoming events.',
        'pluginSourceHides': 'CALENDAR_SOURCE',
      },
      {
        'type': 'input',
        'messageKey': 'CALENDAR_ICS_URL',
        'label': 'iCal URL',
        'pluginSourceHides': 'CALENDAR_SOURCE',
        'description': 'Paste any calendar\'s private iCal (.ics) address. Google Calendar: Settings and sharing, Integrate calendar, "Secret address in iCal format". Apple iCloud: share a calendar as Public. Outlook: publish the calendar. Treat the link like a password: anyone with it can read your calendar.',
        'attributes': {
          'placeholder': 'https://.../calendar.ics',
          'maxlength': 512,
        },
      },
      ...(options.calendar.items || []),
    ],
  };
}

/**
 * The lead line under the page heading: the face's own intro, or the default.
 *
 * A face that passes introWithoutWeather gets it in place of the intro on a page with no Weather
 * section, from weather, temperature, or wind. A fold can take that section off later, such as on a
 * face whose weather comes from a plugin alone and that shows no unit, so a page with one carries both,
 * and the phone settles it on every page it opens.
 *
 * @param options The per-section description, read for intro, introWithoutWeather, and the Weather
 *   section's fields.
 * @return The text row.
 */
function introRow(options: ConfigBuilderOptions): ClayConfigItem {
  const intro = options.intro || DEFAULT_INTRO;
  const withoutWeather = options.introWithoutWeather;

  if (!withoutWeather) {
    return { 'type': 'text', 'defaultValue': intro };
  }

  if (!weatherSection(options)) {
    return { 'type': 'text', 'defaultValue': withoutWeather };
  }

  return { 'type': 'text', 'defaultValue': intro, 'introWithoutWeather': withoutWeather };
}

/**
 * The page title: the face's own heading, then the app's name, then the plain one.
 *
 * Clay shows a heading as markup, so a face's own heading goes in as written and can carry markup of
 * its own. The app's name comes from the appinfo rather than the face's code, so it goes in escaped and
 * reads as written whatever characters it holds.
 */
function headingText(options: ConfigBuilderOptions): string {
  if (options.heading) {
    return options.heading;
  }

  return appName ? escapeHtml(appName) : DEFAULT_HEADING;
}

/**
 * Builds a Clay config array from a per-section description.
 *
 * It is the section builders above in their usual order, for a face that wants the whole page. A
 * face that needs its own sections in between calls the builders it wants and lays them out itself.
 *
 * Some rows carry plugin source marks on every face. The `WEATHER_PROVIDER` and `STOCK_PROVIDER`
 * selects carry a `pluginSource` mark. The weather's API key and unit rows, the Location Settings
 * heading and its three rows, the stocks' lead line, API key, Paid Plan, and tickers, the iCal lead line, and the iCal
 * link carry `pluginSourceHides`, naming `WEATHER_PROVIDER`, `STOCK_PROVIDER`, or `CALENDAR_SOURCE`.
 * The weather lead line carries `pluginSourceLead`, naming `WEATHER_PROVIDER`, since it stays above the
 * select while a plugin is picked and only goes on a page with no select.
 * Clay ignores both, so the page is unchanged on a face without plugin sources. On a face built with
 * them, the weather, stock, and calendar features turn the marks into the Preferred Source option and hide
 * those rows while it is picked.
 *
 * Top-level fields:
 *   heading, intro        page title and lead paragraph (both optional). The default title is
 *                         the app's displayName, or Settings where the build wrote none
 *   introWithoutWeather   the lead paragraph for a page left with no Weather section
 *
 * Section objects (each section is customized through its own fields):
 *   appearanceItems [ClayConfigItem]            extra controls inside the Appearance section, which
 *                                               shows when there is a theme, one of these, or quietTime
 *   clockItems      [ClayConfigItem]            extra controls inside the Clock section
 *   bluetooth { description? }                   always shown
 *   date     { label?, description?, default?, beats?, options? }
 *
 * Optional sections (present = included, omitted = excluded):
 *   steps       { label?, description?, capabilities? }  the steps control in the Health section
 *   battery     { label?, description? }         the battery readout control in the Health section
 *   goals       { heartRate?, distanceUnit?, alerts? }  the daily goals and the goal buzz in the
 *                                                   Health section. heartRate { description?,
 *                                                   capabilities? } adds the Heart Rate Limit.
 *                                                   distanceUnit { description? } and alerts
 *                                                   { description?, vibePicks?, custom? } are on
 *                                                   unless set to false
 *   theme       { label?, description?, options?, previews? }  the theme picker. options is the theme
 *                                                   list, and a picker given none has nothing to offer.
 *                                                   previews shows a picture beside each name, and
 *                                                   can be a function the page calls as it opens
 *   clock       { timeZone?, timeZonePlaceholder? }  adds the alternate time zone picker to the Clock section
 *   location    { gpsDefault?, placeholder? }    the GPS toggles and the manual city, which weather reads
 *   weather     {}                               marker, adds the provider picker to the Weather section
 *   temperature {}                               marker, adds the unit dropdown to the Weather section
 *   wind        {}                               marker, adds the wind speed unit to the Weather section
 *   calendar    { description?, items? }         the iCal link, then a face's own calendar controls
 *   stocks      { description?, items? }         the data source, key, and tickers, then a face's own controls
 *
 * @param options The per-section description to build the page from.
 * @return The assembled Clay config array, ready to hand to Clay.
 */
function buildConfig(options: ConfigBuilderOptions): ClayConfigItem[] {
  // appearanceSection always returns a section, since a face can put it straight into its own page.
  // with nothing for it that is the heading alone, which reads as a control that failed to load, so
  // it is left out here
  const config: ClayConfigItem[] = [
    {
      'type': 'heading',
      'defaultValue': headingText(options),
    },
    introRow(options),
    ...(hasAppearance(options) ? [appearanceSection(options)] : []),
    // face-specific sections (e.g. a layout and goals) sit after Appearance, or open the page without it
    ...(options.layoutSections || []),
    bluetoothSection(options),
    clockSection(options),
  ];

  // the sources that need setting up come ahead of Health, whose defaults work untouched. Location
  // sits straight under Weather, so picking a weather plugin folds it away just below the select
  // that hides it
  [weatherSection(options), locationSection(options), calendarSection(options), stocksSection(options), healthSection(options)].forEach((section) => {
    if (section) {
      config.push(section);
    }
  });

  config.push({
    'type': 'submit',
    'defaultValue': 'Save & Apply to Watch',
  });

  return config;
}

// attach the date options to the function too so it matches the module.exports shape
// so a consumer can read them off the default export as well as the named one
buildConfig.defaultDateOptions = defaultDateOptions;
buildConfig.beatsDateOptions = beatsDateOptions;

export { defaultDateOptions, beatsDateOptions };

export default buildConfig;
