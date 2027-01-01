# Troubleshooting

Start with `paf doctor`. It checks git, Node, the pins, every unit's layout, the SDK, and the workflows in one go, and names what to fix. `paf status` then shows where each unit stands.

Every message below is quoted as `paf` prints it, with the unit and face names from an example repo. A command that stops prints its message after `paf:`. One that runs over several units prints each unit's problem after the unit's name, then a closing line such as `sync failed in libs/my-lib`.

## The Tag Moved

```
libs/my-lib: v9.0.0 now points at <new commit>, but my-lib/paf.lib.json recorded <old commit>. If the move is expected, run paf pin my-lib v9.0.0 to take it
```

The framework tag the unit pins was moved to another commit after the unit recorded it. `paf` stops instead of building against a framework nobody chose. If the move is expected, run the `paf pin` it names, which records the new commit. Then commit the unit's `paf.config.json` or `paf.lib.json`.

## A Framework 3 Pin

```
watchfaces/my-face: my-face/paf.config.json pins v3.0.0, which is framework 3 and needs paf 1.0.0. This paf fills framework 4 and later, so move the unit to one of those tags with paf pin
```

`paf` 2.0.0 and later fill framework 4 and up, not framework 3. Move the unit with `paf pin my-face latest` once its faces are ready, or keep `paf` 1.0.0 for it until then.

`paf pin` refuses a framework 3 tag the same way, and lists the tags it would take.

## node_modules from the Other System

```
paf: libs/my-lib/node_modules was installed from linux, and its native packages only run there. Run paf sync --force to reinstall it for win32, which breaks it for the other one
```

The unit was installed from WSL and this command ran on Windows, or the other way round. Run `paf sync --force` on the system you want to use. See [Switching between WSL and Windows](workflows.md#switching-between-wsl-and-windows).

## The Workspaces Are Missing

```
paf: libs/my-lib/package.json does not list paf/plugins/* in its workspaces, so npm never installs the plugins' packages. Make it "workspaces": ["paf", "paf/plugins/*"]
```

```
paf: libs/my-lib has no package.json, so npm would install into the folder above it. Give it one with "workspaces": ["paf", "paf/plugins/*"]
```

Every unit needs its own `package.json` listing both workspaces. See [package.json](units.md#packagejson).

## A paf/ That paf Did Not Fill

```
paf: /work/my-faces/libs/my-lib/paf holds a framework paf did not put there. Remove it first, with git rm paf for a submodule
```

`paf/` already holds files `paf` has no record of filling, such as a framework mounted there by hand as a git submodule. It could hold uncommitted work, so `paf` leaves it for you to remove. Run `git rm paf` in the unit for a submodule, or move the folder away, then sync.

## paf sync --locked Refuses

`--locked` never writes the unit's settings file or the lock, so anything it would have to write stops it instead.

```
libs/my-lib: libs/my-lib has no package-lock.json, and --locked writes none
```

Run `paf sync` once without `--locked` and commit the lock it writes.

```
libs/my-lib: my-lib/paf.lib.json records no commit for v9.0.0, and --locked writes none. Run paf pin my-lib v9.0.0
```

Run the `paf pin` it names and commit `paf.lib.json`.

```
my-face: ./paf is on the local framework at /home/me/src/pebble-app-framework, not its pinned tag. Run paf use my-face pinned first
```

The unit is on a local framework from `paf use`. Put it back with `paf use <unit> pinned`.

When `npm ci` itself fails, the lock is out of step with a `package.json`. Run `paf sync` without `--locked`, then commit the updated `package-lock.json`.

## A Plugin Is Missing

```
paf: the unit lists the plugin frames, which v4.0.0 does not have. It has code-style, dev, frame, icons, and thumbnails
```

The unit lists a plugin the tag does not have, or misspells one. Fix the name under `plugins`, or move to a tag that has it.

```
paf: no generator called background. The frame plugin offers it, so list it under plugins in paf.lib.json and run paf sync
```

The generator or tool comes from a plugin the unit does not list. Add it under `plugins` and run `paf sync`. See [Adding a Plugin](workflows.md#adding-a-plugin).

## The Wrong Node

```
libs/my-lib: paf/package.json asks for Node ^22.18.0 || >=24.2.0, and this is 23.1.0. Outside it a tool can stop partway, or stop before it starts, so run paf from a Node inside it
```

The framework's tools only run inside the Node range its `package.json` names. Switch to a Node inside it, such as the newest 24. `paf` itself runs on Node 23, so `sync`, `status`, and `pin` still work there.

## An Appinfo Left in config/

```
paf: watchfaces/face-a/config/pebble.appinfo.json is where framework 3 keeps an appinfo. Move each up a folder, beside the face's src/, since framework 4 finds a face by the pebble.appinfo.json at its own root
```

Framework 4 finds a face by the `pebble.appinfo.json` at its own root. Move each one named up a folder.

## Files Left from paf 1.0.0

```
paf: watchfaces/my-face still has a paf.json, which paf 1.0.0 reads. This paf reads paf.config.json. Move each unit by hand, then delete its paf.json
```

`paf` 2.0.0 reads `paf.config.json` instead. Move the settings across by hand, then delete `paf.json`. Every command stops until each one is gone, so a repo half moved never syncs some units and not others.

`paf doctor` also finds a `lib/` that `paf` 1.0.0 filled:

```
problem  watchfaces/my-face/lib is left from paf 1.0.0, which filled it. Delete it, since paf 2.0.0 and later fill paf/
```

## Workflows on an Older Framework

```
problem  .github/workflows/ci.yml loads the framework's actions at v8.0.0, older than v9.0.0. Move them to @v9.0.0
```

A workflow loads the framework's actions, such as `setup-pebble`, at a tag older than the newest one a unit pins. Move each `@` to the tag `paf doctor` names.

## An Older SDK

```
behind   SDK 4.33.1 is older than 4.44, which v9.0.0 was built with (my-lib)
```

The SDK `pebble` reports is older than the one the framework tag was built and tested with. Install the SDK it names with `pebble sdk install`. A newer SDK is only a `note`.

## A Lib's List

```
paf: my-lib/paf.lib.json lists ../../watchfaces/face-z, which is not there. Fix the path, or take it off the list
```

Each entry under `faces` is the path of a face's folder from the lib. Fix the path, or take the face off the list. A listed folder with no `pebble.appinfo.json` stops the same way.

```
paf: ../../watchfaces/face-a/paf.config.json is never read, since a face in a lib builds with the lib's framework and settings. Move what it sets into my-lib/paf.lib.json and delete it, or take the face off my-lib/paf.lib.json to give it a unit of its own
```

A lib's face builds with the lib's framework and settings, so a settings file in its own folder would be passed over. Move its settings into the lib's file and delete it, or move the face out of the lib, as [Leaving a Lib](units.md#leaving-a-lib) covers.

```
paf: libs/my-lib and libs/other-lib both list watchfaces/face-a in their paf.lib.json. A face builds against one lib, so take it off the other's list
```

A face builds on one lib's code and framework. Take it off one of the lists.

```
paf: my-lib/paf.lib.json pins v8.0.0, which is framework 8, and a lib needs framework 9 or later. Move it with paf pin my-lib <tag>
```

Framework 8 and before read families, not libs. Pin the lib to framework 9 or later.

## A Family

```
problem  watchfaces/my-family: my-family is a family, with face-a and face-b beside its core/, and paf 3.0.0 reads libs instead. Move core/ to libs/my-family/src and its settings to libs/my-family/paf.lib.json, list the faces' folders there under faces, or stay on paf 2.2.1
```

`paf` 3 refuses a family, a unit with a `core/` and its faces beside it, and works on every other unit. `paf status` and `paf doctor` name it. Move it to a lib, as [Families](units.md#families) covers, or keep the repo on `paf` 2.2.1 until it moves.

## Names That Clash

```
paf: two units are named my-face, at watchfaces/my-face and watchapps/my-face. Rename one of the folders
```

```
paf: two faces are named face-a, in libs/my-lib and watchapps/face-a. A face's name has to be unique in the repo
```

Commands take a unit or a face by name alone, so every name has to point at one place. Rename one of the folders, or the `name` in a face's appinfo.

## Nothing Found

```
paf: this is not inside a git repo. Run paf from a face repo
```

`paf` works on the git repo it runs inside. Change into the face repo first.

```
paf: no units here. A unit is a face with a paf.config.json holding { "framework": "<tag>" }, at the repo root or under watchfaces/, watchapps/, or plugins/, or a lib, a folder under libs/ with a paf.lib.json listing its faces
```

The repo has no `paf.config.json` or `paf.lib.json` where `paf` looks. See [Where Units Sit](units.md#where-units-sit).

```
paf: no unit or face called my-fcae. Run paf status for the units here
```

The name is misspelled, or the face is in a unit whose appinfo could not be read, which the message then names. `paf status` lists every unit and face.

## TypeScript Not Found

```
libs/my-lib has no typescript installed. Delete its node_modules and run paf sync my-lib
```

`paf typecheck` runs the TypeScript the unit installed, and found none inside the unit. Do what the message says.

## A paf Too Old for the Framework

```
paf: toolchain.json is format 2, which this paf does not read. Update paf
```

The framework tag is newer than this `paf` understands. Install the latest `paf` release, as under [Install](index.md#install).
