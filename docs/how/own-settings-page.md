# A Face's Own Settings Page

A face can bring its own settings page app in place of the Clay page. The framework bundles the app, carries it in the phone code, and hands it the face's settings over the Pebble app's settings page bridge. Clay stays the default, and a face on Clay changes nothing. [The Settings Page](settings-page.md) covers the Clay page.

Use it for a page Clay cannot draw well, such as a layout builder with drag and drop. The face keeps its `config.ts` as the list of its settings, so every saved value keeps its key and its form, and a wearer who updates from the face's Clay release finds their settings as they left them.

It needs Pebble app 2.0.0 or later, which the framework already needs. The emulator's phone has no bridge, so the loader there says to update the Pebble app.

The `settings` plugin is a Preact app a face can build its page on, with the store, the undo list, the hosts, the settings rows, and the frame its pages sit in, and for a face with Plugin panels the Plugins & Complications tab and the plugin editor. Its [README](../../src/plugins/settings/README.md) covers what a face supplies and gets back.

## The Declaration

A face names its page in its `pebble.appinfo.json`. The paths are from the face's own folder.

```json
"settingsPage": {
  "entry": "src/settings-app/page.ts",
  "assets": { "thumbs": "resources/thumbnails", "round": "resources/round", "face.png": "resources/face.png" },
  "plugins": "../tools/page-plugins.ts",
  "tsconfig": "../config/tsconfig.settings.json"
}
```

* **`entry`:** the app's entry file. Any framework that builds to plain JavaScript works, such as Preact.
* **`assets`:** the pictures and fonts the page asks for by name, served over the bridge one at a time so they never sit in the page itself. A folder string serves its files by their own names. A map serves a folder's files as `<key>/<file>`, or a single file under its key. Only the files straight inside a folder are served, and a file whose name starts with a dot is left out.
* **`plugins`:** a module whose default export is an array of esbuild plugins, such as one that compiles `.scss`.
* **`tsconfig`:** the file esbuild takes its JSX settings from, such as `jsxImportSource`.

A face that names `settingsPage` gets no Clay page and cannot name `configPage` itself. A plugin app cannot name it.

A Clay page keeps an API key for each weather provider and a face's own page keeps none, so the build refuses `settingsPage` on a face whose weather offers a provider that takes a key. A face with no `providers.weather` list offers them all, so it lists the ones that need none, such as `["plugin", "openmeteo"]`.

## What the Build Does

`paf build` bundles `entry` with esbuild into one script, with the CSS the app imports put into the script as a style tag. It gzips the script, writes it as base64 in 48 KB chunks, and does the same for each picture without the gzip. The chunks go into the phone code's `ts/own-page`, which a face on Clay finds empty. A page past 256 KB gzipped stops the build.

The build also writes `config.html` into each sandbox and names it as `configPage` in the manifest, the way a plugin app's page goes. That page is a small loader holding no face code. It waits for the phone code, asks it for the app's chunks, joins them, gunzips them, and runs the app, with `window.ownPageAsk` left for the app to ask the phone with. An older Pebble app that still fires `showConfiguration` gets a page saying to update it.

## The Host

`ts/pkjs/settings-host.ts` answers the page. `startPebbleApp` starts it in place of the Clay page when the build wrote a page. Each request is `{ method, params }`, and each answer is `{ ok: true, result }` or `{ ok: false, error }`, so the page's promise always settles.

| Method | What It Answers |
| :-- | :-- |
| `page` | one chunk of the app, `{ data, count }` |
| `asset` | one chunk of a picture or a font by name, `{ data, count }` |
| `open` | the page, the saved values, the defaults, the watch's platform, and `awaitingWatch` when the watch never sent its settings |
| `saveSettings` | keeps the values on the phone and previews them |
| `alive` | the page's ping, every 5 seconds or so |
| `searchPlace` | the places a location search offers, `{ label, value }`, with the zones and offsets first on a time zone field |

A message with no `method`, such as a plugin panel editor's `{ readPlugin }`, goes to the features as it does from a Clay page.

## The Visit

The Pebble app fires nothing when the wearer backs out of the page, so the host works the visit out from the requests. The first request of a visit runs each feature's `configOpened`, the same capture the Clay page's open runs.

`open` hands over the page a Clay page would be built from this time, folded through the features' page hooks, so the app draws the rows the features add. The values come wrapped as `{ value }`, the way a Clay page hands them back. After a reinstall the phone has nothing saved, so `open` waits for the watch's settings reply first, for at most 25 seconds. If it never comes, `open` answers with the defaults and `awaitingWatch: true`. A save from those would replace the settings the watch holds, so the page should take no changes, say the watch has not answered, and ask for `open` again, which asks the watch again and waits for the reply once more.

`saveSettings` takes the values the page holds and lays them over the saved settings, so a page can send only what changed. The values are saved through Clay's `getSettings`, the same as a Clay save.

## Saving and the Commit

A save stays on the phone, and on a face with `SETTINGS_PREVIEW` it goes to the watch as a preview, as [Live Preview](#live-preview) covers. The watch writes the settings to flash only on a commit. The host sends the saved settings as an ordinary save, and runs each feature's `configSaved` once for each change, however many times its commit has to go:

* 4 seconds after the last save, so a flash write follows a pause in editing rather than every tap
* when the page goes to `pebblejs://close`
* once the pings stop for 15 seconds, which covers the back arrow

A commit the watch turns away goes again on the next message from the watch, which is the sign it is back in range, so a save made while the watch is away lands when it reconnects. A mark in localStorage records saves the watch has not had as a commit. If the phone code is stopped first, the next launch sends the saved settings once the watch's settings reply arrives, or once the watch has turned away every ask for it.

## Live Preview

A face that lists `SETTINGS_PREVIEW` in its message keys, beside `SETTINGS_REQUEST` and `SETTINGS_FRESH`, gets each save shown on the watch as the wearer makes it. A face without it gets the commits alone.

* **A Preview:** the same dict as a save with `SETTINGS_PREVIEW` set to 1. The host sends at most one every 400 ms, only the latest. The watch applies it in memory and redraws, and writes nothing.
* **While a Preview Is On:** any other message, such as the time zone push, lands in memory and saves nothing. The commit saves it with the rest. An end or a timeout drops it, so the phone pushes the time zones again after an end. The weather store keeps its reading off flash until the preview ends, so a unit switch on the page never leaves a converted reading under the old unit.
* **The Commit:** it always saves on the watch, even with no field moved, since after a preview every field already matches.
* **The End:** `SETTINGS_PREVIEW` set to 0 puts the watch back on its saved settings through the same handling a save takes.
* **A Keep-Alive:** `SETTINGS_PREVIEW` set to 1 alone goes about every 30 seconds while saves wait on a commit.
* **The Timeout:** a watch that hears nothing for 90 seconds goes back to its saved settings by itself.

The decision lives in `core/settings/preview.h`, which takes the message's kind and the clock and says whether to apply, save, hold, or revert.

A face's long text setting, such as its custom colours, travels on its own channel and does not preview. It shows on the watch at the commit, so the face's page should say so beside the colours.

## Building and Trying It

The app is the face's own, so it brings its own specs and its own smoke test. `clay-preview` opens a Clay page, so it does not show a face's own page. A face on the `settings` plugin serves its app in Chrome with `paf tool <face> settings-dev`, on a browser host that answers the same methods. Any other face can serve its app on a fake host of its own.
