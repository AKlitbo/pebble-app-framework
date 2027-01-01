# The Icons Plugin

The `icons` plugin turns a face's SVG icons into the PNGs the watch draws. A face lists each icon in `resources/icons.json` with the SVG it comes from and the size it shows at, and `paf gen <face> icons` draws every one as a white PNG at exactly that size, then writes a matching entry into the face's media list so the C code gets a resource id for each. `paf check` reports a face whose media list or icon PNGs have fallen behind its `icons.json`. What happens to the icons on the watch, from the cache to the tint, is on [Icons](icons.md).

The generator is [`generate-icons.ts`](../../src/plugins/icons/generate-icons.ts), the media list code is [`media.ts`](../../src/plugins/icons/media.ts), and the check is [`check-icons.ts`](../../src/plugins/icons/check-icons.ts). The plugin's [`package.json`](../../src/plugins/icons/package.json) names the generator and the check for `paf` under its `paf` key, and brings in sharp, which does the drawing. A unit that does not list the plugin never installs sharp.

## Turning It On

A unit lists the plugin under `plugins` in its `paf.config.json`, with `sources` naming the folder that holds the SVGs:

```json
{
  "plugins": {
    "icons": { "sources": "icons" }
  }
}
```

The folder can have any name, and its path is from the unit's own folder, so a unit under `watchfaces/` reaching a folder at the root of its repo writes `"../../icons"`. Without the setting, the generator reads the folder from the `ICON_SOURCES` environment variable, and with neither it stops and names the setting to add. It also stops when the folder is not there, or holds none of the SVGs the icons read, since a wrong folder would otherwise leave every icon on its old PNG with a warning each and pass. One SVG is enough, so a machine missing some sets still runs. `paf gen <face> icons` on a face whose SVGs are all missing stops too, since that run would draw nothing. Run with no face named, the generator does every face with an `icons.json` and stops only when none of them finds an SVG.

**SVGs by Path.** `icons.json` names each SVG by its path from the sources folder, without the `.svg`, so `status/bluetooth-on` reads `status/bluetooth-on.svg`. The folder can be laid out however suits the unit, with as many folders as it likes, nested as deep as it likes. A name that leads outside the sources folder, such as `../shared/bt`, stops the run.

**One Face at a Time.** `paf gen <face> icons` renders one face, and a face with no `resources/icons.json` gets an error saying so. `paf gen <face> all` only runs it on a face that has one.

**Only Regenerating Needs the SVGs.** A face commits its rendered PNGs and its media list, and nothing else reads the SVGs. A fresh clone or a CI job builds from the committed PNGs with no sources folder at all, so a repo can keep third-party artwork it is not free to share in a folder git ignores.

## Listing the Icons

`resources/icons.json` maps each icon's name to its SVG and its size in pixels, width first:

```json
{
  "bluetooth":         { "svg": "status/bluetooth-on",  "size": [14, 14] },
  "thermometer":       { "svg": "status/thermometer",   "size": [13, 17] },
  "thermometer-sm":    { "svg": "status/thermometer",   "size": [10, 13] },
  "weather-now-clear": { "svg": "weather/day-sunny",    "size": [24, 24] }
}
```

The name becomes both the file, `resources/icons/thermometer-sm.png`, and the resource id, `ICON_THERMOMETER_SM`, in capitals with each dash an underscore. The C code reaches it as `RESOURCE_ID_ICON_THERMOMETER_SM`.

**One Size per Icon.** Pebble draws a bitmap at its own size and never scales it, so each icon is drawn at exactly the size it shows at. A face that shows one glyph at two sizes lists it twice under two names, as the thermometer above does. Each face picks its own sizes, so the same condition can be 24 pixels on one face and 12 on another. The same PNG goes to every watch the face builds for.

**Names the Framework Looks For.** A face whose list holds `weather-now-na` gets the framework's weather lookup compiled in, and the lookup then expects the rest of the `weather-now-` set by name. [Icons](icons.md#weather-icons) covers the lookup.

## Packing a Set

An app can hold 256 resources at most, and a set such as the 28 phases of the moon takes one each. An icon that names a `pack` goes into one resource with the rest of its set instead:

```json
{
  "moon-sm-0": { "svg": "moon/new",        "size": [17, 17], "pack": "moons-sm" },
  "moon-sm-1": { "svg": "moon/crescent-1", "size": [17, 17], "pack": "moons-sm" }
}
```

The generator still draws each PNG, then packs the set into `resources/icons/moons-sm.g.bin` and lists that one file as `ICONS_MOONS_SM`. The icons in it have no resource id of their own. The C code asks for one by its place among that pack's icons in `icons.json`, counting from 0, with `ICON_IN_PACK(RESOURCE_ID_ICONS_MOONS_SM, 3)`, as [Icons from a Pack](icons.md#icons-from-a-pack) covers. A pack holds up to 255 icons of any sizes, and 64 KB in all. Its name takes small letters, digits, and dashes.

**Where the Packs Go.** A unit that keeps its generated data apart from its PNGs names another folder under each face's `resources/` as the plugin's `packs` setting, such as `"icons": { "sources": "icons", "packs": "data" }`, and the packs go to `resources/data/moons-sm.g.bin`. The PNGs stay in `resources/icons/`. The next `paf gen <face> icons` points the media entry at the new file, and the old pack is left on disk to delete. The setting is folder names with forward slashes, and the generator and the check stop on one that climbs out of `resources/`.

**White Icons Only.** A pack keeps how see-through each pixel is and nothing else, which is all a white icon has. The generator stops on an icon with a colour of its own.

**Not the Weather Lookup's Set.** The framework's weather lookup names each `weather-now-` icon's resource id, so a face using the lookup leaves that set unpacked.

**On One Watch Only.** A `targetPlatforms` written on the pack's entry in the media list stays there, the same as on an icon's.

## Drawing an SVG into a PNG

Before `sharp` draws an SVG, the generator makes its glyph white. Every `fill`, `stroke`, or `color` written as black becomes white, whether as an attribute or inside a `style`. An SVG whose root sets no fill gets a white fill on the root, and a white stroke too when the root sets no stroke either, which is the colour any shape without its own colour takes. A root that sets no `color` gets a white one, so a glyph drawn with `currentColor` comes out white. A colour the root sets in its `style` counts the same as an attribute, and each white attribute goes on only when the root does not already set it, since a second attribute of one name is an SVG `sharp` refuses. A root that already sets a fill, such as `fill="none"` on an outline icon, is left alone so the outline stays open rather than filling in solid. The change is a text replace on the SVG rather than a parsed document, so a colour set any other way, such as in a stylesheet or as a grey, comes through as drawn.

Next, `sharp` scales the drawing to fit the box `icons.json` gives, keeping its shape, and fills the rest of the box with clear pixels. A tall glyph in a square box sits centred, with clear space either side.

**Trimming to the Glyph.** Some SVGs draw a small glyph in the middle of a large empty canvas, so it comes out smaller than its neighbours at the same size. The generator draws an icon marked `trim` into a 240 pixel square first, crops it to the pixels more than about six percent visible, and only then fits it to its box, so the glyph itself fills it:

```json
"weather-hilo-up": { "svg": "weather/direction-up", "size": [14, 14], "trim": true }
```

Trimming removes the empty space in the SVG once, when the PNG is made. Fitting the trimmed glyph to a box of another shape still leaves clear space on one side, and the watch measures that border for lining icons up by their visible art, as [Lining Up by the Visible Art](icons.md#lining-up-by-the-visible-art) covers.

## Why the Icons Are White

```mermaid
flowchart LR
  svg["svg in the sources folder"] --> white["made white"]
  white --> fit["trimmed and fitted to its size"]
  fit --> png["committed png in resources/icons"]
  json["icons.json"] --> media["media list in pebble.appinfo.json"]
  png --> sdk["the Pebble SDK packs it as a colour table"]
  media --> sdk
  sdk --> get["icon_get loads it on the watch"]
  get --> tint["icon_tint repaints the table"]
```

The PNG sharp writes is full colour, and the Pebble SDK packs it before it reaches the watch. A picture with 16 or fewer colours becomes a colour table, as [What a Background Costs](frame-plugin.md#what-a-background-costs) covers. A white glyph with soft edges comes out with four entries, clear and white at three levels of see-through, and packs at two bits a pixel.

`icon_tint` repaints that table on the watch, so one white PNG serves every theme and any colour the wearer picks, as [Painting an Icon a Colour](icons.md#painting-an-icon-a-colour) covers. Forcing every glyph to one colour keeps its table down to those few shades of white. An SVG that kept a second colour would pack more entries and still tint to one flat colour, and past 16 colours it would have no table to tint at all. White is also what the icon shows on a face that draws it without a tint.

## When a Source Is Missing

An icon whose SVG is not in the sources folder keeps the PNG it already has, with a warning, so a machine missing one set still regenerates the rest. That only holds when the PNG is the size `icons.json` asks for. A PNG of another size was drawn before the size changed, and keeping it would draw the old size in the new spot, so the run stops. It also stops when there is no PNG to keep, since the build would fail on the missing resource.

The cost is that a mistyped SVG name on an icon that already has a PNG only warns, and the old PNG ships. The folder checks before any icon is drawn catch the common mistake, a `sources` setting that points at the wrong folder, so a warning is a fair price for keeping a partial set working.

## The Media List

Once the PNGs are drawn, the generator writes one bitmap entry per icon, and one raw entry per pack in place of its icons, into the `resources.media` list in the face's `pebble.appinfo.json`, which `paf build` turns into the face's `package.json`:

```json
{ "type": "bitmap", "name": "ICON_BLUETOOTH", "file": "icons/bluetooth.png" },
```

**The Icon Block Is Rebuilt Whole.** Any bitmap or `.g.bin` pack whose file sits under an `icons/` folder counts as one of the plugin's, and so does a `.g.bin` in any other folder whose name is a pack's, such as `ICONS_MOONS_SM` for `moons-sm.g.bin`, so a pack follows the `packs` setting wherever it moves and other files kept beside it stay in the list. The generator replaces the whole set from `icons.json`, in its order. An icon taken out of `icons.json` leaves the list, and so does a bitmap added there by hand under `icons/`. The icon's PNG stays on disk until someone deletes it, but nothing packs it.

**Hand Edits That Survive.** An icon the list already had keeps any extra field written on it, such as `targetPlatforms` to ship it on one watch only, or a `memoryFormat`. Running the generator again on a face that has not changed writes the same bytes.

## What `paf check` Catches

`paf check` builds each face's media list again from its `icons.json`, in memory, and compares it with the committed appinfo. An icon added to `icons.json` without a fresh `paf gen` would leave the C code with no resource id for it and the face would not build, so the check names the face and the `paf gen <face> icons` line that fixes it. It also reports a face that has an `icons.json` but no media list to write into.

`paf check` then reads the width and height out of each committed PNG's header and compares them with the size `icons.json` asks for. The generator draws every icon at exactly its size, so a PNG of another size was drawn before `icons.json` changed, and it would ship the old icon at the old size inside a box laid out for the new one. A missing PNG and a file that is not a PNG are reported too, each on its own line with the `paf gen <face> icons` line that fixes it. A pack is compared the same way, by the sizes it holds and their order, since the watch asks for a packed icon by its place. A stale media list is reported alone, since the same `paf gen` fixes the PNGs with it. The check reads only JSON and the PNG headers, so it needs no sources folder and no image library, and runs anywhere the unit does, CI included.

It cannot see an icon pointed at a different SVG or a changed `trim`, since both keep the PNG's size and the sources are not in the repo. Run `paf gen <face> icons` after any edit to `icons.json` to keep the two in step. [Commands](../paf/commands.md#paf-check) covers `paf check` itself.
