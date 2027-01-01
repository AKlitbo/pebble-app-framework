# How It Works

Each page follows one piece of the framework from end to end: what it does for a face, how it does it, and the trade-offs behind it. The Device API and Phone API references list every function, and these pages explain why they behave the way they do.

## Where the Code Lives

* **`src/c/core/`:** plain C with no Pebble SDK, so its specs run on a PC. Anything that decides what a face shows goes here, and the caller hands it the clock already broken apart.
* **`src/c/pebble/`:** the thin layer that talks to the SDK, such as the stores, the engine, and AppMessage. It gathers what `c/core` needs and passes it down.
* **`src/ts/`:** the phone side, with the settings page, the PebbleKit JS runtime, and the weather, stock, and calendar features.
* **`src/plugins/`:** what a face opts into by listing it in `paf.config.json`, or a lib in `paf.lib.json`, such as the icon and background generators and the dev harness. The `code-style` plugin is lint and format only, so it has no page here.

## What's Where in a Face

A face built on the framework keeps its parts in the same folders, with the paths from the face's own folder:

| Folder | What It Holds |
| :-- | :-- |
| `src/c/` | the watch app, with its [C specs](c-specs.md) beside the code they cover |
| `src/pkjs/` | the phone companion, with the list of the face's settings in `config.ts` |
| `src/settings-app/` | the settings web app, for a face with [its own settings page](own-settings-page.md), often built on [the settings plugin](settings-plugin.md) |
| `src/data/` | data the watch, the phone, and the settings app share |
| `resources/` | the watch's pictures and fonts |
| `tools/` | the face's own generators, which `paf gen` runs |

A lib keeps what its faces share under its own `src/` in the same shape, such as `src/settings-app/` for a settings app its faces build on, and its faces sit outside it, as [Units](../paf/units.md#a-libs-faces) covers. The build stages the lib's `src/c/` under the lib's folder name, so a face includes a lib header as `"my-lib/..."`.

## Where to Start

[How the Stores Work](stores.md), [The Engine](engine.md), and [The Life of a Setting](life-of-a-setting.md) cover what every face does: read data, draw it, and take settings.
