# The Readings Store

The readings store holds the Pebble app's complication readings: up to five, one for each slot the wearer filled in the Pebble app, and an icon for each when the face shows icons. Each reading comes from a Pebble app plugin on the phone, so a face only gets them from a Pebble app with plugins, while its Preferences plugin is enabled.

It lives in [`readings_store.h`](../../src/c/pebble/io/stores/readings_store.h) and its `.c` file beside it. The strip and the icons go over as [The Readings Strip](message-formats.md#the-readings-strip) sets out.

## Setting It Up

On the phone, the face sets `PLUGIN_READINGS` in its appinfo's `defines` and lists the feature in `startPebbleApp`:

```json
"defines": {
  "PLUGIN_READINGS": 1
}
```

```ts
startPebbleApp({ clayConfig, features: [readings] });
```

The define brings `READINGS_STRIP` and `READINGS_REQUEST`, which the build adds to the face's message keys, and the build refuses the readings keys without it. `readings` on its own sends text only. A face that draws icons, or whose fonts hold other than printable ASCII, lists `readings.with` instead:

```ts
startPebbleApp({ clayConfig, features: [readings.with({
  iconSize: { w: 14, h: 14 },
  labelChars: "[A-Z0-9 /.'+:-]",
  valueChars: '[ -~°]',
})] });
```

- **`iconSize`** is the largest size the face draws an icon at, each side held from 1 to 32 pixels. It brings `READINGS_ICON` too. A size that does not read gets no icons and a warning in the log. A face that draws its icons at another size on another watch gives the largest here and says each watch's own size on the watch, as The Icon Size below covers.
- **`labelChars`** and **`valueChars`** are the characters the label and name fonts, and the value and unit fonts, hold, written like a font's `characterRegex`. Left out, each is printable ASCII. A set that does not compile is named in the log, and printable ASCII stands in for it.
- **`uppercase`** is on unless set to `false`, as [How a Reading Becomes Text](#how-a-reading-becomes-text) covers.

The face needs `manifestVersion` 2, as every plugin kind does, or the Pebble app lists no plugins to it. Readings adds no permission to the manifest. The Preferences plugin asks for none, and each picked source asks the wearer for its own when it starts, with no reason line, since the face never declared it. The Pebble app's default picks include the next event, so a face showing three or more slots asks for `Calendar` on a fresh install. A face can list a likely permission such as `Calendar` in its own `usesPermissions` with a reason and `"required": false`, which the build passes through and the app does not ask about until it is used.

A face that declares part of the key set fails to build, with the missing key named. A face with none of them gets the public calls as stubs, so every slot reads as nothing and nothing runs. A face that draws only text leaves `READINGS_ICON` out and carries no bitmap code.

On the watch, the face starts the store live beside a live system store, with the mask of the slots it shows:

```c
system_store_init((SystemConfig){.live = true, .vibe = vibe_bt_transition}, NULL);
readings_store_init((ReadingsConfig){.live = true, .mask = 0x03, .icon_size = GSize(14, 14)}, NULL);

readings_store_subscribe(redraw);
```

**The Mask.** Bit 0 is the first slot, up to bit 4 for the fifth, so `0x03` shows the first two. The store asks the phone with `READINGS_REQUEST`, which carries the mask, and the phone subscribes to those picks and no others, so a face showing two panels never wakes the watch for the other three or asks the wearer for their permissions. A slot outside the mask reads as nothing here, even when a reply for an earlier mask lands late.

**The Icon Size.** `icon_size` is the size this watch draws an icon at, and the ask carries it beside the mask. The phone sends icons at that size, held to the face's `iconSize`, so a face built for two watches can draw 14 pixel icons on one and 19 on the other, as with `GSize(PBL_IF_ROUND_ELSE(19, 14), PBL_IF_ROUND_ELSE(19, 14))`. Left at 0 by 0, the phone sends them at `iconSize`. A face that draws text only leaves it out.

**Changing the Slots.** When a settings save changes the layout, the face hands the new mask and icon size to `readings_store_reconfigure`. The phone hears it and sends the readings again, the icons at the new size. An icon stays at its old size until the new one lands. A slot that leaves the mask lets its reading and icon go, so a layout that brings it back shows a dash until the phone answers, and a mask of 0 clears every reading and tells the phone the face shows none. Switching `live` off in a reconfigure does the same. A store started not live, or with a mask of 0, sends a 0 a moment after launch, so a phone that subscribed for an earlier layout stops.

**Redraws.** The store calls the face back after any reading or icon changes. A face that repaints by tags gives the panels that show readings a readings tag, and one showing a time adds the time's tag too, since a time turns into a weekday at midnight with no new reading. [The Engine](engine.md) covers tags.

## The Phone Side

The phone follows the wearer's picks in the Pebble app and subscribes to the plugins behind them, in [`readings.ts`](../../src/ts/plugin-sources/readings.ts). The picks are the built-in Preferences plugin's `preferences/complications` source, one instance for each filled slot.

- **Only Shown Slots.** It subscribes only to the picks inside the watch's mask, so the wearer is never asked for a permission a panel the face does not show would need. It keeps the last mask between restarts of the phone code. A phone that has never heard one subscribes to nothing until the watch asks.
- **One Subscription a Source.** Picks from one source, such as a place's temperature and its condition, share one subscription that asks for every property they name and as many instances as the furthest pick needs. Up to six subscriptions run at once, the picks' own and one for each source. Their state stays in memory, so a face's own weather or calendar settings page never reads a reading's errors.
- **Waiting for the Sources.** After the phone code starts, the strip waits up to 2 seconds for the picks and their sources to answer, so the panels keep their readings rather than blinking to dashes.
- **Each Ask Gets Everything.** The watch holds nothing after a launch, so every ask has the phone send the strip and each shown slot's icon again. That is one strip of up to about 320 bytes, and up to 2.7 KB of icons at the 32 pixel cap, about 600 bytes at 14 pixels. Between asks the phone sends only what changed.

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

A face that places a Complication panel with a builder lists `readings` in the panel's plugin kinds, so the page warns under the watch while nothing serves the picks, naming the Preferences plugin, as [Warning about Panels That Need a Plugin](settings-page.md#warning-about-panels-that-need-a-plugin) covers.

## Reading It

`readings_store_slot` gives a slot's reading, or `NULL` for a slot outside the mask or past what the phone sent. `readings_slot_shows` says what it shows: a dash, the text the phone sent, or a time the watch writes. A slot that is empty, waiting on a permission, unreadable with no plugin to read it, or unavailable shows a dash, and the panel reads its kind to say why, such as "NEEDS ACCESS" for one waiting.

`readout_reading` writes a slot's value and returns what goes beside it, the unit or `AM` or `PM`, as [Readouts](readouts.md#a-reading) covers. A panel that copies a slot's `label` or `name` into a buffer of its own uses `cstring_fit_whole` from `core/text/cstring_fit.h`, which cuts the text short of a character it would split, since half of a `°` draws as a box.

`readings_store_icon` gives a slot's icon and whether to tint it. An icon is a glyph to tint to the panel's colour, and a colour image is drawn as it is. An icon only shows beside a reading, so a slot showing a dash never has one. The store owns each bitmap and frees it when it changes, so a face reads it again on every redraw rather than keeping it, and calls `readings_store_deinit` from its own deinit.

**The Size Limit.** A full strip is 1 byte for the count and 62 for each slot at its longest, 311 bytes, and about 320 with the message around it. An icon's message holds `5 + colours + ceil(w / 2) * h` bytes, with up to 16 colours and each side up to 32 pixels, and about 8 bytes more for the message around it. That is about 120 bytes for a 14 square and 541 at the 32 square cap. The face's inbox has to hold the largest as well as its settings save, as [Opening the Connection](talking-to-the-phone.md#opening-the-connection) covers. Each icon takes the same pixel bytes off the heap, plus its palette, so five at the cap stay under 3 KB.

## Not Saved, and Kept When the Phone Drops

The store saves nothing to flash. A strip would not fit one saved value, icons are far bigger, and a reading that changes every minute would write flash each time. So a launch starts empty and asks, and the panels show dashes for the few seconds the phone takes to answer.

When the phone drops, the readings and icons stay, since most of them change slowly, such as a sunset, the next event, or a temperature. A face that wants to mark them as stale meanwhile reads `system_store_bluetooth()`. When the phone comes back, the store asks again, and the answer replaces what it held. Every ask has the phone send the strip and each shown slot's icon again.

## Seeded for Screenshots

A store started with `live` false shows its seed and takes no messages, as every store does. The seed holds a strip, and a resource id and a tint bit for each slot's icon, which the store loads and owns like any icon it was sent. A seeded icon needs `READINGS_ICON` too. A dev build seeds the store from the `readings` block of the unit's `paf.dev.config.json`, as [Readings from the Config](dev-plugin.md#readings-from-the-config) covers.

```c
static const ReadingsStrip SEED = {
    .count = 1,
    .slot = {{.kind = READINGS_KIND_NUMBER, .gauge = 74, .label = "BATTERY", .value = "74", .unit = "%"}},
};

readings_store_init((ReadingsConfig){.live = false, .mask = 0x01},
                    &(ReadingsSeed){.strip = &SEED, .icon_resource = {RESOURCE_ID_ICON_PHONE}, .icon_tint = 0x01});
```
