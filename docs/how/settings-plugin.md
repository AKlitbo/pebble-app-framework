# The Settings Plugin

The `settings` plugin is a Preact app a face builds its own settings page on. The face brings what only it knows: a model of the part of its settings that plain rows cannot edit, such as a grid of panels, the pages that draw that part, and a skin. The plugin brings everything else: the store with its undo list and live save, the hosts that talk to the phone or keep the settings in a browser, the frame with its tabs, sheets, and toast, the colour picker, the Backup card, and the settings rows drawn from the face's `config.ts`. This page goes from an empty folder to a page that opens on the phone and in a browser.

```mermaid
flowchart LR
  subgraph face["what the face brings"]
    model["FaceModel: read, write, apply"]
    pages["its pages and components"]
    skin["a skin: --sa-* tokens and data-part styles"]
  end
  subgraph plugin["what the plugin gives"]
    store["the store: Doc, undo, live save"]
    hosts["phoneHost and browserHost"]
    frame["AppFrame: tabs, sheets, toast"]
    rows["SettingsPage and the settings rows"]
    backup["the Backup card"]
  end
  model --> store
  pages --> frame
  skin --> frame
  store --> hosts
  rows --> frame
  backup --> rows
```

[Reference](#reference) at the end lists the plugin's files, the exports a face reaches for beyond this walk-through, and every token and part a skin sets. The app is under `src/plugins/settings/app/`, starting from [`start.tsx`](../../src/plugins/settings/app/start.tsx), [`app.models.ts`](../../src/plugins/settings/app/app.models.ts), and [`app.component.tsx`](../../src/plugins/settings/app/app.component.tsx). The browser tools are [`build-dev.ts`](../../src/plugins/settings/dev/build-dev.ts) and [`build-site.ts`](../../src/plugins/settings/dev/build-site.ts) under `src/plugins/settings/dev/`. [A Face's Own Settings Page](own-settings-page.md) covers what every own page sits on, with or without the plugin: the `settingsPage` block, the bundle, the loader, and the host on the phone.

## Turning It On

A unit lists the plugin in its `paf.config.json`:

```json
{
  "plugins": {
    "settings": {}
  }
}
```

The face then names its page in `pebble.appinfo.json`, pointing `tsconfig` at the plugin's compiler options. The paths are from the face's folder, so a face one folder down from its unit starts each with `../`:

```json
"settingsPage": {
  "entry": "src/settings-app/page.ts",
  "tsconfig": "paf/plugins/settings/tsconfig.settings.json"
}
```

With no `plugins` named, the build bundles with the plugin's [`page-plugins.ts`](../../src/plugins/settings/page-plugins.ts), which compiles each `.scss` the app imports with the plugin's `styles/` partials on the load path, so a face's stylesheet can `@use 'tokens'`. [The Declaration](own-settings-page.md#the-declaration) covers `assets` and the rest of the block.

`paf typecheck` checks the app through a settings tsconfig of the unit's own that extends the plugin's and names the face's files:

```json
{
  "extends": "../paf/plugins/settings/tsconfig.settings.json",
  "include": [
    "../src/settings-app/**/*.ts",
    "../src/settings-app/**/*.tsx",
    "../paf/ts/pkjs/pebble.d.ts",
    "../paf/plugins/settings/app/styles/styles.d.ts"
  ],
  "exclude": ["../**/*.spec.ts"]
}
```

That one sits in `config/`, so each path starts with `../`. `styles.d.ts` lets a `.tsx` import a stylesheet. A spec that reaches the app reads its JSX as Preact only when the unit's Vitest config sets `oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }` and its spec tsconfig sets `"jsx": "react-jsx"` with `"jsxImportSource": "preact"`.

## Laying Out the App

The plugin's own files follow one layout, and a face's app reads best when it follows the same one. The files the app starts from sit at the root of `app/`. Everything else sits in a folder named for its area, and a component gets a folder of its own:

```
app/
  app.component.tsx         the frame
  app.component.scss        the tokens and their defaults
  app.models.ts             FaceModel, SettingsEntry, and Skin
  start.tsx                 startSettingsApp and drawShell
  context.tsx               ShellProvider, useShell, and useFace
  components/
    sheet/
      sheet.component.tsx
      sheet.component.scss
      sheet-stack.ts
  plugins/
    plugins.page.tsx
  rows/
    settings-page/
      settings.page.tsx
  backup/  colour/  host/  library/  store/  ...
```

The suffix says what a file holds:

* **`<name>.component.tsx`:** a component's view, with its styles in `<name>.component.scss` beside it, and its logic, if it has any, in a plain `<name>.ts`. `share-sheet.component.tsx` draws what `share-sheet.ts` works out.
* **`<name>.page.tsx`:** the view at the root of a page, as `plugins.page.tsx` and `settings.page.tsx` are.
* **`<name>.models.ts`:** types alone, such as `app.models.ts` and `host.models.ts`.
* **No suffix:** everything else, such as the store, the hosts, the library, and each helper.

A face imports a view by its full name, such as `paf/plugins/settings/app/components/sheet/sheet.component.tsx`. The example on this page lays out `my-face` the same way:

```
src/settings-app/
  page.ts                   the entry the phone build bundles
  app.ts                    the app the browser tools start
  start.tsx                 startMyFace
  app.component.tsx         the face's frame
  app.models.ts             MyPart and MyChange
  model.ts                  the FaceModel
  skin.scss
  components/
    slots/
      slots.component.tsx
      slots.component.scss
```

## The Model

The face's model is a `FaceModel` from [`app.models.ts`](../../src/plugins/settings/app/app.models.ts). It works on the face's part, the settings its own pages edit, and never touches the rest. The store keeps the plain settings by key beside the part in one `Doc`, so a settings row's change and a change to the part share one undo list.

`my-face` keeps a readout for each of three slots under one key of its own:

```ts
/** The part of the settings the face's own pages edit: which readout sits in each of three slots. */
export interface MyPart {
  slots: string[];
}

/** One change to the part. */
export type MyChange = { type: 'place'; slot: number; readout: string } | { type: 'clear'; slot: number };
```

```ts
import type { FaceModel } from '../../paf/plugins/settings/app/app.models';
import { readText } from '../../paf/plugins/settings/app/store/values';
import type { MyChange, MyPart } from './app.models';

export const MODEL: FaceModel<MyPart, MyChange> = {
  read(values) {
    return { face: { slots: readText(values, 'SLOTS', 'time,date,steps').split(',') } };
  },
  write(face) {
    return { values: { SLOTS: face.slots.join(',') }, refused: null, readings: 0, assignment: null };
  },
  apply(face, change) {
    const slots = [...face.slots];

    slots[change.slot] = change.type === 'place' ? change.readout : '';

    return { face: { slots }, note: change.type === 'clear' ? `Cleared slot ${change.slot + 1}` : undefined };
  },
  offersUndo(change) {
    return change.type === 'clear';
  },
};
```

* **`read`:** takes the part out of the saved values as the phone hands them over, some still wrapped as `{ value }` the way Clay keeps them. `readText` and `readChoice` in [`values.ts`](../../src/plugins/settings/app/store/values.ts) read a key by the phone's rule, so the page opens on what the watch holds.
* **`write`:** puts the part back in the forms the watch reads. The store lays these values over the settings, so a key here wins over a settings row with the same key. `readings` and `assignment` are for a face with Plugin panels, and a face without them writes `0` and `null`.
* **`apply`:** makes one change as a plain function of the part, so a spec runs every change with no page. Its `note` is the toast's line.
* **`offersUndo`:** says which changes' toasts carry Undo. A change that takes something away usually does.

`givesWay` and `keepsToast` are for a face with a toast that stays up, and `backup` names the face's groups in the Backup card. Left out, a change gives way when it offers Undo, and the toast stays.

## Starting the App

`startSettingsApp` in [`start.tsx`](../../src/plugins/settings/app/start.tsx) opens the page through a host, waits for the watch, reads the phone's plugins and the face's part, and draws. A face with no page state of its own hands it `drawShell`, the store's reducer from `makeShellReducer`, and `startShell`:

```tsx
import type { SettingsEntry } from '../../paf/plugins/settings/app/app.models';
import type { Host } from '../../paf/plugins/settings/app/host/host.models';
import { drawShell, startSettingsApp } from '../../paf/plugins/settings/app/start.tsx';
import { makeShellReducer, startShell } from '../../paf/plugins/settings/app/store/shell';
import type { ShellState, Toast } from '../../paf/plugins/settings/app/store/shell';
import { App } from './app.component.tsx';
import type { MyChange, MyPart } from './app.models';
import { MODEL } from './model';

export type MyState = ShellState<MyPart, MyChange>;

// the face has no page state of its own, so its half of each step leaves the state alone
const reduce = makeShellReducer<MyPart, MyChange, Toast<MyChange>, MyState, never>(MODEL, { reduce: (state) => state });

export function startMyFace(host: Host, root: HTMLElement): Promise<void> {
  return startSettingsApp<MyPart, MyChange>(
    {
      name: 'My Face',
      keptTypes: [],
      model: () => MODEL,
      draw: drawShell({ model: MODEL, reduce, start: startShell, host, App }),
    },
    host,
    root
  );
}

export const entry: SettingsEntry = { name: 'My Face', uuid: '<the face uuid>', start: startMyFace };
```

`keptTypes` lists the row types in the face's `config.ts` that its own pages draw, such as a builder row, so the app does not warn that it has no drawing for them. A face with page state of its own, such as which look is open, lays its fields beside the shell's in the state and gives `makeShellReducer` its own `reduce` and `after`.

The entry the phone build bundles starts the app on the phone's host:

```ts
import { startOnPhone } from '../../paf/plugins/settings/app/host/on-phone';
import { startMyFace } from './start.tsx';

startOnPhone(startMyFace);
```

The browser tools read `src/settings-app/app.ts`, which exports the same start as `app`:

```ts
import { entry } from './start.tsx';

export const app = entry;
```

## The Frame and Its Pages

`AppFrame` in [`app.component.tsx`](../../src/plugins/settings/app/app.component.tsx) draws the title, the top bar with Undo, Redo, and the save state, the bottom tab bar, the pages, the open sheet, and the toast. The face hands it the watch it docks beside the pages, home's cards, the tabs and their pages, and the sheets by id:

```tsx
import { useRef } from 'preact/hooks';
import { AppFrame } from '../../paf/plugins/settings/app/app.component.tsx';
import { backupApp } from '../../paf/plugins/settings/app/backup/backup';
import { BACKUP_EXPORT_SHEET } from '../../paf/plugins/settings/app/backup/backup-card';
import { BackupShareSheet } from '../../paf/plugins/settings/app/backup/backup-share.component.tsx';
import { useShell } from '../../paf/plugins/settings/app/context.tsx';
import { SettingsPage } from '../../paf/plugins/settings/app/rows/settings-page/settings.page.tsx';
import type { MyChange, MyPart } from './app.models';
import { SlotsCard } from './components/slots/slots.component.tsx';
import type { MyState } from './start.tsx';
import './skin.scss';

const NOUN = { one: 'Layout', many: 'Layouts' };

export function App() {
  const { page } = useShell<MyPart, MyChange, MyState, never>();
  const card = useRef<HTMLDivElement>(null);
  const backup = { app: backupApp('My Face', '<the face uuid>'), backup: { groups: [], local: [], holds: 'every setting', noun: NOUN } };
  const settings = { id: 'settings', title: 'Settings', view: <SettingsPage<MyPart> sections={page.sections} backup={backup} /> };

  return (
    <AppFrame<MyState, never>
      name="My Face"
      noun={NOUN}
      canStep={() => true}
      watch={{ view: <div>the watch</div>, pinned: false, card }}
      home={<SlotsCard />}
      tabs={[
        { page: null, label: 'Build', icon: 'build' },
        { page: 'settings', label: 'Settings', icon: 'settings' },
      ]}
      pages={[settings]}
      tabActions={(state, to) => (state.page === to ? [] : [{ type: 'page', page: to }])}
      sheets={{ [BACKUP_EXPORT_SHEET]: BackupShareSheet }}
    />
  );
}
```

* **`noun`:** what the face calls a look, for the line a save gets when it leaves the face's part out.
* **`canStep`:** the rule Undo and Redo step by, the same one the reducer uses. A face holding a draft outside the history, such as an open editor, rests them.
* **`tabs` and `pages`:** a tab opens the page with its id, and `null` is home. `opensOn` names a tab's page to open on in place of home.
* **`sheets`:** the sheets by id, drawn over everything while the state's `sheet` names one. The Backup card opens `BACKUP_EXPORT_SHEET`.

A face's own component reads and changes its part through `useFace`, and every change is one undo step:

```tsx
import { Section } from '../../../../paf/plugins/settings/app/components/section/section.component.tsx';
import { useFace } from '../../../../paf/plugins/settings/app/context.tsx';
import type { MyChange, MyPart } from '../../app.models';
import './slots.component.scss';

export function SlotsCard() {
  const { face, change } = useFace<MyPart, MyChange>();

  return (
    <Section id="slots" title="Slots">
      {face.slots.map((readout, slot) => (
        <button key={slot} type="button" data-part="button" onClick={() => change({ type: 'clear', slot })}>
          {readout || 'Empty'}
        </button>
      ))}
    </Section>
  );
}
```

`SettingsPage` draws a card for each section it is handed, in the order `inSettingsOrder` in [`settings-order.ts`](../../src/plugins/settings/app/rows/settings-page/settings-order.ts) gives, then the Backup card. A face hands it the sections its own pages do not draw.

## What the Plugin Gives Back

* **The Store:** `ShellProvider`, `useShell`, and `useFace` in [`context.tsx`](../../src/plugins/settings/app/context.tsx). Undo reaches back 50 changes and lasts as long as the page is open. Each change goes to the phone as it is made, one save at a time. The phone previews it on the watch, on a face with live preview, and commits it once the changes stop, as [Saving and the Commit](own-settings-page.md#saving-and-the-commit) covers.
* **The Hosts:** `phoneHost` and `startOnPhone` for the phone's loader page, and `browserHost` for a page in a browser, which keeps the settings in `localStorage`, all under `app/host/`.
* **The Frame:** `AppFrame`, with the tab bar, the status bar, the pushed page's back button, the sheets, and the toast, whose Undo takes back the change it names.
* **The Settings Rows:** `SettingsRows` draws one section of the folded page, and `SettingsPage` the cards. A row's `visibleWhen` reads the values the next save writes, the face's own keys included. `ToggleRow` and `SelectRow` draw a row the face keeps in its own part, with a value and an `onChange`.
* **The Pieces:** the section card, sheet, menu, tile palette, picture card, share sheet, size tabs, and switches under `app/components/`, the Pebble 64 palette and `ColourPicker` under `app/colour/`, and `ClearAll` for a section that places panels.
* **The Backup:** the Backup card `SettingsPage` ends on, with export, import, and a summary of what a backup holds. The face's `BackupModel` names its groups, the keys that stay on this phone, and its `noun`.

[Reference](#reference) lists what each part offers beyond these.

### One Change, End to End

A tap on the face's own page is one change. The store runs it through the model, pushes the Doc it replaced onto the undo list, writes the new Doc, and sends it to the phone. Undo runs the same way with the Doc from the list:

```mermaid
sequenceDiagram
  participant Page as the face's page
  participant Store as the store
  participant Model as FaceModel
  participant Host as the host
  participant Phone as the phone
  participant Watch as the watch
  Page->>Store: change, a clear of slot 2
  Store->>Model: apply(face, change, settings)
  Model-->>Store: the new part and its note
  Store->>Store: push the old Doc onto the undo list
  Store-->>Page: redraw, with the note as a toast offering Undo
  Store->>Model: write(face, settings, handout)
  Model-->>Store: the values by key
  Store->>Host: saveSettings(values)
  Host->>Phone: over the settings page bridge
  Phone->>Watch: a preview, on a face with live preview
  Phone->>Watch: the commit, 4 seconds after the last save
  Page->>Store: Undo on the toast
  Store->>Store: step back to the Doc before
  Store->>Host: saveSettings(values)
```

## Saved Setups

A face whose wearer saves several looks under names, and gives them the Day, Night, and Quiet Time jobs, builds on the plugin's setups library in `app/library/`. The face's part holds the setups, with an empty one as `null`, and the row each job names, as `SetupsPart` in [`setups.ts`](../../src/plugins/settings/app/library/setups.ts) gives. It describes its setups with `SetupRules`:

```ts
import type { SetupRules } from '../../paf/plugins/settings/app/library/setups';

/** What one setup holds: the readout in each slot. */
export interface MyLook {
  slots: string[];
}

// a setup code starts with a digit, so the 1 doubles as the code's version
const decode = (code: string): MyLook | null => (code.startsWith('1:') ? { slots: code.slice(2).split(',') } : null);

export const SETUP_RULES: SetupRules<MyLook> = {
  faceName: 'My Face',
  count: 5,
  nameMax: 16,
  encode: (look) => '1:' + look.slots.join(','),
  decode,
  starters: [{ id: 'weather', name: 'Weather' }],
  starterLook: (id) => (id === 'weather' ? { slots: ['temp', 'wind', 'rain'] } : null),
  copyLook: (look) => ({ slots: [...look.slots] }),
  nameOf: (look) => look.slots[0] || 'Empty',
  fullNameOf: (look) => look.slots.join(', '),
  readPasted: decode,
};
```

**Setup Codes.** `encode` and `decode` turn a look into the short text the watch wears and the wearer shares, and back. A code starts with a digit, since the job with no setup sends a dash. `readPasted` reads a pasted code corrected as the watch would draw it, which is `decode` when the watch draws every code as written.

**The Library.** `readSetups` in [`setup-library.ts`](../../src/plugins/settings/app/library/setup-library.ts) reads the saved library back into the face's setups, emptying a row whose code does not read, and `libraryText` and `writeLibraryWithDay` write it. When the phone lost the library, `readSetups` brings the Night and Quiet Time setups back from the codes the watch still holds, and `placeDayLook` finds the Day setup for the look the face reads from its ordinary keys.

**The Pill and the Sheet.** The frame's `pill` is `<SetupsPill rules={SETUP_RULES} />`, and the face spreads `setupSheets(SETUP_RULES)` into its `sheets`. The sheet renames, gives jobs, starts from a starter, copies, clears, imports, and exports. Each is a `SetupChange` the face's `apply` hands to `applySetupChange` when `isSetupChange` says so, and `offersUndo` is true for the types in `SETUP_TAKES_AWAY`. The sheet draws the page's Saved Setups rows under Use For, so the night schedule sits beside the job it decides.

**The Open Setup.** Which setup the page edits is page state, so opening one takes no undo step. A face keeps `OpenState` beside the shell's fields, starts it with `startOpen`, answers `OpenAction` with `reduceOpen`, and passes `openAfter` as the reducer's `after`, so an undo opens the setup it changed. A face with Plugin panels gets all of that and the plugin pages' state from `setupsPage` in [`setups-page.ts`](../../src/plugins/settings/app/plugins/setups-page.ts), which takes the face's model, its setup count, and the page it opens on, and gives `reduce` and `start`.

## Plugin Panels

A face whose phone code passes `readings.with({ pluginPanels: true })` lets the wearer build panels from the Pebble app's plugins and complications, and the plugin draws the tab and the editor for them. The page needs the readings rows `pluginPanelRows()` gives in its `config.ts`, as [Building Plugin Panels](readings-store.md#building-plugin-panels) covers. The face's part then holds the Plugin panel library and the three jobs, as `PluginFace` in [`ports.ts`](../../src/plugins/settings/app/plugins/ports.ts) names them.

**The Tab and the Editor.** `pluginsPage()` in [`plugins.page.tsx`](../../src/plugins/settings/app/plugins/plugins.page.tsx) is the Plugins & Complications tab's page, for the frame's `pages`, and `pluginEditorCover` is the editor as the frame's `cover`. `PickSheet` is the picker, listed under `PICK_SHEET`, and `panelShare` makes the library's import and export sheets. `pluginTabActions` and `pluginCanStep` are the frame's `tabActions` and `canStep` for a face with the editor, so a tab closes it first and Undo rests while a panel is open in it.

**The Ports.** The pages ask the face everything they cannot know, such as the panel sizes it takes, how big each draws, where a new panel lands, and how it previews, through a `PluginPorts` object. The face puts it on the page with `PluginsProvider`, and `pluginStoreOf` reads the plugin pages' fields out of a face on the shell's store. `controls` turns off the editor's Header, Border, Colours, Style, or Gauges for a face that draws every panel in its own look.

**Numbered Panels.** A face whose looks save each panel as a cell naming its watch number, such as a grid cell or a slot's pick, gets its library rules from `numberedPanels` in [`numbered-panels.ts`](../../src/plugins/settings/app/plugins/numbered-panels.ts). The face passes `PanelLists`, which say how a cell names a number and where its part keeps its lists, and gets back `applyLibrary` for the library changes, `readPanels` and `writePanels` for its model's read and write of the three Plugin panel stores, and `layoutIds` for its `layouts` port.

[Plugin Panel Details](#plugin-panel-details) lists the rest. The shell never imports the plugin pages, so a face with no Plugin panels never bundles the editor.

## Skinning

The shell's styles read `--sa-*` custom properties, set with plain defaults on `:root` in [`app.component.scss`](../../src/plugins/settings/app/app.component.scss). A face's skin sets its own over them on `:root`:

```scss
:root {
  --sa-page: #000000;
  --sa-card: #101010;
  --sa-accent: #ffaa00;
  --sa-on-accent: #000000;
  --sa-font-display: 'My Display', var(--sa-font);
}
```

A token whose default follows another, such as `--sa-on-warn` following `--sa-page`, follows only a change made on `:root`.

The shell marks its pieces with `data-part`, and a skin styles those rather than the class names, which stay private. [`parts.ts`](../../src/plugins/settings/app/parts.ts) lists every part as `PARTS`, and renaming one is a framework major:

```scss
[data-part='tab'] {
  text-transform: uppercase;
}

[data-part='button'][data-tone='danger'] {
  border-color: var(--sa-danger-line);
}
```

A button that wipes something out carries `data-tone="danger"`. The save state carries its tone as `ok`, `busy`, `warning`, or `danger`, and the alert strip as `warning` or `danger`. A skin's font file comes through the host like a picture, so the face serves it through `settingsPage.assets` and names it in the `skin` it passes `startSettingsApp`. [Tokens](#tokens), [Parts](#parts), and [Fonts](#fonts) list them all.

**Checking a Skin.** `checkSkin` in [`skin.ts`](../../src/plugins/settings/app/testing/skin.ts) works out the contrast of every pair the shell draws as text and every control edge over the face's tokens, and returns a line for each pair under its minimum. A face's skin spec expects it to return none. `checkPageKeys` in [`page-keys.ts`](../../src/plugins/settings/app/testing/page-keys.ts) lists every row of the folded page that the app does not draw, the face does not keep, and its model does not write, so a setting added to `config.ts` cannot go missing from the page.

## Trying It in a Browser

The plugin's two tools build the app as a page Chrome opens, on the browser host:

```sh
paf tool my-face settings-dev [--out <folder>] [--watch]
paf tool my-face settings-site [face...] [--out <folder>] [--serve] [--port <port>] [--base <path>]
```

Both read `src/settings-app/app.ts` for the app and `src/pkjs/config.ts` for the settings page, and bundle with the same esbuild plugins as the phone build.

* **`settings-dev`** writes the page into `targets/settings-dev/my-face/` in the unit, on a made up phone with a few plugins and complication picks, and adds a Watch Log of every save. `?platform=gabbro` opens it as the round watch, and `?fail=1` fails every save. `--watch` builds again on each change to the app or the appinfo.
* **`settings-site`** builds each face named for a settings site that keeps the settings in the visitor's browser, under `targets/settings-site/` unless `--out` says otherwise. `--serve` serves it on port 8080, or `--port`, under `--base`, the way GitHub Pages serves a repo's site.

[paf tool](../paf/commands.md#paf-tool) covers running a plugin's tool.

## Reference

### The Plugin's Files

A face imports from `app/`, and the browser tools are in `dev/`. A face imports a view by its full name, such as `paf/plugins/settings/app/components/sheet/sheet.component.tsx`, as [Laying Out the App](#laying-out-the-app) covers.

```mermaid
flowchart TD
  start["start.tsx: opens the page"] --> host["host/: phone and browser"]
  start --> context["context.tsx: the store on the page"]
  start --> rows["rows/: settings rows and page"]
  context --> store["store/: Doc, undo, live save"]
  store --> data["plugins/ data layer"]
  host --> data
  frame["app.component.tsx: AppFrame"] --> components["components/ and colour/"]
  frame --> context
  rows --> components
  rows --> backup["backup/: the Backup card"]
  library["library/: jobs and setups"] --> components
  plugins["plugins/ pages: tab, editor, picker"] --> frame
  plugins --> rows
```

An arrow is an import. The shell reaches into `plugins/` only for its data layer, so a face with no Plugin panels never bundles the editor. `app/imports.spec.ts` also keeps the app off everything outside itself and the framework's `ts/`.

### The Store, the Frame, and the Rows

- **`readChoice`, `readText`** in `store/values.ts`: Read a face's own keys by the phone's rule. A choice past its count, or kept as text other than digits, reads as the watch's default. An empty text stays empty.
- **`opensOn`:** A page for `AppFrame` to open on in place of home. It sits at the bottom of the history, and the face's start state opens on it too.
- **`components/`:** `Section`, `Sheet`, `Page`, `Toast`, `MoreMenu`, `ShareSheet`, `TilePalette`, `PictureCard`, `SizeTabs`, and `Flag`. A `Sheet` marked `roomy` runs wider than the column on a phone on its side, and a `TilePalette` handed no sizes draws no size tabs.
- **`ClearAll`** in `components/section/`: The `action` for a section that places panels. It rests while the look is empty, and its toast is `libraryNotes(noun).clearedAll`.
- **`GROUP_ICONS`** in `components/tile-palette/group-icons.ts`: The palette chip drawings most faces share.
- **`visibleWhen`:** Reads the values the next save writes, the face's own keys included. Rows a change brings out scroll into view, and `rowsRevealed` names them.
- **`pluginKinds`:** Where each plugin kind stands and the store plugin it suggests, ready for `pluginWarnings`.
- **`inverted`:** A toggle item marked so shows the other way round from the value it saves. Clay ignores the mark.

### Backup Details

- **`BackupModel`** in `app/backup/backup.ts`: The face's `groups`, the `local` keys that stay on this phone, `holds` for the card's words, and its `noun`.
- **`read`:** Only for a face whose import reads differently from a fresh open.
- **`refuse`:** Why a group cannot go in, which turns the backup away ahead of the library checks.
- **`library: { looks }`:** Names the key the library's looks are saved under. The backup files the library with that group, drops each panel's pick stamp, and starts a fresh readings handout when the group is taken.
- **`libraryError`:** Refuses a library missing beside its looks, past `LIBRARY_BYTES_MAX`, unreadable, from a newer face, or holding two panels under one id.
- **`BACKUP_BYTES_MAX`:** The most a pasted backup takes. Plugin panels pasted there get `PANELS_NOT_A_BACKUP`.
- **`backupHas`, `backupApp`:** The summary's count, and the card's `app` from the face's name and uuid.

### Setup Details

- **`pillWords`, `exportCode`:** Words the pill adds after its jobs, and the code an export hands over. A setup code leaves its Plugin panels behind.
- **`setupName`:** A setup's short name, for the ports' `layoutName`. `setupRows` finds the Saved Setups rows.
- **`placeDayLook`:** Finds the Day setup with the face's `sameLook`, and names any setup it wrote over as `replaced`. `writeLibraryWithDay`, `libraryText`, and `jobCode` write the library back.
- **`stepEntry`** in `open-setup.ts`: The open setup's rule for a list by another name.
- **The Library Sheet:** Holds back Name and Use For on an empty entry and Clear on the Day entry, each with a line saying why. Clear empties an entry whole.
- **`library-words.ts`:** `libraryNotes` gives the toasts, `fillFirst` and `dayNotCleared` the sheet's refusals, and `entryShareWords` one entry's sharing words.

### Plugin Panel Details

- **`panelShare`** in `panel-share.component.tsx`: One share sheet for the library, listed under both `import` and `export`. `panelShareWords` words it in the face's `noun` for panels.
- **`controls`:** `header: 'text'` offers a Label kept in `ownText` in place of the Header switch, and `withControls` sets the turned off controls to their defaults on panels the face brings in.
- **`pluginAction`:** Steps the face's own fields after a plugin page action, for a face on `setupsPage`.
- **`page-state.ts`:** `startPluginPage`, `reducePluginPage`, `pluginPageAfter`, and `editorGone` keep the plugin pages' state beside the face's, for a face off `setupsPage`.
- **`tabs.ts`:** `waitingPicks` with `withPluginsBadge` for the Plugins tab's count.
- **`library-edits.ts`:** `savePanel`, `savePlace`, `tilePanel`, `secondCopy`, `duplicatePanel`, and `deletePanel`, for a face off `numberedPanels`.
- **`FollowsCard`:** The card a placed panel's sheet leads with, with an Edit button when the face passes `onEdit`.
- **`panelReason`, `placedLine`, `readPanelImport`:** The words for a panel that cannot show, the toast for one placed out of sight, and pasted panels read in. A backup pasted there gets `BACKUP_NOT_PANELS`.

### Drag, Pictures, and Tap Targets

- **`drag/pointer.ts`:** The drag pointer, with its arm distance and touch hold.
- **`pictures/`:** Pictures loaded by name, and palette PNGs painted from a colour table.
- **`spotTarget`** in `target.ts`: Grows a spot smaller than a finger to a 44 px tap target.

### Tokens

`app/app.component.scss` lists every token with its default. A full skin sets nearly all of them.

| Tokens | What They Set |
| :-- | :-- |
| `--sa-page`, `--sa-card`, `--sa-panel`, `--sa-inset`, `--sa-raise`, `--sa-raise-press` | The page and the fills on it. The accent needs 3 to 1 on `--sa-page` |
| `--sa-strip` | The ground under words drawn on the page |
| `--sa-line`, `--sa-line-control` | Edges, and the edges of fields and outlined buttons |
| `--sa-ink`, `--sa-ink-2`, `--sa-ink-muted`, `--sa-ink-off`, `--sa-picked` | Text, captions, controls out of use, and a row's value |
| `--sa-accent`, `--sa-accent-press`, `--sa-accent-tint`, `--sa-edited-tint`, `--sa-on-accent` | The accent and what sits on it |
| `--sa-accent-ink`, `--sa-caret` | The accent as words, for a dark accent, and a select's arrow as a picture |
| `--sa-info-line`, `--sa-info-tint` | A note that only informs |
| `--sa-warn`, `--sa-warn-tint`, `--sa-danger-line`, `--sa-danger-ink`, `--sa-on-warn`, `--sa-on-danger` | Warnings, wipes, and words on their blocks |
| `--sa-backdrop` | What lies over the page, such as a faint grid |
| `--sa-font`, `--sa-font-display`, `--sa-mono` | Body text, headings and buttons, and the import box |
| `--sa-radius-card`, `--sa-radius-control`, `--sa-radius-chip`, `--sa-head-case` | Corners, and a header block's case |
| `--sa-tab-bar-height`, `--sa-tab-gap` | The bottom bar's height and the gap between tabs |
| `--sa-tile-name-inset` | Room beside a palette tile's name, for round tiles |

`--sa-strip` has no default. Unset, the opening line and the editor's readings bar let the page show through, and the alert strip falls back on `--sa-page`, since it covers what scrolls under the bars.

### Parts

| Parts | What They Mark |
| :-- | :-- |
| `title-area`, `title-bar`, `title-label` | The title |
| `status-bar`, `undo`, `redo`, `save-state`, `status-alert` | The top bar and the strip under it |
| `library-pill`, `library-name`, `library-jobs`, `library-caret`, `library-tab`, `starter-heading`, `starter-help` | The library pill and sheet |
| `set-in-title` | A title set into a card |
| `app`, `page-column`, `page-back` | The frame, a page's column, and back |
| `section`, `section-head`, `section-label`, `section-badge`, `card`, `page-head`, `page-label` | A section card and a pushed page's head |
| `tab-bar`, `tab`, `tab-number`, `tab-icon`, `tab-badge` | The bottom bar |
| `button`, `button-primary`, `chip`, `select`, `text-field`, `reset-button`, `search-button`, `more-button` | The controls |
| `switch`, `switch-track`, `switch-word`, `tick`, `tick-box` | A switch and a backup checkbox |
| `row-name`, `row-heading`, `row-link`, `picked-place` | A settings row |
| `palette-sizes`, `size-tab`, `tab-box`, `tile`, `tile-name`, `tile-picked` | The tile palette |
| `size-tabs`, `size-tabs-tab`, `size-tabs-mark`, `size-tabs-note`, `flag`, `flag-track` | A panel's size tabs and switches |
| `area-tabs`, `area-tabs-tab`, `size-chip`, `size-chip-key`, `header-chip`, `editor-foot` | The Plugins page and editor |
| `colour-tabs`, `colour-tabs-tab` | The colour picker's tabs |
| `picture-card`, `picture-card-shot`, `picture-card-name` | A picture card |
| `sheet`, `sheet-head`, `sheet-label`, `sheet-close`, `toast`, `toast-button` | A sheet and the toast |

### Fonts

The face serves a font file through `settingsPage.assets`, such as `"fonts": "src/settings-app/fonts"`, and names it in the `skin` it passes to `startSettingsApp`:

```ts
skin: { fonts: [{ family: 'My Display', asset: 'fonts/my-display.woff2', weight: 600 }] },
```

A site fetches it beside the page and a phone hands it over the bridge, with the next family standing in until it lands.
