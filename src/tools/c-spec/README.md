# C Spec Host

What a host C spec builds against off the watch, for the framework's own specs and a face's. It ships, so a unit has it at `paf/tools/c-spec/`.

* **`unity/`:** the [Unity](https://github.com/ThrowTheSwitch/Unity) test framework, which every `*.spec.c` is a program of.
* **`host/pebble.h`:** a stub `pebble.h` with the handful of SDK names a pure unit under `c/pebble` reaches for, such as a constant or the log macro. It stands in for nothing with behaviour. A unit that needs a real SDK call faked to be testable belongs on the device instead.
* **`host/pack_le.h`:** the little-endian writers the wire specs build their messages with, one byte, a 16 or 32-bit value, or a length-prefixed string at a time.
* **`host/settings_page.h`:** the stand-in for the header paf build writes from a face's settings page. It holds no counts and no defaults, so a spec that needs one defines it before it includes `settings_catalog.h`.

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

* **The Face's Folders.** A face's own headers are included from its `src/c`, and a family's from its `core/c`. A family header included by its staged name, such as `mosaic/...`, needs a folder with a link of that name to `core/c` on the path. A spec that reads a face's header, such as a ring size, runs once for each face with that face's `src/c` on the path.
* **The Whole of Core.** paf leaves the framework's `*.spec.c` out of `paf/`, so `find paf/c/core -name '*.c'` is every core source and nothing else. A spec reaching any of them links. A face source that defines a name core also defines fails to link, which is a copy that should be the framework's.
* **No Sibling.** A spec for a header-only unit has no `.c` beside it and needs none.
* **Sanitizers.** `-fsanitize=address,undefined -fno-sanitize-recover=all` stops a read or a write past a buffer, for a spec that guards one.
* **A Failure.** Unity prints each failing test as `file:line:test:FAIL: message` and the program returns non-zero.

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
