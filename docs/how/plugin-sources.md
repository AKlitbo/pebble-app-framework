# Pebble App Plugins

The Pebble app runs plugins on the phone that serve data to watchfaces: the weather for the places in the Pebble app's own weather list, the events in the phone's calendars, stock quotes, crypto pairs, what the phone is playing, the phone's battery, and the complications the wearer picks in the Pebble app. A face built with a plugin define reads that data through the Pebble app rather than fetching it, and a face built without one carries none of the code. Plugins are on for everyone from Pebble app 2.0.0, and a wearer can disable any built-in plugin from its own page in the Pebble app's Apps list, so every part of this is written for a phone where a plugin is missing as well. [Plugin Apps](plugin-apps.md) covers building a plugin of your own.

The phone code lives under `src/ts/plugin-sources/`, and the rest of the phone code reaches it only through [`index.ts`](../../src/ts/plugin-sources/index.ts). The shared parts are [`subscription.ts`](../../src/ts/plugin-sources/subscription.ts), which keeps one live subscription per kind, [`page.ts`](../../src/ts/plugin-sources/page.ts), which adds the plugin choice and its notes to the settings page, and [`standard.ts`](../../src/ts/plugin-sources/standard.ts), which checks what a plugin says it serves. Each kind has a file that turns a plugin's update into what the watch takes, such as [`weather.ts`](../../src/ts/plugin-sources/weather.ts), [`quotes.ts`](../../src/ts/plugin-sources/quotes.ts), which the stocks and crypto share, and [`calendar.ts`](../../src/ts/plugin-sources/calendar.ts). The build side is the table of kinds in [`plugin-kinds.ts`](../../src/tools/manifest/plugin-kinds.ts), the providers list in [`providers.ts`](../../src/tools/manifest/providers.ts), and the swap in [`build-pkjs.ts`](../../src/tools/pkjs/build-pkjs.ts).

## Turning It On

A face turns plugins on one kind of data at a time, in its appinfo's `defines`. For the weather it lists the `weather` feature in `startPebbleApp` as it would without plugins. Stocks, the calendar, now playing, the phone's battery, crypto, and the complication readings have no feature without plugins, so a face lists `stocks` from `ts/stock/feature`, `calendar` from `ts/calendar/feature`, `music` from `ts/music/feature`, `phone` from `ts/phone/feature`, `crypto` from `ts/crypto/feature`, and `readings` from `ts/readings/feature`:

```json
"defines": {
  "PLUGIN_WEATHER": 1,
  "PLUGIN_CALENDAR": 1
}
```

```ts
app.startPebbleApp({ settingsConfig, features: [weather, calendar] });
```

| Define | What It Reads | Keys It Brings | Select Key | Permission |
| :-- | :-- | :-- | :-- | :-- |
| `PLUGIN_WEATHER` | `weather/location` | `WEATHER_REQUEST`, `WEATHER_TEMPERATURE`, `WEATHER_CONDITIONS`, `WEATHER_OK` | `WEATHER_PROVIDER` | `Location`, which every weather face lists |
| `PLUGIN_STOCKS` | `finance/stock` | `STOCK_STRIP`, `STOCK_REQUEST` | none | none |
| `PLUGIN_CALENDAR` | `calendar/event` | `CALENDAR_STRIP`, `CALENDAR_REQUEST` | none | `Calendar` |
| `PLUGIN_MUSIC` | `music/track` | `MUSIC_TITLE`, `MUSIC_ARTIST`, `MUSIC_PLAYING`, `MUSIC_REQUEST`, and `MUSIC_ARTWORK` with `music.withArtwork` | none | `ReadMusic` |
| `PLUGIN_PHONE` | `phone/phone_state` | `PHONE_BATTERY`, `PHONE_REQUEST` | none | none |
| `PLUGIN_CRYPTO` | `finance/crypto` | `CRYPTO_STRIP`, `CRYPTO_REQUEST` | none | none |
| `PLUGIN_READINGS` | `preferences/complications`, then each picked source | `READINGS_STRIP`, `READINGS_REQUEST`, `READINGS_ICON` with `readings.with({ iconSize })`, and `READINGS_PANELS`, `READINGS_PANELS_KEPT`, and `READINGS_PANEL_LIBRARY` with `readings.with({ pluginPanels: true })` | none | none, since each picked source asks for its own |

Each define decides its own kind and nothing else. It puts that kind's plugin code in the phone bundle, adds that kind's choice and notes to the settings page, and adds its permission to the manifest, as [What the Phone Lets It Reach](phone-side.md#what-the-phone-lets-it-reach) covers. A define set to `0` is off, the same as one left out. The defines also reach the watch C as `-DPLUGIN_WEATHER=1` and so on. There the weather define keeps the wearer's choice on the watch, as [Keeping the Choice through a Reset](#keeping-the-choice-through-a-reset) covers, and `PLUGIN_WEATHER` on a face with no unit key drops the unit letter, as [Units from the Plugin](#units-from-the-plugin) covers.

**The Watch Needs settings_init.** With the weather define on and the select key declared, the watch keeps the wearer's choice in the framework's own settings schema, so a reset of the Pebble app brings it back. That only happens once `settings_init` has run. A face with settings of its own already calls it. A face with no settings of its own has to call `settings_init(NULL)` at launch, before `appmessage_open`, or it keeps nothing and a reset drops the wearer's pick. The outbox is sized from the settings reply when it opens, so a call after it leaves every settings reply empty, and a reinstall restores nothing. The build cannot tell whether a face calls it, so nothing warns. The choice only goes back to the phone in the settings reply, so the build adds `SETTINGS_REQUEST` and `SETTINGS_FRESH` to such a face's keys, even one with no settings of its own. [Keeping a Plugin Source](settings-on-the-watch.md#keeping-a-plugin-source) covers the rest, including key 249, which every face leaves free.

**Each Define Brings Its Keys.** The build adds the keys a define's kind needs to the face's message keys, after its own, so a define never builds without them. The select key is the one the plugin choice saves under. A sandbox whose keys change builds clean on its own. Stocks, the calendar, now playing, the phone's battery, crypto, and the complication readings have no other source, so the build stops on their keys without their define, since nothing on the phone would ever answer them.

## The List beside the Define

The define puts the code in. For the weather, the `providers` list in the appinfo, beside `defines`, says what the settings page offers:

```json
"providers": {
  "weather": ["plugin", "openmeteo"]
}
```

With the define on, the weather runs in one of these modes:

* **No List.** The source select offers every custom provider, and Preferred Source joins it when a plugin on the phone serves the kind.
* **The Plugin and Custom Providers,** such as `["plugin", "openmeteo"]`. The select offers the listed custom providers, and Preferred Source joins it the same way. The first custom provider listed is the default, wherever `plugin` sits.
* **The Plugin Alone,** `["plugin"]`. The page has no select and none of the rows only a custom provider needs, and the feature always reads from the plugin, whatever is saved.

Stocks, the calendar, now playing, the phone's battery, crypto, and the complication readings always run as the plugin alone, so they take no list. The build refuses one, naming the define.

**What Each Mode Brings.** Every mode brings the kind's keys from the table, which the build adds to the face's message keys after its own. The select key comes with no list or a mixed list, along with `SETTINGS_REQUEST` and `SETTINGS_FRESH`, and is refused beside a plugin only list, since a plugin only kind keeps no choice. A face moving the weather to `["plugin"]` that lists `WEATHER_PROVIDER` itself takes it out of `messageKeys`, and the sandbox builds clean on its own since its keys changed.

**What the Build Refuses.** The list and the define have to agree. `plugin` in the list needs `PLUGIN_WEATHER` on, and `PLUGIN_WEATHER` on beside a list needs `plugin` in it. [What the Build Refuses](phone-side.md#what-the-phone-lets-it-reach) lists the rest of the checks on the providers list, and [Offering Fewer Providers](settings-page.md#offering-fewer-providers) covers what each list does to the page.

**A Face That Shows Coordinates.** A face started with `weather.withCoords` is offered the plugin choice in every mode. Its coordinate readouts take the `latitude` and `longitude` a plugin serves, and show no fix with a plugin that serves none, so the note saying where the weather comes from adds that the coordinates show only from a plugin that serves them. [Fetching the Weather](fetching-the-weather.md#from-a-pebble-app-plugin) covers the reading.

## What the Wearer Sees

With no list or a mixed list, the weather's Data Source select gains **Pebble App: Preferred Source** when a plugin on the phone serves the weather. Picking it reads the weather from the plugin the wearer prefers in the Pebble app. The builder already puts the select first in its section. On a face's own section the page puts it first, under the heading and its lead line, and moves the Weather Location section up to sit right after it when that section only holds rows for a fetch, so picking the plugin never makes rows above the wearer's finger vanish. While it is picked, the rows only a fetch needs hide, such as the temperature unit and the location rows, and a note under the select says the weather comes from the first location in the Pebble app's weather settings, in the units set there.

Stocks have no select, since only a plugin serves them. The Pebble app has no stock plugin of its own, so a phone with no stock plugin installed is the usual state. On that phone the note in the stock card says to get a stock plugin from the Pebble app store. The supported plugins panel lists Pebble's Stocks and Stocks + Crypto under Stocks, with their store listings.

**A Choice Never Saved.** A source choice the wearer has never saved starts on the plugin while a plugin on the phone serves the weather. The feature reads from the plugin and the page opens with Preferred Source picked, so a fresh install takes a plugin the phone already has. A plugin list the phone will not give does not count. Once the page is saved, the saved choice always stands. A choice never saved goes back to the face's default by itself once nothing serves the kind, such as after plugins go off. The phone hands over at once when the subscription reports the plugin gone, and otherwise at the next slow tick or watch ask. The phone reads its plugin list again when it follows the choice, when the page opens, and on a subscription error, rather than on every update, and a list it cannot read keeps the last answer. `freshPlugin` and `readSourceChoice` in [`driver.ts`](../../src/ts/plugin-sources/driver.ts) hold the rule, and a kind's page hook passes `pluginByDefault` to `pluginSourcePage` from the same call.

With a plugin only weather list, the page shows notes where the select would sit: where the data comes from, and while nothing on the phone serves the kind, how to get a plugin that does. Stocks, the calendar, now playing, the phone's battery, crypto, and complications always get their notes this way, under the row the face marks with `pluginSourceRows`, as [The Phone and Music Stores](phone-and-music-stores.md#on-the-settings-page) and [The Readings Store](readings-store.md#on-the-settings-page) cover.

**Warnings under the Choice.** While the plugin is picked, the page reads what the plugin source saved last and adds a note for each thing that went wrong. A plugin that answered and does not send the readings the face needs gets one, as [Preferred Source and the Standard Check](#preferred-source-and-the-standard-check) covers. A wearer who has not allowed the permission gets one saying to allow it for this face in the Pebble app. A stock update with no tickers gets a calmer note saying the phone may have been offline, or the plugin may have no tickers set up in its own settings. A calendar update that held no events gets a calmer note saying the Pebble app may need permission to read the phone's calendars, or that those calendars may be switched off in its calendar settings.

### With No Plugins Listed

The framework needs Pebble app 2.0.0 or later, where plugins are on for everyone. `Pebble.enumeratePlugins()` lists nothing to a face built without `manifestVersion` 2, which the framework's build always sets. A Pebble app from 2.0.0 on has no single switch for plugins, so a current one lists at least its built-in plugins, unless the wearer has disabled every one. A list with nothing in it reads the same as a plugin the wearer removed, so the face treats the two alike, and the notes say to update the Pebble app or to enable its plugins from its Apps list.

* **No Define.** Nothing changes, since the face has no plugin code.
* **No List or a Mixed List, Plugin Not Picked.** The select offers only the custom providers. The face fetches as it would without the define, a choice never saved included. The supported plugins panel opens on a line saying to update the Pebble app or enable its plugins.
* **A Saved Plugin Choice.** The option stays, as **Pebble App: Preferred Source (Not Offered)**, with a note saying to update the Pebble app or enable the plugin, so a save keeps the choice and the plugin answers again once it is back. The phone sends the weather `No Plugin`, which the watch logs while it keeps its last reading.
* **The Plugin Alone.** The page shows the note saying to update the Pebble app or enable the plugin, or leaves it to the panel when the panel opens on the same line. The phone sends the weather `No Plugin`, which the watch logs while it keeps its last reading. The stock strip shows `NO PLUGIN`, and the calendar keeps what it holds.

A phone with no plugin calls at all, such as the build's page probe, reads the same as one that lists none.

## Each Kind

**Weather.** A weather plugin serves one place per location in the Pebble app's weather list, and the face shows the first. Its update becomes the same reading an Open-Meteo fetch gives, so the watch reads it through the keys it already has, with the pressure, the dew point, and the finer sky too from a plugin that serves them. The plugin keeps its reading fresh by itself, so a watch ask only resends the last update as of now. The phone sends `No Location` for an update with no places, `No Wx Data` for a first place with no temperature it can use, `No Plugin` when nothing on the phone serves the weather, and `No Permission` until the wearer allows Location. The watch logs a status and keeps its last good reading. [Fetching the Weather](fetching-the-weather.md#from-a-pebble-app-plugin) covers the reading.

**Stocks.** A stock plugin serves one instance per ticker, and the strip shows the first four in the plugin's order. Only a plugin serves stocks, so they run the way crypto does, subscribing only while the watch shows them. A ticker the plugin has no price for keeps its slot with the plugin's status word, or `NO DATA`. An update with no tickers clears the strip only when it is the first since the phone subscribed or since an error cleared it, since an offline phone answers with none, and a watch ask resends the last update sent to the watch. An error while an update is kept leaves the watch its quotes. [The Stock Store](stock-store.md#from-the-plugin-to-the-strip) covers the reading.

**Complication Readings.** The wearer picks up to five readings, from any plugin, under Settings, Plugins, Complications in the Pebble app, and the built-in Preferences plugin serves the picks as `preferences/complications`. The phone subscribes to each picked source while the watch shows its slot, as [The Readings Store](readings-store.md#the-phone-side) covers. A face with Plugin panels also reads any field of any installed plugin the wearer builds a panel from, each from the one plugin it names, as [Plugin Panels](readings-store.md#plugin-panels) covers.

**Reading from One Named Plugin.** `createSourceSubscription` takes a `plugin` option, the uuid of the one plugin to read from. The Pebble app only takes it as a preference and answers from another plugin serving the item when that one is gone or not yet registered, so with it set the subscription goes to no plugin when the plugin list lacks it, and ends a subscription another plugin answers and goes idle. The quick retry and the slow tick bring it back once the named plugin answers. The uuid goes lowercase, since the Pebble app compares uuids as text.

**Crypto.** A crypto plugin, such as Stocks + Crypto, serves one instance per pair under `finance/crypto`, with the same properties as its stocks, so the phone reads it with the stocks' own mapping. The strip shows the first four pairs in the plugin's order, each with the decimal places its price needs. Only a plugin serves crypto, so it runs the way now playing and the phone's battery do, subscribing only while the watch shows it. [The Crypto Store](crypto-store.md) covers it.

**The Calendar.** A calendar plugin serves one instance per event in the phone's calendars. The subscription asks for 18 events with `limit`, where the Pebble app would give the next 10. Its events go through the same week the iCal reader keeps, so the agenda reads the same whichever plugin serves it. An update with no events sends an empty agenda, since that is how the watch hears every event was deleted. An error sends nothing, since the watch has no status line for the calendar. [The Calendar Store](calendar-store.md#from-the-plugin) covers the reading.

**Now Playing and the Phone's Battery.** Both come only from plugins, so their stores on the watch clear when no plugin answers. [The Phone and Music Stores](phone-and-music-stores.md) covers both.

## The Build Swap

The phone bundle only carries what the face's entry reaches through `require`, so the define has to cut the require graph rather than skip code at runtime. Every kind's code sits in its own file under `plugin-sources/`, and `index.ts` exports one name per kind, such as `weatherPlugins`, typed as possibly `null`. The features import that name and run exactly as they would without plugins when it is `null`.

After the phone code compiles, the build writes its own `plugin-sources/index.js` over the compiled one. A kind whose define is on is required from its own file, and a kind whose define is off is `null`:

```js
'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.weatherPlugins = require('./weather').weatherPlugins;
exports.stockPlugins = null;
exports.calendarPlugins = null;
exports.musicPlugins = null;
exports.phonePlugins = null;
exports.cryptoPlugins = null;
exports.readingsPlugins = null;
```

With every kind off, the build also deletes the rest of the emitted `plugin-sources/` files, so the emit tree shows plainly that the face built without plugins. The build log says which way it went, as `with plugin weather, calendar` or `without plugins`. A face's own code that requires a file in `plugin-sources/` other than its index stops the build, since that require would reach a file the swap can leave out.

Turning a define on or off needs no `--clean`. The phone code compiles into an emptied emit tree on every build, and the define's C flag rebuilds the C side on its own. So does the default the build writes for the choice the watch keeps, which changes with the `providers` list. A define that brings new keys changes the sandbox's keys, so that sandbox builds clean on its own.

## Preferred Source and the Standard Check

The face never names a plugin. It subscribes to the kind, such as `weather/location`, and the Pebble app routes it to the plugin the wearer prefers for that kind, under Preferred Sources in the Pebble app. So one face works with the Pebble app's own plugins and with any store plugin that serves the same data.

The Pebble app only holds a plugin to its own manifest, so a weather plugin that names its reading `temp` rather than `temperature` still reaches the face, which then finds nothing it can use. So the settings page reads the manifest of the plugin that answered last and checks it declares what the face needs:

| Kind | What a Plugin Has to Declare |
| :-- | :-- |
| weather | `temperature` as a `numericValue`, and `condition_code` as a `longText` |
| stocks and crypto | `ticker` as a `shortText` or a `longText`, and `price` as a `shortText`, a `longText`, or a `numericValue` |
| calendar | `name` as a `shortText` or a `longText`, and `starts_at` as a `timestamp` |
| now playing | `title` as a `shortText` or a `longText`, and `playing` as a `boolean` |
| phone battery | `battery_level` as a `numericValue` |

A plugin that fails gets a note on the page naming it, saying it sends data this face cannot read, and pointing the wearer at Preferred Sources in the Pebble app, or at another source on the face's own select. Everything else a plugin sends is optional, and leaving it out only leaves that readout on its dashes.

## The Supported Plugins Panel

A face built with any plugin define gets one more row at the foot of its settings page once one of its kinds offers a plugin: a closed panel titled **Plugins This Face Supports**. Opened, it lists under a heading for each kind the face has on the plugins known to serve it, and where to get them.

* **The Pebble App's Own.** Each built-in plugin reads **Weather - Built Into the Pebble App**, and **Weather - Built Into the Pebble App, Off** when the phone's plugin list leaves that one out, as it does once the wearer disables it. The music plugin is built in on Android only, and says so.
* **Store Plugins.** A store plugin links to its listing on the Pebble appstore, and carries the version tested with the face, the `verifiedVersion` in the table, as in **MET Norway Weather - v1.0.5**. It reads **MET Norway Weather - v1.0.5 - Installed** when the phone lists it. A plugin tested across several releases carries the range instead, from the `verifiedFrom` in the table to its `verifiedVersion`, as in **Weather Enhanced - v1.0.0 to v1.1.1**. The panel's intro says the versions were tested with the face, and may not include the plugin's newest.
* **Plugins the Table Does Not Know.** A plugin on the phone serving the kind that the table does not know is listed by its own name, cut to 40 characters, or as **Unnamed Plugin** when it has none, and reads **Pirate Weather - Installed**, with no version.
* **No Plugins Listed.** When the phone lists no plugins at all, the panel opens on a line saying to update the Pebble app, or to enable the plugins the face needs from the Pebble app's Apps list.

The panel's headings are in [`directory.ts`](../../src/ts/plugin-sources/directory.ts), and the plugins it knows are in [`known-plugins.json`](../../src/known-plugins.json), which the table below is written from. A kind a plugin serves that the panel has no heading for is left off the panel.

**The Face's Own Wording.** The notes and the panel say "this face", so they read right on a watchface and a watchapp alike. For other words, a face passes `pluginTexts` to `startPebbleApp`, with any of a kind's texts under the kind's name, such as `stocks`, and the panel's `title` and `intro` under `panel`. Each text it names takes the place of the framework's own for that kind, and a text left out keeps it:

```ts
startPebbleApp({
  settingsConfig,
  features: [weather],
  pluginTexts: {
    weather: { permissionDenied: "My Face needs Location to read the Pebble app's weather. Allow it in the Pebble app." },
    panel: { title: 'Plugins My Face Supports' },
  },
});
```

A kind's texts are `notStandard` and `notStandardNoSelect`, which take the plugin's name, and `permissionDenied`, `empty`, `source`, `noPlugin`, and `help`, the help line a select with none of its own gets under it while the plugin is not picked, as `PluginSourceTexts` in [`page.ts`](../../src/ts/plugin-sources/page.ts) describes. A kind can also name `suggested`, the `storeSlug` of a store plugin in the table below, such as `stocks: { suggested: 'stocks-crypto' }`. A face's warning about that kind's panels then ends by naming the plugin, as [Warning about Panels That Need a Plugin](#warning-about-panels-that-need-a-plugin) covers, and a face's own settings page draws a button to its listing. The button sits under the kind's select, such as the weather's Data Source, or under the row the face marks with `pluginSourceRows` for a kind with no select, and it goes with the select when the page drops it. A marked row with no words gets none, and a plugin two kinds suggest, such as Stocks + Crypto for stocks and crypto, gets one button. It reads `Get` and the plugin's name, as in **Get Stocks + Crypto**, and `pluginLink` beside the kinds changes it, with `{plugin}` for the name, such as `pluginLink: 'Get Our {plugin} Plugin'`. A row the face gave a `link` of its own keeps it. Clay ignores the button. A slug the table does not have suggests nothing, and the phone's log says which. A face that gives `notStandard` and no `notStandardNoSelect` gets its line on a page with no source select too. The weather's line on coordinates joins whichever source line wins, the face's own included. `{panel}` in a text stands for the panel's title as it reads, the face's own included, which is how the stock line for no plugin points the wearer at the panel. An empty text leaves its row off, so a face that says where the data comes from in its own section text passes `source: ''`. `panel: false` leaves the supported plugins panel off the page, for a face whose page builds panels from any plugin. With plugins off, the note saying how to turn them on then shows in its place. A face turning the panel off words its own `noPlugin` for stocks and crypto, since theirs point at the panel. `faceStart` keeps the wording where every plugin source page reads it, so the phone, the build's own page load, and `clay-preview` all open the page in the face's words.

### Supported Plugins

These are the plugins the panel knows, by the kinds they serve. **What It Serves** is what each serves for the kind, where the standard fields are the ones the Pebble app's own plugin of that kind serves. [Fetching the Weather](fetching-the-weather.md#from-a-pebble-app-plugin) covers which of a weather plugin's fields a face reads.

<!-- known-plugins:start -->

| Kind | Plugin | Maker | What It Serves | Last Verified |
| :-- | :-- | :-- | :-- | :-- |
| `weather/location` | Weather | Pebble | The standard fields | Built In, 10 Nov 2026 |
| `weather/location` | [MET Norway Weather](https://apps.repebble.com/met-norway-weather_6972cb1f33e343d69e5b788e) | Pebble | The standard fields | 1.0.5, 12 Nov 2026 |
| `weather/location` | [Weather+](https://apps.repebble.com/weather_48e0d519c06b49e284612dc5) | Eric McCormick | The standard fields, and hourly series of the dew point, the WMO weather code, and the UV | 1.0.0, 12 Nov 2026 |
| `weather/location` | [Weather Enhanced](https://apps.repebble.com/weather-enhanced_f62c8e74dd3c4157abf09a49) | Null Syntax | The standard fields, with pressure, the dew point, the WMO weather code, hourly and daily series, and the coordinates for a request that names them | 1.0.0 to 1.1.1, 10 Dec 2026 |
| `calendar/event` | Calendar | Pebble | The standard fields | Built In, 10 Nov 2026 |
| `calendar/event` | [Calendar Enhanced + iCal](https://apps.repebble.com/calendar-ical_22c2e12ca01244bfac7e2660) | Null Syntax | The standard fields, with the events of up to two iCal links merged into the agenda | 1.1.0 to 1.4.0, 10 Dec 2026 |
| `music/track` | Music (Android Only) | Pebble | The standard fields | Built In, 10 Nov 2026 |
| `phone/phone_state` | Phone | Pebble | The standard fields | Built In, 10 Nov 2026 |
| `finance/stock` | [Stocks](https://apps.repebble.com/stocks_730a1d95229d42e9b66098cb) | Pebble | Pebble's five stock fields, from Yahoo with no key | 1.0.4, 13 Nov 2026 |
| `finance/stock` | [Stocks + Crypto](https://apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7) | Null Syntax | Pebble's five stock fields, and the currency, the quote time, the source, and the market state | 1.0.1, 12 Nov 2026 |
| `finance/crypto` | [Stocks + Crypto](https://apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7) | Null Syntax | Crypto pairs | 1.0.1, 12 Nov 2026 |

<!-- known-plugins:end -->

The list is copied by hand from the Pebble appstore, so it ages as plugins are published. Each entry in `known-plugins.json` records the version it was last checked against in `verifiedVersion`, `Built In` for one built into the Pebble app, and the date in `verifiedOn`. Update both whenever an entry is checked again against a new version of the plugin. A store plugin tested across several releases also records the oldest of them in `verifiedFrom`, which the panel and the table show as a range up to `verifiedVersion`. After a change to the file, `npm --prefix docs run plugin-table` writes the table again, and a docs spec fails while the table and the file differ.

**Links.** A plain link on a Clay page would load inside the settings web view and lose the wearer's unsaved settings. A Pebble app with plugins gives a settings page `Pebble.openUrl`, which asks before opening the link in the phone's browser. So a store plugin's name is a link only when the page has `Pebble.openUrl`, and is plain text with the listing's address under it otherwise.

The panel is drawn with `<details>`, so the web view opens and closes it with no script. Every name in it is escaped before it reaches the page, so a plugin's name can never become markup or code.

## Marks on the Page

The settings page is built on the phone from the face's own config, and the builder cannot see the defines. So the builder marks its rows on every face, and only a face built with a plugin define acts on the marks. Clay ignores fields it does not know, so on any other face the marks do nothing.

| Mark | Goes On | What a Face with the Define Does with It |
| :-- | :-- | :-- |
| `pluginSource: { category, item }` | the select a plugin choice joins | adds Preferred Source to it |
| `pluginSourceHides: '<select key>'` | a row that means nothing while the plugin is picked | hides it while the plugin is picked, and takes it off the page in plugin only mode |
| `pluginSourceLead: '<select key>'` | a line that leads into the select | keeps it showing with the select, and takes it away with the select |
| `pluginSourceRows: '<kind>'` | a row to put a kind's notes under, by the kind's name, such as `'music'` or `'stocks'` | puts the notes for a kind with no select straight after it, rather than at the foot of the page |

`buildConfig` marks its own rows: the weather's unit rows, and the Weather Location heading and its three rows carry `pluginSourceHides`. A face that builds its own weather section marks its own rows the same way, and a line of its own above the select takes `pluginSourceLead`. A select that carries no `pluginSource` mark is still found by its message key when it has `options`, so the builder's Data Source and a weather select from a family core get Preferred Source with nothing added. A row that already has a `visibleWhen` keeps it, and the hide joins it as one more condition that has to hold.

**A Section with Every Row Hidden.** Clay draws a section as a card it cannot hide, so a section whose rows all hide would leave an empty card behind. The page marks such a section `hideWhenEmpty`, and the framework's show and hide then hides the card while every row in it is hidden. A face can put `hideWhenEmpty` on a section of its own for the same reason, as long as a row inside it has a message key.

**When There Is No Choice.** When a plugin choice has nothing to join, such as a weather select the face left out or one left with one option, the page takes the marks naming that select off every row, and the lead line marked for it goes with the select. A section the two leave holding only headings goes too, so no card stands empty under its heading. A `visibleWhen` naming the select is settled against the one option left, so a row whose condition holds shows and a row whose condition fails stays hidden. Without that, a condition on a missing control would hide its row for good.

### The `page` Hook

The features add all of this through `page`, a hook any feature can supply, as [Features](phone-side.md#features) lists. Each time the wearer opens the settings, after `configOpened`, the app passes the page through each feature's `page` hook in turn and opens the result:

* **It Starts from the Face's Page.** Each open starts again from the face's own page, which the defaults and the settings restore also read, so a hook keeps nothing from one open to the next.
* **It Gets Its Own Copy.** Each hook gets its own copy of the page so far and hands back the page to open. It can change that copy in place.
* **One Hook Cannot Break the Page.** A hook that throws, or hands back something that is not a page, is skipped and logged, and the page the hooks before it made goes on.
* **Components Ride Along.** A feature lists the Clay components its rows are drawn with as `components`, and the app registers each one only for a page that holds its rows. A face without the define never carries their code.
* **The Show and Hide Comes First.** The page's custom function is put together again on every open. The framework's show and hide for `visibleWhen` rows runs first, and the face's own `customClay` after it, so a face's function can still change a row the plugin page showed or hid.

A face with no feature that supplies a `page` hook opens exactly the page Clay built from its config.

### Which Kinds the Phone Serves

Each kind's page hook records where its plugins stand as the page opens, so a face's own Clay components can act on it, such as a layout builder warning that a placed panel needs a plugin the phone lacks. The framework only provides the states. What a face does with them is its own.

The states sit in a `pluginKinds` row, a hidden input with the class `pf-plugin-kinds`, which the page hooks put first on the page. It does not carry the hidden store's `pf-hidden-store` class, so a face that finds its own hidden store with a plain lookup never lands on it. Clay builds rows in the order they are declared, so a component anywhere on the page finds it already built. The store has no message key, so Clay never saves it and it never reaches the watch. Its value is JSON mapping each kind the face reads from a plugin, by its kind name, to its state, a `PluginKindState` from [`page.ts`](../../src/ts/plugin-sources/page.ts):

| State | What the Phone Lists |
| :-- | :-- |
| `off` | no plugins at all, which is every plugin disabled, or a phone with no plugin calls, such as the build's page probe |
| `missing` | plugins, and none of them serves the kind |
| `served` | a plugin serving the kind, or a list the phone will not give, since the phone may still route to a plugin it does not list |

The kinds are `weather`, `stocks`, `calendar`, `music`, `phone`, `crypto`, and `readings`. A kind the face does not read from a plugin, such as one built without its define, is left out, and a page with no plugin kinds has no store. So is a kind whose select drops to one option, or is missing from the page, while the face is on a source of its own, since nothing on the page reads the plugin for it then. A page that leaves out every kind that way keeps the store, holding none. A component reads it in its `initialize`:

```js
var store = document.querySelector('.pf-plugin-kinds');
var kinds = store && store.value ? JSON.parse(store.value) : {};

if (kinds.music === 'off' || kinds.music === 'missing') {
  // warn on the now playing panel
}
```

A kind the face names a `suggested` plugin for in `pluginTexts` also gets that plugin in the input's `data-pf-suggested` attribute, which is JSON mapping the kind to the plugin's `name` and its `listing` address, such as `{"stocks":{"name":"Stocks + Crypto","listing":"https://apps.repebble.com/stocks-crypto_aabbca2fe4f441deb2b5ace7"}}`. A kind with no suggestion is left out, and the attribute is empty on a page with none.

`PLUGIN_KINDS_CLASS`, `PLUGIN_KINDS_TYPE`, `PLUGIN_SUGGESTED_ATTRIBUTE`, `pluginKindState`, and `suggestedPlugin` are exported from `page.ts` for code on the phone side.

### Warning about Panels That Need a Plugin

`pluginWarnings` in [`warnings.ts`](../../src/ts/plugin-sources/warnings.ts) works out which placed panels cannot fill, for a face's own settings page to show under the watch. It takes the names of the placed panels, the kind each one reads, where each kind stands, which kinds the wearer picked the plugin for, and each kind's suggested plugin. A panel the face gives no kind reads no plugin, and a weather panel only counts while its Data Source is the plugin. A phone that lists no plugins at all folds every panel into one warning, saying the panels need a newer Pebble app or its plugins enabled from its Apps list. Otherwise each kind with no plugin gets its own, naming its panels once.

`warningPieces` gives a warning's words in pieces, so the page can draw a suggested plugin's name as a link, and `warningText` gives them as plain text. The warning for a kind with a suggestion ends with one more sentence, as in "Stock needs a stock plugin in the Pebble app, and your phone has none yet. Get Stocks + Crypto." Two kinds suggesting the same plugin name it once. The settings plugin reads the states and the suggestions off this row into the page's `pluginKinds`, ready for `pluginWarnings`.

## The Quick Retry

A plugin subscription lasts as long as the phone code's session, so the feature starts it afresh on every `ready`. While the plugin is picked and nothing is live, such as with its plugin disabled or none installed, the feature tries again every 2 minutes, so a plugin the wearer has just installed or enabled shows up within minutes. Reading the phone's plugin list is a local call, so a retry costs nothing on the network.

The quick retry runs 15 times, about 30 minutes, and then leaves it to the slow refresh every 30 minutes or so. Starting the subscription, opening the settings page, and a save while the plugin is picked each give it the full 15 again. A retry is only spent while nothing is live, so a subscription that ends hours later, as when the wearer disables the plugin, still has its retries then and catches it coming back.

Every kind waiting on a retry shares one 2 minute timer, so a face with weather and the calendar from plugins wakes the phone code once on each beat rather than once for each kind. Each kind keeps its own 15 retries, and the timer stops once no kind has any left. A kind that starts waiting while the timer already runs takes its first retry on the timer's next beat, which can come sooner than 2 minutes. A subscription with no quick retry, such as the one to the Pebble app's units, stays off the timer.

## Units from the Plugin

While the plugin is picked, the weather shows in the plugin's own units, so the wearer sets them in one place for every face. Each reading carries them as the face's `WEATHER_TEMPERATURE_UNIT` and `WEATHER_WIND_UNIT`, and the watch takes them as its unit settings. The face's own unit rows carry `pluginSourceHides`, so they hide while the plugin is picked, and the units saved on the phone wait there for a switch back to a fetch. A save or a restore while the plugin is picked sends the plugin's last units in their place, through the weather's `settingsOut` hook, so the watch never shows the face's units for a moment. A fetched reading on a face built with `PLUGIN_WEATHER` carries the face's own units the same way, so the watch goes back to them whenever a fetch takes over, such as when plugins go off with no save. The built-in weather sends °C and mph whatever the wearer picked, so the phone uses the units the wearer picked in the Pebble app in their place, read from the Pebble app's `preferences/units`, which needs no permission. `fixedUnits` in `src/known-plugins.json` marks a plugin that sends fixed units this way.

A face with no `WEATHER_TEMPERATURE_UNIT` key has no unit setting of its own. Its plugin weather comes in the plugin's unit, and a fetch in the unit picked in the Pebble app, or Celsius until the Pebble app has given one. The watch has no unit to convert to, so `readout_weather_temp` writes the number with no letter, as [Readouts](readouts.md#weather) covers. [Fetching the Weather](fetching-the-weather.md#units-and-values) covers when the units are read and what a change sends.

## Keeping the Choice through a Reset

When the Pebble app is reinstalled, or its saved settings for the face are cleared, the phone fills its settings back in from what the watch sends, as [The Life of a Setting](life-of-a-setting.md#after-a-reinstall) shows. The watch only sends what it keeps. So on a face that offers the plugin choice, the framework keeps it on the watch in a schema of its own, with a default the build writes from the `providers` list, as [Keeping a Plugin Source](settings-on-the-watch.md#keeping-a-plugin-source) covers. The face adds nothing to its own settings for it.

The features' `seeded` hooks then check what came back. A plugin choice comes back as it was saved, with every plugin disabled too, and the face then shows `No Plugin` as the page says. A restored choice that is the face's default comes out too, since the watch keeps the default for a choice nobody ever made. The choice then reads as never saved, so a plugin on the phone takes it, as on a fresh install. A wearer who saved the default on purpose while a plugin was on offer moves onto the plugin after a reset.

## A Face with No Settings Page

A face with no settings of its own passes an empty page, and takes its weather from the plugin alone:

```json
"defines": { "PLUGIN_WEATHER": 1 },
"providers": { "weather": ["plugin"] }
```

```ts
app.startPebbleApp({ settingsConfig: [], features: [weather] });
```

The define and the weather feature bring the four weather keys, so it lists no message keys of its own. Its page holds only the weather's notes and the supported plugins panel. It has no unit setting, so it shows the weather in the plugin's unit, and keeps nothing on the watch for a reset, since it has no choice to keep.
