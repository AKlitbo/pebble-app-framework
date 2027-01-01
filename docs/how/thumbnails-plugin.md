# The Thumbnails Plugin

The `thumbnails` plugin puts a picture of each theme under a Clay theme picker as base64 data URLs, so a wearer sees the palette before they choose it. It does not draw the pictures. They are made outside the framework and committed with the face. It also packs a face's panel pictures on disk as palette PNGs, and writes the masks a settings page paints a panel picture in the wearer's colours from.

The theme-preview generator is [`embed-theme-previews.ts`](../../src/plugins/thumbnails/embed-theme-previews.ts) with the check [`check-theme-previews.ts`](../../src/plugins/thumbnails/check-theme-previews.ts), both registered in the plugin's [`package.json`](../../src/plugins/thumbnails/package.json). It encodes through [`data-url.ts`](../../src/plugins/thumbnails/data-url.ts).

## Turning It On

A unit lists the plugin under `plugins` in its `paf.config.json`:

```json
{
  "plugins": {
    "thumbnails": {}
  }
}
```

Its one setting is `masks`, which names the face's mask scheme, as [Panel Masks](#panel-masks) covers. The plugin's `paf` key offers a `theme-previews` generator, with `resources/theme-previews.json` as its `when`, adds its check to `paf check`, and offers the `pack-thumbnails` tool, as [Packing the Pictures](#packing-the-pictures) covers, and the `masks` tool. So `paf gen <face> all` runs the generator only for a face that has the file. A face that names `settingsPage` has no Clay page to import the previews, so the generator prints a line and writes nothing for it, and the check passes over it. Such a face can still keep `resources/theme-previews.json` for its own page's tools to read. [`paf gen`](../paf/commands.md#paf-gen) and [Generators](../paf/workflows.md#generators) cover how the generators are found and ordered.

## Packing the Pictures

The plugin offers a `pack-thumbnails` tool that shrinks a face's panel PNGs, for a face whose own settings page carries them. It packs the face's pictures folder, which the panels block in `paf.dev.config.json` names as `pictures` and is `resources/thumbnails` otherwise, as [The Panels Block](dev-plugin.md#the-panels-block) covers. It rewrites each picture of 256 colours or fewer as a palette PNG with sharp, with no dither, then reads it back and compares it with the original pixel for pixel, alpha included. A pixel with no alpha only has to stay see-through, since its colour never shows. It writes the packed picture over the original only when every pixel matches and the bytes come out fewer, and leaves the file alone otherwise:

```
$ paf tool my-face pack-thumbnails
resources/thumbnails: packed 73, kept 0, 52224 to 34816 bytes (17 KB saved)
commit the packed pictures and run the generator that reads them
```

It packs the folder's own PNGs only, and a face with no such folder stops it before anything is written. A folder named after the face packs that folder instead, such as a set of pictures kept inside the pictures folder, and has to be a folder under the face:

```
$ paf tool my-face pack-thumbnails resources/emery/bare
resources/emery/bare: packed 41, kept 2, 30720 to 20480 bytes (10 KB saved)
```
 Panel pictures are usually a handful of flat colours, so it tends to save about a third. A second run finds nothing left to save.

It runs by hand rather than as part of a generator. The encoder's output can differ by a few bytes from one machine to the next, and a check that compares a generated file byte for byte could then find a file one machine wrote stale on another. The face commits the packed PNGs, and its generator embeds those.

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

A face whose settings page has a theme picker can show a picture of each theme under it. The picker keeps its dropdown, and the chosen theme's picture is drawn beneath it. A theme with more than one picture, such as a day and a night shot, gets them all, side by side. Each picker's shots follow another control on the page through `previewsByKey`, such as a scene, so the generator maps that control's value and the theme's value to the pictures.

**The Manifest.** The face keeps a `resources/theme-previews.json` holding `mapsByKey`, a map for each picker by name. A map holds `keys`, which maps each value of the other control to a name, and `previews`, the picker's options. Each option is read once per key, with `{key}` in every path swapped for that key's name. A path is relative to the face folder and may climb out of it with `..`, since the whole repo is checked out when the generator runs:

```json
{
  "mapsByKey": {
    "scene-palette": {
      "keys": { "0": "hills", "1": "coast" },
      "previews": {
        "0": ["previews/{key}/dawn.png", "previews/{key}/dawn-night.png"],
        "1": { "emery": "previews/{key}/dusk.png", "gabbro": "previews/{key}/dusk-round.png" }
      }
    }
  }
}
```

An option's value is the number it carries in the picker's options. Its pictures are a path, a list of paths, or a map keyed by platform with a path or a list under each, so a face built for more than one watch can show each watch its own shots. A platform name has to be one Pebble builds for (`emery`, `gabbro`, `chalk`, `basalt`, `aplite`, `diorite`, `flint`), so a typo stops the run rather than showing nothing on that watch. The picker reads the watch the settings page was opened from and draws that platform's shots, and a theme whose map leaves out the watch in hand falls back to any shots the map does carry.

**What the Run Refuses.** The manifest holds `mapsByKey` and nothing else, and `mapsByKey` names at least one map. A map holds `keys` and `previews` and nothing else, at least one path has to hold `{key}`, written exactly so, and a near miss such as `{Key}` stops the run. A key's name has to be a string with no spaces at either end. A map's name lands in a file name, so it is lowercase letters and digits, with dashes between words. It cannot be `component` or end in `-component`, since a file ending in `-component.g.js` is a Clay component's generated output. An absolute path, an empty path, or a value that is none of the shapes above stops the run with a message naming the map, the key, and the option.

**What `paf gen` Writes.** `paf gen <face> theme-previews` reads the manifest, base64-encodes each picture, and writes `src/pkjs/clay/theme-previews-<name>.g.js` for each map, so `scene-palette` writes `theme-previews-scene-palette.g.js`. It is keyed first by the other control's value and then by the option's. The rows come out with the integer keys smallest first and any other key in the order the manifest lists it, so an unchanged manifest writes the same file byte for byte. A flat value writes a list, and a platform-keyed one writes a map of lists in the same shape:

```js
// generated by the thumbnails plugin
// do not edit by hand: run `paf gen <face> theme-previews` after changing the pictures
module.exports = {
  "0": {
    "0": ["data:image/png;base64,iVBORw0KGgo…", "data:image/png;base64,iVBORw0KGgo…"],
    "1": { "emery": ["data:image/png;base64,iVBORw0KGgo…"], "gabbro": ["data:image/png;base64,iVBORw0KGgo…"] },
  },
};
```

Nothing is written on a problem. A path that is missing or is not a PNG stops the run, names the option, the key, and the path with the name swapped in, and leaves the committed files as they were.

**How the Page Reads It.** The face's `config.ts` hands the generated file to its `themePreview` row's `previews`, beside the `previewsByKey` its shots follow:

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

[The Theme Picker with Pictures](settings-page.md#the-theme-picker-with-pictures) covers the picker itself.

**Loading Only When the Page Opens.** A `themePreview` item's `previews` can be a function in place of the map, and the framework calls it each time the settings page opens. A face that requires the generated file inside the function loads the pictures only then, rather than every time the phone code starts:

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

**One Watch's Shots on the Page.** Each time the settings page opens, the framework cuts every theme down to the shots for the watch it opens on before Clay writes the page, inside every value of the other control. A theme whose map leaves that watch out keeps the list the picker would fall back to, so the page draws what it would have drawn with all of them. A flat value is the same on every watch and stays whole. A face does nothing for this, whether it passes the map or a function.

**What `paf check` Catches.** The check runs the generator in memory and compares the result with the committed files, without writing anything. It reports a committed file that differs from what the generator would write now, including a map that was never written, and a path that is missing or is not a PNG, with the map it sits in. It also reports a committed file that no map in the manifest builds, such as a map's file after the map was taken out, and every committed file in a face with no manifest to build it from. The generator warns about such a file too, and leaves deleting it to the face, since its `config.ts` may still import it.

## What It Costs

Base64 writes every three bytes as four characters, so a generated file is about a third larger than the pictures it holds. Each theme preview is a whole-watch shot, and a theme can carry a day and a night one. A set of eight themes with both comes to roughly 80 to 100 KB. A face that carries a set per platform ships every platform's shots in the one file, so two platforms roughly double it. The whole settings page goes to the phone as one data URL, so a face whose page opens slowly or not at all can drop to a single shot per theme, which roughly halves the file.

**In the Phone Code.** The generated file is part of the face's phone code. It ships in every download of the face, and loads every time the phone code starts unless the face requires it inside a previews function. None of it reaches the watch, since the PNGs are not listed as watch resources and the watch never runs the phone code.

**In the Page.** Clay writes the whole page description into the page each time the settings page opens. A theme picker's previews go in for one platform only, so a face with shots for two watches sends the page about half of them.

The build never runs the generator, so the committed file is all the page ever sees. A re-shot picture without a fresh `paf gen` ships the old one, and the check is what catches it:

```
$ paf check
== check: my-face ==
Ring letters: every face is current
icons: every face is current
theme previews: every face is current
```
