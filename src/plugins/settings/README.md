# The Settings Plugin

A Preact settings app a face builds its own settings page on, in place of the Clay page. The plugin holds the part of the page no face owns: the store with its undo list and live save, the hosts that talk to the phone or keep the settings in a browser, the settings rows drawn from the page the phone folds, and the frame, sheets, colour picker, backup, and named library a face's own pages sit in. The face brings its model, its pages, and its skin.

The framework's own page plumbing, the `settingsPage` block in the appinfo and the settings host on the phone, is in the core, so a face can still write a page of its own without this plugin. [A Face's Own Settings Page](../../../docs/how/own-settings-page.md) covers that plumbing.

## Turning It On

List the plugin in the unit's `paf.config.json`:

```json
"plugins": { "settings": {} }
```

Then point the face's `settingsPage` at the plugin's esbuild plugins and compiler options, and extend the compiler options in the unit's own settings tsconfig. The paths are from the face's folder, so a face at the root of its unit writes them as here, and a face one folder down starts each with `../`:

```json
"settingsPage": {
  "entry": "src/settings/page.ts",
  "plugins": "paf/plugins/settings/page-plugins.ts",
  "tsconfig": "paf/plugins/settings/tsconfig.settings.json"
}
```

`page-plugins.ts` compiles each `.scss` the page imports, with the app's `styles/` partials on the load path, so a face's stylesheet can `@use 'tokens'` as the app's own do.

The plugin's `package.json` lists Preact, Sass, and esbuild, which the unit's `paf/plugins/*` workspace installs.

A spec of the face's that reaches the app reads its JSX as Preact only when the unit says so. Add `oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }` to the unit's Vitest config, and `"jsx": "react-jsx"` with `"jsxImportSource": "preact"` to its spec tsconfig.

## What a Face Supplies

- **A `FaceModel`,** in `app/types.ts`: `read` takes the face's part out of the saved values, `write` puts it back in the forms the watch reads, and `apply` makes one change as a plain function. The shell keeps the settings by key beside that part in one `Doc`, so a setting change and a face change share the undo list.
- **The Pages and the Frame,** drawn under `ShellProvider` in `app/context.tsx`, with `App` in `app/app.tsx` taking the tabs, the pages, the sheets, the docked watch, and the status pill.
- **A Skin.** A stylesheet of the face's own that sets the `--sa-*` tokens and styles the `data-part` pieces, never the private class names, and any fonts it loads, as Skinning below covers.

## What a Face Gets Back

- **`app/start.tsx`:** `startSettingsApp` opens the page through a host, waits for the watch, reads the face's part, and draws. The catalogue of the phone's plugins is only filled when the setup passes `plugins: true`.
- **`app/host/`:** the host interface, `phoneHost` and `startOnPhone` for the phone's loader page, and `browserHost` for a page in a browser, which keeps the settings in `localStorage`.
- **`app/context.tsx`:** `ShellProvider`, `useShell`, and `useFace`.
- **`app/store/`:** the `Doc`, the shell's reducer and toast, undo and redo, the live save, and the Clay value forms.
- **`app/rows/`:** the folded page read into sections, and the settings rows it draws. A text row with no words or link gets no row, such as a mark left for the phone's plugin notes, unless the face sets `keepBlankText` in its setup. A row's `visibleWhen` reads the values the next save writes, the face's own keys included, so a row follows an edit to the face's part. The page's `pluginKinds` holds where each plugin kind stands and the store plugin each one suggests, ready for `pluginWarnings`. `ToggleRow` and `SelectRow` draw a row the face keeps in its own part, with a value and an `onChange`, the same as a settings row.
- **`app/components/`, `app/colour/`, `app/backup/`, `app/library/`:** the page, tab bar, status bar, section, sheet, toast, menu, tile palette, picture card, and share sheet, the Pebble 64 palette and the colour picker, the backup file and its card, and a named library whose entries hold the Day, Night, and Quiet Time jobs, with its sheet and pill.
- **`app/drag/pointer.ts`, `app/pictures/`:** the drag pointer, with its arm distance and its touch hold, and pictures loaded by name, including palette PNGs painted from a colour table.
- **`app/plugins/`:** for a face with Plugin panels. `pluginsPage` and `pluginEditorCover` give the Plugins & Complications tab and the plugin editor that covers it, and `PickSheet` is the picker the face lists as its `pick` sheet. They ask the face through the `PluginPorts` it puts on the page with `PluginsProvider`, both in `ports.ts`. The face keeps their page state beside its own with `startPluginPage`, `reducePluginPage`, `pluginPageAfter`, `pluginCanStep`, and `editorGone` from `page-state.ts`. The face's model makes its library changes with `savePanel`, `savePlace`, `tilePanel`, `secondCopy`, `duplicatePanel`, and `deletePanel` from `library-edits.ts`, plain functions of the library and the library ids each look places. The face still decides where a panel lands and takes a deleted one off its own looks. The editor's Export opens the face's `export` sheet. A face that draws every panel in its own look sets `controls` on its ports, such as `{ header: false, border: false, colours: false }`, and the editor leaves those controls out and saves their fields at a new panel's defaults. `style: false` and `gauges: false` do the same for the Style choices and the Gauges part, so a panel saves at Big Value with each field drawing the plugin's own bar. The face passes every panel it brings in itself, such as an import or panels rebuilt from the watch, through `withControls` from `ports.ts`, which puts the same fields back to those defaults. A panel still saved with another look takes the defaults on the editor's Done. A face whose panels come in one size lists just that one in `sizes`, and the pages then offer no size chips or tabs and leave the size out of their lines. A face that shows fewer readings than the watch keeps sets `readings` on its ports, and the readings bar and every tile count against it. Its own picker rows take the same budget from `budgetOf` with `readingsMax(ports)`, and its `write` passes `readingsMax(ports)` to `panelSettings`, so a save past it is refused and every reading sits in the face's own slots. The pages call a look by the face's `noun`, a Layout unless it gives one, and by `layoutName` when the face names its looks. `jobs` is for a face whose looks do the Day, Night, and Quiet Time jobs, and a face with one look and no names leaves both out, so the pages speak of the Watch. `panelPx` gets the face's part beside the size, for a face whose panel boxes follow one of its settings. `SizeTabs` and `Flag` in `app/components/` draw a panel's size tabs and its Header and Border switches.
- **`app/testing/`:** for a face's specs. `checkSkin` works out the contrast of every pair the shell draws as text and every control edge, over the face's tokens. `checkPageKeys` lists every row of the folded page that is not drawn, not kept by the face, and not a key its model writes.

## Skinning

The shell's styles read `--sa-*` custom properties, set with plain defaults on `:root` in `app/app.scss`, and its components mark their roots and named pieces with `data-part`. A face's stylesheet sets its own tokens over the defaults and styles the parts. `app/parts.ts` lists the parts as `PARTS`, and renaming one is a framework major. The save state carries its tone as `data-tone`, one of `ok`, `busy`, `warning`, or `danger`.

### Parts

- **Title:** `title-area` around the bar, `title-bar`, and `title-label` with the face's name.
- **Top Bar:** `status-bar`, `undo`, `redo`, `save-state`, and `library-pill` with its `library-name`, `library-jobs`, and `library-caret`. The library sheet gives each group of Replace With starters a `starter-heading` and a `starter-help`.
- **Sections and Pages:** `section`, `section-head`, `section-label` for its name, `section-badge` for its status, `card`, and a pushed page's `page-head` and `page-label`.
- **Bottom Bar:** `tab-bar`, `tab`, `tab-number`, `tab-icon`, and `tab-badge` for a tab's count.
- **Controls:** `button`, `button-primary`, `chip`, `select`, `text-field`, `colour-swatch`, `reset-button`, `search-button`, and `switch` with its `switch-track` and `switch-word`.
- **Rows:** `row-name`, `row-heading` for a group's heading, and `row-link` for a row's button to a plugin's store page.
- **Palette and Pictures:** `palette-sizes` for the palette's strip of sizes, each a `size-tab`, `tile` with its `tile-name`, `tile-picked` for the picked tile's mark, and `picture-card` with its `picture-card-shot` and `picture-card-name`.
- **Panel Sizes and Switches:** `size-tabs` for a panel's strip of sizes, each a `size-tabs-tab` with its `size-tabs-mark` line, and `flag` for a Header or Border switch with its `flag-track` and `flag-name`. `flag-note` stands in for a Header switch at a size the watch never heads.
- **Plugin Pages:** `area-tabs` for the Plugins & Complications page's Complications and Plugin Panels tabs, each an `area-tabs-tab`, and in the plugin editor a `size-chip` for each size with its `size-chip-key`, and a `header-chip` for each of the Source Name, Reading, and Custom header choices.
- **Sheets and the Toast:** `sheet`, `sheet-head`, `sheet-label`, `sheet-close`, `toast`, and `toast-button` for its Undo or other action.

### Tokens

The colours, fonts, and shapes are listed with their defaults in `app/app.scss`. `--sa-accent-ink` is the accent as words or a drawing, the accent itself unless a skin whose accent is too dark to read sets it, and `--sa-info-line` and `--sa-info-tint` mark a note that only informs. `--sa-caret` is a select's arrow as a picture, so a skin with its own accent brings its own. `--sa-tab-bar-height` sets the bottom bar's height, 58 px unless the skin says otherwise, and the pages, the toast, and anything riding at the foot keep clear of it. `--sa-tab-gap` sets the space between the tabs, none unless given. The 44 px tap target, the type steps, and the spacing steps stay inside the shell.

`checkSkin` in `app/testing/skin.ts` works out the contrast of each pair over the face's tokens, for a face's skin spec.

### Fonts

A skin's stylesheet names a font family. The font file itself comes through the host, the way a picture does, so the face serves it through `settingsPage.assets`, such as `"fonts": "src/settings/fonts"`, and names it in the `skin` it passes to `startSettingsApp`:

```ts
startSettingsApp({
  name: 'My Face',
  skin: { fonts: [{ family: 'My Display', asset: 'fonts/my-display.woff2', weight: 600 }] },
  // the rest of the setup
}, host, root);
```

On a site the page fetches the file beside it, and on a phone the phone hands it over the settings page bridge. Each font lands as a font rule once its file arrives, and the stylesheet's next family stands in until then, or for good when the host cannot hand it over.

## Trying It in a Browser

The plugin's tools build a face's app as a page Chrome can open, on the browser host:

```sh
paf tool my-face settings-dev [--out <folder>] [--watch]
paf tool my-face settings-site [face...] [--out <folder>] [--serve] [--port <port>] [--base <path>]
```

Both bundle with the esbuild plugins the face's `settingsPage.plugins` names, as the phone build does, or with `page-plugins.ts` when it names none. Both read two files of the face's by name. `src/settings/app.ts` exports the face's app as `app`, a `SettingsEntry` from `app/types.ts` with the face's name, its uuid, and a `start` that draws it through a host. `src/pkjs/config.ts` exports the settings page as its default, which the dev page opens on.

- **`settings-dev`** writes `index.html`, `app.js`, `app.css`, and the pictures `settingsPage.assets` names into `targets/settings-dev/<face>/` in the unit, and reports each file's size gzipped. It runs on a made up phone with a few plugins and complication picks, narrows the page to the appinfo's `providers` the way the phone does, adds a Watch Log of every save, and keeps its settings in `localStorage` apart from the site's. `?platform=gabbro` opens it as the round watch, `?fail=1` fails every save, and `?site` opens it as the site does. `--watch` rebuilds on each change to the page or the appinfo, and stops when the tool's own code changes, as when the unit moves to another framework, so start it again then.
- **`settings-site`** builds the face and each face named after it for a settings site, each in `<folder>/<face>/` with its folded page for each watch, folded on a stand-in phone with nothing saved and the Pebble app's weather plugin so the weather's Data Source shows, its README banner from `.github/images/<face>/banner.png` at the root of the repo that holds the unit, and a `site.json` with its name, version, and watches. The site keeps the settings in the visitor's browser and reads the store's plugin list from `plugins.json` one folder up, which the build fills with a small sample when the folder has none. `--serve` serves the folder on port 8080, or `--port`, under `--base`, which is `/` unless given, the way GitHub Pages serves a site from a repo's path.

Each tool also runs straight with node from the unit, as `node paf/plugins/settings/dev/build-dev.ts <face>`, and the site build with no face named builds every face in the unit that has a `settingsPage`.

`app/imports.spec.ts` keeps the app importing only itself and the framework's phone runtime under `ts/`, since paf copies a face only the plugins it lists. It also keeps the shell off the plugin pages, so a face with no Plugin panels never bundles the editor.
