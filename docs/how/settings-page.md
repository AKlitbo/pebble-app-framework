# The Settings Page

The framework builds a face's settings page from a short description of what the face shows. `buildConfig` lays out the standard sections in a fixed order, from the Appearance section to the daily goals, and a face with a layout of its own builds the page from the same sections and a few row helpers. Beside the plain controls it gives every face a location search for weather and second clocks, a theme picker with pictures, and a hidden store for a component's scratch state. The page is built with Clay and runs in the phone app's web view.

The sections are in [`config-builder.ts`](../../src/ts/pkjs/config-builder.ts) and the row helpers in [`config-rows.ts`](../../src/ts/pkjs/config-rows.ts). The components are under `src/ts/clay/`, in [`location-component.ts`](../../src/ts/clay/location-component.ts) and [`hidden-store-component.ts`](../../src/ts/clay/hidden-store-component.ts), with the shared types in [`types.ts`](../../src/ts/clay/types.ts). [The Life of a Setting](life-of-a-setting.md), [The Phone Side](phone-side.md), and [Settings on the Watch](settings-on-the-watch.md) cover what happens once the wearer presses Save. [A Face's Own Settings Page](own-settings-page.md) covers a face that brings its own app in place of Clay.

## Building the Page from Sections

A face describes its page and `buildConfig` returns the Clay config array, which the face hands to `startPebbleApp` as `settingsConfig`:

```ts
import buildConfig from '../../paf/ts/pkjs/config-builder';

export default buildConfig({
  date: { beats: true },
  clock: { timeZone: true },
  location: {},
  weather: {},
  temperature: {},
  steps: {},
});
```

**Present Means Included.** Each field turns on a section or a control inside one, and its own fields tune it. A marker such as `weather: {}` needs nothing more. A field left out leaves its controls off the page.

**The Order.** A heading and an intro line open the page, and a **Save & Apply to Watch** button closes it. The heading is the app's `displayName`, which `paf build` writes into the phone code, or **Settings** in phone code built without it, and `heading` replaces it. The intro reads "Choose how your watch looks and what it shows.", and `intro` replaces it. In between, the sections always come in this order:

| Section | Shown When | What It Offers |
| :-- | :-- | :-- |
| Appearance | `quietTime` is passed, or `appearanceItems` holds at least one item | the face's `appearanceItems`, and a Quiet Time icon toggle with `quietTime` |
| the face's own | `layoutSections` is passed | whatever the face builds, such as a layout editor |
| Bluetooth | always | the connection icon unless `bluetooth.icon` is `false`, a buzz on connect, and a buzz on disconnect unless `bluetooth.disconnectVibe` is `false` |
| Clock | always | the date and time formats, the face's `clockItems`, a second clock's time zone with `clock.timeZone`, its help line naming the panel in `clock.timeZonePanel`, and the hourly buzz with `hourlyVibe`. The Time Format offers .beats unless `clock.beats` is `false`. A face that has offered .beats in a release keeps it, since a wearer's saved .beats would match no choice |
| Weather | `weather`, `temperature`, or `wind` | the Data Source when `weather` is passed, then the temperature unit, the wind speed unit with `wind`, and the face's `weatherItems` |
| Weather Location | `location` | phone GPS, a fallback, and a manual place |
| Health | `steps` or `goals` | what the steps readout counts, and the daily goals with the goal buzz |

The sources that need setting up come ahead of Health, whose defaults work untouched. The Weather section opens on its Data Source, since the select shows and hides the rows under it. Weather Location sits straight under Weather, so picking a weather plugin folds it away just below the select that hides it.

**Each Section Brings Its Keys.** Every message key a section uses has to be declared in the face's `pebble.appinfo.json`, and each one adds to the inbox the face sizes, as [Opening the Connection](talking-to-the-phone.md#opening-the-connection) covers. Bluetooth and Clock are always on the page, so their keys are always needed, apart from `CONNECTION_VIBE_DISCONNECT` on a face that passes `bluetooth: { disconnectVibe: false }` and `CONNECTION_BLUETOOTH_ICON` on one that passes `bluetooth: { icon: false }`. An optional section that is left out brings no keys, which is why Health returns nothing at all, not even a heading, for a face that shows no steps or goals.

**Wording a Face Can Change.** The steps control reads **Steps Readout**, "Whether the steps readout shows steps or the distance walked.", and takes `steps.label` and `steps.description`. The Quiet Time toggle's help line is `quietTime.description`, and the connection icon's is `bluetooth.description`. The Date Format opens on `%a %d %b`, which a fresh watch shows too, unless `date.default` names another. `location.placeholder` changes the hint in the empty Manual Location box. `weather.description` gives the Data Source a help line of its own. Left out, the weather's plugin source page gives it the weather's line, "Where the weather comes from. Pebble App: Preferred Source uses the first location in the Pebble app's weather settings. For OpenWeatherMap or WeatherAPI.com, install the Weather Enhanced plugin and pick Preferred Source.", since only that page knows the Pebble app choice is there. A face built without `PLUGIN_WEATHER` gets no help line unless it gives one.

**The .beat Formats.** `date.beats` adds the .beat formats to the end of the date list. Their `{B}` marker is not a `strftime` token, and only `readout_date` swaps it for the time in .beats, so a face asks for them only when its date line runs through `readout_date`. [.beats](beats.md) covers the reading.

**Controls Clay Filters by Watch.** `steps.capabilities` is Clay's own filter, checked against the watch the page was opened from, so `['NOT_PLATFORM_GABBRO']` drops the steps control on a round watch and keeps it everywhere else. When steps is alone in the Health section, its heading takes the same filter, so a round watch never shows a section title with nothing under it.

**Selects Send Text.** A select's value comes from an HTML option, and an option's value is always text. So an option written as `{ label: 'Day', value: 1 }` comes back from the page as `"1"`, and Clay sends it to the watch that way. The watch reads a toggle or a choice the same whether it arrives as a number or as text holding only digits, so a select needs nothing set for the watch to read it. [Settings on the Watch](settings-on-the-watch.md#taking-values-from-the-phone) covers how the watch reads a choice, and `readChoice` reads a saved one on the phone, as [The Phone Side](phone-side.md#features) covers.

**The Daily Goals.** `goals: {}` adds the goal rows to the Health section, under the steps row, as [Daily Goals on the Page](#daily-goals-on-the-page) lists them. `goals.heartRate` adds the Heart Rate Limit, with its own `description` and `capabilities`. The Distance Unit and the Goal Alerts are on unless `goals.distanceUnit` or `goals.alerts` is `false`, and each takes its own `description`. A face that keeps the Distance Unit declares `HEALTH_DISTANCE_UNIT` and places `KNOWN_DISTANCE_UNIT`, and one that keeps the Goal Alerts declares `HEALTH_GOAL_VIBE` and places `KNOWN_GOAL_VIBE`. `goals.alerts.vibePicks` adds the face's own picks, and `goals.alerts.custom` adds Custom, which also needs `HEALTH_GOAL_VIBE_CUSTOM` and `KNOWN_GOAL_VIBE_CUSTOM`.

**The Wind Speed Unit.** `wind: {}` adds a Wind Speed Unit select on `WEATHER_WIND_UNIT`, with km/h, mph, knots, and m/s as 0 to 3 and km/h as the default. The watch reads it through `KNOWN_WIND_UNIT`, as [Describing the Settings](settings-on-the-watch.md#describing-the-settings) covers. A face that builds its own weather section offers the same choices with `WIND_UNIT_OPTIONS` from `config-rows.ts`.

## Laying Out a Page by Hand

`buildConfig` is the section builders in their usual order. Each one is exported on its own and takes the same description: `appearanceSection`, `bluetoothSection`, `clockSection`, `healthSection`, `locationSection`, and `weatherSection`. The optional ones return `null` when the description leaves them out. `appearanceSection` always returns its section, so a face with nothing for it gets the heading alone, and `hasAppearance` says whether to include it. A face whose page needs its own sections between the standard ones calls the builders it needs and puts them in its own order.

For the rows inside its own sections, [`config-rows.ts`](../../src/ts/pkjs/config-rows.ts) has `select`, `heading`, `subheading`, and `toggle`, plus `VIBE_OPTIONS`, the plain buzz picker whose values line up with the watch's own vibration choices:

```ts
import { bluetoothSection, clockSection } from '../../paf/ts/pkjs/config-builder';
import { heading, select, subheading, toggle, VIBE_OPTIONS } from '../../paf/ts/pkjs/config-rows';

const options = { hourlyVibe: {} };

export default [
  {
    type: 'section',
    items: [
      heading('Goals'),
      subheading('Steps'),
      select('GOAL_STEPS', 'Step Goal', [{ label: '5,000', value: 0 }, { label: '10,000', value: 1 }], 1),
      toggle('GOAL_BUZZ', 'Buzz at Goal', 'Buzz once when the goal is met.', true),
      select('GOAL_BUZZ_KIND', 'Goal Buzz', VIBE_OPTIONS, 1),
    ],
  },
  bluetoothSection(options),
  clockSection(options),
  { type: 'submit', defaultValue: 'Save & Apply to Watch' },
];
```

A hand-built page ends with its own submit button, since nothing adds one for it.

**The Page Is Read Whole.** The phone code walks every item on the page, nested sections included, for each setting's default and for every second clock, so a hand-built page gets the same treatment as one from `buildConfig`. [The Phone Side](phone-side.md) covers what it does with them.

**The Watch's Counts Come from Here.** `paf build` loads the page the same way and counts the choices each `select`, `radiogroup`, and `themePreview` with whole number values offers, as the highest value plus one. The watch holds each choice field to that count, through `KNOWN_THEME`, and `SETTINGS_COUNT` or `SETTINGS_COUNT_CHECKED` in the face's own fields. Keep a choice's values whole numbers from 0 to 254 for the watch to count it. The build loads the page on a phone with no plugins and nothing saved, once for each platform, and takes the largest count, so offer the same whole number choices whatever the phone has installed or saved. [Counts from the Settings Page](settings-on-the-watch.md#counts-from-the-settings-page) covers the rules.

**So Do Its Defaults.** The build also writes the default each control opens with, which a fresh watch starts on, through every `KNOWN_*` entry and `SETTINGS_DEFAULT` in the face's own fields. Give a choice a default from its own options, and give every control on a key the same default on every platform, or the build stops. [Defaults from the Settings Page](settings-on-the-watch.md#defaults-from-the-settings-page) covers them.

**The Build Checks the Page.** Before it writes the header, the build stops on a page the watch or the phone would get wrong, with a line naming the face and the fix. A control whose `messageKey` the appinfo does not declare stops it, since Clay sends that setting under the key `undefined0`, which breaks every settings save. So does a `_REQUEST` key in `messageKeys` that no feature passed to `startPebbleApp` answers, since the watch would ask for it and wait forever. A small feature of the face's own answers a key of its own by returning `requests: ['ITS_REQUEST']` among its hooks. The build also stops on a `customClay` not written as a `function`, below.

### Daily Goals on the Page

[`goal-rows.ts`](../../src/ts/pkjs/goal-rows.ts) builds the rows for the daily movement goals and the buzz when one is met, which the watch reads through the `KNOWN_GOAL_*` entries in [Daily Goals](settings-on-the-watch.md#daily-goals). `goalRows` lays them out in their usual order, and each row is its own piece, so a face can put rows of its own between them:

| Piece | Rows | Message Key |
| :-- | :-- | :-- |
| `activityHeading` | the Activity subheading | |
| `stepGoalRow` | Step Goal, opening on 10,000 | `HEALTH_GOAL_STEPS` |
| `distanceGoalRow` | Distance Goal, opening on 5 km | `HEALTH_GOAL_DISTANCE` |
| `distanceUnitRow` | Distance Unit, kilometres or miles | `HEALTH_DISTANCE_UNIT` |
| `calorieGoalRow` | Calorie Goal, opening on 2000 kcal | `HEALTH_GOAL_CALORIES` |
| `activityGoalRow` | Activity Goal, opening on 30 min | `HEALTH_GOAL_ACTIVE` |
| `sleepHeading` | the Sleep subheading | |
| `sleepGoalRow` | Sleep Goal, opening on 8 h | `HEALTH_GOAL_SLEEP` |
| `heartHeading` | the Heart subheading | |
| `heartRateLimitRow` | Heart Rate Limit, opening on 180 bpm | `HEALTH_GOAL_HR` |
| `goalAlertRows` | the Goal Alerts subheading, Goal Met Vibration opening on None, and with `custom` the Custom Vibration Pattern | `HEALTH_GOAL_VIBE`, and `HEALTH_GOAL_VIBE_CUSTOM` with `custom` |

```ts
import { heading } from '../../paf/ts/pkjs/config-rows';
import { goalAlertRows, stepGoalRow, distanceGoalRow, distanceUnitRow } from '../../paf/ts/pkjs/goal-rows';

const health = {
  type: 'section',
  items: [heading('Health'), stepGoalRow(), distanceGoalRow(), distanceUnitRow(), ...goalAlertRows()],
};
```

**What a Face Can Change.** The keys, labels, defaults, and options are fixed, since the watch's tables and a wearer's saved choices depend on them. These rows take a help line of the face's own, since only the face knows which panels it shows:

* `heartRateLimitRow` takes a `description`, and has none otherwise. It also takes `capabilities`, such as `['NOT_PLATFORM_GABBRO']` for a watch with no heart rate sensor, and `heartHeading` takes the same `capabilities`, so the heading goes with the row.
* `distanceUnitRow` takes a `description`, and has none otherwise.
* `goalAlertRows` takes a `description` for the Goal Met Vibration. Without one it says the watch buzzes the first time each day the wearer reaches a goal. It also takes the face's own `vibePicks` and `custom`, below.

`goalRows` takes the same options as `heartRate`, `distanceUnit`, and `alerts`. It leaves the Heart rows out without `heartRate`, and leaves the Distance Unit or the Goal Alerts out when `distanceUnit` or `alerts` is `false`, for a face that shows goal bars with no buzz or no unit.

**The Goal Met Vibration Is Text.** Its values are what the watch plays, so the page carries the tunes and the watch carries none. Every page offers None, Short, Long, and Double, as empty text and `S`, `L`, and `D`, which are `GOAL_VIBE_OPTIONS`.

* **The Face's Own Picks.** `vibePicks` adds picks after Double, each valued as a comma list of milliseconds starting on a buzz, such as `{ label: 'Fanfare', value: '50,50,250,150,600' }`. The build stops on a pick longer than the 63 characters the watch keeps, and on one that is not a list of up to 40 durations with no spaces, each a whole number of milliseconds from 10 to 10000, since the watch would play it cut short or as a rhythm nobody wrote. The build holds any face's own select on `HEALTH_GOAL_VIBE` to the same rules, and stops on one offering Custom, `C`, on a page with no `HEALTH_GOAL_VIBE_CUSTOM` row, since the pick would stay quiet.
* **Custom.** `custom: true` adds Custom as the last pick, valued `C`, and the Custom Vibration Pattern box under the select, which only shows while Custom is picked and takes 120 characters. Without it the page has neither, and the face needs no `HEALTH_GOAL_VIBE_CUSTOM`.

**The Tables.** `GOAL_STEPS`, `GOAL_DISTANCES`, `GOAL_CALORIES`, `GOAL_ACTIVE_MINUTES`, `GOAL_SLEEP_HOURS`, and `GOAL_HR_LIMITS` hold the goals each select offers, in menu order. Each select sends the index, and a spec checks every list against the watch's table in `goals.c`, length and order. The step labels are written in the phone's own number format.

### HRV on the Page

`hrvRows` in [`hrv-rows.ts`](../../src/ts/pkjs/hrv-rows.ts) builds the Heart Rate Variability subheading and its four selects, for a face with HRV panels. The watch reads them through `HRV_SETTINGS_FIELDS`, as [The Wearer's Settings](health-store.md#the-wearers-settings) covers, and takes its defaults from them:

| Row | Opens On | Message Key |
| :-- | :-- | :-- |
| HRV Readings | Not While Walking, then Only When Still and Any Time | `HEALTH_HRV_COUNT` |
| Still Up To | 60, from 30 to 200 milli-g | `HEALTH_HRV_STILL` |
| Walking From | 10 steps, from 5 to 30 | `HEALTH_HRV_WALK` |
| Skip at Start | 10 gaps, from 3 to 20 | `HEALTH_HRV_SETTLE` |

The subheading carries the id `HRV_HEADING_ID`, so a page that shows the rows only while an HRV panel is placed can find it. `capabilities` goes on the subheading and every row, such as `['NOT_PLATFORM_GABBRO']` for a watch with no heart rate sensor. `tuning` names the face's panel that shows each reading's movement, steps, and share of beats kept, such as `'the HRV Tuning panel'`, and each limit's help line then points at its MOV, STP, or KEPT column there. Without it the help names no panel. `HRV_STILL_MG`, `HRV_WALK_STEPS`, and `HRV_SETTLE_GAPS` hold the limits in menu order, and a spec checks each against the watch's table in `hrv_choices.c`.

## Custom Components

A Clay component is an object that Clay turns into one kind of row, with the parts [Clay's own guide](https://github.com/pebble-dev/clay#custom-components) describes. A face passes its own in `components`:

```ts
app.startPebbleApp({
  settingsConfig,
  components: [gridEditor],
  features: [weather],
});
```

`startPebbleApp` registers them before the page is built. It also registers the location search for every face, and the theme picker and the hidden store for a page that holds one, so a page can use `locationsearch`, `themePreview`, and `hiddenStore` without listing them. A face that still lists the hidden store gets it once, and a face's own component named `hiddenStore` takes the place of the framework's.

**How Clay Builds a Row.** For each item in page order, Clay calls `initialize` with the row as `this`, so `this.$element` is the row's HTML and `this.config` is the page item, then sets the saved value and adds the row to the page. A row higher on the page is already there while a component initializes, and a row below it is not.

**One Key per Component.** Clay saves a component through its manipulator, as one value under the item's `messageKey`. A component that edits several settings keeps one of them as its own value and writes the rest into hidden stores, below.

### The Serialization Trap

Clay builds the page on the phone and opens it in the web view as one self-contained data URL. A registered component reaches that page as text: Clay writes each key, a colon, and the function's own `toString`.

```ts
const HINT = 'Pick a colour';

export default {
  name: 'swatchPicker',
  template: '<div class="component swatch"><input type="hidden" class="swatch-value" data-manipulator-target></div>',
  manipulator: 'val',

  // a function expression, which Clay copies as initialize:function () {
  // the shorthand initialize() { would be copied as initialize:initialize() { and stop the page parsing
  initialize: function (this: { $element: HTMLElement[]; config: { label?: string } }) {
    // HINT is undefined on the page, since only this body is copied
    // anything the component needs rides on its page item and is read from this.config
  },
};
```

**Shorthand Methods Break Every Row.** A method written as `initialize() {` stringifies with its name, and the copy comes out as `initialize:initialize() {`, which is not valid JavaScript. The page's script fails to parse, so every component on the page goes down with it and the settings screen never opens.

**Arrow Functions Lose the Row.** An arrow function parses, but it has no `this` of its own, so `this.$element` is undefined when Clay calls it.

**Nothing from the Module Comes Along.** Only the function bodies are copied, so an import or a module-level constant is undefined on the page and throws. Values go inline, and data the component needs rides on its page item, such as a list of panels with their icons and colours passed as `moduleOptions` and read from `this.config`. A type is fine, since TypeScript erases it before anything is copied.

**The Custom Function Too.** A face can pass Clay's custom function as `customClay`, which runs once on the page with the whole page as `this`, before any row is built. It is copied the same way and follows the same rules. Write it as a `function`, not an arrow, since Clay hands it the page as `this` and an arrow cannot take one. `paf build` stops on an arrow, a method, or anything that is not a function, naming the face. The phone still logs a warning for an arrow and stops on anything that is not a function, for a page built some other way. The framework's own page code, such as the show and hide for `visibleWhen` rows, runs first, and the face's `customClay` runs after it. When both run, each runs inside its own `try`, so an error one throws is logged with `console.error` and the other still runs.

### The Night Schedule on the Page

[`night-schedule-rows.ts`](../../src/ts/clay/night-schedule-rows.ts) builds the rows that say when a face's night look takes over and hands back, for a face whose watch asks `night_schedule_active` in `core/clock/nightsched.h`. `nightScheduleRows` gives a mode select and two clocks, in that order:

```ts
nightScheduleRows({
  keys: { mode: 'NIGHT_MODE', start: 'NIGHT_START', end: 'NIGHT_END' },
  noun: { one: 'Setup', many: 'Setups' },
});
```

* **The Words.** The rows read **Swap Day & Night Setups** over Never, At Sunset & Sunrise, and At Custom Times, then **Night Starts** and **Night Ends**, each with a help line naming the face's looks by `noun`, a Layout unless it gives one.
* **The Mode.** Its values are `NIGHT_MODE`, 0 for Never, 1 for sunset to sunrise, and 2 for the custom times, the numbers `NightSchedMode` gives them.
* **The Clocks.** Each saves a half-hour step from midnight, so 42 is 21:00, from `HALF_HOURS`. The watch uses them at the custom times, and at sunset and sunrise until the weather brings the sun's times. They show only while Never is not picked, and on a face's own settings page the pick that brings them out scrolls them into view.
* **The Defaults.** `defaults` sets each row's first value. Left out, the rows start on Never from 21:00 to 07:00, so a night look does nothing until the wearer says when.

On the watch, `ROLE_SCHEDULE_FIELDS` in [`role_switch.h`](../../src/c/pebble/system/role/role_switch.h) writes the settings fields for the mode and both clocks, as [The Role Switch](layout-strings.md#the-role-switch) covers.

### Scratch State in a Hidden Store

The web view gives the page no `localStorage` of its own, so a component cannot remember anything there between visits. The `hiddenStore` component is a hidden input on Clay's `val` manipulator. It shows nothing, and Clay saves its value with the other settings and hands it back the next time the page opens. The framework registers it for any page with a `hiddenStore` row, so the face does not list it in `components`.

```ts
{ type: 'hiddenStore', messageKey: 'GRID_LIBRARY', storeClass: 'grid-library', defaultValue: '' },
{ type: 'gridEditor', messageKey: 'GRID', defaultValue: '1,0,0,2,2' },
```

**What a Store Holds.** A store holds scratch state the watch never reads, such as a library of saved layouts the editor lets the wearer switch between. It also carries the extra settings of a component that edits more than one, which the watch reads as ordinary settings.

**Finding a Store.** Every store carries the `pf-hidden-store` class, so a page with more than one gives each a `storeClass` as well, and the component finds its store by that class. A plain lookup on `pf-hidden-store` would keep finding the first one.

**Stores Go above the Component.** A row below a component is not on the page yet when the component initializes, so a store declared after its editor is not there to be read. Declare the stores first. An editor can also read its stores again once the page has finished building.

**A Store Costs Message Room.** A store is a message key like any other. It has to be declared, and Clay sends it to the watch on every save even when the watch never reads it, so a large library adds to the size the watch's inbox needs. [Opening the Connection](talking-to-the-phone.md#opening-the-connection) covers sizing the inbox for the whole page.

**Keeping a Store off the Watch.** `phoneOnlyKeys` in [`phone-only-keys.ts`](../../src/ts/pkjs/phone-only-keys.ts) is a feature that takes the keys it names out of every save and restore the phone sends the watch, through its `settingsOut` hook. The phone still keeps them, so the page reads them back on its next visit. List it in `startPebbleApp` with the stores the watch never reads, such as `phoneOnlyKeys(['GRID_LIBRARY'])`. A name the face never declared is passed over.

### Colouring the Framework's Own Rows

The location search, the plugin notes, and the supported plugins panel draw in Clay's own colours: a white list with orange for a pressed row, a link, and the focus ring. A face whose page uses other colours sets these custom properties on `:root` from its own component CSS, and the framework's rows take them up:

```css
:root {
  --pf-accent: #ff6a1f;       /* a pressed row, a link, and the focus ring */
  --pf-on-accent: #1a0c03;    /* text on the accent */
  --pf-surface: #171a1f;      /* the search list's fill */
  --pf-ink: #eceef2;          /* the search list's text */
  --pf-line: #3d434d;         /* the search list's edges */
  --pf-note-accent: #ff6a1f;  /* a warning note's edge, tint, and badge */
}
```

Each one left out keeps Clay's colour, so a face that sets none looks as Clay draws it. None of them changes a size. `--pf-note-info-accent` sets the grey of a calm note and of the panel. [`control-style.ts`](../../src/ts/clay/control-style.ts) holds the rules the framework's components share, and [`callout-style.ts`](../../src/ts/clay/callout-style.ts) holds the notes'.

**The Theme Picker's Frames.** The theme picker draws each picture on a backing with a border round it, and takes these properties from the same place too:

```css
:root {
  --pf-preview-backing: #000;    /* behind each picture */
  --pf-preview-border: #3d434d;  /* the 2px border round each picture */
  --pf-preview-size: 8rem;       /* how wide each picture is drawn, up to 40% of the row */
}
```

These are the values a face that sets none of them gets.

**The Class Names.** The framework's own classes on the page start with `pf-`, so they keep clear of a face's own.

| Component | Root Class | Part Prefix |
| :-- | :-- | :-- |
| The location search | `pf-loc-search` | `pf-loc-` |
| The theme picker | `pf-theme` | `pf-theme-` |
| The hidden store | `pf-hidden-store` | none |
| The plugin notes | `pf-note` | `pf-note-` |
| The plugins panel | `pf-plugins` | `pf-plugins-` |

A face that restyles one of these rows beyond its colours writes its selectors against those names, such as `.pf-loc-search .pf-loc-note` for the location search's note.

### Rows Keep Their Padding in Either Order

Several of Clay's components take padding off their row in a card and let the label and the description inside carry it. A select, a text box, a toggle, a slider, and a colour picker take all of it, a radio group and a checkbox group take half the right side, and a button takes the bottom. Clay's base sheet pads every row in a card with a rule of the same weight, so whichever sheet comes later wins. Clay adds each component's style after its base sheet, but a Pebble Android app with plugins runs a script at the very start of the page that makes a head of its own, so every component's style lands ahead of the base sheet. Those rows would then get a second gap under or beside them. `startPebbleApp` registers a component named `pafPageStyle` on every page to stop that, so a face cannot use that name for a component of its own. No row draws it, and its style repeats each of Clay's row rules at `.section > .component.component-X`. The extra class makes Clay's padding win in either order, and in the usual order the rules set what Clay's own rules already set. They are in [`page-style-component.ts`](../../src/ts/clay/page-style-component.ts).

**Rows That Borrow a Clay Class.** The location search borrows the class of Clay's text box, and the theme picker borrows the class of Clay's select. The framework brings Clay's own text box and select with them, as [The Location Search](#the-location-search) and [The Theme Picker with Pictures](#the-theme-picker-with-pictures) cover, so Clay's own padding is always there for them. A face's own component that borrows one of Clay's row classes on a page with no row of Clay's own of that kind gets no style from Clay, so the rules here take the base sheet's gap off it and it sits as that row does on every other page.

**A Face's Own Padding.** A face rule that sets the padding of one of these rows at Clay's weight, such as `.section .component-select`, loses to the framework's. Write it at `.section > .component.component-select` or higher. The framework registers its component ahead of the face's components, so a face rule of the same weight still wins. On a page where a feature's `page` hook adds the location search or the theme picker, Clay's text box or select style for it comes after the face's components.

### A Line under Save

A text row whose markup carries the `pf-footer` class is centred, for a credit or a note under the Save button, as in `{ type: 'text', defaultValue: '<div class="pf-footer">Weather data by Open-Meteo.</div>' }`. The rule rides on the same `pafPageStyle` component, so every page carries it, a plugin app's included, with no style of the page's own. It sits at `.component-text .pf-footer`, a class more than Clay's own text rules, so it holds in either order.

## The Location Search

`locationsearch` is a search box that finds places as the wearer types. After two characters and a short pause it asks Open-Meteo's free geocoder for five matches. Picking one saves the place as JSON, with its coordinates, its label, and its time zone:

```
{"lat":51.5,"lon":-0.13,"label":"London, England, United Kingdom","offset":60,"tz":"Europe/London"}
```

Typing clears the saved place, so a name typed but never picked from the list saves as nothing, and a note under the box says so. The search drops a geocoder answer that lands after a newer query, so a slow reply cannot replace the list for what the wearer has typed since. Each pick fires the row's Clay `change` event, so a face's page code can read the pick with the row's `get` as it lands. On a field marked `timeZone: true`, a place pick also asks `api.open-meteo.com` for the place's zone and fires `change` again when that lookup writes it. A field that takes no zone makes no lookup, since nothing reads its zone, so its pick fires once. Typing that clears a pick fires it too. Page code on a timezone field that fills a row from the pick, such as a name, fills it only when the place itself changes, so the second `change` never writes over what the wearer typed.

**Its Look.** The search draws Clay's text box markup and takes its look from the text box's style, with the label over a dark rounded field. Clay adds a component's style only to a page that registers the component, and registers its own only for the rows on the page it was built with. So `createClay` registers Clay's own text box on any page holding a `locationsearch` and no text box, and `prepareSettingsPage` does the same for a page a feature's `page` hook adds the search to, then takes it off again on a later open whose page has no search. The phone, `clay-preview`, and the build's own page load all build the page through those two. A face that passes its own `input` component keeps it, and the search draws with that one. A plugin app's page that passes the search gets Clay's text box the same way, as [Plugin Apps](plugin-apps.md#the-settings-page) covers.

**The Site It Reaches.** The search runs inside the settings page, and on Android a Pebble app with plugins holds that page to the sites the face lists in `usesPermissions`. So the manifest build lists `open-meteo.com` for any face that declares `LOCATION_NAME` or a `CLOCK_TIMEZONE_` key such as `CLOCK_TIMEZONE_1`, whether or not it fetches weather. A hand-built page that puts a `locationsearch` under another key adds `open-meteo.com` to its own `usesPermissions`, as [What the Phone Lets It Reach](phone-side.md#what-the-phone-lets-it-reach) shows.

**GPS and the Manual Place.** The Weather Location section puts **Use Phone GPS** and **Fall Back to Manual Location** beside the search. GPS starts off unless the face passes `location: { gpsDefault: true }`, and the fallback starts on and shows only while GPS is on. [Where the Location Comes From](fetching-the-weather.md#where-the-location-comes-from) covers how a fetch picks between them.

**A Second Clock.** An item marked `timeZone: true` becomes a time zone picker, which `clock: { timeZone: true }` adds to the Clock section. A hand-built page can mark any `locationsearch` item the same way, and the phone keeps each marked item's offset current. [Picking a Place](time-zones.md#picking-a-place) covers what the picker offers and how the saved zone becomes the offset the watch is sent.

## The Theme Picker with Pictures

A face's own `themePreview` row draws a picture of each theme under a dropdown, and the shots follow a second choice elsewhere on the page, such as a scene. `previewsByKey` names that control's `messageKey`, and `previews` is keyed first by that control's value and then by the theme's option value, each to a list of data URLs. The picker draws the chosen theme's pictures under the dropdown, and a theme with a day and a night shot gets both side by side:

```ts
{
  type: 'themePreview',
  messageKey: 'APPEARANCE_THEME',
  label: 'Theme',
  defaultValue: 0,
  options: [{ label: 'Day', value: 0 }, { label: 'Night', value: 1 }],
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  previews: () => require('./clay/theme-previews-scene-palette.g'),
  previewsByKey: 'APPEARANCE_SCENE',
},
```

The picker still owns `APPEARANCE_THEME` on its own, so the value saves the usual way. Clay lists the page's controls only once the page is built, so the picker reads the named control then and redraws the preview whenever it changes. A picker with no `previewsByKey` draws no pictures.

A theme's value can instead carry a set of pictures per platform, so a face built for more than one watch shows each watch its own shots. The picker reads the watch the page was opened from and draws that platform's set. Only that platform's set reaches the page, since the framework cuts the others out as the page opens. A shot from a round watch is masked to the circle the screen shows, since a round watch's screenshot is a square framebuffer with the corners outside the circle. A flat value names no platform, so its shape is unknown and it is left square.

The pictures come from the `thumbnails` plugin's `theme-previews` generator, which base64-encodes a face's screenshots into a `theme-previews-<name>.g.js` for each picker. [The Thumbnails Plugin](thumbnails-plugin.md#theme-previews) covers the manifest, the per-platform map, and the generator.

`previews` can be the map itself or, as above, a function that hands it back. The framework calls the function each time the settings page opens, so the pictures load only then rather than every time the phone code starts. `faceStart` takes the function off the page before anything builds Clay and keeps it by the picker's `messageKey`, since Clay rebuilds every function on its page from the function's text and the require would not survive that. Each open calls the function again and cuts the result to the watch in Clay's meta, the same field the picker reads. Clay fills that when the phone code becomes ready, so a watch swapped while the phone code stays up keeps the earlier watch's shots until it next starts. A plugin app's page goes the same way, and with no watch behind it each theme keeps the one list the picker draws.

The picker saves under its `messageKey` exactly as a plain select, so nothing on the watch changes. The framework registers its `themePreview` component only when a page holds one, so a face with none carries none of its code. It borrows the dropdown's look from Clay's own select styling, which Clay only adds to a page that registers Clay's select. So `createClay` registers Clay's own select on any page holding a `themePreview` and no select, and `prepareSettingsPage` does the same for a page a feature's `page` hook adds a picker to, then takes it off again on a later open whose page has none. A face that passes its own `select` component keeps it.

## Showing Rows Only When They Apply

A row that does nothing under the current choice can be hidden rather than left on the page looking live. Give it a `visibleWhen`, naming a control and the values of that control which reveal the row:

```ts
{
  type: 'select',
  messageKey: 'REFRESH_EVERY',
  label: 'Refresh Every',
  options: [ /* ... */ ],
  visibleWhen: { key: 'DATA_SOURCE', in: ['live'] },
}
```

`key` is the controlling item's `messageKey`, and `in` is the list of its values that show this row. A select's values match as written, and a toggle's are `true` and `false`.

**Values That Hide a Row.** `notIn` in place of `in` lists the values that hide the row, and any other value shows it. That includes a blank select, which is what a saved choice the select no longer offers leaves:

```ts
visibleWhen: { key: 'MODE', notIn: ['simple'] },
```

**More Than One Condition.** Pass a list instead of a single condition, and the row shows only when every one of them holds. This is how a row depends on both a mode and a switch inside it:

```ts
visibleWhen: [
  { key: 'MODE', in: ['advanced'] },
  { key: 'USE_CUSTOM', in: [true] },
]
```

**One of Several.** An entry of `anyOf` with a list of conditions holds when any one of them does. It suits a row two switches both need, such as an email box shown while either of two filters is on. It sits in a list beside plain conditions like any other entry:

```ts
visibleWhen: { anyOf: [
  { key: 'HIDE_DECLINED', in: [true] },
  { key: 'HIDE_TENTATIVE', in: [true] },
] }
```

**How It Works.** When a page has any `visibleWhen` row, the framework runs its own custom function to show and hide the rows, once as the page opens and again whenever a named control changes. A hidden row keeps its saved value, so a control turning a section back on brings the earlier choices back. This runs before a face's own `customClay`, so `visibleWhen` works on every face, and a face's function can still change a row after it. The rows ride on the page as plain config, so a hand-built page uses `visibleWhen` the same way.

Put `visibleWhen` on a control, not a `section`, since Clay gives a section no row to hide. A row whose named control is dropped from a watch by its own `capabilities` is hidden along with it on that watch, since the value it waits on is not there to read.

**A Section Whose Rows All Hide.** Clay draws a section as a card, and a card whose rows are all hidden stays on the page empty. Mark the section `hideWhenEmpty: true`, and the show and hide hides the card while every row in it is hidden and shows it again once one shows. It finds the card through a row inside it that has a message key, so a section holding only text rows is left as Clay drew it.

## Rows a Plugin Choice Acts On

`buildConfig` marks the rows only a weather fetch needs on every face. Clay ignores the marks, so they change nothing on a face built without a plugin define. On a face built with `PLUGIN_WEATHER`, the weather feature's `page` hook reads them as the page opens. It adds **Pebble App: Preferred Source** to the Data Source, which it finds by its `WEATHER_PROVIDER` key, hides the marked rows while it is picked, and adds the notes that go with it. The Data Source's help line moves into a note under it that hides while the plugin is picked.

A face that builds its own weather section marks its own rows the same way, with `pluginSourceHides` on a row that means nothing while the plugin is picked, and `pluginSourceLead` on its own line about choosing a provider. A face with stocks, the calendar, now playing, the phone's battery, crypto, or complications can mark the row their notes go under with `pluginSourceRows`. [Marks on the Page](plugin-sources.md#marks-on-the-page) lists each mark and the `page` hook behind them.

## Offering Fewer Providers

A face that lists `providers` in its appinfo, as [The Phone Side](phone-side.md#what-the-phone-lets-it-reach) covers, gets its settings page narrowed to that list. The build writes the lists into the phone bundle, and the phone narrows the page before anything reads it, so Clay, the defaults, and the settings restore all see the narrowed page. A face that lists none keeps exactly the page it has. The code of a provider the list leaves out stays out of the phone bundle too.

**Found by Key.** The phone finds the picker by its message key, `WEATHER_PROVIDER`, not by a mark. The weather feature reads the saved provider by that key whatever row wrote it, so a face's own sections narrow the same way as the builder's, with nothing for the face to add. A row with the provider key that carries `options` counts as the picker, so a `radiogroup` narrows like a `select`. A row with the key and no options is left as it is, with a console warning.

**A List of Custom Providers.** The picker keeps only the listed providers, in its own order and with its own labels. The order of the custom providers in the list sets the default, which is the first one listed, and `plugin` can sit anywhere without changing it. A face whose picker defaults to a provider the list leaves out gets a console warning saying to list it first. A listed provider the picker has no option for gets a warning too, since the page cannot offer it. A picker left with one provider goes when the page opens, along with a lead line marked `pluginSourceLead` for it, and a section left holding only headings goes with them, such as a Weather section with no temperature unit. A `visibleWhen` naming the picker is settled against that one provider. A condition that holds comes off, so its row shows, and one that fails stays, so its row stays hidden.

**The Plugin Alone.** A list of `["plugin"]` takes the picker off the page, with every row only a custom provider needs: the rows marked `pluginSourceHides` for the picker, and the lead line marked `pluginSourceLead`, so a face's own line about choosing a provider takes that mark. A section left with only headings goes with them. Where the picker sat, the plugin source page puts its notes: where the data comes from, and while no plugin on the phone serves the kind, how to enable them in the Pebble app. With no plugins listed, the supported plugins panel says that, so no note goes there, and a section that held only the picker under its heading goes too. A row the face did not mark stays, such as a second clock in the Weather Location section.

**The Plugin and Custom Providers.** A list such as `["plugin", "openmeteo"]` narrows the picker to the custom providers, and the plugin source page adds Preferred Source when a plugin on the phone serves the kind. With no plugins listed, or when nothing on the phone serves the kind, the picker is left with one provider and goes, so the face fetches from that provider. A section the two leave holding only headings goes with them.

**The Saved Setting Follows.** A saved provider the face no longer offers reads as the default, and so does a listed one the face's own picker has no option for. The phone rewrites it in the saved settings at launch, and again in every settings restore before it saves, so the picker never shows a blank and the face never fetches from a site the manifest dropped. A saved `plugin` stays only while the list holds it. The saved value of every row the page took away is deleted with it, such as a plugin only kind's provider and location, so the first save from the page changes nothing the features watch. The phone writes the saved settings only when that changed them, and never on a phone with no saved settings, which it fills from the watch instead. When a restore brings back a value the phone then changes, the phone sends the watch its settings the way a restore does, so the watch stops echoing the old value. A change at launch reaches the watch the same way, once its settings reply shows it kept its own settings, since the watch still holds what it was last sent. A wiped watch gets it inside the restore. The default is the first listed custom provider the face's picker offers.

## Previewing the Page

The `dev` plugin's `clay-preview` tool builds a face's real page into an HTML file a browser opens, as [Previewing the Settings Page](dev-plugin.md#previewing-the-settings-page) covers.
