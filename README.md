# Pebble App Framework

A framework for Pebble watchfaces, watchapps, and Pebble app plugins: the watch code, the phone side, the settings page, and the build.

A face builds in only the parts it uses. [paf](https://github.com/AKlitbo/pebble-app-framework-cli) gives each face or shared lib its own copy at a pinned version. The [docs site](https://aklitbo.github.io/pebble-app-framework/) holds the guides, the C and TypeScript reference, and the changelog.

> [!NOTE]
> Built and tested with Pebble SDK 4.44 and pebble-tool 5.1.3, for emery and gabbro. SDK 4.44 is the oldest it supports, and a face built with another SDK may behave differently.

## Features

- Weather from Open-Meteo, with forecasts.
- Readings from Pebble app plugins, such as weather, stocks, crypto, calendars, now playing, and complications. [Supported Plugins](https://aklitbo.github.io/pebble-app-framework/main/how/plugin-sources/#supported-plugins) lists them.
- Plugin apps: Pebble app plugins with no watch code that serve data to any face.
- Steps, heart rate, and heart rate variability from the watch's health service, with daily goals.
- Sunrise and sunset, the moon, tides, time zones, and time bands for drawing the day as a line or a ring, all worked out on the watch.
- A Clay settings page, or a face's own settings page app that can preview each change on the watch as the wearer makes it.
- Generators and checks for a face's settings page, icons, and frames.
- GitHub Actions for a face repo's CI, memory report, and releases.

## Getting Started

1. **Install paf.** The [paf README](https://github.com/AKlitbo/pebble-app-framework-cli#install) covers it. Building needs WSL, Linux, or macOS with the Pebble SDK.
2. **Make a Unit.** A unit is one face, or a lib under `libs/` with the code a few faces share. Give a face a `paf.config.json`, or a lib a `paf.lib.json`, naming its framework tag and the plugins it uses.
3. **List the Workspaces.** The unit's `package.json` lists `paf` and `paf/plugins/*` as npm workspaces.
4. **Sync and Build.** `paf sync` fills the unit's `paf/` and installs its `node_modules`, and `paf build <face>` makes the `.pbw`. All build output lands in `targets/`, so add it to `.gitignore`.

```json
{
  "framework": "v6.1.0",
  "commit": "…",
  "plugins": {
    "icons": { "sources": "icons" },
    "thumbnails": {}
  }
}
```

A face imports the framework by relative path from `paf/`. The [paf pages](https://aklitbo.github.io/pebble-app-framework/main/paf/) cover units, each command, and the workflows.

## Plugins

A unit lists the plugins it uses in its `paf.config.json` or `paf.lib.json`, and `paf` copies only those.

| Plugin | What It Does |
| :-- | :-- |
| `frame` | Bakes a face's HTML frame into background PNGs, with the Pebble-64 palette the frames link to. |
| `icons` | Turns a face's SVG glyphs into its icon PNGs, and checks they are current. |
| `thumbnails` | Inlines a face's theme previews for its Clay page, packs its panel PNGs, and writes its panel masks. |
| `code-style` | The ESLint style `paf lint` uses, and Prettier for `paf format`. |
| `dev` | The screenshot harness, the settings preview, and tools that step a face through its screens for screenshots and crop its panel pictures. |
| `settings` | A Preact settings app to use instead of Clay, plus the tools that build it for a browser. |

## CI, Releases, and Versions

- **CI:** A face repo's workflows load the `setup-pebble`, `report-memory`, and `render-memory` actions from this repo at a tag (see [CI Builds](https://aklitbo.github.io/pebble-app-framework/main/how/ci-builds/)).
- **Releases:** `prepare-release` and `publish-release` check and publish a face's release (see [CI Releases](https://aklitbo.github.io/pebble-app-framework/main/how/ci-releases/)).
- **Versions:** Framework releases are git tags such as `v6.1.0`. `paf pin <unit> <tag>` moves a unit to another tag and prints the breaking changelog entries between the old and new tags. The [paf README](https://github.com/AKlitbo/pebble-app-framework-cli#install) says which `paf` each framework needs.

## Working on the Framework

Everything a face gets lives under `src/`, which paf copies without the specs. The framework's own checks need no faces:

```sh
make -C tests/c/spec  # the host C suite
npm ci
npm test
npm run lint
npm run typecheck
npm run format:check
npm run check:pages   # the settings page in headless Chromium
```

The [`docs/` README](docs/README.md) covers building the docs site. `framework-ci.yml` runs the checks on every PR, and `docs-site-publish.yml` builds the docs site and publishes it from main and each release tag.

## Licence

**Source Code:** © 2026 Andrew Klitbo (Null Syntax), dual-licensed. You may choose either:

* the [GNU Affero General Public License v3.0 or later](src/LICENSES/AGPL-3.0-or-later.txt), or
* the [PolyForm Noncommercial License 1.0.0](src/LICENSES/PolyForm-Noncommercial-1.0.0.txt).

See [LICENSE](LICENSE), [src/NOTICES.md](src/NOTICES.md) for the third-party work that ships with the framework, and [NOTICES.md](NOTICES.md) for what only the docs site uses. The early history of this code was published in [pebble-watchfaces](https://github.com/AKlitbo/pebble-watchfaces) under the PolyForm Noncommercial License, and copies taken from that history keep those terms.
