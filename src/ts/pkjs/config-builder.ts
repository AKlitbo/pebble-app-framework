/**
 * A generic Clay settings-page builder.
 *
 * buildConfig stamps out the common sections (date, weather, location, and
 * so on) from a small per-section description, so a plain face gets a settings page
 * without hand-assembling one. Each section is its own exported builder taking the
 * same description, so a face whose layout or theme picker needs its own sections in
 * between can lay out its page from the builders it wants. buildConfig stays as the
 * starting point a copied face would reach for first.
 */

import type { ClayConfigItem } from '../clay/types';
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
  /** Extra controls to sit inside the Appearance section, for a setting that belongs with the look of
   * the face rather than in a section of its own. */
  appearanceItems?: ClayConfigItem[];
  /** Extra controls to sit inside the Clock section, under the time format. For a setting that
   * qualifies how the time itself is written. */
  clockItems?: ClayConfigItem[];
  /** description replaces the connection icon's help line. icon and disconnectVibe are on unless set to
   * false. icon: false leaves Show Connection Icon off the section, for a face that shows the switch
   * elsewhere or draws no icon. disconnectVibe: false leaves Vibrate on Disconnect off the page, for a face
   * that keeps no CONNECTION_VIBE_DISCONNECT and leaves the disconnect buzz to the watch's own setting. */
  bluetooth?: { description?: string; icon?: boolean; disconnectVibe?: boolean };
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
   * clock. It needs the CLOCK_TIMEZONE_1 key, and works with or without weather. timeZonePanel names the
   * panel that shows the second clock, such as Time Zone 1, for the picker's help line to say where the
   * time shows. beats is on unless set to false, which leaves .beats out of the Time Format, for a face
   * whose clock does not draw it. A face that has offered .beats in a release keeps it, since a wearer's
   * saved .beats would match no choice. */
  clock?: { timeZone?: boolean; timeZonePanel?: string; beats?: boolean };
  /** placeholder replaces the hint shown in the empty Manual Location box. */
  location?: { gpsDefault?: boolean; placeholder?: string };
  /** Adds the Data Source to the Weather section. description gives it a help line of its own. Left out, the
   * weather's plugin source page gives it the weather's own line, which says what the Pebble app choice does. */
  weather?: { description?: string };
  /** Extra controls to sit at the end of the Weather section, under the units. For a weather setting the
   * face shows whatever the source, such as how it draws the wind's direction. */
  weatherItems?: ClayConfigItem[];
  temperature?: unknown;
  /** A marker that adds the wind speed unit to the Weather section, on WEATHER_WIND_UNIT. The watch
   * reads it through KNOWN_WIND_UNIT. */
  wind?: unknown;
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

/** The providers the Data Source offers, in its order. The plugin source page adds the plugin. */
const WEATHER_PROVIDERS = [
  { 'label': 'Open-Meteo (Free, No Key)', 'value': 'openmeteo' },
];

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
 * The Appearance section: the face's own appearance controls, and the Quiet Time icon toggle when
 * asked for.
 *
 * It always returns a section, so a face with no appearanceItems and no quietTime gets the heading
 * alone. buildConfig leaves that out, and a face laying out its own page checks hasAppearance first.
 *
 * @param options The per-section description, read for appearanceItems and quietTime.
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
      // a face's own appearance controls sit together here rather than in a section of their own,
      // because a section per setting reads as a longer page than it is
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
 * Whether the Appearance section has anything to show: at least one of the face's own appearance
 * controls, or the Quiet Time icon toggle.
 *
 * @param options The per-section description, read for appearanceItems and quietTime.
 * @return True when appearanceSection would hold more than its heading.
 */
export function hasAppearance(options: ConfigBuilderOptions): boolean {
  return Boolean(options.appearanceItems?.length || options.quietTime);
}

/**
 * The Bluetooth section: the connection icon unless bluetooth.icon is false, the buzz on connect, and the
 * buzz on disconnect unless bluetooth.disconnectVibe is false.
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
      ...(bluetooth.icon === false ? [] : [{
        'type': 'toggle',
        'messageKey': 'CONNECTION_BLUETOOTH_ICON',
        'label': 'Show Connection Icon',
        'description': bluetooth.description || 'Display a bluetooth glyph showing whether the watch is connected to your phone.',
        'defaultValue': true,
      }]),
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

/** A location search's hint in its empty box. */
function placeholderOf(placeholder: string): Partial<ClayConfigItem> {
  return { 'attributes': { 'placeholder': placeholder } };
}

/**
 * The Alternate Time Zone picker's help line: where the time shows, then what the search takes. A face that
 * names its panel gets it in the line, and one that does not gets a line about its second clock.
 */
function timeZoneHelp(panel: string | undefined): string {
  const shown = panel ? 'Shown on the ' + panel + ' panel.' : 'Sets the time the second clock shows.';

  return shown + ' Search a city or a zone such as Europe/London, or type UTC or an offset such as UTC+05:30.';
}

/**
 * The Clock section: the date and time formats, the face's own clock controls, and the alternate
 * time zone picker and hourly buzz when asked for. The Time Format offers .beats unless clock.beats is
 * false.
 *
 * @param options The per-section description, read for date, clockItems, clock, and hourlyVibe.
 * @return The section.
 */
export function clockSection(options: ConfigBuilderOptions): ClayConfigItem {
  const date = options.date || {};
  const beats = !options.clock || options.clock.beats !== false;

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
      'description': beats ? 'How the main time is shown. .beats is Swatch Internet Time (Biel Mean Time).' : 'How the main time is shown.',
      'defaultValue': 0,
      'options': [
        { label: 'System Default', value: 0 },
        { label: '12-hour (08:30)', value: 1 },
        { label: '12-hour (8:30)', value: 4 },
        { label: '24-hour (20:30)', value: 2 },
        ...(beats ? [{ 'label': '.beats (Swatch Internet Time)', 'value': 3 }] : []),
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
      'description': timeZoneHelp(options.clock.timeZonePanel),
      ...placeholderOf(TIME_ZONE_PLACEHOLDER),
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
 * The Health section: what the steps readout shows and the daily goals, each when asked for. A face that
 * shows neither gets no section, and so declares no health keys.
 *
 * @param options The per-section description, read for steps and goals.
 * @return The section, or null for a face that asks for none of them.
 */
export function healthSection(options: ConfigBuilderOptions): ClayConfigItem | null {
  if (!options.steps && !options.goals) {
    return null;
  }

  const steps = options.steps || {};

  // when the steps control is the only thing in this section and it is filtered out, the heading
  // goes with it. a lone section title with nothing under it reads as a control that failed to
  // load rather than one that does not apply
  const healthHeadingCapabilities = steps.capabilities && !options.goals ? steps.capabilities : undefined;

  const healthItems: ClayConfigItem[] = [
    {
      'type': 'heading',
      'defaultValue': 'Health',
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
        { 'label': 'Distance (Kilometres)', 'value': 2 },
      ],
      ...(steps.capabilities ? { 'capabilities': steps.capabilities } : {}),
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
 * The Weather Location section: the GPS toggles and the manual city the weather fetch reads.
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
      'defaultValue': 'Weather Location',
      'pluginSourceHides': 'WEATHER_PROVIDER',
    },
    {
      'type': 'toggle',
      'messageKey': 'LOCATION_USE_GPS',
      'label': 'Use Phone GPS',
      'description': 'Gets the weather for wherever you are.',
      'defaultValue': options.location.gpsDefault !== undefined ? options.location.gpsDefault : false,
      'pluginSourceHides': 'WEATHER_PROVIDER',
    },
    // the fallback only means something while GPS is on
    {
      'type': 'toggle',
      'messageKey': 'LOCATION_GPS_FALLBACK',
      'label': 'Fall Back to Manual Location',
      'description': 'Uses the city below when GPS cannot find you.',
      'defaultValue': true,
      'pluginSourceHides': 'WEATHER_PROVIDER',
      'visibleWhen': { 'key': 'LOCATION_USE_GPS', 'in': [true] },
    },
    {
      'type': 'locationsearch',
      'messageKey': 'LOCATION_NAME',
      'label': 'Manual Location',
      'description': 'The city for the weather when GPS is off or cannot find you.',
      'pluginSourceHides': 'WEATHER_PROVIDER',
      ...placeholderOf(options.location.placeholder || LOCATION_PLACEHOLDER),
    },
  ];

  return {
    'type': 'section',
    'items': locationItems,
  };
}

/**
 * The Weather section: the Data Source, then the temperature unit, the wind speed unit, and the face's
 * weatherItems, each when asked for.
 *
 * The Data Source comes first, since it shows and hides the rows under it.
 *
 * @param options The per-section description, read for weather, temperature, wind, and weatherItems.
 * @return The section, or null for a face that asks for none of the Data Source and the units.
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

  if (options.weather) {
    // with no help of its own, the weather's plugin source page gives the select its line, since only that page
    // knows whether the Pebble app choice it describes is there
    weatherItems.push({
      'type': 'select',
      'messageKey': 'WEATHER_PROVIDER',
      'label': 'Data Source',
      ...(options.weather.description ? { 'description': options.weather.description } : {}),
      'defaultValue': 'openmeteo',
      'options': WEATHER_PROVIDERS,
    });
  }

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

  weatherItems.push(...(options.weatherItems || []));

  return {
    'type': 'section',
    'items': weatherItems,
  };
}

/**
 * The lead line under the page heading: the face's own intro, or the default.
 *
 * @param options The per-section description, read for intro.
 * @return The text row.
 */
function introRow(options: ConfigBuilderOptions): ClayConfigItem {
  return { 'type': 'text', 'defaultValue': options.intro || DEFAULT_INTRO };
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
 * Some rows carry plugin source marks on every face. The weather's unit rows, and the Weather Location
 * heading and its three rows, carry `pluginSourceHides`, naming `WEATHER_PROVIDER`.
 * Clay ignores the mark, so the page is unchanged on a face without plugin sources. On a face built
 * with them, the weather feature finds the `WEATHER_PROVIDER` select by its key, adds the Preferred
 * Source option to it, and hides those rows while it is picked.
 *
 * Top-level fields:
 *   heading, intro        page title and lead paragraph (both optional). The default title is
 *                         the app's displayName, or Settings where the build wrote none
 *
 * Section objects (each section is customized through its own fields):
 *   appearanceItems [ClayConfigItem]            extra controls inside the Appearance section, which
 *                                               shows when there is one of these or quietTime
 *   clockItems      [ClayConfigItem]            extra controls inside the Clock section
 *   weatherItems    [ClayConfigItem]            extra controls at the end of the Weather section
 *   bluetooth { description?, icon?, disconnectVibe? }  always shown
 *   date     { label?, description?, default?, beats?, options? }
 *
 * Optional sections (present = included, omitted = excluded):
 *   steps       { label?, description?, capabilities? }  the steps control in the Health section
 *   goals       { heartRate?, distanceUnit?, alerts? }  the daily goals and the goal buzz in the
 *                                                   Health section. heartRate { description?,
 *                                                   capabilities? } adds the Heart Rate Limit.
 *                                                   distanceUnit { description? } and alerts
 *                                                   { description?, vibePicks?, custom? } are on
 *                                                   unless set to false
 *   clock       { timeZone?, timeZonePanel?, beats? }  adds the alternate time zone picker to the Clock
 *                                               section, with timeZonePanel naming the panel its help
 *                                               line points at, and beats: false leaves .beats out of
 *                                               the Time Format
 *   location    { gpsDefault?, placeholder? }    the GPS toggles and the manual city, which weather reads
 *   weather     { description? }                 adds the Data Source to the Weather section
 *   temperature {}                               marker, adds the unit dropdown to the Weather section
 *   wind        {}                               marker, adds the wind speed unit to the Weather section
 *
 * @param options The per-section description to build the page from.
 * @return The assembled Clay config array, ready to hand to Clay.
 */
function buildConfig(options: ConfigBuilderOptions): ClayConfigItem[] {
  // appearanceSection always returns a section, since a face can put it straight into its own page.
  // with nothing for it that is the heading alone, which reads as a control that failed to load, so
  // it is left out here
  const config: ClayConfigItem[] = [
    { 'type': 'heading', 'defaultValue': headingText(options) },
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
  [weatherSection(options), locationSection(options), healthSection(options)].forEach((section) => {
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
