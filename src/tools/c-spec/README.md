# C Spec Host

What a host C spec builds against off the watch, for the framework's own specs and a face's. It ships, so a unit has it at `paf/tools/c-spec/`.

[C Specs](../../../docs/how/c-specs.md) on the docs site covers writing a face's spec and running it with `paf spec`.

* **`unity/`:** the [Unity](https://github.com/ThrowTheSwitch/Unity) test framework, which every `*.spec.c` is a program of.
* **`host/pebble.h`:** a stub `pebble.h` with the handful of SDK names a pure unit under `c/pebble` reaches for, such as a constant or the log macro. It stands in for nothing with behaviour. A unit that needs a real SDK call faked to be testable belongs on the device instead.
* **`host/pack_le.h`:** the little-endian writers the wire specs build their messages with, one byte, a 16 or 32-bit value, or a length-prefixed string at a time.
* **`host/settings_page.h`:** the stand-in for the header paf build writes from a face's settings page. It holds no counts and no defaults, so a spec that needs one defines it before it includes `settings_catalog.h`.
* **`host/gcolor.h`:** the SDK's `GColor8`, `gcolor_equal`, and its 64 colours and `GColorClear` by name, at the SDK's own bytes, for a face's own SDK stand-in to include. A framework spec holds it to the frame plugin's `pebble-colors.css`.
* **`host-program.ts`:** builds a face's own C into a program and runs it, for a tool that reads back what the watch code works out, as the next section covers.

## Building a Face's Spec

Each spec is its own program, built from the unit's folder with the spec, the `.c` beside it, the whole of the framework's core, and Unity. The flags are the framework's own, with `-Werror`, since CI fails on any warning:

```sh
cc -std=c11 -Wall -Wextra -Wno-unused-parameter -Wno-stringop-truncation -fwrapv -O2 -Werror \
  -DUNITY_USE_FLUSH_STDOUT \
  -Ipaf/c/core -Ipaf/c/pebble -Ipaf/plugins/<plugin>/c \
  -I<the face's own include folders> \
  -Ipaf/tools/c-spec/host -Ipaf/tools/c-spec/unity \
  src/c/layout/thing.spec.c src/c/layout/thing.c \
  $(find paf/c/core -name '*.c' ! -name '*.spec.c') \
  paf/tools/c-spec/unity/unity.c \
  -o targets/spec/thing && ./targets/spec/thing
```

* **The Include Order.** The framework's C comes first, then each listed plugin's `c/` in `paf/plugins/`, then the face's folders, then the host stubs and Unity, in the watch build's order, so a spec finds the same header the watch does. A spec that includes a plugin header such as `dev/dev_walk.h` finds it through its plugin's folder.
* **The Face's Folders.** A face's own headers are included from its `src/c`, and a lib's from the lib's `src/c`. A lib header included by its staged name, such as `my-lib/...`, needs a folder with a link of that name to the lib's `src/c` on the path. A spec that reads a face's header, such as a ring size, runs once for each face with that face's `src/c` on the path.
* **The Whole of Core.** paf leaves the framework's `*.spec.c` out of `paf/`, so `find paf/c/core -name '*.c'` is every core source and nothing else. A spec reaching any of them links. A face source that defines a name core also defines fails to link, which is a copy that should be the framework's.
* **No Sibling.** A spec for a header-only unit has no `.c` beside it and needs none.
* **Sanitizers.** `-fsanitize=address,undefined -fno-sanitize-recover=all` stops a read or a write past a buffer, for a spec that guards one.
* **A Failure.** Unity prints each failing test as `file:line:test:FAIL: message` and the program returns non-zero.

## Building a Face's C for a Tool

A tool that reads back what the watch code works out, such as each theme's colours or a layout's rects, builds the face's C with a printer of its own and runs it. `runHostProgram` in `host-program.ts` does the build and the run and hands back what the program printed:

```ts
import { resourcesHeader, runHostProgram } from '../../paf/tools/c-spec/host-program.ts';

const printed = runHostProgram({
  root: ROOT,
  files: { 'pebble.h': '#pragma once\n#include "gcolor.h"\n', 'resource_ids.g.h': resourcesHeader(media), 'print.c': printer },
  sources: ['print.c', 'src/c/theme/theme.c'],
  includes: ['src/c/theme'],
  flags: ['-O2'],
});
```

* **The Build Folder.** Each run builds in a folder of its own, which goes once it has run. The `files` are written there first, by name, and a source named by a bare name in `files` is that file. The folder comes first on the include path, then the face's `includes` from its root, then this `host/` folder, so the face's own `pebble.h` stand-in wins over the one here and can include `gcolor.h`.
* **The Flags.** Every build takes `-std=c11 -Wall -Wextra -Werror`. The face adds the rest as `flags`, such as an optimization level, `-Wno-unused-parameter` for code with SDK callbacks, or `-Wl,--unresolved-symbols=ignore-all` for a printer that runs only part of the drawing code.
* **Resources.** `resourcesHeader` numbers the appinfo's media from 1 in the order it lists them, as `RESOURCE_ID_` defines, so a program can print a resource's number and the tool turn it back into the name.
* **A Failure.** A build that fails throws, with the compiler's words already on the terminal, and so does a program that exits non-zero. It runs `cc`, so the tool runs in WSL with the rest of the unit's tools.

## Unity (Third-Party)

`unity/` is a vendored copy of Unity, kept verbatim. Each file carries its own MIT copyright header.

* Source: [ThrowTheSwitch/Unity](https://github.com/ThrowTheSwitch/Unity), the three `src/` files `unity.c`, `unity.h`, and `unity_internals.h`.
* Pinned to [v2.6.1](https://github.com/ThrowTheSwitch/Unity/releases/tag/v2.6.1), commit `cbcd08fa7de711053a3deec6339ee89cad5d2697`.
* Licence: MIT.

To update, pull the three files again from a release tag (never `master`), then bump the tag and commit above:

```sh
tag=v2.6.1
for f in unity.c unity.h unity_internals.h; do
  curl -fsSL -o "unity/$f" "https://raw.githubusercontent.com/ThrowTheSwitch/Unity/$tag/src/$f"
done
```
