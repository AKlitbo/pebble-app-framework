# Units

A unit is a face with its own `paf.config.json`, or a lib with a `paf.lib.json`. Each unit pins its own framework tag, keeps its own copy of the framework in `paf/`, and has its own `package.json`, lock, and `node_modules`. It works like a small repo of its own inside the face repo.

A lib holds the code a few related faces share, and lists those faces. The faces sit where faces always sit, such as `watchfaces/`, and build with the lib's framework and the lib's code.

`paf` finds the repo from the nearest folder above it holding `.git`, so it runs from anywhere inside the repo, a lib's folder or a face's included. Outside a repo it stops with `this is not inside a git repo. Run paf from a face repo`.

## Where Units Sit

`paf` looks for units in:

* the repo root, for a repo that is one face
* each folder straight under `watchfaces/`, `watchapps/`, or `plugins/` holding a `paf.config.json`, for a face of its own
* each folder straight under `libs/` holding a `paf.lib.json`, for a lib

The three face folders only sort faces, apps, and plugin apps, and a face in any of them is laid out the same. A unit at the root is named after the repo's folder. A unit under one of the folders is named after its own folder, and `paf` refuses two units with the same name. `paf` refuses a `paf.lib.json` outside `libs/`, and a `paf.config.json` in a folder under `libs/`.

## Finding the Faces

A face is a folder holding a `pebble.appinfo.json` at its own root.

* **A Face of Its Own:** the appinfo sits at the unit's root, and the face is named by the `name` in it.
* **A Lib's Face:** the lib's `paf.lib.json` lists the face's folder, and the face is named by that folder. The face takes the lib's pin and settings, so it has no `paf.config.json`.

A face's name has to be unique across the whole repo, since commands like `paf build` take a face by name alone.

A plugin app is a face too, one whose appinfo sets `"projectType": "plugin"`. A unit holding one needs framework 6 or later, and [Plugin Apps](../how/plugin-apps.md) covers the rest.

## One Face at the Root

A repo that is a single face:

```
my-face/
  paf.config.json
  package.json          workspaces: ["paf", "paf/plugins/*"]
  package-lock.json
  pebble.appinfo.json   this makes the root a face
  src/
  resources/
  tsconfig.json
  paf/                  filled by paf sync
  node_modules/
  targets/              build output
```

## Several Units

A repo with several units keeps each face of its own under `watchfaces/`, `watchapps/`, or `plugins/`, and each lib under `libs/`:

```
my-faces/
  libs/
    my-lib/             a lib
      paf.lib.json      lists ../../watchfaces/face-a and ../../watchfaces/face-b
      package.json
      package-lock.json
      src/              the code its faces share: c/, pkjs/, and so on, shaped like a face's src/
      config/           the lib's tsconfig, vitest, and other tool configs
      paf/
      node_modules/
      targets/          build output for every face the lib lists
  watchfaces/
    face-a/             a lib's face: pebble.appinfo.json, src/, resources/, CHANGELOG.md
    face-b/
    my-face/            a face of its own
      paf.config.json
      package.json
      pebble.appinfo.json
      src/
      paf/
```

## A Lib's Faces

**Shared C.** The build stages the lib's `src/c` under the lib's folder name, so a face includes a lib header as `#include "my-lib/sky/sky.h"`. The name goes into the build as it is, so the folder cannot start with a dot or hold a quote, a slash, or a backslash.

**Shared TypeScript.** A face imports the lib's code and the framework by relative path, such as `../../../libs/my-lib/src/pkjs/rows` and `../../../libs/my-lib/paf/ts/pkjs/app`.

**Packages.** A lib's face has no `node_modules` above it, since it sits outside the lib. The settings page and plugin app bundles look in the lib's `node_modules` for any package they cannot find from the file, and the framework's spec tsconfig points tsc at the lib's `vitest`. A lib whose tsconfig typechecks a face's `.tsx` adds the same for Preact in its own settings tsconfig, with `"paths": { "preact": ["../node_modules/preact"], "preact/*": ["../node_modules/preact/*"] }`.

**The Lib's Configs.** The lib's own tsconfigs, its `vitest.config.ts`, and its coverage name each face's folder, such as `../../watchfaces/face-a/src/**/*.spec.ts`. A glob over `../../watchfaces/*` would take in every other unit's faces too. Vitest leaves a file outside its root out of coverage unless told to keep it, so the coverage settings take `allowExternal: true`.

**Lint and Format.** `paf lint` and `paf format` walk the lib, then each face it lists outside it. A pattern in the lib's own ESLint config reads from the lib's root for the lib's files. For the faces outside it, ESLint reads it from the folder holding the lib and its faces, the repo root in the layout above, so a block meant for one face names it as `watchfaces/face-a/**`.

**What paf Refuses.** `paf` stops, saying what to change, on a lib that:

* has no `faces` list, or lists a folder that is not there, holds no appinfo, or holds the lib itself
* lists a folder written with backslashes, which only Windows reads as folders
* holds a `pebble.appinfo.json` of its own
* lists two faces with the same folder name
* lists a face another lib lists too
* lists a face that keeps a `paf.config.json` of its own
* pins a framework before 9

## Families

A family is a unit with a `core/` folder and its faces beside it, the layout `paf` 2.2.1 and framework 8 read. `paf` 3 refuses one, and names it in `paf status` and `paf doctor`. Move `core/` to `libs/<name>/src`, the unit's other files to `libs/<name>/`, and list the faces in its `paf.lib.json`, or keep the repo on `paf` 2.2.1 and framework 8. A face's release from before the move still needs `paf` 2.2.1 to build again.

## Leaving a Lib

A face that has to stay on an older framework than the rest of its lib leaves it. `paf` has no way to hold one face back inside a lib.

1. Copy the lib to a new folder under `libs/`. The copy keeps its pin.
2. Move the face from the old lib's `faces` list to the copy's, and point the face's imports and C includes at the copy.
3. Trim the shared specs that import the face that left.

## paf.config.json and paf.lib.json

The unit's settings, in `paf.config.json` for a face of its own and `paf.lib.json` for a lib. Both take the same keys, and a lib's takes `faces` as well. `paf pin` writes `framework` and `commit` and leaves every other key as it was.

```json
{
  "framework": "v4.0.0",
  "commit": "400253928ca9a73316ebb33082258be9ca9df5a2",
  "plugins": {
    "icons": { "sources": "../../icons" },
    "thumbnails": {},
    "dev": {},
    "code-style": {}
  },
  "gen": {
    "palettes": { "script": "tools/generate-palettes.ts", "after": "icons" }
  }
}
```

**`faces`:** a lib's faces, each the path of its folder from the lib, such as `"../../watchfaces/face-a"`.

**`framework`:** the framework tag the unit builds against. It has to be a version tag of framework 4 or later, such as `v4.0.0`, of framework 6 or later for a unit holding a plugin app, or of framework 9 or later for a lib.

**`commit`:** the commit the tag pointed at when it was pinned. If the tag later points somewhere else, `paf sync` stops rather than build against a framework nobody chose. `paf pin` records it, and so does the first `paf sync` when it is missing.

**`plugins`:** the framework plugins the unit uses, each with its settings, or `{}` for none. `paf` copies only the listed plugins into `paf/plugins/` and runs only their generators, checks, and tools. The order matters, since `paf gen <face> all` runs the plugins' generators in the order they are listed.

**`gen`:** the unit's own generators. Each one has a `script`, a `.ts` file with its path from the unit, and can take an `after` naming the generator it runs straight after, and a `when` naming the file or folder a face needs for it to run. See [Generators](workflows.md#generators).

`paf` refuses a name made only of digits, a generator called `all`, and the name `__proto__`.

## The Framework's Plugins

The framework ships these. List one under `plugins` to use it.

| Plugin | What `paf` Runs from It |
| :-- | :-- |
| `icons` | the `icons` generator and its check. `sources` is the folder of icon SVGs, from the unit. `packs` is the folder under each face's `resources/` that holds its icon packs, `icons` unless it names another |
| `thumbnails` | the `theme-previews` generator and its check, and the `pack-thumbnails` and `masks` tools. `masks` names the face's mask scheme, as [Panel Masks](../how/thumbnails-plugin.md#panel-masks) covers |
| `frame` | the `background` generator, for faces with a `frame/frame.config.json` |
| `dev` | the `clay-preview`, `tap-walk`, and `thumbnails` tools. It takes no settings here. `paf build <face> --dev` builds a face in dev mode, with the harness in a committed `paf.dev.config.json` beside the unit's settings file, and for a lib's face in one of the face's own if it keeps one, as [the dev plugin](../how/dev-plugin.md#turning-it-on-for-a-dev-build) covers |
| `code-style` | `paf lint`, and `paf format`, which runs Prettier. It takes no settings |
| `settings` | the `settings-dev` and `settings-site` tools, which build a face's settings app as a page in a browser. It carries the Preact settings app a face builds its own settings page on, as [its README](../../src/plugins/settings/README.md) covers |

The framework itself, with no plugin listed, offers the `ring-letters` generator, the check that its output is current, and the build.

## package.json

`npm` installs the unit from its own `package.json`, so every unit needs one, along with a `package-lock.json`. It has to list the framework and its plugins as workspaces:

```json
{
  "private": true,
  "workspaces": ["paf", "paf/plugins/*"],
  "engines": { "node": "^22.18.0 || >=24.2.0" },
  "scripts": {
    "test": "vitest run"
  }
}
```

Without the workspaces npm never installs the framework's packages or the plugins', and every command that readies the unit stops and says what to add. `paf test` runs the unit's own `test` script, so a unit with specs keeps its own `vitest.config.ts`.

## .gitignore

The unit's `.gitignore` leaves out everything `paf` fills or writes:

```
/paf/
/paf.paf-*/
/node_modules/
/targets/
```

`paf.paf-new/` and `paf.paf-old/` only exist for a moment while `paf/` is swapped for a new copy. `paf doctor` reports any of these folders that git would pick up.

## What paf/ Holds

`paf/` is a copy of the framework's `src/` folder at the pinned commit. It leaves out the framework's specs, their fixtures, and any plugin the unit does not list. It has no `.git`, and an edit made there is lost the next time it is filled. To work on the framework itself, point the unit at a clone with [paf use](commands.md#paf-use).

A face imports the framework by relative path from `paf/`, and the build stages the framework's C from there too. The editor, the specs, and the build all read the same `paf/`, so each unit checks and builds against its own framework.
