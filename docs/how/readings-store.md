# The Readings Store

The readings store holds plugin readings, one in each slot, and an icon for each when the face shows icons. A face without Plugin panels keeps five slots, one for each complication the wearer filled in the Pebble app. A face with them keeps 16, which its panels share, as [Plugin Panels](#plugin-panels) covers. Each reading comes from a Pebble app plugin on the phone, so a face only gets them from a Pebble app with plugins.

It lives in [`readings_store.h`](../../src/c/pebble/io/stores/readings_store.h) and its `.c` file beside it. The strip and the icons go over as [The Readings Strip](message-formats.md#the-readings-strip) sets out.

## Setting It Up

On the phone, the face sets `PLUGIN_READINGS` in its appinfo's `defines` and lists the feature in `startPebbleApp`:

```json
"defines": {
  "PLUGIN_READINGS": 1
}
```

```ts
startPebbleApp({ settingsConfig, features: [readings] });
```

The define brings `READINGS_STRIP` and `READINGS_REQUEST`, which the build adds to the face's message keys, and the build refuses the readings keys without it. `readings` on its own sends text only. A face that draws icons, or whose fonts hold other than printable ASCII, lists `readings.with` instead:

```ts
startPebbleApp({ settingsConfig, features: [readings.with({
  iconSize: { w: 14, h: 14 },
  labelChars: "[A-Z0-9 /.'+:-]",
  valueChars: '[ -~°]',
})] });
```

- **`iconSize`** is the largest size the face draws an icon at, each side held from 1 to 32 pixels. It brings `READINGS_ICON` too. A size that does not read gets no icons and a warning in the log. A face that draws its icons at another size on another watch gives the largest here and says each watch's own size on the watch, as The Icon Size below covers.
- **`labelChars`** and **`valueChars`** are the characters the label and name fonts, and the value and unit fonts, hold, written like a font's `characterRegex`. Left out, each is printable ASCII. A set that does not compile is named in the log, and printable ASCII stands in for it.
- **`uppercase`** is on unless set to `false`, as [How a Reading Becomes Text](#how-a-reading-becomes-text) covers.
- **`digitGroup`** is the character a number's digits are grouped by, in threes from four digits on, such as `"'"` for `8'423`. It is one character that is not a digit, a point, or a comma, and the value font has to hold it. Left out, numbers go ungrouped. Only a number the phone writes is grouped, never a plugin's own text, and a grouped number too long for the value goes ungrouped.

The face needs `manifestVersion` 2, as every plugin kind does, or the Pebble app lists no plugins to it. Readings adds no permission to the manifest. The Preferences plugin asks for none, and each picked source asks the wearer for its own when it starts, with no reason line, since the face never declared it. The Pebble app's default picks include the next event, so a face showing three or more slots asks for `Calendar` on a fresh install. A face can list a likely permission such as `Calendar` in its own `usesPermissions` with a reason and `"required": false`, which the build passes through and the app does not ask about until it is used.

A face that declares part of the key set fails to build, with the missing key named. A face with none of them gets the public calls as stubs, so every slot reads as nothing and nothing runs. A face that draws only text leaves `READINGS_ICON` out and carries no bitmap code.

On the watch, the face starts the store live beside a live system store, with the mask of the slots it shows:

```c
system_store_init((SystemConfig){.live = true, .vibe = vibe_bt_transition}, NULL);
readings_store_init((ReadingsConfig){.live = true, .mask = 0x03, .icon_size = GSize(14, 14)}, NULL);

readings_store_subscribe(redraw);
```

**The Mask.** Bit 0 is the first slot, up to bit 4 for the fifth on a face without Plugin panels and bit 15 on one with them, so `0x03` shows the first two. The store asks the phone with `READINGS_REQUEST`, which carries the mask, and the phone subscribes to those picks and no others, so a face showing two panels never wakes the watch for the other three or asks the wearer for their permissions. A slot outside the mask reads as nothing here, even when a reply for an earlier mask lands late.

**The Icon Size.** `icon_size` is the size this watch draws an icon at, and the ask carries it beside the mask. The phone sends icons at that size, held to the face's `iconSize`, so a face built for two watches can draw 14 pixel icons on one and 19 on the other, as with `GSize(PBL_IF_ROUND_ELSE(19, 14), PBL_IF_ROUND_ELSE(19, 14))`. Left at 0 by 0, the phone sends them at `iconSize`. A face that draws text only leaves it out.

**Changing the Slots.** When a settings save or a settings preview changes the layout, the face hands the new mask and icon size to `readings_store_reconfigure`. The phone hears it and sends only what changed, such as the readings and icons of the slots that came into the mask, or the icons at a new size. An icon stays at its old size until the new one lands. A slot that leaves the mask lets its reading and icon go, so a layout that brings it back shows a dash until the phone answers, and a mask of 0 clears every reading and tells the phone the face shows none. Switching `live` off in a reconfigure does the same. A store started not live, or with a mask of 0, sends a 0 a moment after launch, so a phone that subscribed for an earlier layout stops.

**Redraws.** The store calls the face back after any reading or icon changes. A face that repaints by tags gives the panels that show readings a readings tag, and one showing a time adds the time's tag too, since a time turns into a weekday at midnight with no new reading. [The Engine](engine.md) covers tags.

## Plugin Panels

A face can let the wearer build their own panels, each showing up to three fields of one instance of any installed plugin's source, such as a home plugin's garage door, or following one of the Pebble app's complications. The wearer builds them in the face's layout builder, keeps them in a library they can import and export as JSON, and places them at any size the face draws.

```ts
startPebbleApp({ settingsConfig, features: [readings.with({ iconSize: { w: 14, h: 14 }, pluginPanels: true })] });
```

`pluginPanels` brings `READINGS_PANELS`, `READINGS_PANELS_KEPT`, and `READINGS_PANEL_LIBRARY`, and the settings pair, since the panels only come back to the phone in the settings reply. The face puts `pluginPanelRows()` from [`plugin-panels.ts`](../../src/ts/readings/plugin-panels.ts) on its page, and its builder uses the other parts there, as [Building Plugin Panels](#building-plugin-panels) covers.

**The Budget.** A face shows at most 16 readings. Each field of each placed panel takes one, and two panels following the same complication share one. Every saved layout counts, the spare ones too, since a layout names a panel only by its watch number, `MOD_PLUGIN_1` to `MOD_PLUGIN_16`. The library can hold more than fits, up to 48 panels, since only placed panels count.

**The Slots.** `assignSlots` hands each placed reading the lowest run of free slots it needs and keeps it there while any layout places it, so an edit to one panel never moves another's reading. A panel's fields sit in consecutive slots. When no run fits but the count does, every reading is handed out afresh from slot 0 and blinks to dashes once.

**On the Watch.** The face reads `settings_plugin_panels()` and unpacks it with `readings_panels_read` from `core/wire/readings_panels.h`, which gives each watch number's field count, first slot, style, header, five colours (accent, value, icon, subtitle, and background, each 0 for the theme's), whether it draws its border, and the complication it follows. The header text rides the first field's `name`. A slot still waiting on its plugin, or on a permission, keeps its header text and its field's name in `label`, so the panel draws them over its dashes. The instance's name only comes with a reading, so until then a panel whose header shows it gets an empty `name`.

**Reading a Panel to Draw It.** `readings_panel_fields(number, room, &place, fields)` in [`readings_fields.h`](../../src/c/pebble/ui/readings_fields.h) reads one watch number's record and the fields it shows at a place, where `room` is how many fields the place holds, such as 1 for a small cell and 3 for a big one. A place too small for every field shows the first ones that fit. Each `ReadingsField` has its slot, its kind, its value as text with any moment already written out, the unit, a gauge from 0 to 100 or -1 for no bar, the caption's OF line and word, and the field's label and name. `readings_reason(kind, complication)` gives the words for a field that cannot show: WAITING for one waiting on a permission, NOT AVAILABLE for one no plugin can read or serve, and UNASSIGNED for a complication with nothing assigned in the Pebble app, the plugin pages' word for it, since only the Pebble app can fill it. A face's own settings page gives the same words from `panelReason` in the settings plugin's `plugin-view.ts`. An empty plugin field has no words and shows its dash under its name. The drawing is the face's own.

**The Mask.** The face hands the store only the slots its panels show, since a slot kept for nothing wakes the watch and can ask the wearer for a permission. For every place a panel is drawn on every look the watch can wear, it calls `readings_panel_slots_add(&slots, &place, room, icon)`, where `icon` says whether the face draws the first field's icon there. The store's `mask` is then `slots.mask`, and its `iconless` is `readings_panel_slots_iconless(&slots)`, the slots no place draws an icon for:

```c
ReadingsPanels panels;
readings_panels_read(settings_plugin_panels(), &panels);

// every cell that places a Plugin panel, on every look the watch can wear
ReadingsPanelSlots slots = {0};
for (int cell = 0; cell < cell_count; cell++)
{
    uint8_t number = cells[cell].plugin_number;
    readings_panel_slots_add(&slots, &panels.panel[number], room_of(cells[cell].size), true);
}

readings_store_init((ReadingsConfig){.live = true, .mask = slots.mask,
                                     .iconless = readings_panel_slots_iconless(&slots)}, NULL);
```

**Gauges and Goals.** Each number field of a Plugin panel picks its bar. Off draws none, even when the plugin sends a range. The plugin's bar follows the plugin's own range, and a number whose unit is `%` with no range counts as 0 to 100. My goal fills the value over a goal the wearer types, at least 0.1 with one decimal place at most, held to a full bar past it. A goal takes the word GOAL, LIMIT, or LEFT, and the plugin's bar can take one too, which writes the caption under the value, `OF 10'000` and `GOAL`, as the face's own goal panels write it. The plugin's bar writes it from the range's top, and only where the range starts at 0 or is the bare `%` one. LEFT changes only the word. A field that is not a number gets no bar and no caption whatever its choice. The phone writes the caption with no unit except `%`, grouped with `digitGroup`, and fitted to printable ASCII rather than `valueChars`, since the watch draws captions in the system font, which holds them all. It drops the `%` and then the grouping before it would ever cut the word. Panels following the same complication share one slot, so `shareComplicationGauge` writes the choice to all of them. `gaugeModes` and `defaultGauge` in `plugin-panels.ts` give the choices a field offers and the one it starts on, from whether the phone has read it as a range, a percentage, or a plain number.

**The Caption on the Watch.** `readings_slot_note` gives a slot's caption, its two parts either side of `READINGS_NOTE_BREAK`, `|`, so a panel draws them as two lines, joins them with a space where one line fits, or leaves the word out on a round panel. The gauge rides the slot as any reading's does.

**Kept for a Restore.** The watch keeps the placed panels on persist keys 240 to 244, which every face leaves free, so a reinstalled Pebble app gets them back from the settings reply. The library itself stays on the phone, so an unplaced panel is lost with the Pebble app unless it was exported.

**The Editor's List.** The page opens with a catalogue of each installed plugin's declarations and the phone's copy of what each last served. When the wearer opens a plugin in the editor, the page asks the phone code to read it over the config page bridge, and the phone reads each of its sources that needs no permission the face lacks for up to 3 seconds. A source behind one lists its first instance alone, labelled with the permission, since reading it would have the Pebble app ask the wearer. The Pebble app lists each permission as an object, and a manifest can write one as its name, so the phone reads the name from either, and the label reads it with spaces, as in "Notification 1 (Needs Notifications)". Each instance also carries its `name` without that note, which `pickedFrom` keeps as the panel's instance label and a new panel can take as its name. A source listing a permission with no name is left unread too, and its label says it needs a permission. A field offered only as an icon, an image, or a series is left out, since a slot shows one value. The page carries up to 20 instances of each source, 64 KB of the copy and 32 KB of the declarations, both measured as the page escapes them, since plugins wrote their text, and each plugin's name cut to 32 bytes. A plugin whose declarations would pass that cap is listed by name alone until the wearer opens it. A read that gets nothing back, from a plugin too slow or an error, keeps the copy as it was, and the phone answers the editor inside 3 seconds even when a permission check never does. The editor waits up to 4 seconds on a read before it keeps the list it had.

**The Complications on the Page.** The editor lists each complication by what it is, its source's category and its property made readable, such as Weather: Pressure, rather than what it reads now. The picks' own subscription runs only while a shown panel follows a complication, so the phone keeps the last picks it read under `readings:picks`, and the page opens with those. `readPicks` then asks the phone over the config page bridge, and the phone answers from the running subscription or reads the picks once with a short subscription of its own, which it ends inside the same 3 seconds. A complication with nothing picked in the Pebble app reads as empty. A complication's reading is named by its field, such as PRESSURE, unless its panel's header is set to its instance's name, since a weather complication's instance is a place. The catalogue gives each complication a panel follows its reading now and its instance's `name`, so the page can draw either header.

**Named Plugins.** A panel reads from the one plugin it names. The Pebble app takes that as a preference and answers from another plugin when it is gone, so the phone goes to no plugin rather than show the other plugin's reading. A panel whose plugin is missing shows its fields as unavailable, and its editor says Not Available.

**What It Costs.** A face with Plugin panels holds about 1.5 KB of heap for 16 slots with their captions and icon pointers, and each icon takes about 160 bytes more at 14 pixels or 250 at 19. The store takes the 1.5 KB while the mask shows a slot and gives it back when the face shows none, so a wearer who places no panel that reads one keeps it for the rest of the face. A heap with no room for it leaves the slots on dashes until a strip arrives that finds room, and the store then asks the phone for everything again. Its inbox has to hold the larger of a full strip, about 1.4 KB, and a settings save carrying both long texts, the kept panels at up to 1 KB beside a face's own. Nothing on the watch checks that beyond each long text, so the face sizes its inbox for both.

### Building Plugin Panels

A face with `readings.with({ pluginPanels: true })` lets the wearer build Plugin panels in the builder on its [own settings page](own-settings-page.md), and the build refuses it on a face with no `settingsPage`, since a Clay page cannot draw the catalogue row. The settings plugin draws the tab and the editor, as [Plugin Panels](settings-plugin.md#plugin-panels) covers. The framework gives the builder its parts in [`plugin-panels.ts`](../../src/ts/readings/plugin-panels.ts), with no import of the readings driver, and the builder owns its palette, its editor, and its placements:

* **`pluginPicks: true`** marks a choice row whose watch setting holds a Plugin panel past the row's own list, one pick for each of the `READINGS_PANELS_MAX` watch numbers, as a slot that shows either one of the face's readouts or a panel does. Only the face's own page places those picks, and the mark lets a dev build's settings place them too.
* **`pluginPanelRows()`** gives the hidden rows the page needs: `READINGS_PANELS`, `READINGS_PANELS_KEPT`, and `READINGS_PANEL_LIBRARY` as hidden stores, and the catalogue row, which the readings feature fills as the page opens with every installed plugin's declarations, the phone's copy of what each last served, and what each complication shows now. The face puts them beside its builder.
* **`pickOptions(catalogue)`** builds the editor's list: the complications first, then each plugin, its sources, their instances, and each instance's fields with their values. It leaves out the Pebble app's built-in Preferences plugin, whose units and weather places are settings the face already shows and whose complication picks head the list on their own. **`catalogueHas(catalogue, uuid)`** says whether the phone has a plugin, listed or not, so an editor reads a panel saved on Preferences as on the phone rather than missing, and the phone still fills it. **`readPlugin(uuid, catalogue)`** asks the phone code to read one plugin over the config page bridge when the wearer opens it, and works from the embedded copy where the bridge is missing. **`pickedFrom(plugin, source, instance, fields)`** gives the `from` a panel keeps for a pick in that list, with the plugin's name and the instance's own name, without its label's permission note, each cut to the 32 bytes `checkPanel` allows, so a long place name can still be picked. Neither name reaches the watch.
* **`checkPanel`** gives each reason a panel cannot be kept, counting every text in UTF-8 bytes, keeping a placed panel's size, and refusing a smaller size until the extra fields are removed.
* **`panelReading(id, panel)`** gives the reading a panel takes and how many slots it needs, one for each field up to 3, or the one slot every panel following the same complication shares, so a builder counts its readings the way the save hands them out.
* **`assignSlots`** hands out the watch numbers and slots across every saved layout, and **`panelPlaces`** and **`keptPanels`** build what `packReadingsPanels` and `packKeptPanels` write into the two hidden stores on save, the panels the watch's own layouts place first in the kept text.
* **`panelSettings`** is the save path in one call. From the saved layouts' panel ids, the watch's own layouts, the library, and the handout to keep, it runs `assignSlots` and gives the `READINGS_PANELS` text, the kept text, the watch numbers the kept text had no room for, and the library's JSON with each placed panel's number set and every other panel's cleared, so the three stores never disagree.
* **`readLibraryState`** reads the library store and says whether it read at all. A missing store, an empty text, or text that does not read gives `parsed: false`, and the builder writes and empties nothing then, so a page built before its stores never wipes a placement. **`assignmentFrom(library, places)`** rebuilds the handout the last save kept, from each panel's number and the slot its `READINGS_PANELS` record reads, so a reopened page keeps every reading where the watch already reads it.
* **`panelsFromKept`** rebuilds the library after a Pebble app reinstall, when the library is empty and the watch handed the placed panels back. Each panel's look comes from its `READINGS_PANELS` record and its size from the layouts that place it, which the builder passes by watch number. It is named from the catalogue's label for its instance, or "Complication N", or "Panel N". A panel no layout places is left out.
* **`exportPanels`** and **`importPanels`** write and read the shared JSON, for a read only text area with a Copy button and a text area to paste into. An import takes each good panel unplaced and lists each one it refused with why.
* **`emptyPluginRecords`** empties the Plugin panel records out of a layout brought in from another face or phone, since a watch number there names a panel this library may not hold, and says how many it emptied. Given the numbers the library holds, it empties only the records whose number no panel holds.

## The Phone Side

The phone follows the wearer's picks in the Pebble app and subscribes to the plugins behind them, in [`readings.ts`](../../src/ts/plugin-sources/readings.ts). The picks are the built-in Preferences plugin's `preferences/complications` source, one instance for each filled slot.

- **Only Shown Slots.** It subscribes only to the picks inside the watch's mask, so the wearer is never asked for a permission a panel the face does not show would need. It keeps the last mask between restarts of the phone code. A phone that has never heard one subscribes to nothing until the watch asks.
- **One Subscription a Source.** Picks from one source, such as a place's temperature and its condition, share one subscription that asks for every property they name and as many instances as the furthest pick needs. One runs for each source a shown slot reads, beside the picks' own, so a face without Plugin panels runs up to six at once. Their state stays in memory, so a face's own weather or calendar settings page never reads a reading's errors.
- **Waiting for the Sources.** After the phone code starts, the strip waits up to 2 seconds for the picks and their sources to answer, so the panels keep their readings rather than blinking to dashes.
- **A Fresh Ask Gets Everything.** The watch holds nothing after a launch, so its asks go fresh until a strip lands after the first one has gone, and so do its asks when the phone comes back. An ask that takes the place of a fresh one still waiting in the outbox keeps its flag. A fresh ask has the phone send the strip and each shown slot's icon again. That is one strip of up to about 360 bytes on a face without Plugin panels, and up to 2.7 KB of icons at the 32 pixel cap, about 600 bytes at 14 pixels. Any other ask comes from a layout change, and the phone sends only what changed, since the watch keeps the readings and icons of the slots still shown. It forgets the slots that left, so one shown again gets its reading and icon back. A slot that leaves and comes back before the phone has sent a strip showing it gone makes the ask fresh, since an ask still waiting to go carries only the newest mask and the phone may never have heard it leave.
- **Previews Read the Panels at Once.** A preview from a face's own settings page is saved on the phone before the watch asks, so the phone reads where each slot's reading comes from on every ask. A panel the preview adds shows its reading straight away rather than a dash until the save goes to the watch.

A slot's kind on the watch says what the phone found:

| Kind | Means |
| :-- | :-- |
| empty | no pick in the slot, the slot is not shown, the source has not answered yet, or the pick asks for an instance the source does not have, such as a second event when there is one |
| waiting | the wearer has not given the permission the source needs. The subscription stays open, so the reading follows once they allow it |
| no plugin | nothing on the phone serves the picks, as on a Pebble app from before complications or with its Preferences plugin turned off |
| unavailable | nothing serves the pick's own source, or nothing in the property can be drawn |

Any other error from a plugin leaves the slot on what it last showed.

## How a Reading Becomes Text

The phone turns each pick into a slot before it sends it, in [`reading-text.ts`](../../src/ts/plugin-sources/reading-text.ts). A plugin often sends a reading in several shapes at once, and the first one that reads wins:

1. A time, which the watch writes in the wearer's own style, and as a weekday once it is days away.
2. A number with a range, with its unit and a gauge.
3. The plugin's short text. When it is only the number and the unit the plugin sent beside it, it goes as the number with its unit in its own field, so `21 mi` beside 21.2 miles goes as `21.2` and `MI`. A text showing more digits after its point than the number keeps goes as written, so `187,34 €` keeps its cents and `0.00001234 BTC` never reads 0, as long as the face's fonts can draw every character of it. A text with words in it, such as `Charging 80%`, stays whole.
4. A number with no range, with its unit.
5. A yes or no, as ON or OFF.
6. The plugin's long text.

A number keeps one decimal at most, so 21.2 miles reads `21.2` and 74.0 reads `74`. A unit is never dropped: one the fonts cannot draw is folded, so `µg/m³` reads `UG/M3`, and the panel decides how to fit it.

The face says which characters its fonts hold, one set for the label and name and one for the value and unit, written like a font's `characterRegex`. The text is uppercased, unless the face turns that off, then each character the fonts cannot draw is folded to a plain form they can, so `Café` reads `CAFE`, or dropped. A number's own digits are never filtered, since dropping a point would change the reading. A value with nothing left in it shows as unavailable.

## On the Settings Page

The wearer picks complications in the Pebble app, not on the face's settings page, so the page shows notes only, at the foot of the page or under a row the face marks with `pluginSourceRows: 'readings'`. They say where the readings are picked, how to enable the Preferences plugin while the phone lists nothing serving the picks, and that no complications are picked when the picks last came back empty. A face can give its own wording for them under `readings` in `pluginTexts`. The supported plugins panel leaves readings out, since its words send the wearer to Preferred Sources, which does not decide complications.

**Naming the Complications.** A face's own settings page can name each complication, with or without Plugin panels. The settings app's `readCatalogue` sends the phone `readPicks` before the page draws, and the phone answers as [The Complications on the Page](#plugin-panels) covers, with each complication's `label`, such as Complication 2, its `value`, the pick named as its category and property made readable, such as Phone: Battery Level, and the `pick` itself, its category, item, index, and property. While the watch shows a complication and its source has answered, the entry also carries `reading`, what it reads now, such as `74 %`, and `name`, its instance's name. A complication the watch does not show gets no reading, since reading it would start its source and could ask the wearer for a permission. The settings app hands the catalogue to the face's model in `read` and to its pages as `useShell().catalogue`.

On a face without Plugin panels the catalogue holds the complications alone, with no plugins and no copy, and the phone still turns away a read of one plugin, since there is no editor to list it in. A face can put the catalogue row, `{ type: PANEL_CATALOGUE_TYPE, defaultValue: '' }` with `PANEL_CATALOGUE_TYPE` from [`plugin-panels.ts`](../../src/ts/readings/plugin-panels.ts), on its page so a page whose read gets no answer still opens with the picks the phone last read. The Pebble app's own plugins name their categories `weather`, `calendar`, `phone`, `music`, and `finance`, for a face that draws an icon for each. A pick from any other plugin names that plugin's own category, such as `home`.

A face that places a panel showing a complication lists `readings` in the panel's plugin kinds, so the page warns under the watch while nothing serves the picks, naming the Preferences plugin, as [Warning about Panels That Need a Plugin](plugin-sources.md#warning-about-panels-that-need-a-plugin) covers.

## Reading It

`readings_store_slot` gives a slot's reading, or `NULL` for a slot outside the mask or past what the phone sent. `readings_slot_shows` says what it shows: a dash, the text the phone sent, or a time the watch writes. A slot that is empty, waiting on a permission, unreadable with no plugin to read it, or unavailable shows a dash, and the panel reads its kind to say why, such as "NEEDS ACCESS" for one waiting.

**What a Complication Is.** On a face without Plugin panels, a complication slot's `label` is its property made readable, such as `BATTERY LEVEL` or `TEMPERATURE`, and its `name` is its pick's category, such as `PHONE` or `WEATHER`, both uppercased unless the face turns that off. The face can match the category to an icon of its own, the Pebble app's own plugins being `WEATHER`, `CALENDAR`, `PHONE`, `MUSIC`, and `FINANCE`, and keep a fallback for a category from any other plugin. A slot keeps both while it waits on a permission, so the face can draw the icon beside its dash. An empty slot has both empty. On a face with Plugin panels the `name` is the panel's header text, as [On the Watch](#plugin-panels) covers.

`readout_reading` writes a slot's value and returns what goes beside it, the unit or `AM` or `PM`, as [Readouts](readouts.md#a-reading) covers. A panel that copies a slot's `label` or `name` into a buffer of its own uses `cstring_fit_whole` from `core/text/cstring_fit.h`, which cuts the text short of a character it would split, since half of a `°` draws as a box.

`readings_store_icon` gives a slot's icon and whether to tint it. An icon is a glyph to tint to the panel's colour, and a colour image is drawn as it is. An icon only shows beside a reading, so a slot showing a dash never has one. A face that draws some slots without an icon, such as a panel's second and third fields, names them in `iconless`, and the store keeps no icon for them, which saves each one's pixels and palette on the heap. The store owns each bitmap and frees it when it changes, so a face reads it again on every redraw rather than keeping it, and calls `readings_store_deinit` from its own deinit.

**The Size Limit.** A full strip is 1 byte for the count and 69 for each slot at its longest, 346 bytes for five slots and about 355 with the message around it. A face with Plugin panels packs up to the last slot it shows, and each slot can carry a caption of up to 20 bytes more, 1425 bytes for all 16. An icon's message holds `5 + colours + ceil(w / 2) * h` bytes, with up to 16 colours and each side up to 32 pixels, and about 8 bytes more for the message around it. That is about 120 bytes for a 14 square and 541 at the 32 square cap. The face's inbox has to hold the larger of the biggest of these and its settings save, as [Opening the Connection](talking-to-the-phone.md#opening-the-connection) covers. Each icon takes the same pixel bytes off the heap, plus its palette, so five at the cap stay under 3 KB.

## Not Saved, and Kept When the Phone Drops

The store saves nothing to flash. A strip would not fit one saved value, icons are far bigger, and a reading that changes every minute would write flash each time. So a launch starts empty and asks, and the panels show dashes for the few seconds the phone takes to answer.

When the phone drops, the readings and icons stay, since most of them change slowly, such as a sunset, the next event, or a temperature. A face can mark them as stale meanwhile by reading `system_store_bluetooth()`. When the phone comes back, the store asks again as fresh, and the answer replaces what it held.

## Seeded for Screenshots

A store started with `live` false shows its seed and takes no messages, as every store does. The seed holds a strip, and a resource id and a tint bit for each slot's icon, which the store loads and owns like any icon it was sent. A seeded icon needs `READINGS_ICON` too. A dev build seeds the store from the `readings` block of the unit's `paf.dev.config.json`, as [Readings from the Config](dev-plugin.md#readings-from-the-config) covers.

```c
static const ReadingSlot SEED[] = {
    {.kind = READINGS_KIND_NUMBER, .gauge = 74, .label = "BATTERY", .value = "74", .unit = "%"},
};

readings_store_init((ReadingsConfig){.live = false, .mask = 0x01},
                    &(ReadingsSeed){.slots = SEED, .count = 1, .icon_resource = {RESOURCE_ID_ICON_PHONE}, .icon_tint = 0x01});
```
