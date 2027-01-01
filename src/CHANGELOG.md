# Changelog

All notable changes to the Pebble App Framework are documented in this file. Each version lists the framework changes a face developer has to know about first, then the wearer-visible changes, the ones someone wearing any face built on it would see without the face changing its code.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [9.1.0] - 2027-01-01

### Framework Changes

#### Added

- Added readouts for the rest of the weather, health, and calendar readings in `ui/readouts.h`: `readout_weather_high_low`, `readout_weather_feels_like`, `readout_weather_dew_point`, `readout_weather_humidity`, `readout_weather_wind`, `readout_weather_uv`, `readout_weather_rain_chance`, `readout_weather_pressure`, `readout_weather_sunrise`, `readout_weather_sunset`, `readout_distance`, `readout_sleep`, `readout_calories`, `readout_active`, `readout_next_alarm`, `readout_week`, and `readout_day_of_year`. Each writes `--` with no reading. The wind, pressure, sleep, active time, and distance take a `tight` flag that leaves the spaces out, and the pressure's unit, for a slot about five characters wide. `clock_format_minutes`, `duration_reading`, `wind_format`, and `weather/weather_text.h` in core write their text.

#### Changed

- On a face without Plugin panels, a complication slot's `name` now carries its pick's category, such as `PHONE` or `WEATHER`, and its `label` keeps the property, such as `BATTERY LEVEL`. A face with Plugin panels gets the same texts as before.
- The readings feature now answers the settings page's `readPicks` on a face without Plugin panels, and fills the catalogue row there with the complications alone. A face's own page can name each complication, such as Phone: Battery Level, and show what the ones the watch shows read now.

### Wearer-Visible Changes

#### Fixed

- Fixed a save from the settings page being lost whole when an older page still held a setting the face has since dropped. Clay files such a setting under `NaN`, which PebbleKit JS turns away, and `namedKeysOnly` now drops that entry before the save goes out.

## [9.0.0] - 2026-12-31

### Framework Changes

#### Added

- Added `phoneOnlyKeys` in `ts/pkjs/phone-only-keys.ts`, a feature that keeps the message keys it names off the watch on every save and restore, for hidden stores only the settings page reads.
- Added `bluetooth.icon` and `clock.beats` to `buildConfig`'s options. Set to `false`, `bluetooth.icon` leaves Show Connection Icon out of the Bluetooth section, for a face that keeps no `CONNECTION_BLUETOOTH_ICON` there, and `clock.beats` leaves .beats out of the Time Format, for a face whose clock does not draw it.
- Added `clock.timeZonePanel` to `buildConfig`'s options, which names the panel the Alternate Time Zone help line points at, as "Shown on the Time Zone 1 panel." Left out, the line now speaks of the second clock and no longer calls it a readout.
- Added `weather.description` and `weatherItems` to `buildConfig`'s options. `weather.description` replaces the help line under the Data Source, and `weatherItems` adds the face's own rows at the end of the Weather section.
- Added a button to a kind's `suggested` plugin on a face's own settings page, under the kind's select or the row marked with `pluginSourceRows` for it, which opens the plugin's listing. Two kinds suggesting one plugin get one button. It reads **Get** and the plugin's name, and `pluginLink` in `pluginTexts` words it, with `{plugin}` for the name.
- Added `nightScheduleRows` in `ts/clay/night-schedule-rows.ts`, the mode select and two clocks that set when a face's night look takes over, with the face's own keys and defaults. The rows are worded in the face's `noun`, as "Swap Day & Night Layouts", and `defaults` starts them on Never from 21:00 to 07:00 unless the face gives its own. `NIGHT_MODE` gives the values `NightSchedMode` reads, and `HALF_HOURS` the clocks' steps.
- Added the role switch for a face that swaps its look by day, night, and Quiet Time. `role_now` in `core/role/role.h` asks the night schedule and `role_pick` in one call. `role_switch.h` in `pebble/system/role/` holds the three byte `RoleSchedule`, its settings fields as `ROLE_SCHEDULE_FIELDS`, which take their defaults and counts from the settings page, and `role_switch_sync` and `role_switch_role`, which read the clock, the sun, and Quiet Time and track the role on show. `role_switch_quiet_moved` says when Quiet Time started or ended without the role moving, for a face whose readouts show it. `setup_code_numbers` in `core/role/setup_code.h` reads a saved look sent as text and refuses it whole when anything in it is wrong.
- Added the HRV settings for a face with HRV panels. `hrvRows` in `ts/pkjs/hrv-rows.ts` builds the Heart Rate Variability rows, `HRV_SETTINGS_FIELDS` in `settings_catalog.h` keeps them in a face's four byte `HrvSettings` with the page's defaults and counts, and `hrv_choice_still_mg`, `hrv_choice_walk_steps`, and `hrv_choice_settle_gaps` in `health/hrv_choices.h` turn each pick into its number. `hrv_config_from` turns all four picks into the `HrvConfig` the health store takes.
- Added `health_store_hrv_shown`, the reading a main HRV panel shows and the words after it: the current reading, or the newest one that counts with its age, or the newest of any kind with WLK or BSY. `hrv_shown` and `hrv_age_text` in `health/hrv_shown.h` do the choosing and the age from readings the caller passes.
- Added `readings_panel_fields` in `ui/readings_fields.h`, which reads a Plugin panel's record and the fields it shows at a place, ready to draw. `readings_panel_shown`, `readings_reason`, `readings_note_split`, and `readings_panel_slots_add` in `wire/readings_panels.h` give how many fields fit a place, the words for a reading that cannot show, a caption's two parts, and the slots the readings store keeps for the placed panels.
- Added `screen_copy.h` in `ui/`, which keeps the screen in the heap as runs of one colour and puts it back, for a face that animates over a still picture. `pixel_runs.h` in `core/ui/` packs and unpacks one row.
- Added `pluginPicks` for a choice row whose watch setting also holds a pick for each Plugin panel watch number past the row's list. A dev build's settings take those picks on a row marked with it.
- Added `catalogueHas(catalogue, uuid)` in `ts/readings/plugin-panels.ts`, which says whether the phone has a plugin, including the built-in Preferences plugin that `pickOptions` now leaves out. A face with its own plugin editor checks it rather than the list before calling a saved panel's plugin missing.
- Added libs, units that hold the code a few faces share. A lib sits at `libs/<lib>/` with its shared code in `src/` and a `paf.lib.json`, which takes the keys of a `paf.config.json` and a `faces` list of the faces' folders from the lib. A lib's face can sit anywhere in the repo, such as `watchfaces/<face>/`. It is named by its folder, builds with the lib's framework into the lib's `targets/`, and includes the lib's C as `"<lib>/..."`. A package its settings page or specs import resolves from the lib's `node_modules`. `docs/paf/units.md` covers the layout.
- Added `runHostProgram` and `resourcesHeader` in `tools/c-spec/host-program.ts`, which build a face's own C into a program on the computer and run it, for a tool that reads back what the watch code works out, and `tools/c-spec/host/gcolor.h`, the SDK's `GColor8` and its 64 colours for a face's own SDK stand-in. The `tools/c-spec` README gives the call.

#### Changed

- **Breaking:** Unity and the host stubs for C specs moved from the repo's `tests/c/spec/` to `tools/c-spec/`, which ships, so a unit has them at `paf/tools/c-spec/`. Point a face's own spec build at `paf/tools/c-spec/unity` and `paf/tools/c-spec/host` rather than a framework clone. Its README gives the compile line.
- The Weather section's line above the Data Source is now a help line under the select, which the weather's plugin source page adds on a face built with `PLUGIN_WEATHER`. The select carries no `pluginSource` mark, and the weather feature finds it by its `WEATHER_PROVIDER` key. A face that rewrote the row marked `pluginSourceLead` passes its words as `weather: { description }` to keep them, which also gives a face without `PLUGIN_WEATHER` the line.
- A face's `settingsPage` that names no `plugins` now bundles with the settings plugin's `page-plugins.ts` when the unit lists that plugin. Take the line out of the appinfo.
- **Breaking:** `HealthConfig`'s eight HRV fields moved into one `hrv` field, an `HrvConfig` from `health/hrv_choices.h`, with the `hrv_` taken off each name, so `.hrv_period_sec = 300` becomes `.hrv = {.period_sec = 300}`. `health_store_set_hrv` replaces `health_store_set_hrv_period` and `health_store_set_hrv_rules`, and takes the period and the rules in one call. Pass it the same `HrvConfig` the face starts the store with.
- **Breaking:** The stores' AppMessage channels, requests, and releases moved from `io/appmessage/appmessage.h` to `io/appmessage/appmessage_stores.h`. `appmessage.h` keeps `appmessage_open`, `appmessage_on_settings_changed`, `appmessage_set_long_text`, and `appmessage_request_weather`. A face that called any of the others includes `appmessage_stores.h`.
- `prepare-release`, `publish-release`, `report-memory`, and `setup-pebble` now find a lib's face through the `paf.lib.json` files under `libs/`, and still find a face in a family on framework 8 or before.
- `prepareSettingsPage` now keeps the features' rows on a page holding the Plugin panel catalogue row, which no Clay component draws. A spec that opens a face with its own settings page through Clay no longer needs a stand in component for `pluginPanelCatalogue`.
- **Breaking:** A `themePreview` row now draws pictures only beside a `previewsByKey`, with its `previews` keyed by that control's value and then the option's. Nest a flat map under the sibling's values and name the sibling, or drop the pictures.

#### Deprecated

- Deprecated the phone's own stock fetching (`stock.ts`, `quotes.ts`, `schedule.ts`, `ledger.ts`, `limits.ts`, `symbols.ts`, and `providers/` in `ts/stock/`) and its iCal reader (`parseIcal` and `keywords.ts` in `ts/calendar/`, with the `ical.js` dependency), which are planned to move into the plugin apps that use them in 10.0.0. The `StockQuote` and `CalendarEvent` shapes, the watch's stock and calendar stores and wire formats, the `stocks` and `calendar` features, the `ts/plugin-app/` helpers that serve stocks and calendar events to faces, and reading from a Pebble app plugin through `ts/plugin-sources/` all stay. A face that fetches quotes or reads an iCal feed itself should read them from a Pebble app plugin instead.

#### Removed

- **Breaking:** Removed `weather_store_reconfigure`, `stock_store_reconfigure`, `crypto_store_reconfigure`, `calendar_store_reconfigure`, `quote_store_reconfigure`, `store_fetch_reconfigure`, `store_poll_set`, and `io/store_live.h`. Run the store's init again with the new rules, which restores its saved reading and arms its launch fetch. A face's own polling store calls `store_poll_start` again, and `StorePoll` has no `pinned`. `time_store_reconfigure` and `readings_store_reconfigure` stay.
- **Breaking:** Removed `uv_band_name`. Use `uv_band_short_name`, whose top band reads `EXTRM`.
- **Breaking:** Removed `readings_panel_mask`, `system_store_on_reconnect`, `timeband_pos`, `health_store_hrv_sampling`, `crypto_store_strip`, and `crypto_store_age_s`. Use `readings_panel_slots_add` for a panel's slots, `timeband_pos_offset` on `timeband_offset`'s answer for a position, `crypto_store_slot` until it returns `NULL` for the pairs, and `system_store_add_link_listener` for work when the phone comes back.
- **Breaking:** Removed `readout_moment`, `readout_date_day_first`, `store_fetch_fire`, `zone_make_layer`, and `zone_set_text_fit` from the headers, which only the framework called. `readout_reading` still writes a reading's time the same way, and `date_format_day_first` in `clock/date.h` gives the Date Format's order.
- **Breaking:** Removed `SYSTEM_STORE_LISTENS_*`, `SYSTEM_STORE_LINK_LISTENER_COUNT`, and `SYSTEM_STORE_LINK_LISTENER_SLOTS`. The link listener list now always holds `SYSTEM_STORE_LINK_LISTENERS_MAX`, 8, which costs a face with fewer listening stores up to 24 bytes of RAM. A face with no listening store still builds no list.
- **Breaking:** Removed families, units with a `core/` and their faces in folders beside it. Move `core/` to `libs/<name>/src/` and the unit's other files to `libs/<name>/`, rename its `paf.config.json` to `paf.lib.json`, and list each face's folder under `faces`. The faces' includes of `"<name>/..."` keep working. Point their imports of the shared code and the framework at the new folders, and name each face in the lib's tsconfigs and Vitest config. The `"framework": { "family": "<name>" }` setting in `package.json` goes with them.
- **Breaking:** Removed a face's own keyed weather. `owm` and `weatherapi` are gone from `providers.weather`, which now takes `openmeteo` and `plugin` and refuses the rest, and from the weather feature's providers. A face with no list offers Open-Meteo alone. The API key row, the key kept for each provider under `pf-provider-keys`, `provider-keys.ts`, `provider-keys-fn.ts`, `PAGE_KEYS_FIELD`, `KEYED_WEATHER_PROVIDERS`, `providerWarnings`, and the `fetch` and `parseWeather` of `owm.ts` and `weatherapi.ts` go with it. Take `owm` and `weatherapi` out of `providers.weather` and any `WEATHER_API_KEY` row out of the face's own page, and drop `PAGE_KEYS_FIELD` from any list of keys the face keeps. A wearer on OpenWeatherMap or WeatherAPI.com moves to Open-Meteo on any face with nothing to do, and the saved key and `pf-provider-keys` are cleared the next time they save their settings. `fetchReading` in `owm.ts` and `weatherapi.ts` stays for plugin apps.
- **Breaking:** Removed `buildConfig`'s `theme`, `battery`, `clock.timeZonePlaceholder`, and `introWithoutWeather` options, with `settleIntro` in `ts/clay/rows.ts`. Write a face's own `themePreview` or `select` row into `appearanceItems` for a theme picker, and its own `BATTERY_DISPLAY` row for the battery readout.
- **Breaking:** Removed `weatherLocations` and `placesFrom` from `ts/plugin-app/weather.ts`, and `ClayValue` from `ts/clay/types.ts`. Call `listWeatherPlaces(pebble, { subscribe: true })` and pass its places to `fetchablePlaces`, or pass `listedPlacesFrom(update)` to it for a pushed update.
- **Breaking:** Removed the default export objects that listed a module's named exports a second time, across `ts/pkjs/`, `ts/clay/`, and `ts/face-providers/`. `app.ts`, `wire.ts`, `timezone.ts`, `config-builder.ts`, and the Clay components keep theirs. Import the named exports instead, as in `import { select } from 'paf/ts/pkjs/config-rows'`.
- **Breaking:** Removed the Clay builder kit under `ts/clay/builder/`, with `createDrag`, `createPalette`, `createPluginWarnings`, `thumbByLabel`, `withSet`, and `palette.css`, the `builderPluginSources` page code, and the `clay` generator and its check in `tools/clay-components/`. `pluginWarnings`, `warningPieces`, `warningText`, and their types are now in `ts/plugin-sources/warnings.ts`, `PaletteGroup` is in the settings plugin's `app/components/tile-palette/group-icons.ts`, `RawOption` is in `ts/clay/types.ts`, and the Clay component spec helper is `ts/testing/clay-component.ts`. Point those imports at the new files and take any `clay/builder` glob out of the face's tsconfigs.

### Plugin Changes

#### Added

- **Dev Plugin:** A lib's face can keep its own `paf.dev.config.json` in its folder. It holds what an entry under `faces` holds and goes over the lib's file the same way. A face with both its own file and an entry stops a dev build. `devPanels` in `tools/manifest/dev-switches.ts` gives a lib's tool a face's panels block the way the build reads it.
- **Dev Plugin:** Added `pictures` to the panels block in `paf.dev.config.json`, the folder under the face that holds its panel pictures, `resources/thumbnails` unless it names another. A walk of `"all"` the panels reads it, and the `thumbnails` tool writes there.
- **Icons Plugin:** Added the `packs` setting, the folder under each face's `resources/` that holds its icon packs, `icons` unless it names another. `paf gen <face> icons` writes the packs there and points their media entries at them.
- **Settings Plugin:** Added the `settings` plugin, a Preact app a face builds its own settings page on in place of Clay. It holds the store with undo and the live save, the phone and browser hosts, the settings rows read from the folded page, the frame, sheets, colour picker, backup, and a named library with Day, Night, and Quiet Time jobs. A face supplies a `FaceModel`, its pages, and a skin over the `--sa-*` tokens and `data-part` names. `checkSkin` and `checkPageKeys` in `app/testing/` are for a face's specs. `page-plugins.ts` compiles the page's Sass, and the `settings-dev` and `settings-site` tools build the app as a page in a browser, on a made up phone or for a settings site. Both read the face's app from `src/settings-app/app.ts`. The frame takes the face's `noun`, for the line a refused save gets, and `canStep`, which the top bar's Undo and Redo and the toast's Undo share.
- **Settings Plugin:** Added `PictureCard`, `ToggleRow` and `SelectRow` for a face's own rows, `skin.fonts` for a skin's own font files, the `--sa-tab-bar-height`, `--sa-tab-gap`, `--sa-accent-ink`, `--sa-edited-tint`, `--sa-caret`, `--sa-info-line`, and `--sa-info-tint` tokens, the save state's `data-tone`, palette tabs that are not sizes with a picked tile, `placeholder` on `LibraryView`, `opensOn` for a frame that opens on a tab's page rather than home, and the page's `pluginKinds`. `PARTS` in `app/parts.ts` and the plugin's page under How It Works list every `data-part` name, `tab-badge` and `palette-sizes` among them.
- **Settings Plugin:** Added the plugin editor for a face with Plugin panels: `pluginsPage`, `pluginEditorCover`, and `PickSheet` in `app/plugins/` over the face's `PluginPorts`, with the picker's own answers under `picker`, the page state's reducer half in `page-state.ts`, the library edits a face's model makes in `library-edits.ts`, and `SizeTabs` and `Flag` in `app/components/` for a panel's size tabs and switches. A face whose readings feature turns `uppercase` off passes `uppercase: false` in its ports' `chars`, so the pages write a reading in the case the phone sends it. The pages read the library and the Day, Night, and Quiet Time looks off the face's part as `PluginFace` names them, and make the `LibraryChange` saves, deletes, and copies themselves, which a face keeps among its changes. `PluginRules` is only for a face whose own changes set a panel's header. `placedLine` in `model.ts` words the toast for a panel placed out of sight, with the spot's name for a face whose spots have one.
- **Settings Plugin:** Added `controls` to `PluginPorts`, which leaves the plugin editor's Header, Border, Colours, Style, or Gauges out for a face that draws every panel in its own look. The editor saves those fields at their defaults, and `withControls` puts them back to the defaults on the panels a face imports. `header: 'text'` offers only a Label part, Auto or Custom with its text field, and keeps a custom header and its text.
- **Settings Plugin:** A face whose `PluginPorts` lists one size gets no size chips or tabs in the plugin editor, and the plugin pages leave the size out of their lines.
- **Settings Plugin:** A size in `PluginPorts.sizes` can carry a `span`, the grid the plugin pages write beside its name, for a face whose size keys do not match the cells a panel covers.
- **Settings Plugin:** Added `noun` to `PluginPorts`, for a face whose looks are not Layouts. `onThisLook` in `ports.ts` gives the pages' words for a look on show.
- **Settings Plugin:** `PluginPorts.panelPx` takes the face's part and the open look beside the size, for a face whose panel boxes follow one of its settings or differ from look to look.
- **Settings Plugin:** The plugin editor and a panel's preview show a timestamp field as its time, from the epoch the phone's plugin copy keeps for it in `epochs`.
- **Settings Plugin:** Added the `--sa-strip`, `--sa-on-warn`, and `--sa-on-danger` tokens, so no words sit on `--sa-page`, the `--sa-tile-name-inset` token for the room beside a palette tile's name, and parts for the frame, the page column, a pushed page's head, the alert strip, the boxes under tabs, and every button, chip, and tab that had none.
- **Settings Plugin:** Added `panelReason` in `app/plugins/plugin-view.ts`, the words the watch writes for a panel's reading that cannot show, as `readings_reason` gives them: `READING_UNASSIGNED` for a complication with nothing assigned in the Pebble app, and `READING_NOT_AVAILABLE` for a plugin panel whose plugin the phone lacks.
- **Settings Plugin:** Added `FollowsCard` in `app/plugins/follows-card/`, the card a placed complication or plugin panel's sheet leads with, naming the complication it follows or what the plugin editor sets, with a button into the editor in the face's word for a panel. `editWords` gives the button's words for a face that puts it elsewhere, and `PANEL_NOUN` in `ports.ts` is the word a face gives none.
- **Settings Plugin:** A toggle item marked `inverted` shows on a face's own settings page the other way round from the value it saves, for a switch named for what it turns on over a released key that says the opposite. Clay ignores the mark. `switchShown` and `switchSaved` in `app/rows/settings-rows/settings-rows.ts` give the rule.
- **Settings Plugin:** Added `ClearAll` in `app/components/section/clear-all.component.tsx`, the Clear All button for the header of the section a face adds panels in, which makes the face's own change.
- **Settings Plugin:** Added the library's shared words in the face's noun in `app/library/library-words.ts`: `libraryNotes` for the toasts, `fillFirst` and `dayNotCleared` for a refused change, and `entryShareWords` for one entry's import and export sheets.
- **Settings Plugin:** Added the Plugin panel library to a face's backup in `app/backup/backup.ts`. The group that holds it names the key its looks are saved under as `library: { looks }`, and the backup files the library under it, turns the whole backup away through `libraryError` when the library is missing beside its looks or cannot go in, starts a fresh readings handout when the group is taken, and answers plugin panels pasted as a backup with `PANELS_NOT_A_BACKUP`. `LIBRARY_BYTES_MAX` and `BACKUP_BYTES_MAX` are the most a library and a pasted backup take, and `backupHas` is the summary's count. A backup takes each complication panel's pick stamp off the library itself. `BackupShareSheet` in `backup-share.component.tsx` is the export sheet the Backup card opens, listed under `BACKUP_EXPORT_SHEET`. A face's `BackupModel` names its `noun`, which words the line saying why Export waits, and can leave out `read`, which then comes from its `FaceModel` with the write, and `backupWith` does the same for a spec.
- **Settings Plugin:** Added `GROUP_ICONS` in `app/components/tile-palette/group-icons.ts`, the palette chip drawings most faces share. `TilePalette` handed no sizes draws no strip of size tabs.
- **Settings Plugin:** Added a library of saved setups for a face that keeps its looks as setup codes. `setup-library.ts` in `app/library/` reads, repairs, and writes the library and each job's code over the face's own `SetupCodes`, `readSetups` reads a face's setups and the rows its jobs name back from it, `placeDayLook` finds the Day setup for the look the watch wears by day, and `open-setup.ts` keeps which setup the page has open.
- **Settings Plugin:** Added the Setups pill, sheet, and sharing for a face that keeps its looks as setup codes, in `app/library/setups.ts` and `setup-sheets.component.tsx`. Pass `SetupRules` to `SetupsPill` and `setupSheets`, keep `SetupChange` among the face's changes, and hand each to `applySetupChange`, which renames, gives jobs, starts over, copies, clears, and imports a setup. `setupRows` finds the page's Saved Setups rows the sheet draws under Use For.
- **Settings Plugin:** Added `SettingsPage` and `SettingsCard` in `app/rows/settings-page/`, the Settings page's cards and its Backup card. The page draws its sections in the order `inSettingsOrder` in `settings-order.ts` gives, which opens on the clock and the weather and closes on Bluetooth. `backupApp` makes the Backup card's `app`.
- **Settings Plugin:** Added `setupsPage` in `app/plugins/setups-page.ts`, the page state and reducer for a face whose looks are saved setups with plugin pages, with `pluginAction` for a step of the face's own, and `drawShell` in `app/start.tsx`, the `draw` for a face on the shell's store.
- **Settings Plugin:** Added `numberedPanels` in `app/plugins/numbered-panels.ts`, the Plugin panel rules for a face whose looks save each panel as a cell naming its watch number. The face passes its `PanelLists` and gets `numbered`, `offEverywhere`, `offRemembered`, `withoutPlugins`, `keptPlugins`, `takeOff`, `layoutIds`, `applyLibrary` for the library changes that need no spot, and the read and write of the three Plugin panel stores.
- **Settings Plugin:** Added `readChoice` and `readText` to `app/store/values.ts`, which read a face's own keys by the phone's rule for its model's `read`.
- **Settings Plugin:** Added `waitingPicks`, `withPluginsBadge`, and `pluginTabActions` in `app/plugins/tabs.ts`, for the count on the Plugins tab and a tab tap while the plugin editor is open, whose `PluginTabAction` list a face's own actions take with no cast, and `readPanelImport` in `panel-import.ts`, which reads pasted panels into the library at the face's sizes and look controls. `pluginStoreOf` in `ports.ts` puts a face's answers on the page from the shell's store, and `panelShare` in `panel-share.component.tsx` makes the panels' import and export sheets, worded by `panelShareWords` in the face's `noun` for its panels.
- **Settings Plugin:** Added `spotTarget` in `app/target.ts`, which grows a spot on a drawn watch to a 44 px target about its middle.
- **Settings Plugin:** A face change can carry its own toast line as `{ type: 'change', change, note }`, for a change whose model says nothing. The line offers Undo whenever the change went in.
- **Settings Plugin:** Danger buttons carry `data-tone="danger"`, and the titles over a block set into a card carry the `set-in-title` part.
- **Thumbnails Plugin:** Added the `masks` tool, which decodes the masks a settings page paints a panel picture in the wearer's colours from, out of emulator shots under probe palettes, and keeps each one only when it paints the reference shots back. A picture that does not decode, or whose mask paints its shots back wrong, stops the run with the picture named. Name the face's scheme module as `masks` under the plugin. `paf tool <face> masks --search` finds new probe palettes, and `probe-file.ts` reads and writes the face's committed palettes from its `ProbeFileLayout`.
- **Thumbnails Plugin:** `pack-thumbnails` takes a folder under the face after the face's name, as in `paf tool <face> pack-thumbnails resources/emery/bare`. With none it packs the folder the dev plugin's panels block names as `pictures`.

#### Changed

- **Code Style Plugin:** The house lint now covers `.tsx` files as well as `.ts`, so `paf lint` reads a settings page's components.
- **Code Style Plugin:** `paf lint` and `paf format` now also walk a lib's faces outside the lib. The faces are linted from the folder holding the lib and them, so a block in the lib's own ESLint config names a face's files from there, as in `watchfaces/<face>/**`.
- **Code Style Plugin:** `paf format` now runs Prettier on any unit that lists the plugin, and its `prettier` setting is gone. Take `"prettier": true` out of `paf.config.json`.
- **Dev Plugin:** The `thumbnails` tool no longer runs a generator once it has written the pictures.

#### Removed

- **Thumbnails Plugin:** **Breaking:** The theme previews manifest now holds `mapsByKey` alone, each map listing its options once under `keys` and `previews`. The main map with `theme-previews.g.js`, the `maps` block, and a `mapsByKey` map written out in full are refused. Move each picker's shots into a map with `keys` and `previews`, and import its `theme-previews-<name>.g.js`.
- **Thumbnails Plugin:** **Breaking:** Removed the `thumbnails` generator, its check, and the `sets` setting, which wrote `module-thumbnails.g.js` and `module-thumbnail-sets.g.js` for a Clay layout builder, along with `ModuleMeta` in `ts/clay/types.ts`. Take `sets` out of `paf.config.json`, delete those files, and drop any `paf gen <face> thumbnails` from the face's scripts. `pack-thumbnails` no longer packs the `sets` folders.

#### Fixed

- **Dev Plugin:** Fixed a seeded next alarm reading a different time on each run. `alarmIn` now counts from the pinned clock rather than the watch's real one.
- **Thumbnails Plugin:** Fixed `paf check` and `paf gen` failing on a face that names `settingsPage` over a `resources/theme-previews.json` its own page reads. The theme previews gen and its check now pass over such a face.

### Wearer-Visible Changes

#### Changed

- Clear in the Layouts or Setups sheet now empties the entry whole, taking its name and its Night and Quiet Time jobs with its panels, and waits on the Day entry, since the watch always wears one. An entry with nothing on it, no name, and no job waits on Name and Use For until something is on it. One with nothing on it that keeps a name or a job can still be renamed and cleared, and takes no new job or export until something is on it. `LibrarySheet` draws the sheet, and `holdsNothing` in `role-library.ts` says which entries wait.
- A face's own settings page now draws its Settings sections in one order on every face: the clock, the weather, the calendar, stocks, the phone, and Health first, then the face's own sections, then Bluetooth. `SettingsPage` sorts them with `inSettingsOrder`.
- The Weather section now opens on **Data Source**, ahead of the units, and Open-Meteo reads as **Open-Meteo (Free, No Key)**. On a face that can take the weather from a Pebble app plugin, a help line under the select says what **Pebble App: Preferred Source** does and where OpenWeatherMap and WeatherAPI.com went, and shows while the plugin is not picked. `weatherSection` builds the section. On a face built with `PLUGIN_WEATHER` the weather's plugin source page adds the line from `WEATHER_TEXTS.help` when the face gives `weather.description` none, and any other face shows no line unless it passes `weather.description`.
- Renamed the Location Settings section to Weather Location, with **Use Phone GPS**, **Fall Back to Manual Location**, and a help line under **Manual Location**. Fall Back to Manual Location now shows only while Use Phone GPS is on. `locationSection` builds the section, and the settings plugin's page reads it as `weather-location`.
- The note under the weather's Data Source while **Pebble App: Preferred Source** is picked now says the weather comes in the units set in the Pebble app's weather settings, since the face's unit rows hide then. `WEATHER_TEXTS.source` holds the line.
- The Steps Readout's distance choice now reads **Distance (Kilometres)**, the spelling the rest of the page uses. `buildConfig` builds the row.

#### Fixed

- Fixed the Plugin panel editor offering the Pebble app's Preferences plugin, whose units and weather places only repeat the face's own settings. `pickOptions` now leaves it out, and a panel already saved on it keeps showing its reading.

## [8.0.0] - 2026-12-26

### Framework Changes

#### Added

- Added the `icon` shape, `IconShape`, to the plugin types in `ts/plugin-sources/types.ts`, and an `icon()` reader beside `image()` in `ts/plugin-shapes/shapes.ts`, for a glyph meant to be tinted.
- Added `supportsMultiple` and `callerPermissions` to `SourceDeclaration`, as the Pebble app's manifest spells them. A permission is its name or an object, as the Pebble app lists them, and `permissionNames` in `ts/readings/plugin-panels.ts` reads the names from either.
- Added the readings message formats: `packReadingsStrip`, `packReadingIcon`, and `readReadingsAsk` in `ts/pkjs/wire.ts`, the `READINGS_` caps and kinds in `WIRE_CAPS` and `wire_caps.g.h`, and `readings_wire_decode`, `readings_icon_read`, `readings_slot_shows`, and `readings_wire_ask` in `wire/readings_wire.h`. A reading's kind says when it waits on a permission or no plugin on the phone can read it. Its texts go as UTF-8, so a character such as `°` reaches a face whose fonts can draw it. `docs/how/message-formats.md` sets out the layouts.
- Added the complication readings, which show the readings the wearer picks under Settings, Plugins, Complications in the Pebble app. Set `PLUGIN_READINGS` in the appinfo's defines and list `readings` from `ts/readings/feature`, or `readings.with({ iconSize, labelChars, valueChars, uppercase })` for icons and the face's own character sets. On the watch, start `readings_store_init` with the mask of the slots the face shows, the size it draws an icon at, and in `iconless` the slots it draws without one, and write a slot with `readout_reading`. The store holds the readings on the heap only while the mask shows a slot. `docs/how/readings-store.md` covers it.
- Added Plugin panels, which the wearer builds in a layout builder from any field of any installed plugin, or from a complication, up to 16 readings a face, and keeps in a library they can import and export as JSON. Pass `readings.with({ pluginPanels: true })`, put `pluginPanelRows()` on the page, and build the builder on the face's own settings page from the parts in `ts/readings/plugin-panels.ts`, where `panelReading` gives the slots a panel takes for the builder's readings count. On the watch, read each panel's slots and colours with `settings_plugin_panels()` and `readings_panels_read`. A panel's colours include a background, which a face can paint behind it or ignore. `docs/how/readings-store.md` covers the parts.
- Added `wire_bitmap_read` in `wire/wire_bitmap.h`, which reads a bitmap in the album art layout against caps the caller passes in, and `wire_gbitmap_create` in `ui/wire_gbitmap.h`, which builds the GBitmap. Now playing art reads through both.
- Added `wake_start` in `system/wake/wake.h`, which wakes a face on a flick of the wrist or a raise to look and calls it back. It rests during Quiet Time, on a low battery when asked to, and while an HRV burst holds the accelerometer. The face passes its focus events to `wake_focus`, and `wake_resting` gives the same rest rule to its other effects. The raise itself is `raise_look_take` in `motion/raise_look.h`. `docs/how/wrist-wake.md` covers it.
- Added a settings host for a face that brings its own settings page in place of Clay, `ts/pkjs/settings-host.ts`. `startPebbleApp` starts it when the build writes the face's page into `ts/own-page`. It answers the page over the settings page bridge, keeps each save on the phone, and sends the watch a save a few seconds after the last change, when the page closes, or once the page stops pinging. Its location search finds places, and on a time zone field zones and typed offsets too, as the Clay row does. Features keep their hooks.
- Added a `settingsPage` block to the appinfo for a face that brings its own settings page app in place of Clay. The phone build bundles `entry` with esbuild, carries it and the `assets` pictures in the phone code as chunks, and writes a loader `config.html` that the manifest names as `configPage`. `plugins` names a module of esbuild plugins and `tsconfig` names the file the JSX settings come from. A page past 256 KB gzipped stops the build, and so does a weather provider that takes an API key, since the page keeps no key for each provider.
- Added `SETTINGS_PREVIEW`, which a face with its own settings page lists beside `SETTINGS_REQUEST` and `SETTINGS_FRESH` to have each change shown on the watch as it is made. The watch writes nothing until the page's save, and goes back to its saved settings when a preview ends or after 90 seconds with nothing from the phone. The choice is `settings_preview_take` in `settings/preview.h`. A face's long text setting does not preview.
- Added `panel: false` to a face's `pluginTexts`, which leaves the supported plugins panel off the settings page. With plugins off, the note saying how to turn them on shows in its place. A face that turns the panel off words its own `noPlugin` texts for stocks and crypto, since theirs name the panel with `{panel}`.
- Added `readout_moment`, which writes a moment such as a sunset or the next event as a clock time when it is under a day away, a weekday within the week, and a day and month past that. `readout_clock_style` and `readout_date_day_first` give the Time Format and Date Format settings to a face's own drawing code. The choice is `moment_kind` in `clock/moment.h`, beside `clock_format_hm` in `clock/clock_format.h` and `date_days_between` and `date_format_day_first` in `clock/date.h`. `docs/how/readouts.md` covers the rules.
- Added `linkTimeOptimization` to the appinfo. Set it to `true` to compile and link the face with `-flto`, which typically frees 5 to 6 KB of app memory. A declaration that disagrees with its definition in another file can then be optimized wrongly, and the link only warns about it with `-Wlto-type-mismatch`.

#### Changed

- The framework now needs Pebble app 2.0.0 or later. A phone with no plugin calls reads as one with every plugin disabled, so a plugin choice restored there stays and the face shows No Plugin.
- `toolchain.json` now records pebble-tool 5.1.3, which `setup-pebble` installs. Run `uv tool install --force pebble-tool==5.1.3` to match it locally.
- **Breaking:** Renamed `startPebbleApp`'s `clayConfig` option to `settingsConfig`, since a face with its own settings page passes it too. Rename it where the face calls `startPebbleApp`.
- The framework's own log lines now print only in a build with `--dev`, through `LIB_LOG` in `system/log.h`, which frees about 1.7 KB of app memory. A dropped message and a failed `appmessage_open` still log in every build. Add `"LIB_LOGS": 1` to the appinfo's defines to read the rest without `--dev`. It is worth doing while moving to this version, since the key clashes below only show in the log.
- **Breaking:** Persist keys 240 to 244 now belong to the framework, which keeps a face's placed Plugin panels there. Move any settings or store a face keeps on them.

#### Removed

- **Breaking:** Removed a face's own stock fetching. Stocks come from a Pebble app plugin alone. A face listing a stock provider other than `plugin`, or declaring `STOCK_PROVIDER`, `STOCK_API_KEY`, `STOCK_SYMBOLS`, or `STOCK_PAID_PLAN`, stops building. Remove those keys, build with `PLUGIN_STOCKS`, and mark the row the stock notes go under with `pluginSourceRows: 'stocks'`. `buildConfig`'s `stocks` option, `stocksSection`, `runStockRound`, `ts/stock/feature`'s `parseSymbols`, `STOCK_KEYS`, `STOCK_PROVIDERS`, and `notInstalledLabel` are gone. A wearer on the face's own source sees `NO PLUGIN` until a stock plugin is installed, and the saved key and tickers do not carry over.
- **Breaking:** Removed a face's own iCal feed. The calendar comes from a Pebble app plugin alone, which can itself read an iCal feed. A face listing `ical` or `calendarHosts` in its providers, or declaring `CALENDAR_ICS_URL` or `CALENDAR_SOURCE`, stops building. Remove those, build with `PLUGIN_CALENDAR`, and mark the row the calendar notes go under with `pluginSourceRows: 'calendar'`. `buildConfig`'s `calendar` option, `calendarSection`, the `settingsUnanswered` hook, and `insert` in `pluginSourcePage`'s inputs are gone. A wearer on the face's own feed gets the calendar from a calendar plugin, and the saved link does not carry over.
- **Breaking:** Removed served frames: `servedFrames` in `ts/frames/feature`, `io/frame_link.h`, `io/frame_cache.h`, the `frame_index`, `frame_show`, and `frame_wire` units, the `FRAME_*` caps, the `appmessage_*_frame_*` calls, and `appmessage_inbox_size`. Bake the frames with `paf gen <face> background`, or draw them in C. Saved frames stay in persist, up to 48 KB, until the face deletes the keys it gave `frame_cache_init`.
- **Breaking:** Removed `io/frame_log.h`, with `FRAME_LOG`, `FRAME_LOG_ON`, and the `FRAMES_LOG` define. Log with `APP_LOG`, or copy the header into the face.
- **Breaking:** Removed `SAVE_HOOK_LIMIT_MS`, since `handleSettings` waits for an `onSaved` hook with no cap. Delete any import of it.
- **Breaking:** Removed `handleActions` and `answerAction` with `ts/plugin-app/actions.ts`, the `ts/plugin-sources/shapes.ts` path to the shape readers, `FETCH_FAILURE_KINDS`, the Clay builder's `shared/io-panel` and `shared/overlay`, `music_art_copy_rows`, `timeband_rolling`, `hrv_motion_over`, `readout_hrv`, `health_store_has_hr`, the `ICON_AUTOTRIM` and `ICON_TRIM_LOG` switches, and the `ENGINE_MAX_SLOTS` guard. Answer actions with `Pebble.registerActionHandler`, import the shape readers from `ts/plugin-shapes/shapes`, call `wire_bitmap_copy_rows` for the art's rows, test `HEALTH_HR_SENSOR` for a heart rate sensor, and delete calls to the rest. Icons are always trimmed.
- **Breaking:** Removed the `providers` lists for stocks, the calendar, now playing, phone battery, crypto, and the complication readings, which could only hold `["plugin"]`. The build now refuses them. Take them out of the appinfo, since each kind's define, such as `PLUGIN_STOCKS`, turns it on alone.
- **Breaking:** Removed `TIMELINE_UNAVAILABLE` from `ts/plugin-app/timeline.ts`, since every Pebble app a plugin app runs on has the pin calls, and `PluginPebble` now always has `insertTimelinePin`, `deleteTimelinePin`, and `showNotification`. Delete any check against it.

#### Fixed

- Fixed a face built with `PLUGIN_CRYPTO` that leaves out the crypto feature being told to write a feature of its own. The build now names `crypto` from `ts/crypto/feature`.

### Plugin Changes

#### Added

- **Dev Plugin:** Added `stores.readings` to `paf.dev.config.json`, which seeds the complication readings slot by slot, each with a kind such as `number`, `time`, or `waiting` and the fields that kind takes, an icon from the face's resources, and a Plugin panel's goal caption. A time slot is placed against the pinned clock, so it reads the same on every run.
- **Dev Plugin:** Added `variants` to a panel walk in `paf.dev.config.json`, which shows every panel once in each variant, back to back. A variant takes `settings`, an `id` handed to the face's `dev_show_variant(variant, panel, size)` hook, and `skip`, the panels it leaves out by thumbnail name. The `thumbnails` tool writes each variant's pictures to a folder named after it.

#### Changed

- **Frame Plugin:** Moved Playwright to 1.66.1, which bakes in a newer Firefox. Run `npx playwright install firefox` in the unit once after `paf sync`, or the first bake stops and asks for it.

#### Removed

- **Frame Plugin:** **Breaking:** Removed `paf gen <face> served`, its check, and the `serve` field of `frame.config.json`, which the background generator now refuses. Take `serve` out, delete `src/c/served_frames.g.h`, `src/pkjs/served-frames.g.js`, and `frame/served-frames.lock.g.json`, and list every frame the watch shows in the appinfo's media.
- **Frame Plugin:** **Breaking:** Removed `unpaintSelectors` from `frame.config.json`, which the background generator now refuses. Take it out and give those elements `visibility: hidden` in the page's own stylesheet.

#### Fixed

- **Dev Plugin:** Fixed the emulator phone's saved long text setting, such as a face's custom colours, landing over a walk the dev config lays out after its first screen. The long text is now held through such a walk.

### Wearer-Visible Changes

#### Fixed

- Fixed the hourly step bars no longer updating on a face that had been running a long time. The read at each new hour now borrows about 1.4 KB from the heap, and the launch catch-up about 2.8 KB, which a long running face can still lend.
- Fixed an icon going blank on a crowded heap while the icon cache still held icons nothing was drawing. A load that runs out of room now frees the icons asked for longest ago, one at a time, until it fits.
- Fixed text drawing with missing letters and noise after a settings change switched a font. `fonts_swap` now loads the new font before freeing the old one.
- Fixed the settings page pointing to a plugins switch the Pebble app no longer has. It now says to update the Pebble app, or to enable the built-in plugin from its page in the Pebble app's Apps list. A saved plugin choice nothing can serve reads Pebble App: Preferred Source (Not Offered).
- Fixed a dash, a minus sign, a superscript, or a ligature in a calendar title, a track, or a place name showing as a question mark. The phone now folds each to its plain form, so `Mon–Fri` reads `Mon-Fri` and `m²` reads `m2`.

## [7.7.0] - 2026-12-21

### Framework Changes

#### Added

- Added `engine_set_background`, which has the engine draw only the slots a change reaches. Call it before `engine_init` in place of `window_set_background_color`, and again when the colour changes. A face that does not call it draws as before. `docs/how/engine.md` covers what it asks of a face.
- Added `health_store_set_shown`, so a heart rate or chart that is not on the screen no longer redraws the face when it changes. Pass the `HEALTH_SHOWS_` readings the face shows.

## [7.6.0] - 2026-12-21

### Framework Changes

#### Added

- Added words that bend around the screen, for a label along a round watch's edge. List a font in `resources/ring-letters.json`, run `paf gen <face> ring-letters` to pack its letters, and draw with `ring_word_draw` from `ui/ring_words.h`. `docs/how/ring-words.md` covers the rest.
- Added `area` to a `createDrag` spec, the element the panels are dropped on. A drag held near the top or bottom of the screen then scrolls the page until that element is in view, so a panel from the end of a long list can reach the grid. A builder that leaves it out does not scroll.
- Added `label` to a palette size, and `showNames` and `allIcon` to `createPalette`. A builder can name its size tabs, write each panel's name under its tile, and give the All tab its own SVG icon.

#### Changed

- The phone build now leaves out the code of every provider a face's `providers` list does not name. A calendar listed as `["plugin"]` ships neither the iCal reader nor ical.js. A kind left out of `providers` still carries every provider.
- `HEALTH_HRV` no longer builds heart rate variability for a watch with no heart rate sensor, such as gabbro. The HRV calls still compile there and read none, and an HRV seed shows nothing. `HEALTH_HRV_BUILT` says where HRV is built in.

### Plugin Changes

#### Added

- **Dev Plugin:** Added `leftOut` to the `panels` block of `paf.dev.config.json`, for a panel only some of a face's watches draw. List the panels by the watch that leaves them out, as in `"leftOut": { "gabbro": ["heart-rate"] }`. A panel walk skips them on that watch, and the `thumbnails` tool leaves their pictures alone.
- **Icons Plugin:** Added packs, which hold a whole set of icons as one of an app's 256 resources. Give each icon in `icons.json` the same `pack` name, run `paf gen <face> icons`, and draw one with `ICON_IN_PACK(RESOURCE_ID_ICONS_<PACK>, index)` from `ui/icon_cache.h`.

### Wearer-Visible Changes

#### Added

- Added 120 min to the Activity Goal, and 120, 130, and 140 bpm to the Heart Rate Limit. Saved goals stay as they were, since `GOAL_HR_LIMITS` keeps the new limits after the old ones and the page sorts them.

## [7.5.0] - 2026-12-11

### Framework Changes

#### Added

- Added `hours` to `StockQuote`, the regular session of the ticker's own market, which Yahoo fills from the session it sends beside each quote. `schedule.marketPhase(now, hours)` reads the phase of that market, and crypto, marked `always`, reads `open` at any hour. Left without hours, it reads New York's.
- Added `cleanKey` in `ts/quota/ledger.ts`, the trim and 64 character cut a face's stock and weather features read an API key through. A plugin reading a key itself calls it, so its fingerprint matches the face's.
- Added `clockLabel` to `ts/plugin-app/stocks.ts`, which writes a moment on the phone's clock as a quote's `updated` does.
- Added `dayUse` in `ts/stock/ledger.ts` and `usedInWindow` in `ts/quota/ledger.ts`, which say how much of a free plan's day is used, for a settings page to show.

### Wearer-Visible Changes

#### Fixed

- Fixed a free Twelve Data or Alpha Vantage key spending calls on US market holidays. Twelve Data now polls at its closed rate on a holiday, and Alpha Vantage waits for the next trading day's close. `marketPhase` and `currentTradingDay` keep NYSE's holidays and its 13:00 early closes, worked out from NYSE's own rules.

## [7.4.0] - 2026-12-11

### Framework Changes

#### Added

- Added a `crypto` plugin kind that reads `finance/crypto` from a Pebble app plugin into `crypto_store`, `io/stores/crypto_store.h`. A face turns it on with `PLUGIN_CRYPTO` and adds `crypto` from `ts/crypto/feature` to its features.
- Added `places` to each `StockSlot`, the decimal places `price_cents` is scaled by. Stock quotes always carry 2.
- Added `fmt_scaled`, which formats a number at any decimal places to a given width.
- Added `suggested` to a kind's `pluginTexts`, the `storeSlug` of a store plugin in `known-plugins.json`. A layout builder's plugin warning for that kind then ends by naming the plugin, linked to its listing through `Pebble.openUrl`, or with the listing's address under it where the page has no `openUrl`.
- Added `iconSvg` and `iconColor` to a builder palette's `PaletteGroup`. A group tab with `iconSvg` draws it as an inline SVG, in `iconColor` while unpicked and in the tab's text colour while picked, with `--pf-icon-cut` set to the colour the tab shows for cutting shapes out of the icon. A group without it keeps its emoji `icon`.
- Added `withSet` to the `thumbs` builder piece. It lays one set from a face's `moduleThumbnailSets` over its main pictures and falls back to the main picture for anything the set leaves out.
- Added `redraw` to the builder palette, which draws its tiles again on the same size and group after `thumbFor` starts answering differently.
- Added `disconnectVibe` to the `bluetooth` option of `buildConfig` and `bluetoothSection`. Pass `bluetooth: { disconnectVibe: false }` to leave Vibrate on Disconnect off the page, and the face then needs no `CONNECTION_VIBE_DISCONNECT` key or `KNOWN_BLUETOOTH_VIBE_DISCONNECT` entry. `vibe_bt_transition` stays silent on a disconnect without one.

#### Changed

- A face with plugin-only stocks now fetches quotes only while its watch asks for them, through `stock_store`'s ask and release.

### Plugin Changes

#### Added

- **Dev Plugin:** Added `stores.crypto` seeds.
- **Thumbnails Plugin:** Added `sets`, which names extra sets of panel pictures, each a folder of `<slug>-<size>.png` holding only the pictures that differ from the main ones. `paf gen <face> thumbnails` writes them to `module-thumbnail-sets.g.js`, keyed by set name. `paf check` reports a stale file, a set folder that is not there, and a set picture the face cannot use.
- **Thumbnails Plugin:** Added the `pack-thumbnails` tool. `paf tool <face> pack-thumbnails` rewrites the face's panel PNGs, and those in every set folder, as palette PNGs wherever that keeps every pixel and saves bytes. The face commits the packed files and reruns `paf gen <face> thumbnails`.

### Wearer-Visible Changes

#### Changed

- Changed the supported plugins panel on the settings page to show the range of versions tested with the face, as v1.1.0 to v1.4.0, for a plugin tested across several releases.

## [7.3.0] - 2026-12-04

### Framework Changes

#### Added

- Added served frames, which keep most of a face's frames on the phone and send each one the first time the watch wants it. Pass `servedFrames({ table })` from `ts/frames/feature` to `startPebbleApp`, open the watch's side with `frame_link_open` from `io/frame_link.h`, and draw through `frame_link_pick` and `frame_link_load`. `docs/how/served-frames.md` covers the rest.

### Plugin Changes

#### Added

- **Frame Plugin:** Added `serve` to `frame.config.json`. The frames `serve.bundle` lists stay on the watch and every other one is served. `paf gen <face> served` packs them with the SDK's converter and writes `src/c/served_frames.g.h`, `src/pkjs/served-frames.g.js`, and the appinfo media, for each platform the face targets. `paf check` reports tables that have fallen behind their baked PNGs.

## [7.2.0] - 2026-12-04

### Framework Changes

#### Added

- Added `removeKeywords(text, keywords)` in `ts/calendar/keywords.ts`, which cuts every place a keyword matches out of a text and closes up the spaces left. It matches as `matchesKeyword` does, and a cut also has to end where a word does.

## [7.1.1] - 2026-12-03

### Wearer-Visible Changes

#### Fixed

- Fixed a plugin app's settings page failing every save with "setTimeout is not available to plugins" when the plugin acts on a save. The settings were kept, but the page stayed open with the error. `handleSettings` set a timer to cap the `onSaved` hook, and the plugin runtime has no timers.

## [7.1.0] - 2026-11-30

### Plugin Changes

#### Added

- **Frame Plugin:** Added frame pages in folders under `frame/`. A frame there is named by its path, such as `seasons/winter`, and bakes to `background-seasons-winter~emery.png`. A page's links resolve from its own folder, so it reaches shared sheets at `../css/`.

## [7.0.0] - 2026-11-20

### Framework Changes

#### Added

- Added daily movement goals. `health/goals.h` holds the step, distance, calorie, active minutes, sleep, and heart rate tables, and `KNOWN_GOAL_STEPS` to `KNOWN_GOAL_HR`, `KNOWN_GOAL_VIBE`, and `KNOWN_GOAL_VIBE_CUSTOM` keep the wearer's picks. Call `vibe_goal()` from the health store callback to buzz the first time each day a goal is met. `ts/pkjs/goal-rows.ts` builds the settings rows, and `buildConfig` adds them with `goals: {}`. The Goal Met Vibration offers None, Short, Long, and Double, a face adds its own picks with `vibePicks` and Custom with `custom: true`, and the build stops on a pick the watch cannot play as written, or on Custom with no Custom Vibration Pattern row. The eight new setting ids add 8 bytes of static RAM each to every face, 64 in all.
- Added `appmessage_set_long_text(key, cap, provider, receiver)` in `io/appmessage/appmessage.h`, for one text setting too long for the settings blob. The face names its message key and the most bytes the text takes, the receiver gets a text only when it differs from what the provider writes, and the settings reply carries the provider's text. Call it before `appmessage_open`, with both functions and a cap up to `LONG_TEXT_CAP_MAX`, 1024 bytes. The layer logs and refuses a later call, one missing either function, and at open one whose cap the outbox or the inbox cannot hold. Every face carries about 410 bytes more code and 9 bytes more static RAM for it, and a face that calls it about 310 bytes more.
- Added `date_weeks_left_in_year` in `clock/date.h`, the days `date_days_left_in_year` counts in whole weeks, rounded down. It takes the same year and `tm_yday`.
- Added `limit`, the most instances a caller wants back, from 1 to `SOURCE_LIMIT_MAX`, 200, in `ts/plugin-app/source-limit.ts`. A face passes it in `SubscriptionOptions` to `createSourceSubscription` or in `ChoiceOptions` to `followPluginChoice`, and a plugin app reads it from its `SourceRequest` in `ts/plugin-app/runtime.ts`. A source that caps its own count lets it raise the cap.
- Added `description` to `CalendarEvent`, an event's notes as plain text of up to 300 characters, cleaned by `plainDescription` in `ts/calendar/description.ts`. `parseIcal` reads it when passed `{ descriptions: true }` in a new fourth argument, `eventsFromUpdate` keeps one an update carries, and `eventInstance` serves it as a `longText`. `CALENDAR_EVENT_SOURCE` gained `description`, so copy it into the plugin block's `sources` again, and subscribe with `CALENDAR_PROPERTIES_WITH_DESCRIPTION` to have the built-in send it.
- Added `free`, `tentative`, and `declined` to `CalendarEvent`. `parseIcal` sets them when passed `{ marks: true }`, from `TRANSP:TRANSPARENT`, from `STATUS:TENTATIVE` or the wearer's own `PARTSTAT=TENTATIVE`, and from `PARTSTAT=DECLINED`, the wearer's own being an attendee whose address is one of the `wearerAddresses` option's. The wearer's `PARTSTAT=ACCEPTED` under any of those addresses marks neither.
- Added short time labels to `eventInstance`. Pass `{ style: 'short', nowSeconds, clock, locale }` as its fourth argument for `14:30` or `2:30p` today, `Thu` within six days, and the date in the locale's own order for any other day, past days included, such as `Nov 27`. An end is counted from its start's day, so it reads its time on the same day or at the midnight that closes it.
- Added `ts/plugin-app/preferences.ts`. `readPebbleAppPreferences(pebble)` and `preferencesFrom(envelope)` read the wearer's units, `clock`, and `locale` from the built-in Preferences plugin.
- Added `maxEvents` to `parseIcal`'s options, the most events it keeps, up to `SOURCE_LIMIT_MAX`. Left out, it keeps 64.
- Added `fetchFailure(error)` in `ts/plugin-app/request.ts`, which sorts what `fetchText` throws, or what `pluginRequest` answers, into a kind a plugin app can keep and show: `HTTP` with the status, `TIMEOUT`, `NOT_ALLOWED`, or `FAILED`. `FETCH_FAILURE_KINDS` lists them.
- Added `fingerprint(text)` in `ts/pkjs/fingerprint.ts`, the short fingerprint `keyPrint` gives a quota ledger's key, for a plugin app that notices a changed key or link without keeping it.
- Added `insertTimelinePin`, `deleteTimelinePin`, `showNotification`, and `registerActionHandler` to `PluginPebble`, with the action request and responder types. `ts/plugin-app/timeline.ts` types a pin as `TimelinePin`, and `insertPin` and `deletePin` resolve to whether the call was handed over, never throwing. The Pebble app drops a pin it refuses without a word, such as one with no `Timeline` grant, so make pin calls before answering the request.
- Added `handleActions(actions)` in `ts/plugin-app/actions.ts`, which routes a plugin app's actions by name and answers `INVALID_REQUEST` for one it does not have. `fakePluginPebble` in `ts/testing/plugin-pebble.ts` stands in for the runtime in a spec of pins and actions.
- Added `keywordMatcher(list)`, `matchesKeyword(title, keywords)`, and `parseKeywords(list)` in `ts/calendar/keywords.ts`, which match a title against a comma-separated list the wearer types, from the start of a word and ignoring case.
- Added `anyOf` to `visibleWhen`. An entry `{ anyOf: [...] }` holds when any one of its conditions does, so a row can show while either of two controls allows it. `VisibilityRule` types an entry, and `ruleNames` in `ts/clay/rows.ts` says whether one reads a control.

#### Changed

- **Breaking:** `buildConfig`'s theme picker now reads **Theme**, "The face's colours." Pass `theme.label` and `theme.description` to keep other wording.
- **Breaking:** The steps control now reads **Steps Readout**, "Whether the steps readout shows steps or the distance walked." Pass `steps.label` and `steps.description` to keep other wording.
- **Breaking:** The Quiet Time icon toggle's help line now reads "Show an icon while Quiet Time is on." Pass `quietTime.description` to keep another.
- **Breaking:** `ts/plugin-app/weather.ts` no longer exports the wearer's units read or the read's failure words. Import `unitsFrom`, `readPebbleAppUnits`, `pebbleAppUnits`, `NO_UNITS`, `DEFAULT_UNITS`, `BUILT_IN_PREFERENCES`, `WeatherUnits`, and `UnitOverrides` from `ts/plugin-app/preferences.ts`, and `failureReason` and `NO_REASON` from `ts/plugin-app/runtime.ts`.
- **Breaking:** The default intro is now "Choose how your watch looks and what it shows." with or without a Weather section. Pass `intro`, and the new `introWithoutWeather` for the line a page left with no Weather section opens on.
- **Breaking:** The page heading is now the appinfo's `displayName`, which `paf build` writes into `ts/app-name`, or **Settings** in phone code built without it. Pass `heading` to keep another title.
- **Breaking:** The Date Format now opens on `%a %d %b`, and `KNOWN_DATE_FORMAT` falls back to it for a page with no Date Format. Pass `date.default` to keep another. A face that passes its own `date.options` and no default opens on the first of them. A fresh watch on a face whose page has no Date Format starts on the new format, and a saved one keeps its own.
- **Breaking:** The Manual Location and Alternate Time Zone searches now hint Tokyo. Pass the new `location.placeholder` and `clock.timeZonePlaceholder` to keep other hints.
- **Breaking:** The build now stops on an option for a text `KNOWN_*` setting that is too long for its buffer, such as a `date.options` value over 15 bytes, which built before and was cut short on the watch. Keep each date option to 15 bytes.
- **Breaking:** `KNOWN_DATE_FORMAT` now takes the struct and the member rather than an offset. Pass `KNOWN_DATE_FORMAT(MySettings, date_format)`. The build stops on a member that is not 16 bytes.
- **Breaking:** `conditionsOf` in `ts/clay/rows.ts` now returns `VisibilityRule[]` rather than `VisibilityCondition[]`, so an entry can be `{ anyOf }`. Narrow each with `'anyOf' in rule`, or test whether one reads a control with `ruleNames(rule, key)`.
- `handleSettings` now finishes the `onSaved` hook, and the refresh after it, before answering the page. The Pebble app ends the plugin's run once the page is answered, so a hook still running, such as one deleting pins, could be cut off. The page gives up on a save after about five seconds, so it hears the save as kept after `SAVE_HOOK_LIMIT_MS`, 4 seconds, even when the hook has not finished. Keep the hook short.
- The theme picker's frames now read `--pf-preview-backing`, `--pf-preview-border`, and `--pf-preview-size`, which a face sets on `:root`. They fall back to the black backing, `#3d434d` border, and 8rem width the picker had.

#### Removed

- **Breaking:** Removed `appmessage_on_custom_colors`, `appmessage_set_custom_colors_provider`, `CustomColorsHandler`, `CustomColorsProvider`, `APPMESSAGE_CUSTOM_COLORS_MAX`, and the transport's own handling of `APPEARANCE_CUSTOM_COLORS`. Call `appmessage_set_long_text(MESSAGE_KEY_APPEARANCE_CUSTOM_COLORS, 502, provider, receiver)` before `appmessage_open` with the same two functions, since both are now required. The key, the text, and the reply's size stay as they were, so the wearer's colours carry over.
- **Breaking:** Removed `KNOWN_HEADER_FONT`, `SETTING_HEADER_FONT`, and the framework's default for `APPEARANCE_HEADER_FONT`. A face with a header font keeps it as a field of its own at the same offset, as `{ .id = SETTING_COUNT, .message_key = &MESSAGE_KEY_APPEARANCE_HEADER_FONT, .type = SETTING_ENUM_U8, .offset = ..., .enum_count = SETTINGS_COUNT_CHECKED(APPEARANCE_HEADER_FONT, table_count), .default_num = SETTINGS_DEFAULT(APPEARANCE_HEADER_FONT) }`, and reads it from its own struct rather than `settings_u8(SETTING_HEADER_FONT)`. A saved font reads back as before, and every face saves 8 bytes of static RAM.

### Wearer-Visible Changes

#### Added

- A face that reads Pebble Health now lists health among its permissions, with the reason "To show your Pebble Health readings", so the Pebble app says what the face does with it wherever it asks. A wearer who has the Pebble app ask before older apps use permissions is asked to allow health once, on the face's first update built with it. The build writes `Health` into `usesPermissions` for a face whose `capabilities` list `health`, which SDK 5.113 needs to build a face that reads health.

#### Changed

- The plugin notes and the supported plugins panel now say "this face" rather than "this watchface", so they read right on a watchapp too. A face keeps other wording by passing `pluginTexts` to `startPebbleApp`, by kind and for the panel, and `{panel}` in a text names the panel by its title.

#### Fixed

- Fixed the agenda from a calendar plugin running short when several events ended before the plugin's next update. The Pebble app 2.0.0 gives the next 10 events unless asked for more, so the subscription now asks for 18 with the new `limit` request field.

## [6.5.0] - 2026-11-18

### Framework Changes

#### Added

- Added `listWeatherPlaces(pebble)` in `ts/plugin-app/weather.ts`, which lists every place in the Pebble app's weather list with whether it is `located`, without subscribing. `listedPlacesFrom` and `fetchablePlaces` read and filter the same list.
- Added `failureReason(error)` and `NO_REASON`, the reason text the framework's own source reads give, for a plugin app's own reads.
- Added `onMessage` and `onSaved` hooks to `handleSettings`, for a plugin app that answers messages of its own or acts after a save.
- Added `ts/plugin-app/page-types.ts`, the page and bridge types for a plugin app's page code.
- Added `ts/weather/coords.ts`, with `validCoords`, `COORD_DECIMALS`, and `roundCoordinate`. `validCoords` is still exported from the Open-Meteo provider.

#### Changed

- The location search now looks up a place's time zone only on a field marked `timeZone: true`, so a weather location field spends no forecast call. A plugin page needs `api.open-meteo.com` only when a row takes a zone.

#### Fixed

- Fixed `weatherLocations` and `readPebbleAppUnits` giving `[object Object]` or `Error` for a refused read that names no reason. They now give `NO_REASON`.
- Fixed `readSettings` spreading a saved list or string into one setting per item. A saved value that is not an object now reads as nothing saved.

## [6.4.0] - 2026-11-18

### Framework Changes

#### Added

- Added `components` to a plugin app's settings page. `src/config/index.ts` can export a list of Clay components for the build to register, such as the framework's location search from `ts/clay/location-component.ts`. The search reaches Open-Meteo, so list `open-meteo.com` under Internet in the plugin app's `usesPermissions`. Listing `geocoding-api.open-meteo.com` and `api.open-meteo.com` by name works too. The build stops on a search whose plugin app does not reach both hosts, and names the one left off, since on Android the search would find no place.
- Added a `change` event to the location search. The row fires it when a place or a zone is picked, again when the time zone lookup for a place writes its zone, and when typing clears a pick, so page code can read the pick with the row's `get`.
- Added the `ts/shared/palette` builder piece and its `css/palette.css`. `createPalette` draws a tab for each panel size, a row of group tabs under it, the panel tiles, and a status line naming the group on show, from the groups, sizes, and panels the builder passes in.
- Added the `ts/shared/plugin-warnings` builder piece. `createPluginWarnings` warns under the watch about each placed panel whose plugin the phone cannot serve, from the plugin kinds row and the kind the builder gives each panel. The framework's page code reads the source selects on any page with the plugin kinds row, so a weather, stock, or calendar panel only warns while its Data Source is the plugin, or always on a face whose providers list is the plugin alone. The face's own `customClay` still runs after it.
- Added `progress_hour_pct`, `progress_day_pct`, `progress_week_pct`, and `progress_year_pct` in `clock/progress.h`, which give how far through the hour, day, week, or year the wall clock is as a whole percent from 0 to 99. Pass the fields of the clock's `struct tm`, with the year in full and, for the week, the weekday it starts on. `progress_week_day` gives the day of that week, from 1 to 7. A week start outside 0 to 6 wraps round.
- Added a function form for a `themePreview` row's `previews` and for `buildConfig`'s `theme.previews`. The framework calls it each time the settings page opens, so a face that requires its generated file inside it, as `() => require('./clay/theme-previews.g')`, only loads the pictures then rather than every time the phone code starts.

#### Changed

- The plugin kinds row now leaves out a kind whose select drops to its one option, or is missing from the page, while the face is on a source of its own, such as the calendar on its iCal link with plugins off. A face's own component reading the row gets no state for that kind, the same as for a kind the face does not read from a plugin.
- The build now stops on a row of a plugin app's settings page that no registered component draws, and names the row's type, or on a row with no type. Clay stops drawing the page at that row, so the page would open blank on the phone. Export the component that draws it in `components` from `src/config/index.ts`, or take the row off the page.
- The settings page now carries only the theme previews for the watch it opens on. Each open cuts a platform-keyed theme down to the platform of the watch it opens on, the one the picker reads, inside every key under `previewsByKey` too, before Clay writes the page. A theme whose map leaves out that watch keeps the list the picker would fall back to. A face with shots for two platforms sends the page about half the base64 it did, and needs no change.
- A face's `.pbw` now leaves out `pebble-js-app.js.map`, which is about as big as the JS. `pebble logs` still translates stack traces from the copy in the sandbox's `build/`.
- `tide_level` now works in 32-bit arithmetic, so a face that uses it no longer links libgcc's `__udivmoddi4`, about 750 bytes. The levels are unchanged.

### Plugin Changes

#### Added

- **Dev Plugin:** Added `clock`, `date`, and `stores` to a step of a step walk in `paf.dev.config.json`. A step that leaves one out takes the walk's, then the face's, then the file's, then the fixture's, and a store it names replaces the walk's whole. Each tap applies the step's settings, pins its clock, and seeds every store again, so a step draws the same screen whichever step came before it. `dev_force_time` follows the step's clock.
- **Dev Plugin:** Added `each` to a step walk, which shows every step once at each value of one setting, such as `"each": { "APPEARANCE_SCENE": [0, 1, 2] }`. The value changes on every tap, and 16 steps through 11 values cost the memory of 16 steps rather than 176. A walk of `each` alone needs no `steps`, and a step that also sets that key stops the dev build.
- **Dev Plugin:** Added `settings_apply_inbox_holding`, in a dev build only, which applies an inbox message the way `settings_apply_inbox` does but skips the keys a check holds.
- **Frame Plugin:** Added baking every frame of a face with themes. Once its `frame.config.json` sets `frameThemes`, `paf gen <face> background --frame all --theme all`, and so `paf gen <face> all`, bakes `defaultFrame` under each theme to `background-<theme>` and each other frame to `background-<frame>-<theme>`. Without `frameThemes` the run still stops on a face with more than one frame, and says to set it.
- **Frame Plugin:** Added `frameThemes` and `bareFrameTheme` to `frame/frame.config.json`. `frameThemes` lists the themes a frame other than `defaultFrame` bakes under, and under `bareFrameTheme` such a frame leaves the theme out of its name, as `background-<frame>`. The generator stops on two bakes that would land on one file and names both.
- **Thumbnails Plugin:** Added named maps to `resources/theme-previews.json`, for a page with more than one `themePreview` picker. Each map under `maps` is written to `src/pkjs/clay/theme-previews-<name>.g.js` for a face to import into that picker's `previews`. Each under `mapsByKey` is keyed first by another control's value, for a picker with `previewsByKey`, and is written the same way. A manifest without either writes the same `theme-previews.g.js`. The theme-preview check covers every map's file, and reports one that no map in the manifest builds.
- **Thumbnails Plugin:** Added `keys` and `previews` to a `mapsByKey` map, so it lists its options once. `keys` maps each value of the other control to a name. `previews` holds the options, and `{key}` in a path stands for each name in turn. A map written out in full writes the same file as before. The other control cannot use `keys` or `previews` as a value, and neither can an option of a map under `maps`. A path that holds `{key}` outside `keys` now stops the run.

#### Changed

- **Dev Plugin:** A step with nothing in it, `{}`, now stops a dev build. Give the step settings, a layout, or a clock, date, or stores of its own, or remove it.
- **Dev Plugin:** A walk or a step that pins a clock earlier than the HRV log it takes on now stops the dev build, picked or not. Give it a health store of its own, or pin its clock at or after the log's last reading.
- **Dev Plugin:** The dev header writes each set of readings and each store's seeds once, so steps that share them share the memory. More than 255 different sets, or more than 255 seeds for one store, stops the dev build.
- **Dev Plugin:** `paf tool <face> clay-preview` now writes the page the phone sends for `--platform`, with each theme picker's previews loaded and cut to that watch, in its page and in its JSON of the page.

#### Fixed

- **Dev Plugin:** Fixed the first screen of a dev build showing the phone's saved settings in place of the ones `paf.dev.config.json` names. A dev build never saves, so the phone sends its own back on every launch, and the AppMessage layer now skips every key the file names.
- **Dev Plugin:** Fixed a step walk with no layouts needing the face to define `dev_show_layout` to link. The harness now calls it only when a step has a layout, so a face whose walks only change settings and readings can delete its stub.
- **Dev Plugin:** Fixed `paf tool <face> thumbnails` on a step walk refusing the walk's first setting as undeclared, rather than saying to pick a panel walk.
- **Frame Plugin:** Fixed a frame other than `defaultFrame`, baked on its own with `--frame <frame> --theme dark`, writing over the default frame's `background-dark`. It now lands on `background-<frame>-dark`, so a script that bakes such a frame to `--out` and copies it into place can drop the copy.

### Wearer-Visible Changes

#### Changed

- The supported plugins panel now lists the calendar plugin by its new name, Calendar Enhanced + iCal.

## [6.3.2] - 2026-11-14

### Wearer-Visible Changes

#### Fixed

- Fixed the settings page showing Location Settings above Weather, so picking a weather plugin hid a section further up the page rather than the one right under it. `buildConfig` now puts Location Settings straight under Weather, and Health after the weather, calendar, and stock sections.

## [6.3.1] - 2026-11-14

### Framework Changes

#### Fixed

- Fixed the Pebble appstore leaving a face that reads plugins out of its "Faces and Apps That Use Plugins" collection. The store looks for a call to `Pebble.subscribeToSource` by that name, which the phone now makes. A face picks this up with its next release on the new framework.

### Wearer-Visible Changes

#### Fixed

- Fixed the store listing giving no reason for a face's permissions, and installing or updating a face asking for every permission up front, which held the weather until the wearer answered. `permissionsFor` now gives each permission it writes a reason and `required: false`, with each feature's sites in an `Internet` entry of their own, so the phone asks about one the first time the face uses it. A face's own entry with a `reason` or `required` goes in as written.

## [6.3.0] - 2026-11-13

### Framework Changes

#### Added

- Added `appmessage_release_phone` and `appmessage_release_music`, which a phone or music store started not live calls to tell the phone the face no longer shows that reading.
- Added a plugin kinds store to the settings page of a face built with a plugin define. It is a hidden `pluginKinds` row with the class `pf-plugin-kinds`, first on the page and never saved, whose value maps each plugin kind the face reads to `off`, `missing`, or `served`, so a face's own components can warn about a panel whose plugin the phone lacks.
- Added album art for now playing. Start the music feature as `music.withArtwork({ w, h })` with the largest size the face draws, and the build adds the `MUSIC_ARTWORK` key. The watch reads the art from `music_store_artwork()` as a 4-bit palettized `GBitmap`, and a face calls the new `music_store_deinit()` from its deinit to free it. Each side is held to 100 pixels, and the face's inbox has to hold `3 + colours + ceil(w / 2) * h` bytes and about 8 more, such as about 2,080 for a 64 square.
- Added `phone_store_no_plugin` and `music_store_no_plugin`, which say the phone reported no plugin serving that reading, such as with plugins off. The phone sends -2 for it, `WIRE_NO_PLUGIN` in `wire_caps.g.h`, as the battery level or as `MUSIC_PLAYING`. The battery still reads -1, `readout_phone_battery` still writes `--`, and the track reads as nothing playing, so a face that wants to say why checks the new call. A face that registers its own now playing handler hears it through the new `appmessage_on_music_no_plugin`, just before each music message.

#### Changed

- The phone battery and now playing features end the subscription when a store started not live sends `PHONE_REQUEST` or `MUSIC_REQUEST` as 0, and subscribe again when it sends 1. The phone keeps the last answer under a `pf-wanted-` key, which a face leaves alone, and subscribes at ready unless that answer was 0. Start each store live only while a panel shows its reading.
- `buildConfig`'s temperature and wind unit rows now carry `pluginSourceHides`. A face that builds its own Weather section adds `pluginSourceHides: 'WEATHER_PROVIDER'` to its unit selects so they hide while the plugin is picked.
- The watch now applies a message's settings before its readings, so a reading that carries its own unit is not converted twice.

### Plugin Changes

#### Added

- **Dev Plugin:** Added `date`, `settings`, `stores`, `walks`, and `panels` to `paf.dev.config.json`. A dev build pins the date, applies the settings through the settings catalogue in memory, and seeds each store the file gives readings for in place of the fixture. The build writes them into `page/dev_harness.h` for a dev build alone.
- **Dev Plugin:** Added walks laid out as lists in `walks`, which `walk` picks by name, and which set `DEV_WALK_FROM_CONFIG` in place of `DEV_TAP_WALK_<NAME>`. A panel walk shows one panel a step through the face's `dev_show_panel(panel, size)`, and a step walk applies each step's settings and hands its layout to `dev_show_layout(layout)`. A face defines the hook its walk needs inside `#if DEV_MODE`. A walk can carry its own `clock`, `date`, `settings`, and `stores`, which stand in for the face's while it is picked.
- **Dev Plugin:** Added the `thumbnails` tool to the `dev` plugin. `paf tool <face> thumbnails` installs the face's dev build once its fingerprint matches `paf.dev.config.json`, shoots its panel walk, crops each panel into `resources/thumbnails/` where its pixels changed, and runs the thumbnails generator. `--shots` crops screenshots already taken. The plugin now depends on `sharp`.

#### Changed

- **Dev Plugin:** `dev_seed_stores` now applies the file's settings before it seeds the stores, and `dev_force_time` also sets the pinned date and zeroes the seconds.
- **Dev Plugin:** A dev build now never saves settings, so a save on top of the dev settings leaves the emulator's own on flash.

### Wearer-Visible Changes

#### Added

- The supported plugins panel now lists Pebble's own Stocks plugin beside Stocks + Crypto.
- The supported plugins panel now shows the version of each store plugin tested with the watchface, as in MET Norway Weather - v1.0.5 - Installed.
- The stock Data Source now offers a stock plugin while plugins are on and none is installed, as Preferred Source (No Stock Plugin), with a note saying where to get one. It showed only for a choice saved before.

#### Changed

- A weather, stock, or calendar source the wearer has never saved now starts on a Pebble app plugin when one on the phone serves it, and the settings page opens with Preferred Source picked. A saved choice always stands, and a saved iCal link counts as choosing iCal. A choice never saved goes back to the face's default once nothing serves it.
- While the weather comes from a Pebble app plugin, it now shows in the plugin's own temperature and wind units, and the settings page hides the face's unit rows along with the location rows. The built-in weather shows in the units picked in the Pebble app. Each plugin reading carries them as `WEATHER_TEMPERATURE_UNIT` and `WEATHER_WIND_UNIT`, and switching back to a fetch brings the face's own units back.

#### Fixed

- Fixed the weather, stock, or calendar Data Source showing its own words about the other sources under Preferred Source, such as which provider needs a key. A plugin page now moves a source select's `description` into a row under it that shows only while another source is picked.
- Fixed a watchface built to show the phone's battery or what is playing waking the watch on every change while no panel on the layout shows it.
- Fixed a wind speed in mph, knots, or m/s reading up to one below the nearest whole number, such as a plugin's 10 mph showing as 9. `wind_from_kmh` now rounds rather than truncates.

## [6.2.1] - 2026-11-12

### Wearer-Visible Changes

#### Added

- The supported plugins panel now lists Weather+ and Weather Enhanced.

## [6.2.0] - 2026-11-12

### Framework Changes

#### Added

- Added a shared call ledger in `ts/quota/ledger.ts` for any metered provider, with minute, hour, day, and month limits, a weight per call, and `windowOpensAt` for when a full limit opens again. The stock ledger counts with it, and stamps saved by 6.1.0 read in as they are.
- Added `fetchReading` to the Open-Meteo, OpenWeatherMap, and WeatherAPI.com providers, which reads several places into a `WeatherReading` on each place's own clock. Its `onSend` hook hears each request as it goes out, so a plugin stamps its ledger then and takes the stamp back on `NETWORK_ERROR`.
- Added `ts/plugin-app/weather.ts`, which serves a `WeatherReading` from a plugin app as `weather/location`, with each place's `latitude` and `longitude` for a request that names them, and reads the wearer's places and units from the Pebble app.
- Added `PROBE_STOPS` in `ts/stock/quotes.ts`, the statuses that end a round sent one ticker first after a backoff, for a plugin app that sends its tickers the way a face does.
- Added the `pf-footer` class, which centres a text row under Save with no style of the page's own.
- Added an optional number of days to `horizonFor` in `ts/calendar/window.ts` and to `parseIcal`, for a calendar window other than the week. Left out, the window stays the week. A count past 366 holds 366.

#### Changed

- `stockInstance` now cuts the `source` to 7 characters in its `shortText`, such as `AlphaV` for Alpha Vantage, and sends the whole name as a `longText`. The Pebble app warns on a `shortText` longer than that. `STOCK_SOURCE` declares the new `longText`, so copy it into the plugin's appinfo again.
- A face started with `weather.withCoords` is now offered the weather plugin choice. Its coordinates come from a plugin's `latitude` and `longitude`, and show no fix from a plugin that serves none.

### Wearer-Visible Changes

#### Added

- Pressure, dew point, and a finer sky now show from a weather plugin that serves them.
- The supported plugins panel now lists Calendar + iCal and Stocks + Crypto.
- A face that shows coordinates now offers the Pebble app's weather, and shows the coordinates of a weather plugin that serves them.

#### Changed

- The UV from a weather plugin is now the current hour's when the plugin serves an hourly UV, as a face's own fetch shows it, rather than the day's peak.

#### Fixed

- Fixed a clear polar night from a weather plugin showing a sun, for a plugin that serves an hourly day flag.
- Fixed a face or a stock or weather plugin not counting a call that timed out, or whose answer was lost, against its provider's limits. Only a request known never to have left answers `NETWORK_ERROR` and is taken back. A face offline on a metered stock key still shows `NET ERROR`, and tries one ticker again after 15 minutes, doubling up to two hours.
- Fixed every launch fetching the weather and the calendar twice. An ask within a minute of a good fetch now resends that reading.

## [6.1.0] - 2026-11-11

### Framework Changes

#### Added

- Added `stockInstance` and `STOCK_SOURCE` in `ts/plugin-app/stocks.ts`, which serve `StockQuote`s from a plugin app as `finance/stock` in the text Pebble's own Stocks plugin uses.
- Added `pluginRequest` and `fetchText` in `ts/plugin-app/request.ts`, the framework's request on the plugin runtime's `fetch`, for a plugin app to fetch with the framework's providers. `PluginPebble` gains `permissions.query`.
- Added `fetchQuotes` and `roundStamps` in `ts/stock/quotes.ts`, and `parseSymbols(raw, max)` in `ts/stock/symbols.ts`, so a plugin app fetches quotes and keeps a provider's quota the way the stock feature does.
- Added `FREE_PLANS` and `onPaidPlan` in `ts/stock/limits.ts`, each stock provider's free plan in one place, and `allowance`, `keepSent`, `loadLedger`, and `saveLedger` in `ts/stock/ledger.ts`, which count the calls sent against it.
- Added `rateLimitWait`, `roundWait`, and `currentTradingDay` to `ts/stock/schedule.ts`, and `util.rateLimit` and `util.bodyless` to `ts/stock/util.ts`. `shouldThrottleStockFetch` takes a rate limit's `retryAtMs` after `now`.
- Added a Paid Plan toggle for the stock settings, on `STOCK_PAID_PLAN`. Pass `stocks: { paidPlan: true }` to `buildConfig` and declare the key. With it on, the phone drops the free plan's floors and counts for a keyed provider, and `shouldThrottleStockFetch` takes a `paid` argument for the same.
- Added the `PLUGIN_STOCKS` define, which reads stock quotes from a Pebble app plugin serving `finance/stock`. The build adds `STOCK_STRIP` and `STOCK_REQUEST`, and `STOCK_PROVIDER` unless `providers.stocks` is `["plugin"]`. A face that lists `providers.stocks` puts `plugin` in it. The plugin source schema on key 249 moves to version 2, and an older blob reads in with the stock choice on its default.
- Added `name`, `currency`, and `asOfEpoch` to `StockQuote`, filled from Yahoo and Twelve Data where they send them, and the quote time from Finnhub. A `RATE LIMIT` quote carries `limit`, the `second`, `minute`, or `day` limit the provider named.

#### Changed

- A page with a `WEATHER_API_KEY` or `STOCK_API_KEY` row beside its `WEATHER_PROVIDER` or `STOCK_PROVIDER` select now keeps a key for each provider. `prepareSettingsPage` runs for such a page even when no feature brings a page hook, and the page gains a `hiddenStore` row on `PF_PROVIDER_KEYS`, which a face's `customClay` sees in `getAllItems`. `PF_PROVIDER_KEYS` and the `pf-provider-keys` localStorage key are reserved, so a face uses neither.

### Wearer-Visible Changes

#### Changed

- Switching the weather or stock data source now shows that provider's own API key. Switching back no longer needs the key pasted again, and switching no longer hands one provider another provider's key. A key saved before the update stays with the provider saved beside it, and one left under a provider that needs no key, such as Yahoo, goes to the first provider picked that needs one.
- A quote that timed out now shows `TIMEOUT` rather than `NET ERROR`, since the call may have reached the provider. The phone then waits for the provider's next fetch rather than asking again at once.

#### Fixed

- Fixed a gap under every dropdown on a plugin app's settings page in the Pebble Android app. The page now carries the same style rules a watchface's page does.
- Fixed Finnhub showing `INVALID KEY` for a ticker its free plan does not cover, such as `^GSPC`, while the same key priced the others. It now shows `NO ACCESS`.
- Fixed Alpha Vantage showing `RATE LIMIT` in most slots until the next evening. Its free key refuses calls closer than a second apart, so the phone now asks for one ticker at a time, 1.1 seconds after each answer, and asks again only for the tickers it was refused.
- Fixed a settings save under Alpha Vantage spending a call for every ticker. It now asks only for tickers without a current quote.
- Fixed a `RATE LIMIT` replacing the last good quotes on the watch. A refused slot keeps its last price. Twelve Data asks again after the next clock minute, or after midnight UTC for its daily limit, and Finnhub and Yahoo wait 15 minutes, doubling up to two hours.
- Fixed Twelve Data and Alpha Vantage going past their free plans' limits after quick saves, a restart partway through a fetch, or a rate limit with no explanation from the provider. The phone now counts every call it sends, and holds Twelve Data to 8 a minute and 800 a day and Alpha Vantage to 25 a day.
- Fixed Finnhub and Yahoo fetching twice on some launches. The phone now leaves 45 seconds between their fetches.

## [6.0.0] - 2026-11-10

### Framework Changes

#### Added

- Added plugin apps, Pebble app plugins with no watch code. Set `"projectType": "plugin"` and the SDK's `plugin` block in the appinfo, and `paf build` bundles `src/plugin/index.ts` into `plugin.js` with esbuild and runs `pebble build` with the SDK's plugin wscript. Building one needs Pebble SDK 4.44 and pebble-tool 5.1.2. `prepare-release` and `publish-release` accept a plugin app and name its asset `<target>-<version>.pbw`. `docs/how/plugin-apps.md` covers the rest.
- Added a Clay settings page for a plugin app, built from the `clayConfig` that `src/config/index.ts` exports when the appinfo sets `"configPage": "config.html"`. `handleSettings` and `readSettings` in `ts/plugin-app/settings.ts` answer the page and read the settings on the plugin side. `paf tool <plugin app> clay-preview` previews the page.
- Added `eventInstance` and `CALENDAR_EVENT_SOURCE` in `ts/plugin-app/calendar.ts`, which serve `CalendarEvent`s from a plugin app as the standard `calendar/event` source. Copy `CALENDAR_EVENT_SOURCE` into the plugin block's `sources` as written.
- Added `uid` and `calendar` to `CalendarEvent`, from a feed's `UID` and from the calendar name a plugin gives. Neither reaches the watch.
- Added the `PLUGIN_WEATHER`, `PLUGIN_CALENDAR`, `PLUGIN_MUSIC`, and `PLUGIN_PHONE` defines, which read the weather, the calendar, now playing, and the phone's battery from Pebble app plugins. Set the define in the appinfo's `defines`, and the build adds the message keys and permissions it needs. For now playing and the battery, also pass `music` from `ts/music/feature` or `phone` from `ts/phone/feature` to `startPebbleApp`, and read them on the watch from `music_store` and `phone_store`. The pkjs build carries the plugin code only for the kinds a face turns on.
- Added `providers` to the appinfo, beside `defines`, to name what a face offers for each kind of data, as in `"providers": { "weather": ["plugin", "openmeteo"], "calendar": ["plugin"] }`. The first custom provider listed is the default, a kind left out keeps every provider, and `calendarHosts` names the hosts a face's iCal feeds come from. `usesPermissions` then lists only the sites the listed providers call. The build stops on a list it cannot use, and warns a plugin only weather face that declares `LOCATION_NAME`. Mark its location search with `pluginSourceHides: 'WEATHER_PROVIDER'`, or list `open-meteo.com` in its own `usesPermissions`.
- Added the `pluginSource`, `pluginSourceHides`, `pluginSourceLead`, and `pluginSourceRows` marks on `ClayConfigItem`, and `hideWhenEmpty` on a section. Mark a face's own weather or calendar rows with `pluginSourceHides` so they hide while the plugin is picked, and its own line about choosing a provider with `pluginSourceLead`.
- Added the `page`, `seeded`, and `settingsUnanswered` hooks and the `components` list to `FeatureHooks`, and `providers` to `FeatureContext`.
- The watch now keeps the wearer's weather and calendar source choice through a reinstall of the Pebble app, in a settings schema of the framework's own under persist key 249, `SETTINGS_PLUGIN_SOURCE_KEY`. Leave that key free in every face. A face that keeps the choice gets `SETTINGS_REQUEST` and `SETTINGS_FRESH` from the build, and calls `settings_init(NULL)` when it has no settings of its own. The build writes the defaults from `providers` as `PLUGIN_SOURCE_WEATHER_DEFAULT` and `PLUGIN_SOURCE_CALENDAR_DEFAULT`, so a face cannot set either in its `defines`. The first launch that keeps a choice counts the watch as fresh, so the phone restores the settings once. Say so under Notes in the face's own changelog.
- A face built with `PLUGIN_WEATHER` and no `WEATHER_TEMPERATURE_UNIT` key now gets its weather in the unit the wearer picked in the Pebble app. `readout_weather_temp` then writes the temperature with no unit letter.
- Added plugin only weather for a face with no settings page of its own. Pass `clayConfig: []` to `startPebbleApp` and list `"providers": { "weather": ["plugin"] }`.
- Added the supported plugins panel, which lists the plugins each of a face's kinds can read from, with links to their appstore listings, at the foot of the settings page of a face built with a plugin define.
- `startPebbleApp` now logs a warning at startup when a face's `customClay` is not written as a `function`, since Clay hands it the page as `this` and an arrow cannot take that.
- Added the `--pf-accent`, `--pf-on-accent`, `--pf-surface`, `--pf-ink`, and `--pf-line` custom properties, which colour the location search and the supported plugins panel, and a keyboard focus ring on both. Set them on `:root` from the face's own component CSS. Each falls back to Clay's own colour.
- Added `WxCond` and `wx_cond_parse` in `c/core/weather/wx_cond.h`, which turn the condition token into a number from `WX_COND_CLEAR` to `WX_COND_STRM`, or `WX_COND_UNKNOWN`. `WX_COND_EACH(X)` hands each condition's name to a face's macro, so an art table built from it stops the build when a new condition has no art.
- Added `hrv_settle_gaps` to `HealthConfig`, the beat gaps the store leaves out at the start of each HRV burst while the sensor settles. 0 keeps the default of 10, and `health_store_hrv_settle_gaps` gives the count in use.
- Added `uv_band` in `weather/uv_band.h`, which gives the WHO risk band a UV index falls in, with `uv_band_name` and `uv_band_short_name` for its full and short names.
- Added `health_store_has_hr` and `HEALTH_HR_SENSOR`, which say whether the watch has a heart rate sensor, going by the platform.
- Added `fonts_load` and `fonts_swap` beside `fonts_register`, which load a font into a slot and swap a slot to a new one. Call `fonts_swap` only where the face rebuilds its layers straight after, since a `TextLayer` keeps the freed font.
- Added `readChoice` and `readFahrenheit` in `ts/pkjs/settings-store.ts`, which read a saved select or radio group, and the temperature unit, whether Clay saved it as text or as a number.
- `paf build` now loads the face's settings page before `pebble build` and writes `page/settings_page.h` into each sandbox, with the page's counts and defaults for the watch. The waf build stops on a header that does not match the sandbox, so build with `paf build` rather than `pebble build` in a sandbox.
- Added `SETTINGS_COUNT(KEY)`, `SETTINGS_COUNT_CHECKED(KEY, table_count)`, and `SETTINGS_DEFAULT(KEY)` in `settings_catalog.h`, the page's option count and default on a message key, for a face's own fields. `SETTINGS_COUNT_CHECKED` stops the build when the page's count differs from the face's table.
- Added `store_poll_start` and `store_poll_reconnect` to `io/stores/store_poll.h`. A face's own polling store calls `store_poll_start` from its init in place of `store_poll_set`, and `store_poll_reconnect` says whether it should ask again when the phone comes back.
- Added `KNOWN_WIND_UNIT(off)` and `SETTING_WIND_UNIT` for the wind speed unit, and `wind: {}` on `buildConfig` and `weatherSection` for its select, with `WIND_UNIT_OPTIONS` in `config-rows.ts` for a face's own weather section. Declare `WEATHER_WIND_UNIT` in `messageKeys` and build with `--clean`.
- Added `notIn` on a `visibleWhen` condition, the values that hide a row.
- Added `messageKeys` to `Feature`, the message keys a feature needs, which `paf build` adds to a face's own.
- Added `system_store_remove_link_listener` beside `system_store_add_link_listener`. A face's own store that listens for the link calls it from an init that starts the store with `live` false.

#### Changed

- **Breaking:** The build now refuses a `projectType` in a face's appinfo other than `plugin` or `native`. Set it to one of those, or take it out.
- **Breaking:** `SettingsSchema.min_versioned_size` is now `first_size`, set with `SETTINGS_BLOB`. Replace a schema's `.blob`, `.blob_size`, and `.min_versioned_size` lines with `SETTINGS_BLOB(s_settings, 25)`. The number is the struct's size in bytes in the blob's first release, written as one plain number. `docs/how/settings-on-the-watch.md` covers finding it.
- **Breaking:** `KNOWN_THEME(off, table_count)` and `KNOWN_HEADER_FONT(off, table_count)` now clamp to the count on the settings page, and stop the build when it differs from the face's own table. Pass the size of that table, such as `THEME_COUNT`. Delete the count argument from `KNOWN_STEPS_MODE`, `KNOWN_DISTANCE_UNIT`, `KNOWN_TIME_FORMAT`, `KNOWN_BLUETOOTH_VIBE_CONNECT`, `KNOWN_BLUETOOTH_VIBE_DISCONNECT`, `KNOWN_HOURLY_VIBE`, and `KNOWN_BATTERY_DISPLAY`.
- **Breaking:** `health_store_set_hrv_rules` now takes the settle count as its third argument, after `walk_steps`. Pass `0` there for the default of 10 gaps.
- **Breaking:** Every settings page now registers a `pafPageStyle` component, so a face cannot register one of that name. Its style repeats Clay's own row padding at `.section > .component.component-X`, so a face rule that sets that padding at Clay's weight, such as `.section .component-select`, now loses. Write it at `.section > .component.component-select` or higher. A face component that borrows one of Clay's row classes, such as `component-button`, now takes Clay's padding for that row on every page.
- **Breaking:** A face's `customClay` now runs after the framework's own page code rather than replacing it. Drop the code that shows and hides `visibleWhen` rows from a `customClay`, or drop `visibleWhen` from those rows to keep its own rules.
- **Breaking:** The settings page's own classes now start with `pf-`. `.theme-preview` is now `.pf-theme`, `.tp-*` is `.pf-theme-*`, `.gl-store` is `.pf-hidden-store`, and `.loc-*` is `.pf-loc-*`. Rename them in the face's page styles and code, since a missed rename still builds and passes every check. A `storeClass` the face passes keeps its name.
- **Breaking:** `weather_store_cond` now returns an empty string for a reading with no condition, where it returned `--`. Check for an empty string in place of `--`.
- **Breaking:** Add `SETTINGS_FRESH` to `messageKeys` beside `SETTINGS_REQUEST` and build with `--clean`. The watch uses it to tell the phone it lost its settings, so the phone puts the wearer's settings back after a reinstall. The build refuses either key without the other. A face with no settings of its own can leave both out. The build adds both for a face that keeps a plugin source choice.
- **Breaking:** Pass the `weather` feature beside any weather extra, forecast, or air key, such as `WEATHER_HUMIDITY` or `WEATHER_FORECAST_DAILY`, or take those keys out of `messageKeys`, and build with `--clean`. The build now refuses them without the four base weather keys, and stops on a key group declared in part, such as `LOCATION_LATITUDE` without `LOCATION_LONGITUDE`.
- **Breaking:** `KNOWN_DATE_FORMAT(off)` no longer takes a default. Delete the second argument. Every `KNOWN_*` entry now takes its default from the settings page, so set the page's default to the one a fresh watch should show.
- **Breaking:** `paf build` now stops on a settings page default the watch would get wrong, such as one that is not among its options, and on an option past the count the watch holds for a shared setting, naming the face and the key. Change the page's default to one the watch can hold, and take such an option off the page.
- **Breaking:** `paf build` now stops on a page control whose `messageKey` the appinfo does not declare, a `_REQUEST` key no feature answers, and a `customClay` not written with the `function` keyword. Declare the key or take the control off the page, pass the feature that answers the request or take its key out, and write `customClay` as `function customClay() { ... }`.
- **Breaking:** `paf build` now stops when the face's own `WEATHER_PROVIDER` or `CALENDAR_SOURCE` picker does not offer, or does not open on, the default it writes from `providers`. Offer the provider in the picker, or list the one it opens on first in `providers`.
- **Breaking:** `paf build` now adds the message keys a face's features and plugin defines need, and fills in `sdkVersion`, `enableMultiJS`, and the `location` and `configurable` capabilities. Delete them from the face's appinfo and build with `--clean` once. A key the face still lists keeps its place. `build-manifests.ts` now takes only `--targets <face>`.
- The phone now sends the watch its settings when the settle at launch rewrites a saved provider the face no longer lists, so a later restore from the watch brings back the settled provider.
- **Breaking:** Only a store's init now decides whether it is live, so a store started with `live` false stays seeded through every reconfigure. Pass `live = true` at init for any store that has to start later, with `poll_min` 0 for a polling store, or with `minute_tick`, `beats`, and `hourly` all false for a clock, so it waits for the reconfigure.
- The provider pickers on the settings page now offer only the providers a face lists. A picker left with one provider is dropped, and a plugin only kind loses its picker and its custom rows. A saved provider the face no longer offers is rewritten to the default at launch. When a face moves weather or the calendar to `["plugin"]`, say so under Notes in its own changelog, since that deletes the wearer's saved city and API key, or the iCal link.
- The location search's notes now take their colours from `--pf-note-accent`, as the plugin notes do.
- `system_store_add_link_listener` now also exists on a face that declares `WEATHER_REQUEST`, `STOCK_REQUEST`, or `CALENDAR_REQUEST`, and its list keeps one slot spare for a listener of the face's own.
- The framework now registers `hiddenStoreComponent` for a page that holds a `hiddenStore` row, so a face can drop it from `components`.
- A page from `buildConfig`, `weatherSection`, or `stocksSection` with weather or stocks now carries the framework's show and hide code, `dependentVisibility`, for its API key row's `visibleWhen`.
- `createClay` and `prepareSettingsPage` now add Clay's own `input` or `select` style to a page with a location search or theme picker and no text box or dropdown of its own, unless the face passes its own. A face rule on those fields lighter than Clay's own rules now loses.

#### Removed

- **Breaking:** Removed `serializeValueAs` from `ClayConfigItem`. Delete it from any select, radio group, or input. The watch reads a choice sent as text or as a number.

#### Fixed

- Fixed a weather, stock, calendar, location, or system store seeded with `live` false after a live start showing real readings over its seed, as in a screenshot build.
- `time_store_reconfigure` now does nothing when the new `TimeConfig` runs the same tickers, so a settings save no longer runs an extra tick and repaint. `TimeConfig` now lives in `clock/time_config.h`, which `time_store.h` still brings in.

### Plugin Changes

#### Added

- **Dev Plugin:** Added `--plugins=<file>` and `--out=<file>` to `clay-preview`, to open the page on a phone with the plugins the file lists and to write the page to another file.

#### Changed

- **Dev Plugin:** **Breaking:** Dev mode is now a build flag. Build with `paf build <face> --dev`, and commit the harness in a `paf.dev.config.json` beside the unit's `paf.config.json`, such as `{ "walk": "themes", "clock": "08:00" }`. The unit still lists `"dev": {}`. Delete any `DEV_MODE`, `DEV_TIME_HOUR`, `DEV_TIME_MIN`, or `DEV_TAP_WALK_<NAME>` a face defines itself, with any `dev/dev_walk.h` include or walk mode macro of its own, and include the plugin's `dev/dev_hooks.h` in place of a face's own `dev_seed_stores`, `dev_start`, `dev_stop`, or `dev_force_time` declarations.
- **Dev Plugin:** `dev_walk_seed_stores` now also starts the stock, calendar, phone battery, and now playing stores seeded and empty on a face that declares `STOCK_STRIP`, `CALENDAR_STRIP`, the phone battery keys, or the now playing keys. A face that seeds one of those stores itself calls that store's init after `dev_walk_seed_stores`. Its weather seed now follows the wearer's temperature unit.

### Wearer-Visible Changes

#### Changed

- The weather, stocks, and calendar now catch up as soon as the phone comes back after being away, rather than at the next scheduled refresh. The stores do it themselves, so a face that asks for these readings from its own `system_store_on_reconnect` callback can delete that code.
- The settings page's opening line now mentions the weather when the page has a Weather section and the face has no opening line of its own. `buildConfig` picks the line.

#### Fixed

- Fixed the settings page showing an API Key box under Open-Meteo and Yahoo, which need no key. The key rows from `weatherSection` and `stocksSection` now hide for those providers.
- Fixed a setting picked from a dropdown doing nothing on the watch when the watch keeps it as an on or off switch. The watch now takes a toggle sent as the text `"0"` or `"1"`. `settings_apply_inbox` reads it through `tuple_number_or` in `c/pebble/io/tuple_read.h`.
- Fixed the location and time zone searches finding nothing on Android with plugins on when the face has no built-in weather. `usesPermissions` now lists `open-meteo.com` for a `CLOCK_TIMEZONE_` key, and for `LOCATION_NAME` unless `providers.weather` is `["plugin"]`, which gets a warning instead.
- Fixed the stock strip keeping another source's quotes until the next day after a settings restore changed the stock source. The stock cache now starts fresh when the provider changes.
- Fixed the settings page showing extra space under and beside its controls in the Pebble Android app with plugins on.
- Fixed the location search showing as a plain white box, and the theme picker as a bare dropdown, on a settings page with no other text box or dropdown.

## [5.0.0] - 2026-11-05

### Framework Changes

#### Added

- Each target's `package.json` now carries `usesPermissions`, worked out from the face's message keys. `WEATHER_REQUEST` adds `Location` and the weather providers' sites. `STOCK_STRIP` adds the stock providers' sites, and `CALENDAR_STRIP` asks for any site, since a feed can live anywhere. SDK 4.42.0 and later build every pbw as `manifestVersion` 2, and the Pebble app then holds the phone code to this list whenever the wearer has plugins on. A face that fetches from a site of its own lists it in its appinfo's `usesPermissions`, and its sites join the generated `Internet` entry.
- Added heart rate variability to the health store. Set `"HEALTH_HRV": 1` in the appinfo's `defines` and give `HealthConfig` an `hrv_period_sec`, and `health_store_hrv_ms` and `readout_hrv` give the reading as RMSSD in ms. Each burst holds the sensor on until its run of beats fills. Only the Pebble Time 2 reports beat gaps, so elsewhere `health_store_hrv_sampling` is false and the reading stays at none. Without the define the getters answer none and the face carries none of the code.
- Added still, busy, and walking to each HRV burst. Steps through the burst decide walking, from `hrv_walk_steps`, and the accelerometer's movement score splits still from busy, from `hrv_still_mg`. `hrv_count` takes an `HrvCount` for which bursts become the reading, and `health_store_set_hrv_rules` changes all of these when a setting does. The store reads the accelerometer's data service while a burst is held, so a face that reads that service itself cannot use HRV.
- Added the HRV log. `health_store_hrv_log` gives the latest 24 readings with what the wearer was doing, today by the hour, and the night's average, read with the functions in `health/hrv_log.h`. Give `HealthConfig` an `hrv_persist_key` to keep it across launches. `health_store_hrv_recent`, `health_store_hrv_live`, `health_store_hrv_still_mg`, and `health_store_hrv_walk_steps` give a tuning panel each burst's numbers and the limits in use.
- Added `health_store_deinit`. Call it from the face's deinit. With HRV on it stops the request for beat gaps, which the watch otherwise keeps going for an hour after the face closes.
- Added `HEALTH_HR_DAY`, a health store part named as `.hr_day = HEALTH_HR_DAY`. The store keeps today's heart rate by the hour, filled from the watch's minute log at launch and from each reading after, and `health_store_hr_day` hands it back to read with `hr_day_hour_avg` and `hr_day_stats` from `health/hr_day.h`. `HealthSeed.hr_day` pins a day for screenshots.
- Added `subheading` in `ts/pkjs/config-rows.ts`, a smaller heading for a group of rows inside a section, and `size` on `ClayConfigItem` for a heading row.

#### Changed

- **Breaking:** The framework now needs SDK 4.44 or later, and a build on an older SDK stops at configure. 4.44 is the first SDK `pebble sdk install` offers that builds `manifestVersion` 2. `src/toolchain.json` records SDK 4.44 and pebble-tool 5.1.2 for `setup-pebble` and `paf doctor`. Run `pebble sdk install 4.44`, or `pebble sdk activate 4.44` when it is already installed. Then run `uv tool install --force pebble-tool==5.1.2` and rebuild with `--clean`. SDK 4.44 stamps its apps with SDK version 5.110, and a watch turns away an app stamped newer than its own firmware, so a face built with it needs watch firmware 4.44.3 or later. On older firmware the watch lists the face as incompatible until it updates.
- **Breaking:** `health_store_hr_history` now returns `const uint8_t *`, the same as `health_store_step_hourly`, since only the store writes its heart rate window. Hold what it returns as a `const uint8_t *`.
- **Breaking:** `HealthConfig.hr_history` and `step_history` now take a part rather than a bool. Pass `.hr_history = HEALTH_HR_HISTORY` and `.step_history = HEALTH_STEP_HISTORY` for the charts the face shows. A face that leaves one out no longer carries its code or its buffer, and a `HealthSeed` curve for a part the face does not name is not taken.
- **Breaking:** `copy_bounded`, `cstring_is_clean`, and `cstring_setting_is_clean` are now declared in `text/cstring_fit.h` rather than `text/number_format.h`, beside the other helpers for text in a fixed buffer. A face calling one includes `text/cstring_fit.h`.
- `report-memory` now reads the full 24-bit static size from a header at version `0x10.0x01`, and `render-memory` measures each row against its own platform's limits from the SDK. Emery and gabbro rows are measured against 128 KB for both the app image and the static size, where they were held to 64 KB. The older platforms stay at 64 KB, and aplite's static size is measured against its 24 KB.

#### Removed

- **Breaking:** Removed `WeatherOpts.place` and the WeatherAPI provider's place-name lookup. Pass `coords` to a provider called directly, since WeatherAPI given only a place now answers No Location. The weather feature always passes `coords`, so a face using it needs no change.
- **Breaking:** Removed `labelShort` from `ConditionEntry` and `ConditionFallback`. Nothing read it, since the watch's `wx_label_short` shows the token itself. Take it out of a face's own condition rows.
- **Breaking:** Removed `layout/layout_role.h` with `layout_role_pick`, `LayoutRole`, and the `LAYOUT_ROLE_*` constants. Include `role/role.h` and call `role_pick`, which takes the same arguments. `LayoutRole` becomes `Role`, and `LAYOUT_ROLE_DAY` becomes `ROLE_DAY`, and likewise for `NIGHT`, `QUIET`, and `COUNT`.
- **Breaking:** Removed the limit names with `MAX` in the middle. In C, use `ENGINE_SLOTS_MAX` for `ENGINE_MAX_SLOTS`, `STOCK_SLOTS_MAX` for `STOCK_MAX_SLOTS`, and `CALENDAR_SLOTS_MAX` for `CALENDAR_MAX_SLOTS`. In TypeScript, `WIRE_CAPS.FORECAST_MAX_COLS`, `WIRE_CAPS.STOCK_MAX_SLOTS`, and `WIRE_CAPS.CALENDAR_MAX_SLOTS` become `FORECAST_COLS_MAX`, `STOCK_SLOTS_MAX`, and `CALENDAR_SLOTS_MAX`, and the wire module's default export drops `STOCK_MAX_SLOTS`. A face that still defines `ENGINE_MAX_SLOTS`, in its appinfo's `defines` or in its own C, stops the build with a message naming `ENGINE_SLOTS_MAX`.
- The face actions no longer point out an appinfo still in `config/`, where framework 3 kept it. A face they cannot find now stops with only its name.

#### Fixed

- Fixed a health store started again with `live` false still taking health events. The next heart rate or movement event replaced its seed with a live reading, so a face switching to its screenshot fixture could show real numbers. `health_store_init` now unsubscribes when it goes from live to seeded, and the first read of the hourly steps queued by a live start no longer lands on the seed.

### Plugin Changes

#### Removed

- **Icons Plugin:** **Breaking:** Removed the `wi`, `ux`, and `sr` keys at the start of an icon's `svg` in `resources/icons.json`. Every name is now read as a path from the sources folder. Write the folder in place of the key, so `wi/wi-day-sunny` becomes `weather-icons/svg/wi-day-sunny`, `ux/` becomes `uxwing/`, and `sr/` becomes `svgrepo/`. A name left on a key reads as a missing SVG, so the icon keeps its PNG with a warning, and a run where every SVG is missing stops.

## [4.6.0] - 2026-10-16

### Framework Changes

#### Added

- A `themePreview` config item takes an optional `previewsByKey`, the `messageKey` of another control on the page. Its `previews` then nest, keyed first by that control's value and then by the option's value, so the shots drawn under the picker follow a second choice on the page such as a scene or a mode. One picker still owns `APPEARANCE_THEME`, so the value saves the usual way. The named control is read once the page is built, and the preview redraws whenever it changes.

## [4.5.0] - 2026-10-15

### Framework Changes

#### Changed

- The theme picker can show a different preview per platform, so a face built for more than one watch shows each watch its own shots. A `theme-previews.json` value can now be a map keyed by platform, `{ "emery": <path|list>, "gabbro": <path|list> }`, as well as the path or list it already took. `paf gen <face> theme-previews` writes the map through to `theme-previews.g.js`, and the `themePreview` component reads the watch the settings page was opened from and draws that platform's shots. A platform name has to be one Pebble builds for, so a typo stops the generator. A flat value is unchanged, and a theme whose map leaves out the watch in hand falls back to any shots the map carries. A shot a map names for a round watch is masked to the circle the screen shows, since a round watch's screenshot is a square framebuffer with the corners outside the circle. A flat value names no platform, so it is left square.

### Wearer-Visible Changes

#### Changed

- A theme preview picture is now kept crisp only when it is drawn larger than its own pixels, and smoothed when a higher-resolution shot is shrunk to fit the picker, so a watch's small text no longer looks rough in the settings page.

## [4.4.1] - 2026-10-14

### Framework Changes

#### Fixed

- Fixed the phone-side script dying in the emulator on every weather fetch, every settings send with a timezone field, and every stock poll. The emulator's JavaScript runtime has no locale data, and building an `Intl.DateTimeFormat` there runs the process out of memory rather than throwing, which no try/catch can stop. `timezone.ts` now asks `Intl.DateTimeFormat.supportedLocalesOf` first and answers null for every zone when nothing comes back, so weather is asked in the location's own zone and moved onto the phone's clock, a timezone field sends its saved offset, and the stock schedule reads the market as shut. Real phones have the locale data and are unaffected.

## [4.4.0] - 2026-10-14

### Framework Changes

#### Added

- Added a theme picker that shows a picture of each theme. Pass `previews` to the `theme` section of `buildConfig`, a map from a theme's option value to a list of data URLs. The picker then keeps the dropdown and draws the chosen theme's pictures under it, a theme with a day and a night shot getting both side by side. It still saves under `APPEARANCE_THEME` exactly as the plain select. The `themePreview` component is registered only when a page holds one, so a face without previews is unchanged.
- Added `role_pick` and the `Role` enum in `role/role.h`, for a face that shows a different look by day, after dark, and during Quiet Time. It takes each trigger as a pair, whether it is firing and whether a look is assigned to it, and returns `ROLE_DAY`, `ROLE_NIGHT`, or `ROLE_QUIET`, with Quiet Time winning over night and a trigger with nothing assigned falling through to the next. It is host-tested and touches no SDK.
- Added `rotate_index` in `clock/rotate.h`, which picks which of a set is up now on a timed rotation. Pass it the clock's `tm_year`, `tm_yday`, `tm_hour`, and `tm_min`, how many minutes each one is shown for, and how many there are, and it returns the index, worked out from the time rather than a saved counter so it survives a restart. It holds steady through a slot and steps by one on each boundary, except at a non-leap new year, which it counts as a 366-day year so the one boundary there jumps by more than a step.
- Added `visibleWhen` on a Clay config item, which shows it only while another control holds one of the given values. Pass one condition `{ key, in }` or a list that all have to hold, with `key` the controlling item's messageKey and `in` the values that reveal the row (a toggle's are `true`/`false`). A page that declares any gets the framework's show and hide as its custom function, so a row that does nothing under the current choice is off the page rather than sitting there looking live. A face that passes its own `customClay` owns the page and wires the showing itself.

#### Deprecated

- Deprecated `layout_role_pick`, `LayoutRole`, and the `LAYOUT_ROLE_*` constants in `layout/layout_role.h`. They are now thin aliases for `role_pick`, `Role`, and the `ROLE_*` constants in `role/role.h`, which do the same job for any face rather than only a layout one. The old names still work and go at the next major release. Move to `role_pick` and `Role` when convenient.

### Plugin Changes

#### Added

- **Thumbnails Plugin:** Added a `theme-previews` generator and check to the `thumbnails` plugin. A face lists the plugin and keeps a `resources/theme-previews.json`, which maps each theme's value to a picture path or a list of paths relative to the face folder. `paf gen <face> theme-previews` base64-encodes them into `src/pkjs/clay/theme-previews.g.js`, which the face's `config.ts` imports and passes as `theme.previews`. `paf check` fails when the committed file is stale or a path is missing or is not a PNG.

#### Changed

- **Thumbnails Plugin:** The `thumbnails` plugin now offers two generators, `thumbnails` for the layout builder's panel pictures and `theme-previews` for the theme picker. A face lists the plugin for either.

## [4.3.0] - 2026-10-11

### Framework Changes

#### Added

- Added `vibe_hourly` in `vibe.h` for an hourly buzz. Call `vibe_hourly(time_store_tm(), choice)` from the face's time callback on every tick. It buzzes each real hour once however many tickers land in minute 0, including the hour the clocks repeat when they fall back. Its first call after launch only remembers the hour, so a face opened in minute 0 does not buzz an hour that already buzzed. The decision is `hour_latch.h` in the core.

## [4.2.0] - 2026-10-11

### Framework Changes

#### Added

- Added `hourly` to `TimeConfig`. With `minute_tick` off, the time store subscribes to the SDK's hour tick, so a face wakes at the top of each hour without the minute tick. Set it on a .beats clock that buzzes on the hour. The .beats timer alone lands in minute 0 of only two hours in three in a time zone a half hour or 45 minutes off UTC, and the minute tick would wake the watch sixty times an hour for one buzz.

## [4.1.0] - 2026-10-11

### Framework Changes

#### Added

- Added `KNOWN_HEADER_FONT(off, count)` to `settings_catalog.h` for `SETTING_HEADER_FONT`, with `count` the size of the face's own header font table.
- Added `defines` to the appinfo, for C defines a face sets for its own build, such as `"defines": { "ENGINE_SLOTS_MAX": 12 }`. The build passes each one as a `-D` flag. `ENGINE_SLOTS_MAX`, `FONT_SLOTS_MAX`, and `ICON_CACHE_MAX` can each be raised this way, up to 254 for the slots and 255 for the fonts and the icon cache, and a value outside that stops the build. A name that is not a macro name, a value that is not a whole number, and a name the build sets itself, a `HAS_` switch or `BUILD_WATCHAPP`, stop the build with a message naming the face.
- Added `SETTINGS_BLOB_SIZE` in `settings.h`, which gives a settings struct's size for a schema's `blob_size` and stops the build when the struct is over the 256 bytes one persist key holds. The watch saves only the first 256 bytes of a longer struct, so the fields past that come back as their defaults on every launch. Write `.blob_size = SETTINGS_BLOB_SIZE(s_settings)` in place of `sizeof(s_settings)` to catch it at build time.

#### Changed

- `beats_has_token` and `beats_expand_token` find the .beats token with `strncmp`, which the firmware exports, rather than `strstr`, which it does not. A face that references the date readout no longer links about 1.4 KB of newlib for it.
- `setup-pebble` now warns when a `node-version` it ignores differs from the Node the face's framework records, the same as for the SDK and pebble-tool, and when the Node on the path before it, normally the one `paf sync` installed the unit under, is a different major from the one the build runs on. Its `node-version` input now defaults to empty, which takes 24 when there is no face.

#### Deprecated

- Deprecated `WeatherOpts.place` and the WeatherAPI place-name lookup it feeds. The weather feature always passes `coords`, so nothing sets it. It goes at the next major release. Pass `coords` to a provider called directly.
- Deprecated `labelShort` on `ConditionEntry` and `ConditionFallback`. Nothing reads it, since the watch's `wx_label_short` shows the token itself, so it is now optional and the framework's rows leave it out. It goes at the next major release.
- Deprecated the limits named with `MAX` in the middle, for names that end in `MAX` like `FONT_SLOTS_MAX` and `ICON_CACHE_MAX`. In C, `ENGINE_MAX_SLOTS` is now `ENGINE_SLOTS_MAX`. In C and in `WIRE_CAPS`, `STOCK_MAX_SLOTS` is now `STOCK_SLOTS_MAX` and `CALENDAR_MAX_SLOTS` is `CALENDAR_SLOTS_MAX`. `WIRE_CAPS.FORECAST_MAX_COLS` is `WIRE_CAPS.FORECAST_COLS_MAX`, and the wire module's default export carries `STOCK_SLOTS_MAX` beside the deprecated `STOCK_MAX_SLOTS`. The old names still work, including `ENGINE_MAX_SLOTS` in a face's `defines`, and go at the next major release. A face that sets both engine names has to set them to the same value. Move to the new names when convenient.

#### Fixed

- Fixed a settings struct that could not be saved whole going unnoticed. `settings_init` now logs an error naming the key for a struct over 256 bytes, and `settings_save` logs one when a struct is not written whole, which also happens when the app's persist storage is full. A failed save is not tried again.
- Fixed a text slot with a `zone` and no `text` function crashing the watch on its first repaint. The slot now stays empty, the same as a draw slot with no `draw`.

### Plugin Changes

#### Changed

- **Icons Plugin:** The icons plugin's check, which `paf check` runs, now also fails when a committed icon PNG is missing, is not a PNG, or is not the size `resources/icons.json` asks for. A size changed in `icons.json` without a `paf gen <face> icons` no longer passes and ships the old icon. It reads the size from each PNG's header, so it still needs no sources folder. Its line in the output is now `icons:` rather than `icon media:`.
- **Dev Plugin:** The `dev` plugin's `clay-preview` now stops on an argument it does not know and names it, rather than ignoring it. So `--settings saved.json`, with a space in place of the `=`, no longer previews a fresh install. `-h` and `--help` print the usage, which now lists `--settings=<file>`.
- **Icons Plugin:** The icons generator now reads an icon's `svg` in `resources/icons.json` as a path from the `sources` folder, without the `.svg`, so `status/bluetooth-on` reads `status/bluetooth-on.svg`. The SVGs can sit in any folder under `sources`, at any depth, and a name that leads outside `sources` stops the run. The run stops when `sources` holds none of the SVGs a run's icons read, rather than none of the three fixed sets. So `paf gen <face> icons` on a face whose SVGs are all missing now stops, where it kept every PNG with a warning each.

#### Deprecated

- **Icons Plugin:** Deprecated the `wi`, `ux`, and `sr` keys at the start of an icon's `svg`. They still read from `weather-icons/svg/`, `uxwing/`, and `svgrepo/`, and `paf gen <face> icons` warns once for each key a face uses. Write the folder in place of the key, so `wi/wi-day-sunny` becomes `weather-icons/svg/wi-day-sunny`. The keys go at the next major release. A name whose SVG is there as written, such as `ux/thermometer-icon` with a real `ux/` folder holding it, reads from there instead.

#### Fixed

- **Frame Plugin:** Fixed a `url()` in a theme's `frame/css/theme_<name>.css` breaking in `paf gen <face> background`. The bake inlined the sheet, so the address resolved from `frame/` rather than `frame/css/`. The sheet is now added as a link, the same as a browser loads it.
- **Icons Plugin:** Fixed `paf gen <face> icons` stopping on an SVG whose root sets its own `stroke` but no `fill`. Making it white gave the root a second `stroke`, which sharp refuses. A root now gets only the white attributes it does not already set, as an attribute or in its `style`, and gets a white `color` so a glyph drawn with `currentColor` comes out white rather than black. A black `color`, and a black colour inside a `style`, is now whitened like a black `fill` or `stroke`.
- **Thumbnails Plugin:** Fixed `paf check` and `paf gen <face> thumbnails` saying a thumbnail PNG names no module when the module exists and only its size is not one the face lists in `thumbnailSizes`. The line now names the size and the sizes the face lists, a PNG named for a module with no size after it gets a line of its own, and neither is also reported as a module with no thumbnail. A `thumbnailSizes` entry that is empty or holds a dash now stops the run, since no thumbnail's name can carry it.
- **Dev Plugin:** Fixed `clay-preview` showing a working settings page for a face that leaves a component out of `startPebbleApp`, where the phone stops with "The component: X is not registered" and the page never opens. The preview now loads the face's `src/pkjs/index.ts` and takes the page, the components, and `customClay` from what it hands `startPebbleApp`, and registers only those and the location component, as the phone does. A face with no `src/pkjs/index.ts`, or one whose `index.ts` never calls `startPebbleApp`, stops the preview.

### Wearer-Visible Changes

#### Fixed

- Fixed the tide reaching high water for only 4 minutes of each cycle while it sat at low water for 41, and the water jumping two points at a time. The level now holds at 100 for 30 minutes and at 0 for 31, each centred on the turn, and moves at most one point a minute. The fix is in `tide_level`.
- Fixed a watch that was factory reset or reinstalled staying on the face's defaults until the wearer pressed Save, and the watch's own weather, stock, and calendar requests going unanswered, on a real phone. The Pebble phone app keys a watch message by name, and `startPebbleApp` read it by number, so it missed every message from the watch. Each message now gets the number for every key the face declares before the restore or any feature's `message` hook reads it.
- Fixed a reset watch's settings not coming back when the face had not opened AppMessage yet as the phone's code started. The settings request sent on `ready` was lost. PebbleOS turns away a message that lands before the face's `init` opens AppMessage. The send queue's three tries ran out before a face that opens it late was listening, and that was the only request of the session. A request the watch turns away now goes again a second later, up to 8 more times, and stops as soon as the watch takes one. A repeat of the watch's reply is ignored, so a reply that arrives twice restores or seeds once.
- Fixed a second clock whose zone had changed its clocks since the last launch staying on the old hour until the next background tick, when the face had not opened AppMessage yet. The second clocks pushed on `ready` were lost. The zones now go again when the watch's settings reply lands, since the reply proves the face is listening. A push still waiting in the queue is not queued twice.
- Fixed the settings page saying Fallback to Manual Location also covers GPS being turned off. With Enable Phone GPS off the manual city is always used, and the toggle only decides what happens when GPS is on but cannot find the phone. Its description in `config-builder.ts` now says so.

## [4.0.0] - 2026-10-02

### Framework Changes

#### Added

- Added a `paf` key to the framework's `package.json` and to each plugin's, naming the build, its generators, what a face has to hold for each to apply, the checks it adds to `paf check`, the tools `paf tool <face> <name>` runs, and the scripts `paf lint` and `paf format` run. For a path under `src/pkjs/`, a family face's core counts too, at the matching folder under `core/pkjs/`. `paf build`, `paf gen`, `paf check`, `paf tool`, `paf lint`, and `paf format` read them, so a face's `package.json` no longer needs scripts that point into the framework. A face's own generators go under `gen` in its `paf.config.json`, each naming its script and the generator it runs after.
- Added `tools/build.ts`, which builds a face's `.pbw` with the same arguments and steps as `build.sh`, under Node like the framework's other tools.
- Added `io/appmessage/appmessage_features.h`, which defines `APPMESSAGE_HAS_WEATHER` and `APPMESSAGE_HAS_LOCATION` from the face's message keys. A face's own C can read them in place of testing the `HAS_MESSAGE_KEY_*` defines itself.
- Added `isMainScript` in `tools/shared/entry.ts`, which a tool calls as `if (isMainScript(import.meta))` to run only when started as the script. A face's own tools can use it in place of reading `import.meta.main`.
- Added `tools/clay-components/check-components.ts`, `plugins/icons/check-icons.ts`, and `plugins/thumbnails/check-thumbnails.ts`, which `paf check` runs to find a face's committed Clay components, icon media, and thumbnails that are out of date. Each checks every face on its own, so one broken face is reported without hiding the rest, and a check that finds no faces to look at fails rather than passing.
- Added `tsconfig.spec.json` and `tsconfig.tools.json`, which hold the compiler options for a face's specs and for its tools and configs that run under Node. A face's own spec and tools tsconfigs extend them from `paf/` and set their own `include` and `exclude`. The spec one brings in `ts/pkjs/pebble.d.ts` through its `files`, so a face's spec tsconfig no longer lists it and sets no `files` of its own.
- **Breaking:** Added `ts/generated.d.ts`, which types every `*.g` module, whether a framework generator or the unit's own wrote it. The pkjs build takes it in from `paf/ts/`, and so does a face tsconfig that includes `paf/ts/**/*.d.ts`. Delete the face's own `declare module '*.g'`, since two copies clash and stop the build.

#### Changed

- The framework now runs under Node 22.18 or newer on Node 22, as well as 24.2 or newer. Its `engines` reads `^22.18.0 || >=24.2.0`, which is every Node with `import.meta.main`. A face's CI still installs Node 24, which `setup-pebble` reads from `toolchain.json`.
- **Breaking:** This version needs `paf 2.0.0`, which renames a unit's `paf.json` to `paf.config.json` and adds the unit's plugin list to it. Everything a face gets now lives under `src/` in the framework repo, and `paf 2.0.0` copies that folder into a unit, leaving out the specs, their fixtures, and any plugin the unit does not list.
- **Breaking:** A unit's framework folder is `paf/` rather than `lib/`. Change every import from `lib/` to `paf/`, the `extends` and globs in each tsconfig, the `workspaces` entry to `paf` and `paf/plugins/*`, and anything that runs a tool under `lib/`. The `.gitignore` lines for `lib/` and `lib.paf-*/` become `paf/` and `paf.paf-*/`. The face actions at this tag read the framework from `paf/`, so load them at `@v4.0.0` in the face's workflows. A unit still holding a `lib/` from `paf 1.0.0` is told so rather than told to sync again.
- **Breaking:** A face's appinfo is now `pebble.appinfo.json` at the face's own root rather than `config/pebble.appinfo.json`, and a face is a folder holding one, at the unit's root or beside a family's `core/`. Move each face's appinfo up a folder. The face actions at this tag name one still in `config/`. A unit whose root is a face is that one face, so a face folder beside a `core/` under it is no longer found. A unit's `config/` is left for its own tool configs, such as its tsconfigs and `vitest.config.ts`.
- **Breaking:** `tools/faces.ts`, `tools/paths.ts`, and `tools/files.ts` are now in `tools/shared/`, beside the new `checks.ts` and `tool-error.ts`. Point a face tool's imports there, as in `paf/tools/shared/faces.ts`.
- **Breaking:** The frame, icons, and thumbnails generators and the dev tools are now plugins, each in its own folder with its own `package.json`: `plugins/frame/`, `plugins/icons/`, `plugins/thumbnails/`, and `plugins/dev/`. List the ones a unit uses under `plugins` in `paf.config.json`. `paf gen <face> <kind>` runs a generator, so drop a face's `gen:frame`, `gen:icons`, `gen:thumbnails`, and `gen:clay` scripts. Each plugin's dependencies install with it, so a unit without `frame` no longer installs Playwright.
- **Breaking:** `module-thumbnails.g.js` and each generated Clay component now open with a header naming the `paf gen` command that makes them, rather than the generator's own file path, so the header stays the same wherever the generator lives. A face's committed copies read as stale until they are generated again.
- **Breaking:** A face that declares only one of `LOCATION_LATITUDE` and `LOCATION_LONGITUDE` now fails to build, with the missing key named. Declare both, or neither.
- **Breaking:** `resolveTargets` in `tools/manifest/build-manifests.ts` takes the face's name as its second argument, which its errors name. Pass it wherever a face's own tool calls it, or call the new `faceTargetNames(face)`, which reads the appinfo too.
- The waf build stops when two plugins have a `c/` folder of the same name, when a plugin has a `c/core` or `c/pebble` folder, when a plugin has a C source or header straight inside its `c/`, or when a plugin's C file has the same path as one of the face's own, the framework's, or the family core's. Other files straight inside a plugin's `c/` are skipped.
- `project/toolchain.json` is now `toolchain.json` at the top of the framework, and the `setup-pebble` action at this tag reads it there.
- **Breaking:** `config/tsconfig.pkjs.json` is now `tsconfig.pkjs.json` at the top of the framework. Point a unit tsconfig that extends it at `paf/tsconfig.pkjs.json`.

#### Removed

- **Breaking:** Removed the `files` list from `package.json`. `paf 1.0.0` reads that list to decide what ships, and without it copies the whole repo into `lib/`, with the framework one folder further down at `lib/src/`, where a unit does not build. Fill the unit with `paf 2.0.0`.
- **Breaking:** Removed the test and lint packages from what the framework installs. Its `package.json` now lists only what its tools need to run, as `dependencies`: `@rebble/clay`, `esbuild`, `ical.js`, and `typescript`. Playwright and `sharp` come with the plugins that use them. ESLint and Prettier come with the `code-style` plugin. List `vitest`, `jsdom`, `@types/node`, and anything else a face's own checks use in the face's own `devDependencies`. `ts/testing/` and `ts/clay/builder/ts/testing/` import `vitest`, so a face using those helpers needs it installed.
- **Breaking:** Removed `config/eslint.config.ts`, `config/vitest.config.ts`, `config/typedoc.json`, and the builder, tools, and spec tsconfigs in `config/` from what ships. They check the framework itself. List the `code-style` plugin for the lint. Give a face its own `vitest.config.ts`, list `vitest` and what it loads in its own `devDependencies`, and point its `test` script at it. A face spec that imports the calendar code adds the `./icaljs` alias to its Vitest config, using `icaljsBundle()` from `tools/shared/paths.ts`.
- **Breaking:** Removed `tools/typecheck.ts` from what ships. It now checks only the framework's own projects, and `paf typecheck` runs `tsc -p` on each tsconfig a unit holds outside `paf/`. Add a tsconfig for any builder, tools, or spec code the face wants checked, and give each its own `include` and `exclude`. A spec or tools one extends `paf/tsconfig.spec.json` or `paf/tsconfig.tools.json` for the compiler options it needs. One that extends `paf/tsconfig.json` without an `include` checks the framework's `ts/` rather than the face, and one without an `exclude` takes the framework's, which leaves the face's specs in.
- **Breaking:** Removed `tools/build-conditions.ts` from what ships. It writes headers into the framework's own `c/` tree, and those are committed in the framework, so a face never needs it. Drop the `build:conditions` script from a face's `package.json`.
- **Breaking:** Removed `build.sh`. Replace anything that runs `bash lib/build.sh <face>` with `paf build <face>`.
- **Breaking:** Removed `listFaces` from `tools/shared/faces.ts` and the `--faces` option of `tools/manifest/build-manifests.ts`. Use `listFaceNames` for either. Also removed the `builderDir`, `resolveIn`, `overlayPlugin`, `bundleInitialize`, `generateAll`, `indentBlock`, `buildTemplate`, and `buildStyle` exports of `tools/clay-components/generate-components.ts`, which only the generator itself uses.
- **Breaking:** Removed the framework's specs from a face's test run, including the ones that checked a face's committed Clay components, icon media, and thumbnails. Those checks are now scripts, so add `paf check` to a face repo's CI beside `paf test`, `paf lint`, and `paf typecheck`.

#### Fixed

- Fixed every framework tool exiting 0 having done nothing under a Node with no `import.meta.main`, which is 22 before 22.18, any 23, and 24 before 24.2. A generator reported success with nothing written, and `build.sh` stopped saying the unit had no faces. Each tool now stops with exit code 1 and names the Nodes that have it.

### Plugin Changes

#### Added

- **Code Style Plugin:** Added the `code-style` plugin, which holds the house ESLint style and the ESLint packages, with `jiti` so an editor's ESLint can load a `.ts` config. List it under `plugins` and `paf lint` lints the unit with it, so a unit needs no `eslint.config.ts`, no `lint` script, and no ESLint packages of its own. A unit that adds rules keeps a `config/eslint.config.ts` that spreads the default export of `paf/plugins/code-style/eslint.config.ts` and adds to it. One at the unit's root is read too, which is where an editor's ESLint looks, and the one in `config/` wins when a unit has both. `paf lint` prints which config it used. `paf format` runs Prettier over a unit's CSS, JSON, and YAML once the unit sets `"plugins": { "code-style": { "prettier": true } }`, and prints one line and passes until then. It never touches a generated file, `pebble.appinfo.json`, `package.json`, `package-lock.json`, `paf.config.json`, `resources/icons.json`, or a folder whose name starts with a dot other than `.github/`. A unit with no TypeScript passes `paf lint` with one line saying so.

#### Changed

- **Frame Plugin:** **Breaking:** `css/pebble-colors.css` is now part of the `frame` plugin, at `plugins/frame/css/pebble-colors.css`. Point each frame HTML's stylesheet link there.
- **Dev Plugin:** **Breaking:** The Clay preview and the tap walk are now part of the `dev` plugin, as `plugins/dev/clay-preview.ts` and `plugins/dev/tap-walk.ts`, and run as `paf tool <face> clay-preview` and `paf tool <face> tap-walk`. Drop the face's `dev:clay` script. The preview page lands at `paf/plugins/dev/clay-preview.html`. The tap walk takes the face as its first argument and walks whatever is on the emulator. `--install` puts the face's latest build there first rather than building one. Run `paf build <face>` before it. `--target` picks the build for a face that ships several targets, and is refused without `--install`.
- **Dev Plugin:** **Breaking:** The dev harness's C now comes with the `dev` plugin, at `plugins/dev/c/dev/`. The waf build stages each folder under a plugin's `c/` beside the framework's own C, so `#include "dev/dev_walk.h"` resolves as before. A face without the plugin still builds while its `DEV_MODE` is 0. List `dev` under `plugins` to turn `DEV_MODE` on.
- **Icons Plugin:** **Breaking:** The icons generator now reads its SVG folder from the `icons` plugin's `sources` setting in the unit's `paf.config.json`, relative to the unit, or from the `ICON_SOURCES` environment variable. It no longer reads `framework.iconSources` from the unit's `package.json`, so move the path to `"plugins": { "icons": { "sources": "<folder>" } }`.
- **Icons Plugin:** **Breaking:** `buildMedia`, `replaceMediaArray`, `resourceName`, `IconManifest`, and `IconSpec` are now exported from `plugins/icons/media.ts` rather than `plugins/icons/generate-icons.ts`. Import them from there.
- **Icons Plugin:** **Breaking:** `iconSourcesDir` in `plugins/icons/generate-icons.ts` takes the unit's parsed `paf.config.json`, typed `IconSourcesConfig`, in place of its `package.json` and `IconSourcesPkg`.
- **Dev Plugin:** The tap walk refuses a `--target` the face does not declare, and an `--out` outside the unit or holding files the walk did not write, since the folder is emptied first. It stops with the dev switch to check when the first tap changes nothing. A pebble step that fails stops the walk with pebble's own message and exit code. A step still running after 30 seconds stops it too, or after 3 minutes for the install or the first screenshot, either of which may boot the emulator, so a stuck emulator cannot hang the walk.
- **Dev Plugin:** The dev harness now fills the weather and location stores only for a face that declares their keys, and sets them up empty otherwise, so a face without weather no longer boots the harness with a reading it cannot show.
- **Code Style Plugin:** **Breaking:** The house ESLint style now wants a blank line before and after every block, and after a run of `const` or `let` declarations. Run `paf lint --fix` to add them.
- **Frame Plugin:** **Breaking:** The `frame` plugin's generator is now `background`, named after what it writes like the other generators, and its script is `generate-background.ts`. Run `paf gen <face> background` wherever a script or a README runs `paf gen <face> frame`. The plugin, a face's `frame/` folder, and `frame/frame.config.json` keep their names.
- **Frame Plugin:** **Breaking:** The background generator takes its frame and theme as flags. Pass the frame as `--frame <name>`, since a frame named without the flag now stops the run. Pass `--theme <name>` or `--theme all` on a face with themes, which no longer bakes without one. Each flag takes a name or `all`, and `all` bakes every one the face has. `paf gen <face> all` passes `--frame all --theme all`.
- **Frame Plugin:** The background generator now stops on a frame or a theme the face does not have and names the ones it has. It also stops on a named theme for a face without themes, and on a frame page or a theme sheet called `all`. A face with themes bakes one frame, since a themed background is named after its theme alone, so `--frame all` stops on one with more. Only a frame with a page for a platform the face targets counts.

#### Removed

- **Dev Plugin:** **Breaking:** Removed `tools/dev/tap-walk.sh`. Replace anything that runs it with `paf tool <face> tap-walk`.

## [3.0.0] - 2026-09-27

### Framework Changes

#### Added

- Added `weather_reading_apply` and the `WeatherMessage` and `WeatherState` types in `core/weather/weather_reading.h`. They turn one weather message off the phone into the kept reading, and every missing value is converted there once.
- Added `StorePoll` with `store_poll_set` and `store_poll_turn` to `io/stores/store_poll.h`, the polling decisions the weather, stock, and calendar stores share. Each store keeps its own interval and its own first fetch.
- Added the settings page's sections as their own builders in `ts/pkjs/config-builder`: `appearanceSection`, `bluetoothSection`, `clockSection`, `healthSection`, `locationSection`, and `weatherSection`. Each takes the same options as `buildConfig`, which is now those builders in their usual order, so a face that needs its own sections in between can lay out its page from the ones it wants. `defaultDateOptions` and `beatsDateOptions` are named exports too.
- Added `ts/pkjs/config-rows` with `select`, `heading`, `toggle`, and `VIBE_OPTIONS`, the plain rows a hand-built settings page is made of.
- Added `ClayOption` to `ts/clay/types`, and `id` and `sunlight` to `ClayConfigItem`, so a face's own settings rows need no copy of the type.
- Added `readPlace` in `ts/pkjs/place`, which reads what a location field saved: the place as JSON, the place already parsed, or the `offset,label` an older time zone field kept. The weather fetch and a time zone field's send both read through it. `validCoord` moves there too, and `ts/weather/feature` still exports it.
- Added `watchSettings` to `ts/pkjs/settings-store`, which snapshots a list of settings as the settings page opens and reports whether any of them moved once it saves. Weather, stocks, and the calendar each refetch through it.
- Added `ts/pkjs/asks`, the rule weather, stocks, and the calendar share for who fetches between the watch and the phone. `askShouldFetch` folds a watch ask into a pending save refetch, `slowTickShouldFetch` skips a slow tick the watch already covered, and `refetchAfterSave` runs a forced refetch after the settings page saves. A face writing its own feature can use them with `createAsks`.
- Added `ts/pkjs/round`, the one-round-at-a-time rule weather, stocks, and the calendar share for a fetch that answers later. `startRound` drops an unforced start while a round runs and gives a forced one the round, `roundIsCurrent` and `finishRound` drop a late answer from a round that was taken over or already ended, and `shutOutRound` drops the running round's answer after a settings save. A face writing its own feature can use them with `createRound`. `StockState` extends its `RoundState`, and the weather feature's `WeatherState` is the same type.
- Added `requestJson`, `cacheBust`, `safeParse`, and the `RequestFn` type to `ts/pkjs/request`, the JSON layer the weather, stock, and calendar fetches share. `requestJson` hands every reply on with its error, so a provider can read a bodyless 401 or 429.
- Added `requests` to a feature's hooks, naming the watch requests it answers. The phone logs one warning when the watch sends a request no listed feature answers.
- Added `settings_mark_restored`, which clears `settings_was_fresh`. The transport calls it once a save or restore from the settings page has been saved.
- Added `tools/typecheck.ts`, which runs the four typecheck projects side by side and reports every one that fails. Point a face's `typecheck` script at `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lib/tools/typecheck.ts` to use it.
- Added `layout_parse_int` in `c/core/layout/layout_string.h`, which reads one layout field and gives -1 for a number past `LAYOUT_INT_MAX` rather than overflowing. A face that parses layout strings itself can call it in place of its own copy.
- Added `store_save_changed` and `store_restore_reading` in `io/stores/store_persist.h`, with `store_sum` and `STORE_READING_SIZE` in `io/stores/store_sum.h`, for a store that wants to skip writing a reading it already saved.
- Added `callback_list_add` and `callback_list_fire` in `c/core/io/callback_list.h`, a short fixed list of callbacks run in the order they were added.
- Added an optional `uuid` to each entry in an appinfo's `targets` map, which that target's manifest uses in place of the face's. Targets sharing the face's uuid replace each other on the watch and share the phone's saved settings. A target with its own installs beside them, with settings of its own.
- Added `zone_setting_is_set`, `zone_setting_offset`, and `zone_setting_label` in `c/core/clock/zone_setting.h`, which read a time zone setting as the phone sends it. An empty setting is no zone rather than UTC.
- Added `SETTINGS_REQUEST_FULL` and `SETTINGS_REQUEST_FRESH` to `WIRE_CAPS` and `wire_caps.g.h`, the two values a settings request carries.
- Added support for a family as the root of its own project, with its `core/` and faces at the top and the framework mounted inside it at `lib/`. `isFamilyRoot` in `tools/paths.ts` recognizes one, and `workspaceFor`, `findFaces`, and `familyCoreFor` find its faces and core. `familyNameFor` in `tools/faces.ts` gives the family's name, which the build puts in front of the family's headers. The name is the family's folder, or `"framework": { "family": "<name>" }` in its `package.json`. A family in a repo of its own sets it when the repo has another name, since CI checks the repo out under that name. A family's name cannot start with a dot or hold a quote, a slash, or a backslash, since it goes into the generated wscript and names a folder in the sandbox.
- Added `project/toolchain.json`, recording the Pebble SDK, the pebble-tool, and the Node major the framework is built and tested with. It carries a `format` number, and ships in the `files` list.
- Added `stocksSection` and `calendarSection` in `ts/pkjs/config-builder`, and the `stocks` and `calendar` options that put them on a `buildConfig` page. The stock section holds the data source, its API key, and the tickers, and the calendar section holds the private iCal link. Each takes `items` for a face's own controls under them, such as a refresh interval or reminders the face's watch reads.
- Added `store_poll_reconnect_due` in `c/pebble/io/stores/store_poll.h`, which says whether a reading is worth asking for again when the phone reconnects: one that never arrived, or one at least its own poll interval old. A face that keeps its own copy of the check can call this instead.
- Added a `files` list to the framework's `package.json`, naming what a face project needs from the framework. The C host specs, the docs site, the hooks, and all of `.github/` are left out, the face actions included. The TypeScript specs stay in, since the ones that check a face's generated files only run beside faces.

#### Changed

- The icon cache holds 24 icons rather than 64, which covers every icon the busiest layout draws at once and saves 800 bytes of watch memory. Icons nothing draws any more, such as past days' moon glyphs, are dropped rather than kept. The cap is the `ICON_CACHE_MAX` compile-time define. A face has no hook to raise it yet, since its sandbox wscript is generated, so one drawing more than 24 distinct icons in one redraw sees the oldest reloaded.
- `timeband_clip` now works out its minutes in 32-bit maths, so a face that clips spans onto a window no longer links libgcc's 64-bit division, about 750 bytes of watch binary.
- **Breaking:** A cleared time zone field now reaches the watch as an empty string, rather than being left out of the save, so clearing the picker no longer leaves the old zone on the watch while the phone shows none. Read the setting with `zone_setting_is_set` and show no zone when it is not set, or a cleared picker shows UTC with no name. Give the watch field an empty or no `default_str`, since the watch skips an empty save for a field with a real default, and the clear would never reach it.
- **Breaking:** A time zone picker is now a `locationsearch` item marked `timeZone: true`, rather than any key whose name contains `TIMEZONE` or `TIME_ZONE`. `buildConfig`'s `clock: { timeZone: true }` picker is marked already. A face that builds its own picker adds `timeZone: true` to the item, or the picker offers no zones and the watch gets the saved place rather than `offset,label`. `retimeSettings` now takes the settings page after the message keys.
- The iCal parse now logs when a repeating event runs out of steps before it reaches this week and is left off the agenda. An hourly event set up more than about fourteen months ago does, since the walk starts at its first occurrence.
- The iCal parse now groups moved occurrences by UID once, rather than walking every one of them for each recurring event. A feed full of recurring meetings with moved instances parses in time proportional to its size.
- OpenWeatherMap now skips its Open-Meteo call when the face shows none of the readings it lends, which are UV, dew point, the daily high and low, rain chance, and the forecast. A face that shows the forecast gets only the 16 hourly rows the strip reads rather than every hour of all eight days, and the daily strip still gets eight days. The feature passes the readings a face has keys for as `fields` in `WeatherOpts`, and a caller that leaves `fields` out still gets every reading.
- The weather store's saved format changes, and `STORE_TAG_WEATHER` moves to `0x13`, so a saved reading is refused once after the update and the weather panels show placeholders until the first poll answers.
- **Breaking:** Weather is now an opt-in feature. Import it from `lib/ts/weather/feature` and pass `features: [weather]` to `startPebbleApp`. Faces that omit it no longer bundle the weather providers. The settings page's default intro no longer mentions weather.
- A face without weather no longer needs the `WEATHER_*` or `LOCATION_*` message keys. A face with weather declares `WEATHER_REQUEST`, `WEATHER_TEMPERATURE`, `WEATHER_CONDITIONS`, and `WEATHER_OK` as before, and one that declares only some of them fails to build, with each missing key named. The coordinate keys are optional, and a face without them gets no coordinates. A pair where either half is not a string is ignored rather than blanking the saved fix. A face without weather must not use `KNOWN_TEMPERATURE_UNIT`, which reads `WEATHER_TEMPERATURE_UNIT`. The same holds for each group of extra readings: the humidity, wind, and sun times, today's high, low, UV, and rain chance, and the feels-like, pressure, and dew point. A face that declares only part of a group now fails to build rather than getting none of it.
- **Breaking:** `appmessage_open` now takes the inbox size in bytes. The outbox is sized from the face's settings table, rather than both buffers opening at the platform maximum. Pass the size of the settings page's biggest save. Clay sends every message key on a save, including the ones the watch never reads, so a page with a URL field, a layout string, and many keys can need 6 KB where a small one fits in 2 KB. The size is held between the SDK's minimum and the platform maximum. A message bigger than the inbox is dropped whole and logged with its reason, and a failed open is logged too.
- **Breaking:** `build-pkjs.ts` now takes a face rather than a target, and builds every target the face declares. It compiles once and copies the emit into the other targets. Run `npm run build:pkjs -- <face>`. `build.sh` already does.
- Stock symbols can now hold digits and `^`, `=`, `/`, `:`, and `_`, up to 15 characters. `7203.T`, `0700.HK`, `^GSPC`, `EURUSD=X`, `BTC/USD`, and `BINANCE:BTCUSDT` now reach the provider rather than being dropped. The watch shows the first 11 characters. A face whose fonts leave out `^`, `=`, or `_` shows those as missing glyphs, so add them to the font's `characterRegex`.
- **Breaking:** `createDedupedSender` now takes only the send queue and a label, and `push` takes the finished `AppMessageDict`. Pushes are compared by their JSON. Build the dict before pushing, and drop the `same` function from the call.
- The Clay builder's drag now follows only the finger that started it. Another finger's moves and releases are ignored, and a drag that starts while one is under way cancels the first. Rerun `gen:clay` to take this into a face's committed `.g.js`.
- The pkjs emit now drops comments, so a face's phone bundle is smaller.
- **Breaking:** `gen:frame` now bakes a frame for each platform in the face's appinfo, from `frame/<name>~<platform>.html` to a background tagged `~<platform>`, such as `background~emery.png`. A platform with no frame of its own is skipped with a warning. Add the platform tag to each frame HTML and baked background. The appinfo's media entries keep their untagged names, and the SDK picks the tagged file for each build. With `--out` and several themes, each theme lands beside the `--out` path under its own name rather than over the committed backgrounds.
- The shared Vitest config now runs specs with `TZ` set to America/Toronto, a zone whose clocks change, so a spec built from local dates covers daylight saving on any machine, a UTC runner included. A face spec that leaned on the machine's own zone may need a fixed moment.
- The waf build now stages only the framework's `c/core`, `c/pebble`, and `c/dev` into each sandbox, without the host specs, and clears anything else an older build left there. It no longer regenerates the weather tables during `pebble build`, since they are committed and a spec checks them. An array message key such as SLOT[4] now builds, where its bracket reached a compiler flag and failed every compile.
- `build-manifests.ts <face>` now prints each sandbox's path on stdout and its note on stderr. It only rewrites a sandbox's `package.json` and `wscript` when they change.
- **Breaking:** `timeband_window_epoch` now takes the clock as an epoch in place of today's midnight, and counts back from it. Pass `now` and the wall clock's minute of the day. A window on the morning the clocks change now starts at the right hour, and one that has not opened yet, such as a forecast strip starting at the next hour, is today's rather than yesterday's.
- **Breaking:** The health store only reads the walked distance for a face that sets `distance` in `HealthConfig`. Set `.distance = true` if the face shows distance, including a steps readout that can switch to it. Without it `health_store_distance_m` stays 0.
- **Breaking:** `appmessage_on_inbox_complete` is now `appmessage_add_inbox_complete`, and it adds to a list of up to four handlers rather than replacing the one there was room for. Several stores can each commit what one message brought them. Rename the call.
- On a face that declares `SETTINGS_FRESH`, a phone that already holds settings now asks the watch only whether it booted empty, rather than for the whole settings table on every start. The watch answers with `SETTINGS_FRESH` and the request marker only.
- The watch's settings reply now carries `SETTINGS_REQUEST` back as its marker, and the phone recognises the reply by it rather than by `CLOCK_DATE_FORMAT` or `APPEARANCE_THEME` being there. A face without those two keys is now seeded too.
- `npm run typecheck` in a family now writes its builder, tools, and spec projects under `targets/.typecheck/`, naming each face's folders. The framework's own configs reach faces through globs that start one folder above the framework, and a glob wide enough for a family's faces also reaches the repos cloned beside it. The family's own `tsconfig.json` still covers its phone code, so a family writes one taking in `*/src/pkjs/**/*.ts` and `lib/ts/**/*.ts`.
- `setup-pebble` now takes a `face`. Given one that paf sync has filled and installed, it installs the Node major, SDK, and pebble-tool that framework records in `project/toolchain.json`. A face whose project has no `node_modules` stops the step. It also takes `pebble-tool-version`, and pinned versions are cached by SDK and pebble-tool together. A pinned SDK with no `pebble-tool-version` caches the pebble-tool that was newest on the first run, and keeps it until the runner image changes. With a `face`, the recorded versions win over `node-version`, `sdk-version`, and `pebble-tool-version`, and a run that gave a different SDK or pebble-tool gets a warning naming both.
- `publish-release` and `report-memory` now find a face's build output and `lib/` in the face's project. That is the repo root in a repo that is one face or one family, and the face's or family's folder under `watchfaces/` or `watchapps/` in a repo of several. A face whose `lib/` holds no framework stops the release. A workflow loads the actions from this repo at a tag, such as `AKlitbo/pebble-app-framework/.github/actions/setup-pebble@v3.0.0`, since a `lib/` filled from the `files` list holds no `.github/`.
- `prepare-release` now finds the face in its project the same way, and reads the face and its version with the tools in the face's `lib/`, the same as its build. The framework is held to the version in `lib/package.json`, and a face whose `lib/` holds no framework stops the release.
- **Breaking:** `buildConfig` now leaves the Health section out unless the face passes `steps` or `battery`, and `healthSection` returns null then, the same as the location and weather sections. A face with no steps readout no longer has to declare `HEALTH_STEPS_MODE` or the `health` capability. Pass `steps: {}` to keep the steps control. A face that passes only `battery` gets a section headed Battery holding that control alone.
- **Breaking:** `gen:icons` no longer reads its SVG sources from `vendor/`. Name the folder as `"framework": { "iconSources": "vendor" }` in the repo's `package.json`, relative to that file. Without the setting it reads the folder from `ICON_SOURCES`, and with neither it stops and names the setting. An icon whose source is missing now keeps the PNG it has, with a warning, as long as that PNG is the size `icons.json` asks for, so a face drawing from a set the machine does not have still regenerates the rest. A named folder that is not there stops the run, and so does one holding none of the icon sets.

#### Removed

- **Breaking:** Removed support for a repo mounting one framework at its root with its faces under `watchfaces/`. The tools, typecheck, lint, and Vitest now take a face or a family as the folder mounting the framework, and the face actions read each face's framework from its own project's `lib/`. Give each face and each family under `watchfaces/` its own `lib/` with paf, and run `paf sync` before `setup-pebble`, which no longer installs a face's packages. `prepare-release` no longer asks a `lib/` checkout for its tag.
- **Breaking:** Removed `clockstr_parse` and `clockstr_minutes`. `weather_store_sunrise` and `weather_store_sunset` now return minutes past midnight, -1 for none, and the phone sends `WEATHER_SUNRISE` and `WEATHER_SUNSET` as numbers. `WeatherSeed.sunrise` and `.sunset` are minutes too. Read the getter where a face parsed the string, and format it with the minutes and hours it already holds.
- **Breaking:** Removed `wx_label_long`, `ui/weather/labels.h`, and the generated `labels_table.g.h`. `wx_label_short` moves to `c/core/weather/wx_label.h` and writes the word into a buffer, `wx_label_short(out, n, condition)`. A face that shows the sky in words declares `WEATHER_CONDITION_LABEL`, which the phone fills from the vocabulary, and reads it with `weather_store_cond_label`.
- **Breaking:** Removed `appmessage_on_weather_extra`, `appmessage_on_weather_forecast`, `appmessage_on_weather_air`, `appmessage_on_weather_forecast_hourly`, and `appmessage_on_weather_forecast_daily`, with their handler types. `appmessage_on_weather` now takes a `WeatherHandler` that gets one `WeatherMessage` holding every group the phone sent. A face that registered its own weather handlers reads the message with `weather_reading_apply`, passing the clock as a `WeatherClock`.
- **Breaking:** Removed `weatherSettingsSnapshot` and `weatherSettingsChanged` from `ts/weather/feature`, and `stockSettingsSnapshot` and `stockSettingsChanged` from `ts/stock/feature`. Use `watchSettings(WEATHER_KEYS)` or `watchSettings(STOCK_KEYS)` from `ts/pkjs/settings-store`, calling `opened()` as the page opens and `changed()` once it has saved.
- **Breaking:** Removed `safeParse` from the default exports of `ts/weather/util` and `ts/stock/util`. Import it from `ts/pkjs/request` instead.
- **Breaking:** Removed `appmessage_on_location_name` and the `LocationNameHandler` type. The phone no longer sends the resolved place name as `LOCATION_NAME` on every weather message. `LOCATION_NAME` stays the key of the saved city setting. Drop any `appmessage_on_location_name` call.
- **Breaking:** Removed the `WEATHER_PRECIPITATION`, `WEATHER_CLOUD`, `WEATHER_WIND_GUST`, `WEATHER_PRECIP_TOTAL`, and `WEATHER_UV_MAX` weather extras. The watch side never had a handler or a store getter for them, so the phone was fetching values nothing could show. Every provider stops asking for them, and Open-Meteo's weather request is smaller for it. A face that read one of them with its own inbox code has to drop that code.
- **Breaking:** Removed `formatCoords` from `startPebbleApp`'s options. Pass the formatter to `weather.withCoords` instead. It still runs on every weather result, a failed one included, so a face can show its own text when there is no fix.
- **Breaking:** Removed `location.timeZone` from `buildConfig`. Pass the new `clock: { timeZone: true }` instead, which puts the alternate time zone picker in the Clock section rather than Location Settings. It needs the `CLOCK_TIMEZONE_1` key and works without weather, and the saved zone is kept since the key is the same. `buildConfig` logs a warning if a face still passes `location.timeZone`.
- **Breaking:** Removed `bytesEqual` from `ts/pkjs/wire`'s default export.
- **Breaking:** Removed `wx_resource_for_forecast_code` from `ui/weather/icons.h`, and the generated `icon_codes_table.g.h` behind it. A face drawing the forecast strips maps the code to its own icons: the low bits are the condition's place in the vocabulary in `ts/weather/conditions.ts`, and `WX_FORECAST_NIGHT_BIT` marks a column after dark.
- **Breaking:** Removed `enabled` from every store's config: `TimeConfig`, `WeatherConfig`, `HealthConfig`, `SystemConfig`, `LocationConfig`, `StockConfig`, and `CalendarConfig`. Drop `.enabled = true` from each `*_store_init` call. A face that does not want a store leaves its init call out.
- **Breaking:** `ts/pkjs/app`'s default export now holds only `startPebbleApp`. Import `request` from `ts/pkjs/request`, `getConfig`, `readValue`, and `readBool` from `ts/pkjs/settings-store`, and `runWeatherRound`, `validCoord`, `getManualLocation`, `weatherRetryDelayMs`, `WEATHER_RETRY_DELAYS_MS`, `WEATHER_KEYS`, and the `WeatherState` and `WeatherDeps` types from `ts/weather/feature`. `collectDefaults`, `seedConfigFromWatch`, `retimeSettings`, and `SETTINGS_REFETCH_DELAY_MS` are named exports of `ts/pkjs/app`.
- **Breaking:** Removed `settings_serialized_size`. Use `settings_serialized_size_max`, the most bytes a face's settings reply can take. The outbox is opened at that size, so the settings reply always fits and is no longer measured before each send. `appmessage_open` logs once when a settings table could outgrow the platform's largest outbox.
- **Breaking:** Removed `seedKeys`, `seedColorKeys`, and `seedBoolKeys` from `startPebbleApp`'s options. The phone now seeds every setting the watch sends that the settings page has an item for, converted by the item's type: a toggle as a boolean, a colour or slider as a number, and anything else as a string. Place fields are skipped, and time zone fields seed as before. Drop the three options from the face's `startPebbleApp` call. `seedConfigFromWatch` takes the settings page in their place.

#### Fixed

- Fixed a layout build that returned more slots than it was given room for writing past the engine's slot arrays. The count is now held to `ENGINE_MAX_SLOTS`.
- Fixed a settings save that changed a time zone field sending the same zone to the watch again on the next background push.
- Fixed a face that lists the stocks feature without `STOCK_STRIP` sending its saved strip under an undefined key at every start.
- Fixed `tap-walk.sh` reporting one screenshot state fewer than it captured.
- Fixed a theme walk ignoring the face's `DEV_TIME_MIN`. Each shot moved the pinned clock to a minute of its own, so a panel that builds its own time through `dev_force_time` disagreed with the clock. Every shot now keeps the hour and minute the face pinned.
- Fixed a saved weather or stock provider of `constructor` or `__proto__` crashing the fetch. The provider lookup read any property of its table, so these picked up a built-in and called `.fetch` on it. They now fall back to the default provider like any other unknown name. A face with no weather provider setting now uses Open-Meteo without logging an unknown provider called `undefined` on every fetch.
- Fixed `build.sh all` exiting 0 having built nothing when the face lookup failed or the repo had no faces, and a broken sandbox `package.json` building the face with every optional feature off. Both now stop and say what is wrong.
- Fixed `gen:clay` resolving a core or lib piece's import to its own folder when the face has its own copy, writing output that changed with the folder it was run from, and dropping the space before a colon in builder CSS, which turned a descendant selector such as `.grid :first-child` into a different one. The face's copy now wins, the same way manifests shadow each other, the path comments always read from the repo root, and the space stays. A quoted string in builder CSS, such as a `content` value or an attribute selector, now keeps its spaces and commas as written. Rerun `gen:clay` if a face's builder CSS has such a selector.
- Fixed the build only looking for ical.js in the mounting repo's `node_modules`. It now finds the package the way node and the specs do.
- Fixed `fmt_hundredths` and `fmt_pct_signed` printing garbage for `INT_MIN`. A stock price comes off the wire as an int32, so a corrupt saved strip can hold it.
- Fixed `layout_has_any_block` overflowing on a corrupt module number of ten or more digits, which could wrap onto a real module and count an empty layout as placed.
- Fixed `gen:icons` dropping every field but `type`, `name`, and `file` from a bitmap that is not an icon, such as a background's `memoryFormat` or `targetPlatforms`, and from an icon it kept, and taking a `"media"` string earlier in the appinfo for the media array. Each field now stays on the bitmap's line, and an icon keeps its own through a re-gen.
- Fixed `WEATHER_NO_TEMP` in `wire_caps.g.h` expanding without parentheses, so face code writing `-WEATHER_NO_TEMP` read it as a decrement and failed to build. It is now `(-1000)`.
- Fixed an appinfo with an empty `targets` map, or a target with no `name`, failing the build with a TypeError or building into `targets/undefined`. Both now stop the build with an error naming the problem. Two faces declaring the same target name, or one face declaring it twice, now stop the build too, where the second built over the first's .pbw.
- Fixed two modules sharing a slug in `module-meta.ts` passing the thumbnail check, which left the first one's tile blank on the settings page. The build now stops and names both.
- Fixed `clay-preview.ts` crashing on a face that declares `messageKeys` as a map of name to id, and `--watch` missing edits to the family core's settings sections and to `lib/ts`.
- Fixed `timeband_rolling` putting now just past the far end when the lead was as long as the window. The lead is now pinned to the window's last minute, so the window always holds the moment it was built around.
- Fixed the system store's reconnect callback running before the store recorded the phone as connected, so a face's reconnect handler that read `system_store_bluetooth` saw it disconnected.
- Fixed the weather, stock, calendar, and location stores writing to flash on every reply, even when the reading had not changed. Each keeps a checksum of the reading it last saved and skips a write that would only store a new sync time. A relaunch then reads the saved reading as older than it is, so the catch-up poll after a reconnect can fire a little sooner.
- Fixed the stores repainting the face when nothing new had arrived. The health store asked for a repaint every minute, and the weather store once for every weather channel in a message, up to six times. The health store now asks only when a reading moved, which on a face that graphs the heart rate window is still once a minute. The weather store repaints once after the whole message, so a face reading several values together, such as sunset beside the temperature, never sees half an update.
- Fixed the weather store re-asking for weather every 3 seconds at launch after the phone had already answered, up to 9 requests when the fetch failed. Any weather reply now ends the launch re-asks, a failed one included, and the recurring poll takes over.
- Fixed a `dispatch_bytes` defined but not used warning when building a face with none of the forecast, stock, or calendar strip keys.
- Fixed `publish-release` publishing a face tag with a pre-release version, such as `gridlock-v3.0.0-rc.1`, as a full release that GitHub marked Latest. It now goes out as a pre-release. A tag that was never pushed now stops the release, where `gh` made it at the default branch and attached pbws built from another commit. A face whose appinfo lists no `targetPlatforms` now stops with a message naming the field, where the step crashed after the build had finished.
- Fixed `prepare-release` stopping every release of a face with no version in its appinfo. It is now held to the repo's `package.json` version, the one it builds as, and a tag whose pre-release label holds `-v` now splits at the version. It now stops before the build when the appinfo lists no `targetPlatforms`, when the version is not shaped `X.Y.Z` or `X.Y.Z-label`, or when the changelog heading's date does not exist, such as `2026-19-07`. An appinfo or `package.json` that is not valid JSON now fails with the file's name rather than a stack trace.
- Fixed a re-run of a face's build job failing at `report-memory`'s upload when the first run had already uploaded the memory rows. Its `log` input is now refused when it points outside the repo, the same as every other action's path input. `render-memory` now warns rather than failing when no build left any rows, since the builds that broke already fail the run. Its table now puts the warning mark on whichever limit a row is closest to, and lists a row whose binary was missing or too short to read first as not measured rather than last at 0%. `report-memory` now warns when a platform's memory block is missing figures, where the platform dropped out of the table without a word.
- Fixed `setup-pebble` only caching a pinned SDK from a job that passed, so a face build that failed downloaded pebble-tool and the SDK again on every run. The cache now saves straight after the install.
- Fixed `gen:frame` baking a frame whose page linked a local stylesheet that was not there, leaving every colour and font the sheet declared out of the background with no error. It now stops and names the page and the link, before any platform's frames are baked.

### Wearer-Visible Changes

#### Changed

- A time zone picked before the zone was kept now shows its label on the watch flattened to ASCII, the same as every other time zone field.

#### Fixed

- Fixed the text fields on the settings page, such as the API keys, the tickers, and the iCal link, taking any length. `buildConfig` wrote `limit`, which Clay copies onto the field as it is and a browser does not read, so the builder now writes `maxlength`.
- Fixed a place typed into a location picker and saved without tapping a suggestion saving as nothing, while the box still showed the name. The picker now shows "Pick a place from the list to save it." while the box holds text that is not a pick.
- Fixed a stock symbol, provider, or key change whose forced fetch failed bringing the old watchlist back the next time the quota gate held a fetch. The strip kept for a shut gate and the throttle stamps are now forgotten when a stock setting changes, and a round still out for the old list is shut out so a late answer cannot put them back. A changed iCal URL now does the same for a download of the old feed still out, which pushed the old agenda to the watch in the moment before the refetch and kept it there when the new feed's download failed.
- Fixed the restore of a wiped watch dropping a checkboxgroup's setting from the phone for good, sending a slider with decimal steps unscaled so 1.5 reached the watch as 1, and sending a setting the face no longer has under a key called `undefined0`, which can stop the whole restore reaching the watch. The saved settings now go to Clay wrapped the way the settings page returns them, only the ones with a message key go, and a slider's precision comes from its `step`, which is now on `ClayConfigItem`. A slider seeded from the watch is scaled back down too, where it came back ten times too big and reset to its default. A setting on an array message key, such as SLOT[1], now goes with a restore and seeds from the watch, where it was left out as having no key, and a time zone picker on one is retimed like any other.
- Fixed a restored weather, stock, calendar, or location reading with a damaged string printing past the end of its field. Each string field now gets its terminator back after a restore.
- Fixed one calendar event ical.js cannot read, such as a weekly rule with `BYMONTHDAY` or an event with no start, stopping the whole agenda from updating while it stayed in the feed. That event is now skipped and logged.
- Fixed a cancelled calendar event still showing on the watch. A feed marks one `STATUS:CANCELLED` rather than taking it out, for a whole event or series or for one occurrence of a series. The reader now leaves them off, and a cancelled occurrence leaves a gap in its series.
- Fixed an emoji in a calendar title or place reaching the watch as two or more question marks, which used up the field's 24 characters. An emoji, a flag, or an emoji built from several now goes over as one `?`, and so does a Hangul syllable. A keycap keeps its digit.
- Fixed a choice on the settings page being ignored by the watch when its select sends it as an integer, as one using Clay's `serializeValueAs: 'integer'` does, and being overwritten with its first choice when sent empty or as a word. An integer is now read, and a value that is not a number is left alone.
- Fixed the step chart shifting every bar by an hour on the days the clocks change, with the current hour's bar near empty or doubled. Each hour now starts on the wall clock, and the catch-up after a relaunch reads the batch holding the hour the clocks go back through for its whole length, where its last hour came up empty and its steps landed in the current hour's bar.
- Fixed a busy repeating event, one with more occurrences this week than the agenda keeps, leaving off an occurrence moved into the week from further out. An occurrence whose own slot the walk never reached is now looked up wherever that slot sits, so one moved from past where a full walk stopped, or from a slot the rule no longer makes after it was edited, shows too.
- Fixed one error on the phone stopping everything after it, which could skip every feature's refetch after a settings save, stop the background refresh for the rest of the session, or skip the settings restore. A message the phone could not encode threw out of the send queue, and a feature hook that threw stopped every feature after it. On a settings save that skipped every feature's refetch, on `ready` it stopped the refresh timer for the rest of the session, and in a watch message it skipped the settings restore. A send callback that threw stalled every send queued behind it, and a settings page closed with a response that is not the settings, such as `CANCELLED`, threw out of `webviewclosed`. A send that throws now counts as a failed one, a callback that throws is logged and the next send still goes, each hook runs on its own with a throw logged, and a page closed without settings is logged and skipped.
- Fixed the watchlist spending a call on every watch poll on a metered Twelve Data or Alpha Vantage plan, or sitting blank until the next weekday close, because of the stock quota gate. A round the provider answered with nothing good, such as NO SYMBOL for a mistyped ticker, left it open, so every watch poll spent another call on a metered plan. A fetch stamped while the phone's clock ran ahead held it shut until the clock caught up. A phone with no stamp at all, such as after its storage was cleared, held Alpha Vantage shut outside the evening window, so the watchlist sat blank until the next weekday close. Such a round now records its time and keeps it through a restart of the phone's JS. Only a round the provider never answered retries on the next poll, a stamp in the future counts as due, and Alpha Vantage with no stamp fetches once at any hour. A provider name saved with capitals, such as `TwelveData`, now gets the same gate as one in lowercase.
- Fixed an all-day event on a day the clocks change ending an hour into the next day, or an hour short of its own. It now ends at the next midnight on the wall clock.
- Fixed the steps readout showing -1 before the first reading, and 0 or 0.0 on a watch with Health off. It now shows `--` for no reading in either mode, steps or distance, and `health_store_steps` returns -1 when there is none, as its doc says.
- Fixed a stock round that never reached the provider replacing the watch's last good quotes with NET ERROR in every slot, until the next good round and through a relaunch. The watch keeps the last good strip. An answer the wearer has to act on, such as INVALID KEY, still shows.
- Fixed the weather spending up to six calls a round on the provider's quota retrying a failure that waits on the settings, such as a bad key or no location, for an answer that could not change. Only a failure that can clear, such as a network error, retries. A provider's rate limit, OpenWeatherMap's 429 or WeatherAPI's used-up monthly quota, now reads RATE LIMIT and is not retried either, where it read API ERROR.
- Fixed a forecast strip that outlived its fetch labelling its columns with hours already over, and keeping yesterday as its first day, when only the forecast half of later fetches failed. `weather_store_forecast_hourly` and `weather_store_forecast_daily` now drop the columns already over and move `base_hour` and `base_weekday` with them. A strip that lands after its first hour or day, such as one held while the watch was out of range, is anchored behind the clock rather than most of a cycle ahead, so it ages too.
- Fixed a watch that reset its settings on a saved blob it could not read, such as after going back to an older build, never asking the phone to restore them. It now counts as fresh, and the reset removes the saved blob rather than writing the defaults, so a relaunch before the restore lands still counts as fresh and asks again. Every schema in the chain is checked, so a companion reset the same way is restored too.
- Fixed the calendar window ending six days on from the fetch rather than at the end of the sixth day, so an evening event on that last day was dropped or kept by the time of day the feed was fetched.
- Fixed the night schedule and the forecast hours being off for a manual location in another time zone. Sunrise, sunset, and the forecast strips' first hour and day were sent in the weather location's own zone. They now come on the phone's clock. Open-Meteo is asked in the phone's zone. When the phone cannot name its zone, or Open-Meteo refuses the name, it is asked in the location's, and its times are moved onto the phone's clock by the response's `utc_offset_seconds`. The daily strip drops the days the phone has finished with, and today's high, low, and rain chance come from the phone's today, or are left out when the response does not hold it. The Open-Meteo calls OWM and WeatherAPI make ask again in the location's zone too, where a refused zone left them without UV, the high and low, and the forecast. OpenWeatherMap's times are read on the phone's clock, and WeatherAPI's are moved onto it. WeatherAPI's high, low, and rain chance come from the phone's today too, and it is asked for `days=2` so that day is there when the location is behind the phone.
- Fixed today's high, low, UV, and rain chance still showing the day after they came, when only the forecast half of later fetches failed. `weather_store_temp_max`, `weather_store_temp_min`, `weather_store_uv`, and `weather_store_precip_chance` now report no data once the day they came is over.
- Fixed the temperature showing in the old unit with the new letter, such as 23F for 23 degrees Celsius, after the wearer switched units while the phone was offline or the fetch failed, or when a fetch from before the switch answered just after it. The weather already on the watch now converts to the new unit when the wearer switches, through `weather_reading_convert`, a restore from the phone is left alone, and a save shuts out a fetch still out for the old settings. Faces are told through the new `appmessage_on_unit_changed`, which the weather store registers.
- Fixed the heart rate graph falling out of step with the clock. The backfill after a first launch placed its records as if the last one were the current minute, which shifted the graph when the watch's minute log ran behind the clock. A watch clock set back froze it, with only its last bar moving until the clock caught up. Each record now lands in the slot for its own minute, through `minute_window_first_slot` in `core/health/minute_window.h`, and the graph starts over when the clock goes back. A relaunch after time in a watchapp now fills the minutes it was away from the watch's log, where the graph came back with a hole in it, or blank after an hour, and a minute holding a live reading keeps it.
- Fixed a wiped watch staying on its defaults for the whole session when the phone nacked the watch's settings reply at cold boot, since the phone asks for settings once per launch. The reply was dropped. The full and fresh replies now get the same retries as a request, and each retry is rebuilt with the settings as they are then.
- Fixed a `webcal://` calendar link, such as an iCloud Subscribe link, never loading. It is now fetched over https. A link with a `#` part now gets its cache stamp before the `#`, where the stamp never reached the server and a cached copy of the feed could come back. Also fixed the calendar stopping its refreshes for the rest of the session when the feed was cleared while a download was out.
- Fixed a weather provider's missing reading reaching the watch as a real one. Open-Meteo's null rain chance or UV read as 0, OpenWeatherMap's null wind speed as 0 km/h, and a missing Open-Meteo weather code as the fog glyph on the forecast strips or CLEAR for the current reading. Each now reads as no data. A high, low, feels-like, or dew point out of range, or a forecast column's temperature, is now held to -99 to 199 the way the current temperature is.
- Fixed a restored watchlist or agenda staying stale until the next poll, and the weather panels sitting on placeholders for up to a whole poll interval, when a store's first fetch went missing. A settings push in the first second after launch cancelled it, which also stopped the weather store's boot re-asks. `weather_store_reconfigure` never fetched when it turned polling on for a store with no reading. A reconfigure now only cancels a waiting fetch when polling turns off, and every store catches up right away when it turns polling on with nothing to show.
- Fixed a text setting whose default is empty, such as a picker whose None is `""`, being impossible to clear once set, and being rewritten to flash on every launch. Such a field now keeps an empty value, through `cstring_setting_is_clean` in `core/text/number_format.h`. A field with a real default still ignores an empty save.
- Fixed weather, stocks, and the calendar each fetching for both the watch's poll and the phone's own refresh. Weather was fetched twice per 30 minute poll, stocks spent their quota twice, and the calendar downloaded and parsed the whole feed every 5 minutes whatever interval the watch asked on. The phone's slow refresh now skips when the watch asked since the last one, and only fetches on its own once the watch stops asking, such as when it is out of range. A watch ask or a slow tick while a fetch is already out, or just after a settings save that refetches, no longer starts a second one.
- Fixed a text setting with a `defaultValue`, such as the tickers, the iCal link, or an API key, coming back as its default on the phone when the wearer emptied it. The features now read them with `readText` from `ts/pkjs/settings-store`, which keeps an empty value and takes the default only for a field never saved.
- Fixed a typed offset such as `utc+5` on the time zone picker showing only its `Etc/GMT-5` name, whose sign runs the other way. It now reads `UTC+05:00`.
- Fixed Open-Meteo pressure reading far too low at altitude, about 840 hPa in Denver rather than about 1013. It sent ground level pressure where OpenWeatherMap and WeatherAPI send sea level. `WEATHER_PRESSURE` now carries Open-Meteo's `pressure_msl`, so the reading no longer jumps when the provider changes.
- Fixed settings being rewritten to flash on every weather, stock, or calendar message after a fresh install, until the face relaunched. On a face that declares `SETTINGS_FRESH`, the phone now sends the key with every save and restore from the settings page. While fresh, the watch only writes to flash on that message, and saving it ends fresh. Anything else, such as the time zone push on every `ready`, stays in memory until the restore lands. The phone also stops pushing the whole config back on every `ready`. A face without the key saves only when a setting changes. The key carries 1 on a restore and 0 on a save, so a unit switch on the first save of a fresh watch converts the reading in hand, where it read as a restore and showed 21 degrees C as 21F.
- Fixed the sun readouts when sunset falls after midnight, as in a high latitude summer. Daytime read as night and the next event read as a sunrise hours away. `solar_day_progress`, `solar_night_progress`, and `solar_next_event` now handle it, and equal sunrise and sunset times, and readings outside the day, now return no data.
- Fixed the time zone picker on the settings page reopening its list after a zone was tapped, while a search was still waiting or the geocoder had not answered, where a stray tap could overwrite the pick. Also fixed a zone's UTC offset hint coming out a minute short when the page opened as the minute rolled over.
- Fixed the moon countdown reading 30 right on the new moon. `moon_days_to_phase` now returns 0 to 29, and the half day after the moon counts as now as well as the half day before.
- Fixed a symbol outside the US showing NET ERROR on Finnhub's free plan, which answers 403 for one, such as `SHOP.TO`. That now shows NO ACCESS. Twelve Data's 403 for a symbol outside the plan now shows NO ACCESS too, and its server errors show NET ERROR. Both read as INVALID KEY, which shut the quota gate for a problem the key did not cause.
- Fixed every settings save counting as a change, which rebuilt the face and made the calendar store refetch the whole feed. The custom colours are now compared with what the face holds, up to as much as it can hold, before they count as changed. The stock and calendar stores only catch up after a save when they have never had an answer, so a cleared watchlist or an empty agenda no longer asks again on every save.
- Fixed a setting only seeding from the watch when the face listed it by hand, so a select such as the temperature unit opened the settings page on its default rather than what the watch was set to. A phone with nothing saved now refetches weather, stocks, and the calendar once the watch's settings are seeded, where the first fetch ran on the defaults and a watch on Fahrenheit showed a Celsius reading as 22F. A face without `SETTINGS_FRESH` gets the same refetch on its first seed, and a setting with nothing saved now compares as its default, with a single value compared as text so a number default matches the string Clay saves, so a seed or first save that writes the default back no longer spends a second call.

## [2.2.0] - 2026-09-23

### Framework Changes

#### Changed

- Renamed the repo to `pebble-app-framework`, and its package to match. GitHub redirects the old URL, so a face's `.gitmodules` keeps working. Point it at `https://github.com/AKlitbo/pebble-app-framework.git` and run `git submodule sync`. A face moving `lib` to this release has to run `npm install` and commit `package-lock.json`, because the lock names the `lib` workspace and its `node_modules` link after the package. `npm ci`, and so CI, fails until it does.

## [2.1.1] - 2026-09-22

### Framework Changes

#### Fixed

- Fixed `-DBUILD_WATCHAPP` never being passed, so an app target built as though it were a watchface. A face's `#ifdef BUILD_WATCHAPP` code now reaches the app, which for Gridlock is the weather request it makes as it opens. Run `npm run build:manifests` to rewrite the sandboxes, which `build.sh` and CI already do.

### Wearer-Visible Changes

#### Changed

- The settings page's prompt to pick a city again now draws as a callout, with an accent bar and a badge. It is the `locationsearch` prompt, and a face can repaint it through `.loc-note`.

#### Fixed

- Fixed a timezone key never being seeded back from the watch, so the config page opened on an empty field when the phone had nothing saved. The place name now comes back and the picker asks for the city again. The watch's value only fills a field the phone has nothing saved in, so a saved place keeps its zone.
- Fixed the watch showing a time zone of zero minutes under no name before a place was saved. An empty timezone key was sent to the watch, which reads it that way. The key is now left out until a place is saved.
- Fixed a city picked for a time zone on the settings page saving as UTC when the page was saved before the zone lookup answered, or while offline. A pick in a `locationsearch` timezone field now takes its zone from the geocoder result straight away, and the prompt to pick again shows when the result has none.
- Fixed a moved occurrence of one recurring iCal event replacing the occurrence of every other recurring event at the same time, and showing once for each of them. `parseIcal` now relates a `RECURRENCE-ID` VEVENT only to the event with the same UID.
- Fixed an older calendar fetch that answered last overwriting a newer one, such as the old feed showing after the iCal URL changed. Only the newest fetch's answer is sent to the watch.

## [2.1.0] - 2026-09-20

### Framework Changes

#### Added

- Added `layout_has_any_block` in `c/core/layout/layout_string.h`, which says whether a layout wire string holds a placeable block. The catalog bound comes in as an argument.
- Added `layout_role_pick` in `c/core/layout/layout_role.h`, which picks between a face's day, night and Quiet Time layouts. A trigger with no layout assigned falls through to the next one rather than drawing an empty grid.
- Added time zones to a `locationsearch` field on a timezone key. It matches UTC, a zone name, or a typed offset such as `utc+05:30` as well as a city, and a zone pick persists `{label, offset, tz, fixed}` with no coordinates.

## [2.0.0] - 2026-09-17

### Framework Changes

#### Added

- Added `node-version` and `sdk-version` inputs to the `setup-pebble` action. Both are optional and default to Node 24 and the latest SDK.
- Added `report-memory` and `render-memory` actions, which rank each face's memory use in the CI run summary.
- Added `prepare-release` and `publish-release` actions for checking and publishing face releases.
- Added an optional `cancel` callback to the builder's `DragSpec`, called when a pointer is taken away mid-drag. Builders that remove an item from their model in `lift` can restore it here.
- Added `createDedupedSender` to `ts/pkjs/send-queue.ts`. It wraps a queueSend so an unchanged payload is skipped and a payload whose send failed is not counted as delivered, which is what the weather, stock, and calendar pushes all use now.

#### Changed

- **Breaking:** The engine can now be mounted under any folder name. The face repo declares that folder in its `package.json` workspaces, which is how the tools locate the engine.
- `build.sh` and the waf build now find faces through the same lookup as the other tools. `build.sh` no longer needs the repo's `build:pkjs` script.
- **Breaking:** Stocks and iCal are now opt-in features. Pass `features: [stocks, calendar]` to `startPebbleApp`. Faces that omit them no longer bundle their code, so Gridlock must list both.
- **Breaking:** The Clay, thumbnail, and icon generators now take the face as an optional argument and run for every face that needs them when it is omitted. A repo now needs one `gen:clay`, `gen:thumbnails`, and `gen:icons` script instead of one per face. Their banners name those scripts, so committed output must be regenerated.
- ical.js is now copied into a face's build only when the face uses iCal.
- **Breaking:** The thumbnail generator now takes panel sizes from the face instead of a fixed list. A face exports them as `thumbnailSizes` from `module-meta.ts`.
- Exported the option and state types used by `startPebbleApp`, `runWeatherRound`, `buildConfig`, the hidden store component, and the WeatherAPI provider so faces can name them in their own code.
- Pinned `@rebble/clay` to 1.1.0, which adds the `TOUCH`, `SPEAKER`, and `RGB_BACKLIGHT` capabilities and integer values for inputs, selects, and radio groups.
- The `setup-pebble` action now verifies that pebble-tool runs and adds the pebble-tool and SDK versions to the job summary. A pinned `sdk-version` is cached between runs.
- **Breaking:** A `locationsearch` field now persists the saved place as JSON for every key type, including its timezone alongside the coordinates. The pkjs side builds the `offset,label` value sent by a timezone field, so a face reading the setting from the phone's config now receives the JSON blob instead of the pair.
- **Breaking:** `LocationConfig` now carries a `persist_key`, like every other store's config. Pass the key you want `location_store_init` to save the last fix under. A face that omits it gets key 0, and 253 is what earlier versions used.
- The strip caps and marker values the phone and the watch both bound against are now generated into `c/core/wire/wire_caps.g.h` from `WIRE_CAPS` in `ts/pkjs/wire.ts`, rather than defined once per language. `npm run build:conditions` writes it alongside the weather tables, and it is committed like them.
- The OpenWeatherMap provider now fetches its own endpoint and the Open-Meteo extras at the same time instead of one after the other. A weather round spends one request timeout rather than two, and the extras call goes out even when the OWM key is rejected.

#### Removed

- **Breaking:** Removed the `tools/ci/` scripts. A face repo moving to this engine should switch its workflows to the new actions in the same commit.
- **Breaking:** Removed `weather_store_location_name` and the weather store's `LOCATION_NAME` handler. Nothing read them. `STORE_TAG_WEATHER` moves to `0x12` with the struct, so a saved reading is refused once after the upgrade and the weather panels show placeholders until the next poll.

#### Fixed

- Fixed a nacked send retrying immediately when another send was queued during its backoff.
- Fixed a store enabled after startup while disabled not receiving the reply to its poll.
- Fixed `ICON_AUTOTRIM` and `ICON_TRIM_LOG` being impossible to override. They are `#ifndef`-guarded now, so a face can set either one before including `icon_cache.h` as the header always claimed.

### Wearer-Visible Changes

#### Changed

- The config page now prompts for a timezone city again when the saved place has no timezone.

#### Fixed

- Fixed settings replies larger than the outbox being sent partially. They are now skipped unless they fit in full.
- Fixed deleted calendar events remaining on the agenda. An empty calendar or removed feed now clears them.
- Fixed a cleared watchlist remaining on the watch and returning on the next launch.
- Fixed moved occurrences of repeating events disappearing from the agenda.
- Fixed repeated weather requests from the watch each starting a provider fetch, and a failed send leaving weather stuck until the phone app restarted.
- Fixed an error watchlist being sent back to the watch while the provider's quota gate remained closed.
- Fixed drizzle displaying the N/A icon with OpenWeatherMap.
- Fixed accented letters in calendar titles and stock statuses reaching the watch as different letters. The accent is now removed and the plain letter is retained.
- Fixed an overlong date format leaving the readout buffer unterminated for subsequent passes.
- Fixed every settings save requesting fresh weather. A field now counts as changed only when its value actually changes.
- Fixed timezone fields retaining the offset from when their city was selected. For example, a London selected in January previously ran an hour behind during summer. Places selected before this release have no saved timezone, so they retain the old offset until the city is selected again.
- Fixed the weather condition readout cutting a condition at the first underscore rather than at a trailing `_NIGHT`. `readout_weather_cond` now reads the generated label table, which applies the same rule as the phone.

## [1.1.0] - 2026-09-12

### Framework Changes

#### Added

- Added support for a repo that holds a single face at its root, laid out like a plain Pebble project with `config/`, `src/` and `resources/`. The build and the face release find that face by the name in its `config/pebble.appinfo.json`, and its changelog sits at the repo root.

## [1.0.0] - 2026-09-12

### Framework Changes

#### Added

- First release of the engine as its own repo, split out of the shared `lib/` in pebble-watchfaces.

[Unreleased]: https://github.com/AKlitbo/pebble-app-framework/compare/v9.1.0...HEAD
[9.1.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v9.0.0...v9.1.0
[9.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v8.0.0...v9.0.0
[8.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.7.0...v8.0.0
[7.7.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.6.0...v7.7.0
[7.6.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.5.0...v7.6.0
[7.5.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.4.0...v7.5.0
[7.4.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.3.0...v7.4.0
[7.3.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.2.0...v7.3.0
[7.2.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.1.1...v7.2.0
[7.1.1]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.1.0...v7.1.1
[7.1.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v7.0.0...v7.1.0
[7.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.5.0...v7.0.0
[6.5.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.4.0...v6.5.0
[6.4.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.3.2...v6.4.0
[6.3.2]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.3.1...v6.3.2
[6.3.1]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.3.0...v6.3.1
[6.3.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.2.1...v6.3.0
[6.2.1]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.2.0...v6.2.1
[6.2.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.1.0...v6.2.0
[6.1.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v6.0.0...v6.1.0
[6.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v5.0.0...v6.0.0
[5.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.6.0...v5.0.0
[4.6.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.5.0...v4.6.0
[4.5.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.4.1...v4.5.0
[4.4.1]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.4.0...v4.4.1
[4.4.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.3.0...v4.4.0
[4.3.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.2.0...v4.3.0
[4.2.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.1.0...v4.2.0
[4.1.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v4.0.0...v4.1.0
[4.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v3.0.0...v4.0.0
[3.0.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v2.2.0...v3.0.0
[2.2.0]: https://github.com/AKlitbo/pebble-app-framework/compare/v2.1.1...v2.2.0
[2.1.1]: https://github.com/AKlitbo/pebble-watchface-engine/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/AKlitbo/pebble-watchface-engine/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/AKlitbo/pebble-watchface-engine/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/AKlitbo/pebble-watchface-engine/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/AKlitbo/pebble-watchface-engine/releases/tag/v1.0.0
