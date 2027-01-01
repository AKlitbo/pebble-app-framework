# The Thumbnails Plugin

The `thumbnails` plugin puts real pictures on a face's settings page as base64 data URLs, each kind with its own generator and check. It puts a picture of each panel on a face with a layout editor, so a drag and drop grid or a slot editor shows each panel the way it looks on the watch rather than as an emoji on a coloured tile. It also puts a picture of each theme under the theme picker, so a wearer sees the palette before they choose it. Neither draws the pictures. They are made outside the framework and committed with the face.

The panel generator is [`embed-thumbnails.ts`](../../src/plugins/thumbnails/embed-thumbnails.ts) with the check [`check-thumbnails.ts`](../../src/plugins/thumbnails/check-thumbnails.ts), and the theme-preview generator is [`embed-theme-previews.ts`](../../src/plugins/thumbnails/embed-theme-previews.ts) with the check [`check-theme-previews.ts`](../../src/plugins/thumbnails/check-theme-previews.ts), all registered in the plugin's [`package.json`](../../src/plugins/thumbnails/package.json). Both encode through [`data-url.ts`](../../src/plugins/thumbnails/data-url.ts). The lookup an editor runs for a panel picture is [`thumbs.ts`](../../src/ts/clay/builder/ts/shared/thumbs.ts). [The Settings Page](settings-page.md#a-faces-own-builder) covers how the editors themselves are written and bundled.

Most of this page is about the panel pictures. [Theme Previews](#theme-previews) at the end covers the theme pictures, which are simpler.

## Turning It On

A unit lists the plugin under `plugins` in its `paf.config.json`. With no settings it embeds one picture of each panel:

```json
{
  "plugins": {
    "thumbnails": {}
  }
}
```

Its settings are `sets`, which names extra sets of panel pictures, as [Extra Sets of Pictures](#extra-sets-of-pictures) covers, and `masks`, which names the face's mask scheme, as [Panel Masks](#panel-masks) covers. The plugin's `paf` key offers a `thumbnails` generator, with `resources/thumbnails` as its `when`, and a `theme-previews` generator, with `resources/theme-previews.json` as its `when`. It adds both checks to `paf check`, and offers the `pack-thumbnails` tool, as [Packing the Pictures](#packing-the-pictures) covers, and the `masks` tool. So `paf gen <face> all` runs each generator only for a face that has its folder or file, and `paf gen <face> thumbnails` runs the panel one on its own. A family lists the plugin once, and each face in it that keeps a folder gets its own generated file. A face that names `settingsPage` has no Clay page to import the files, so both generators print a line and write nothing for it, and both checks pass over it. Each generator and its check turn back on for such a face once its `src/pkjs/clay` folder keeps one of that generator's files, or code anywhere under its `src` folder imports one. That includes the phone code and the face's own page. When `settingsPage.entry` sits outside `src`, its folder counts too, and an entry in the face folder itself counts as just that file. So a page that imports only the theme previews leaves its `resources/thumbnails` alone. It can still keep `resources/thumbnails` or `resources/theme-previews.json` for its own page's tools to read. [`paf gen`](../paf/commands.md#paf-gen) and [Generators](../paf/workflows.md#generators) cover how the generators are found and ordered.

## What a Face Provides

**The Pictures.** Each PNG is named `<slug>-<size>.png`. The generator splits the name on its last dash, so a slug can hold dashes of its own and `weekday-dots-1x2.png` is the `weekday-dots` panel at `1x2`. A size cannot hold a dash. A panel that fits several sizes has one picture for each, so a Battery panel at two sizes comes as `battery-1x2.png` and `battery-2x2.png`. The pictures are drawn at the size the editor shows them, so they stay small.

**The Module List.** The face's `src/pkjs/clay/module-meta.ts` is the label-keyed list its editors already read for each panel's emoji and tint. Each row's `slug` is the file name stem its pictures use, so the list of panels lives in one place. The same file exports `thumbnailSizes`, the sizes a picture may come in:

```ts
const moduleMeta: Record<string, ModuleMeta> = {
  'Battery': { icon: '🔋', blockColor: '#f0a500', slug: 'battery' },
  'Weather': { icon: '🌤', blockColor: '#1e88e5', slug: 'weather' },
};

export const thumbnailSizes = ['1x2', '2x2'];

export default moduleMeta;
```

**Sizes Belong to the Face.** Each face draws its own panel shapes, so the framework keeps no list of sizes. A grid face might offer `1x2` and `2x2` blocks, and a face with fixed slots a `slot` and a `tall` size. A face with a `resources/thumbnails` folder but no `module-meta.ts`, or one that does not export `thumbnailSizes`, stops the generator with a message naming what is missing.

## What `paf gen` Writes

The generator reads every PNG in the folder, matches it to a row of the module list, and writes `src/pkjs/clay/module-thumbnails.g.js` in the face:

```js
// generated by the thumbnails plugin
// do not edit by hand: run `paf gen <face> thumbnails` after changing the pictures
module.exports = {
  "Battery": { "1x2": "data:image/png;base64,iVBORw0KGgo…", "2x2": "data:image/png;base64,iVBORw0KGgo…" },
  "Weather": { "1x2": "data:image/png;base64,iVBORw0KGgo…" },
};
```

**Keyed by Label.** Each entry is filed under the panel's label, then its size. The editors match a panel's icon and tint by label too, so a picture stays with its panel even when the numbers behind the panels are renumbered. The slug only exists to name the files.

**The Bytes on Disk.** Each picture goes into the file as the committed PNG's own bytes, so the same pictures write the same file on every machine and `paf check` on another one agrees. [Packing the Pictures](#packing-the-pictures) covers shrinking them first.

**The Same File Every Run.** Rows follow the order of the module list, and each row's sizes are sorted, so an unchanged folder writes the same file byte for byte. A diff of the committed file shows only the pictures that really changed.

**Nothing Is Written on a Problem.** The generator matches every PNG before it writes anything. A PNG whose slug no panel claims, or whose size the face does not list, stops the run. So does a panel with no picture at all, and so do two panels sharing one slug, which would hand both the same pictures and leave one of them blank. The run names each file or slug at fault, and for a PNG says whether its name matches no panel, has no size after the panel's name, or carries a size the face does not list. It leaves the committed file as it was, rather than replacing a good file with a broken one.

**One Picture Is Enough.** A panel counts as covered once it has a picture at any size. Most panels fit only one or two of the sizes a face offers, so asking for every size would fail every face. The cost is that a panel offered at a size it has no picture for is not caught here. The editor shows its emoji tile at that size instead.

## Packing the Pictures

The plugin offers a `pack-thumbnails` tool that shrinks a face's panel PNGs on disk. It rewrites each picture of 256 colours or fewer as a palette PNG with sharp, with no dither, then reads it back and compares it with the original pixel for pixel, alpha included. A pixel with no alpha only has to stay see-through, since its colour never shows. It writes the packed picture over the original only when every pixel matches and the bytes come out fewer, and leaves the file alone otherwise:

```
$ paf tool my-face pack-thumbnails
resources/thumbnails: packed 73, kept 0, 52224 to 34816 bytes (17 KB saved)
commit the packed pictures and run paf gen my-face thumbnails
```

It packs `resources/thumbnails` and then every set folder `sets` names, each one's own PNGs only. A set folder that is not there stops it before anything is written. Panel pictures are usually a handful of flat colours, so it tends to save about a third. A second run finds nothing left to save.

It runs by hand rather than as part of `paf gen`. The encoder's output can differ by a few bytes from one machine to the next, and `paf check` compares the generated file byte for byte, so packing inside the generator could leave a file one machine wrote stale on another. The face commits the packed PNGs, and the generator embeds those.

## How the Settings Page Reads Them

A Clay component cannot import anything, since Clay copies only its function bodies into the page as text ([The Serialization Trap](settings-page.md#the-serialization-trap)). So the face's `config.ts` imports the generated file and hands it to the editor on its page item as `moduleThumbnails`, beside the `moduleOptions` that carry the panel list:

```ts
import moduleThumbnails from './clay/module-thumbnails.g';

{
  type: 'gridEditor',
  messageKey: 'GRID',
  defaultValue: '1,0,0,2,2',
  moduleOptions: PANEL_OPTIONS,
  moduleThumbnails: moduleThumbnails,
},
```

The editor reads `this.config.moduleThumbnails` when it starts and looks a panel up by its label and the size it is being shown at. The framework's `thumbByLabel` builder piece does that lookup and returns `null` when there is no picture, and the editor then draws the panel's emoji on its tint from the module list. A face can file a picture under any label in the list.

**Why Data URLs.** The page is one data URL, as [The Serialization Trap](settings-page.md#the-serialization-trap) covers, so it has no way to reach a file in the face. A picture written into the page as a data URL needs nothing else to load.

## Extra Sets of Pictures

A face whose panels look different in another mode, such as a second style of layout or a night look, can carry a set of pictures for each mode. The editor shows the set that matches what the wearer has picked, and switches the moment they change it.

**Naming the Sets.** The unit names each set and its folder under the plugin's `sets`. A folder is a path from each face's own folder, the same way the main pictures sit at `resources/thumbnails`:

```json
{
  "plugins": {
    "thumbnails": {
      "sets": {
        "night": "resources/thumbnails/night",
        "high-contrast": "resources/thumbnails/high-contrast"
      }
    }
  }
}
```

A set's name is what the editor asks for it by, so it is lowercase letters and digits, with dashes between words. A folder has to be a relative path. A name or folder that breaks either rule, or `sets` written as anything but a map, stops the run. A set folder can sit inside `resources/thumbnails`, since the generator reads only the PNGs directly in a folder and never the folders inside it.

**Only What Differs.** A set's folder holds pictures named the same way as the main ones, `<slug>-<size>.png`, and only for the panels that look different in it. A panel or a size the set leaves out shows its main picture, so a set costs only the pictures it really changes. A PNG in a set that names no panel, has no size, or carries a size the face does not list stops the run the same way it does in the main folder. A panel missing from a set is fine.

**What `paf gen` Writes.** `paf gen <face> thumbnails` writes `module-thumbnails.g.js` as before, and beside it `src/pkjs/clay/module-thumbnail-sets.g.js`, keyed by set name and then by label and size. Sets come in the order `sets` lists them, and the rows inside each follow the module list:

```js
// generated by the thumbnails plugin
// do not edit by hand: run `paf gen <face> thumbnails` after changing the pictures
module.exports = {
  "night": {
    "Battery": { "1x2": "data:image/png;base64,iVBORw0KGgo…" },
  },
  "high-contrast": {
    "Battery": { "1x2": "data:image/png;base64,iVBORw0KGgo…" },
    "Weather": { "1x2": "data:image/png;base64,iVBORw0KGgo…" },
  },
};
```

A unit with no `sets` writes no such file. One left behind after the unit drops its sets gets a warning naming it, and the face deletes it, since its `config.ts` may still import it.

**Picking a Set in the Editor.** The face hands the file to the editor beside the main one, as `moduleThumbnailSets`:

```ts
import moduleThumbnails from './clay/module-thumbnails.g';
import moduleThumbnailSets from './clay/module-thumbnail-sets.g';

{
  type: 'gridEditor',
  messageKey: 'GRID',
  moduleOptions: PANEL_OPTIONS,
  moduleThumbnails: moduleThumbnails,
  moduleThumbnailSets: moduleThumbnailSets,
},
```

The framework's `withSet` builder piece, in the same `thumbs.ts` as `thumbByLabel`, lays a set over the main pictures and hands back one map to look pictures up in. Given `null`, or a name the face has no set for, it hands back the main pictures as they are. The editor keeps what it returns, draws from it, and calls the palette's `redraw` when the set changes, so the tiles change straight away:

```ts
import { thumbByLabel, withSet } from '../../../../../../paf/ts/clay/builder/ts/shared/thumbs';

const MAIN = cfg.moduleThumbnails || {};
let thumbs = MAIN;

function showSet(name: string | null): void {
  thumbs = withSet(MAIN, cfg.moduleThumbnailSets, name);
  palette.redraw();
  drawFace();
}
```

Which set goes with which choice on the page is the face's own call, since only the face knows what its modes are.

## Panel Masks

A face whose settings page paints each panel's picture in the wearer's own colours keeps a mask beside each picture. A mask is a palette PNG whose entry N is the grey (N, N, N), and `masks.json` beside the masks says which formula each index stands for, such as a panel's accent or one colour blended a third over another. The page paints a mask by working out each formula in the wearer's colours. [`masks/paint.ts`](../../src/plugins/thumbnails/masks/paint.ts) does that, and nothing in it needs node.

The `masks` tool writes them from emulator shots. Each picture is shot under a few probe palettes that give every formula its own run of colours, and the tool reads each pixel's run back to its formula. It then paints the mask in each reference look, such as the face's own themes, and keeps it only when every pixel matches that look's shot. A picture that fails either way stops the run before anything is written, with each such picture named and why it failed, so reshoot it and run the tool again:

```
$ paf tool my-face masks --crops=shots/masks
no mask written, since these pictures did not decode or paint their shots back:
   mask/clock-2x2.png: painted in day it differs from the shot in 34 pixels
```

The tool reads only the PNG files in the crops, so a `Thumbs.db` or `.DS_Store` a file browser leaves there does not stop it. A clean run ends with `89 masks, 74 formulas`. The `plain` list in `masks.json` is always empty, and stays so a page that reads the file keeps its shape.

**The Scheme.** The tool knows nothing of a face's colours. The unit names a scheme module under the plugin's `masks`, as a path from the unit, and its default export takes the face and whether the crops are the round watch's, as `--round` says:

```json
{
  "plugins": {
    "thumbnails": {
      "masks": "tools/masks/scheme.ts"
    }
  }
}
```

It returns a `MaskScheme` from [`masks/scheme.ts`](../../src/plugins/thumbnails/masks/scheme.ts), the folder the masks go in, and `savePalettes`. The scheme lists the formulas, works out the colour each paints in a look, names the probe and reference shots for each set of masks, and gives the committed probe palettes. Every colour is a 6 bit rgb value, `r << 4 | g << 2 | b`.

**New Probe Palettes.** `paf tool <face> masks --search` looks for palettes under which every formula the scheme lists reads as its own run of colours, from seed 1 unless `--seed` names another, and hands them to `savePalettes`. Every mask is shot under the kept palettes, so new ones mean shooting every mask again.

**The Probe File.** A face commits its palettes in a JSON file and describes its shape as a `ProbeFileLayout` from [`masks/probe-file.ts`](../../src/plugins/thumbnails/masks/probe-file.ts): where the file is, the probes' names, and each group's colour names, with `groupNames` for a file that keeps each probe as named groups. `readPalettes` gives the scheme its `palettes`, and `savePalettes` writes found ones back in the layout Prettier keeps. `argbByte` writes a colour the way the face's dev build header needs it, with both alpha bits set.

## Theme Previews

A face whose settings page has a theme picker can show a picture of each theme under it. The picker keeps its dropdown, and the chosen theme's picture is drawn beneath it. A theme with more than one picture, such as a day and a night shot, gets them all, side by side. A theme has no sizes and no module list to match, so this generator only maps a theme's value to its pictures.

**The Manifest.** The face keeps a `resources/theme-previews.json` mapping each theme's option value to a picture path, or a list of paths, relative to the face folder. A path may climb out of the face with `..`, since the whole repo is checked out when the generator runs:

```json
{
  "0": ["previews/day.png", "previews/night.png"],
  "1": "previews/one.png"
}
```

A value is the number the theme carries in the picker's options. A single path is treated as a one-item list. An absolute path or an empty path stops the run with a message naming the key, as does a value that is none of the shapes this section describes.

**One Theme, One Watch's Shots.** A face built for more than one watch can show each watch its own shots. In place of a path or a list, a value takes a map keyed by platform, each key a path or a list the same as before:

```json
{
  "0": {
    "emery": ["previews/emery-day.png", "previews/emery-night.png"],
    "gabbro": ["previews/gabbro-day.png", "previews/gabbro-night.png"]
  }
}
```

The picker reads the watch the settings page was opened from and draws that platform's shots, so a round watch shows its round ones and a rectangular one shows its. A platform name has to be one Pebble builds for (`emery`, `gabbro`, `chalk`, `basalt`, `aplite`, `diorite`, `flint`), so a typo stops the run rather than showing nothing on that watch. A theme whose map leaves out the watch in hand falls back to any shots the map does carry, so the row is never blank while the theme has pictures. A flat value still works, and a face can mix the two, flat for a theme that looks the same on every watch and a map for one that does not.

**What `paf gen` Writes.** `paf gen <face> theme-previews` reads the manifest, base64-encodes each picture, and writes `src/pkjs/clay/theme-previews.g.js`. The rows come out with the integer keys smallest first and any other key in the order the manifest lists it, so an unchanged manifest writes the same file byte for byte. A flat value writes a list, and a platform-keyed one writes a map of lists in the same shape:

```js
// generated by the thumbnails plugin
// do not edit by hand: run `paf gen <face> theme-previews` after changing the pictures
module.exports = {
  "0": { "emery": ["data:image/png;base64,iVBORw0KGgo…"], "gabbro": ["data:image/png;base64,iVBORw0KGgo…"] },
  "1": ["data:image/png;base64,iVBORw0KGgo…"],
};
```

As with the panel pictures, nothing is written on a problem. A path that is missing or is not a PNG stops the run and leaves the committed files as they were.

**How the Page Reads It.** The face's `config.ts` imports the generated file and passes it to `buildConfig` as the theme section's `previews`, beside the theme `options`:

```ts
import themePreviews from './clay/theme-previews.g';

buildConfig({
  theme: { label: 'Theme', options: THEME_OPTIONS, previews: themePreviews },
  // …
});
```

`buildConfig` then builds the picker from the framework's `themePreview` component instead of the plain select. It still saves under `APPEARANCE_THEME`. A face that passes no `previews` gets the plain dropdown, unchanged. See [The Theme Picker with Pictures](settings-page.md#the-theme-picker-with-pictures).

**More than One Picker.** A page can hold more than one `themePreview` item, such as a layout picker with a shot of each layout above the theme picker. Each one takes its own map. The manifest names a map for each picker other than the theme one under `maps`, each in the same shape as the manifest's own entries, platform maps and lists included:

```json
{
  "0": "previews/day.png",
  "1": "previews/night.png",
  "maps": {
    "layout": {
      "0": "previews/layout-classic.png",
      "1": "previews/layout-wide.png"
    }
  }
}
```

The entries outside `maps` are the main map, which goes to `theme-previews.g.js` as above. Each named map goes to a file of its own, `src/pkjs/clay/theme-previews-<name>.g.js`, so `layout` writes `theme-previews-layout.g.js`. A map's name lands in that file name, so it is lowercase letters and digits, with dashes between words. It cannot be `component` or end in `-component`, since a file ending in `-component.g.js` is a Clay component's generated output, and the check leaves such a file alone. A face imports a map and hands it to that picker's `previews`:

```ts
import themePreviews from './clay/theme-previews.g';
import layoutPreviews from './clay/theme-previews-layout.g';

{
  type: 'themePreview',
  messageKey: 'APPEARANCE_LAYOUT',
  label: 'Layout',
  options: [{ label: 'Classic', value: 0 }, { label: 'Wide', value: 1 }],
  previews: layoutPreviews,
},
```

**A Picker That Follows Another Control.** A `themePreview` item with `previewsByKey` draws the shots for whatever another control on the page holds, so its `previews` are keyed first by that control's value and then by the picker's own. A map for such a picker goes under `mapsByKey`, with a block for each value of the other control:

```json
{
  "mapsByKey": {
    "scene-palette": {
      "0": { "0": "previews/hills-dawn.png", "1": "previews/hills-dusk.png" },
      "1": { "0": "previews/coast-dawn.png", "1": { "emery": "previews/coast-dusk.png", "gabbro": "previews/coast-dusk-round.png" } }
    }
  }
}
```

It goes to `theme-previews-scene-palette.g.js` the same way, and plugs into the picker as is:

```ts
import scenePalettePreviews from './clay/theme-previews-scene-palette.g';

{
  type: 'themePreview',
  messageKey: 'APPEARANCE_THEME',
  options: PALETTE_OPTIONS,
  previews: scenePalettePreviews,
  previewsByKey: 'APPEARANCE_SCENE',
},
```

**Listing the Options Once.** A picker whose shots differ only by which folder they sit in can list its options once. The map then holds `keys`, which maps each value of the other control to a name, and `previews`, which holds the options in any shape a map takes. Each option is read once per key, with `{key}` in every path swapped for that key's name:

```json
{
  "mapsByKey": {
    "scene-palette": {
      "keys": { "0": "hills", "1": "coast" },
      "previews": {
        "0": "previews/{key}/dawn.png",
        "1": { "emery": "previews/{key}/dusk.png", "gabbro": "previews/{key}/dusk-round.png" }
      }
    }
  }
}
```

That writes byte for byte the file the same map writes in full, with a block under `"0"` whose paths read `previews/hills/…` and a block under `"1"` whose paths read `previews/coast/…`. A map that holds either `keys` or `previews` is read this way, and has to hold both and nothing else. At least one path has to hold `{key}`, written exactly so, since without it every key gets the same pictures. A near miss such as `{Key}` stops the run, and so does `{key}` anywhere outside such a map, since nothing would swap it. A key's name has to be a string with no spaces at either end. The form only works under `mapsByKey`, so `keys` or `previews` in a map under `maps` stops the run too. A missing picture names the option, the key, and the path with the name swapped in, so it says which key's folder is short. `paf check` compares every key's pictures the same way.

The generator refuses a value under `mapsByKey` that is a path rather than a block, since the picker would find no shots under any value of the other control. It also refuses a name under both `maps` and `mapsByKey`, a `maps` or `mapsByKey` that names no map, an empty map, and an empty block. A manifest with no `maps` or `mapsByKey` is the main map alone and writes `theme-previews.g.js` even when it is empty. One that holds only named maps writes no main file. `maps` and `mapsByKey` are the two keys the manifest keeps for itself, so a picker cannot carry an option whose value is either word. Inside a `mapsByKey` map, `keys` and `previews` are kept the same way, so the other control cannot have a value called either word.

**Loading Only When the Page Opens.** A `themePreview` item's `previews`, and `buildConfig`'s `theme.previews`, can be a function in place of the map, and the framework calls it each time the settings page opens. A face that requires the generated file inside the function loads the pictures only then, rather than every time the phone code starts:

```ts
{
  type: 'themePreview',
  // …
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  previews: () => require('./clay/theme-previews-scene-palette.g'),
  previewsByKey: 'APPEARANCE_SCENE',
},
```

The require has to sit inside the function. An `import` at the top of `config.ts` loads the file as the phone code starts, whatever the function does with it. The bundler still keeps the file once the first open has loaded it, so the saving is on every launch where the wearer does not open the settings. The framework keeps the function under the picker's `messageKey`, so a picker with a previews function needs one.

**One Watch's Shots on the Page.** Each time the settings page opens, the framework cuts every theme down to the shots for the watch it opens on before Clay writes the page, inside every key under `previewsByKey` too. A theme whose map leaves that watch out keeps the list the picker would fall back to, so the page draws what it would have drawn with all of them. A flat value is the same on every watch and stays whole. A face does nothing for this, whether it passes the map or a function.

**What `paf check` Catches.** The theme-preview check mirrors the panel one, across the main file and every named map's file. It reports a committed file that differs from what the generator would write now, including a named map that was never written, and a path that is missing or is not a PNG, with the map it sits in. It also reports a committed file that no map in the manifest builds, such as a named map's file after the map was taken out, and every committed file in a face with no manifest to build it from. The generator warns about such a file too, and leaves deleting it to the face, since its `config.ts` may still import it.

## What It Costs

Base64 writes every three bytes as four characters, so the generated file is about a third larger than the pictures it holds. 73 pictures at about 51 KB come to a file of about 72 KB, and [packing them](#packing-the-pictures) usually takes a third of that back. Each extra set adds its own pictures on top, so a set that redraws every panel costs about as much again as the main file, and the page that carries them all opens more slowly.

Theme previews run larger, since each is a whole-watch shot and a theme can carry a day and a night one. A set of eight themes with both comes to roughly 80 to 100 KB. A face that carries a set per platform ships every platform's shots in the one file, so two platforms roughly double it. The whole settings page goes to the phone as one data URL, so a face whose page opens slowly or not at all can drop to a single shot per theme, which roughly halves the file.

**In the Phone Code.** The generated file is part of the face's phone code. It ships in every download of the face, and loads every time the phone code starts unless the face requires it inside a previews function. None of it reaches the watch, since the PNGs are not listed as watch resources and the watch never runs the phone code.

**In the Page.** Clay writes the whole page description into the page each time the settings page opens, and an object handed to two items is written out twice. A face that gives the pictures to two editors carries them twice. A theme picker's previews go in for one platform only, so a face with shots for two watches sends the page about half of them.

## What `paf check` Catches

The panel check runs the generator in memory for every face in the unit and compares the result with the committed file, without writing anything. It reports, one line per face and problem:

* a committed file that differs from what the generator would write now, such as after a new picture, a new panel, a renamed label, or a changed order, with the `paf gen <face> thumbnails` line that fixes it
* a PNG that names no panel, one named for a panel with no size after it, or one at a size the face does not list, which names the size and the sizes the face does list
* a panel with no picture at any size, unless a PNG above already names it, since then the fix is renaming that PNG
* a committed `module-thumbnails.g.js` in a face with no `resources/thumbnails` folder to build it from, since the face would still ship it
* a committed `module-thumbnail-sets.g.js` that differs from what the generator would write for the sets in `paf.config.json`, or one committed while the unit names no sets
* a set whose folder is not there, and a PNG in a set that names no panel, has no size, or carries a size the face does not list, named by its path in the set folder. A panel missing from a set is not reported, since it shows its main picture
* a face that cannot be checked at all, such as one missing its `module-meta.ts` or its `thumbnailSizes`, with the reason

The build never runs the generator, so the committed file is all the page ever sees. A re-shot picture without a fresh `paf gen` ships the old one, and this check is what catches it. The theme-preview check runs beside it, as What `paf check` Catches under [Theme Previews](#theme-previews) covers.

```
$ paf check
== check: my-face ==
Clay components: every face is current
Ring letters: every face is current
icons: every face is current
thumbnails: every face is current
theme previews: every face is current
```
