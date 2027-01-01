# C Specs

A face's C that decides something on its own, such as how many bars a battery reading fills or where a panel lands, can be checked on the computer with no watch and no Pebble SDK. Each check is a host spec, a `*.spec.c` file beside the code it covers, built with the computer's C compiler into a program of its own with the [Unity](https://github.com/ThrowTheSwitch/Unity) test framework. `paf spec` finds every spec in a unit, builds each one, and runs it. The framework checks its own C under `src/c/core/` with host specs too.

The command is the CLI's [`spec.ts`](https://github.com/AKlitbo/pebble-app-framework-cli/blob/v3.0.0/src/commands/spec.ts). What a spec builds against ships with the framework in [`src/tools/c-spec/`](../../src/tools/c-spec/README.md), so a unit has it at `paf/tools/c-spec/`: Unity in `unity/`, and the stand-ins for the SDK in `host/`.

## What Is Worth a Spec

A spec pays for itself on code that takes input and returns an answer: maths, a parser, a byte layout the phone packs, a clamp, or a state change with edges a reader cannot check by eye. Code that only hands a call on to the SDK, such as drawing, persist, timers, or AppMessage, is left to the watch, since a fake of the SDK can drift from the real one while every spec still passes.

The line is whether a unit decides something by itself. A unit that takes the clock or a reading as an argument and works something out from it gets a spec. A unit that needs a real SDK call faked before it can run belongs on the watch.

## Where a Spec Goes

A spec sits beside the `.c` it covers and takes its name with `.spec` added, so `src/c/status/battery_bars.c` gets `src/c/status/battery_bars.spec.c`.

* **A Face of Its Own:** anywhere under the face's `src/c/`.
* **A Lib:** the lib's shared code gets its specs under the lib's own `src/c/`, and each face's own code gets its specs under that face's `src/c/`.

A spec anywhere else is named and fails its unit before any spec runs, since there is no telling what it builds with. The search leaves out `paf/`, `targets/`, `node_modules/`, `vendor/`, `coverage/`, and every dot folder but `.github/`.

## What a Spec Program Holds

Each spec builds into its own program from:

* **The Spec:** the `*.spec.c` file, which holds the tests and `main`.
* **Its `.c`:** the file beside it with the same name less `.spec`, when there is one. A spec for a header with no `.c` needs none.
* **The Framework's Core:** every `.c` under `paf/c/core/`. `paf` builds them and Unity into objects once for the unit, in `targets/spec/.paf/`, and links every spec with all of them, so a spec can reach any core function.
* **Unity:** `paf/tools/c-spec/unity/unity.c`.

Nothing else links. The framework's `c/pebble/` sources, a plugin's C, and the face's other `.c` files stay out, so a `.c` that calls into another of the face's files fails to link. A unit worth a spec keeps what it decides in its own file and takes everything else as an argument.

A face source that defines a name core also defines fails to link too. That is a copy of something the framework already has, and the face should call the framework's.

The program lands under the unit's `targets/spec/`, at the spec's path with the `.c` dropped, such as `targets/spec/src/c/status/battery_bars.spec`.

```mermaid
flowchart LR
  unity["paf/tools/c-spec/unity/unity.c"] --> objects["objects in targets/spec/.paf/, built once a unit"]
  core["every .c under paf/c/core"] --> objects
  spec["battery_bars.spec.c"] --> cc["cc with -Werror and the include path"]
  sibling["battery_bars.c"] --> cc
  objects --> cc
  cc --> program["targets/spec/src/c/status/battery_bars.spec"]
  program --> run["run it: Unity prints PASS or FAIL for each test"]
```

## The Include Path

A spec finds its headers in this order, which is the watch build's order for everything the watch build also has:

1. `paf/c/core` and `paf/c/pebble`, the framework's C
2. `paf/plugins/<plugin>/c` for each plugin the unit lists that has C, in name order, so a plugin header is included by its folder, such as `dev/dev_walk.h`
3. the spec's own folders, as the next list gives
4. `paf/tools/c-spec/host`, the SDK stand-ins
5. `paf/tools/c-spec/unity`

The spec's own folders depend on where it sits:

* **A Face of Its Own:** the face's `src/c`.
* **A Lib's Face:** the face's `src/c`, then the lib's `src/c`, then `targets/spec/.inc`, which holds a link named for the lib that points at the lib's `src/c`. A lib header resolves as `"my-lib/..."`, the name the watch build stages it under and the one to include it by.
* **A Lib's Own Spec:** the same three, with the `src/c` of the face it is running for first.

Inside a spec, `unity.h` comes first, then the header under test by its path from `src/c`:

```c
#include "unity.h"

#include "status/battery_bars.h"
```

## What the Stand-Ins Fake

`host/pebble.h` is the only `pebble.h` a spec sees. It holds the few SDK names a plain unit reaches for and nothing with behaviour behind it:

* `SECONDS_PER_MINUTE` and `PERSIST_DATA_MAX_LENGTH`, at the SDK's own values
* `DictionaryIterator`, named with no body, so a header can use it in a prototype and nothing can read through it
* `Tuple` and `TupleType`, laid out as the SDK lays them, for a spec that builds one tuple by hand
* the `APP_LOG` levels, and `APP_LOG` itself, which drops the line

There is no persist, no timer, no dictionary read, no AppMessage, and no graphics type. A `.c` that calls any of them does not build as a spec.

The other stand-ins are included by name when a spec needs them:

* **`gcolor.h`:** the SDK's `GColor8`, `gcolor_equal`, and its 64 colours and `GColorClear` by name, at the SDK's own bytes.
* **`pack_le.h`:** `put_u8`, `put_i16_le`, `put_i32_le`, and `put_text`, which write a message low byte first the way the phone packs it. Each takes the offset to write at and returns the one just past it, so a spec chains them field by field.
* **`settings_page.h`:** the stand-in for the header `paf build` writes from the face's settings page. It holds no counts and no defaults, so a spec that needs a `SETTINGS_COUNT_<KEY>` or a `SETTINGS_DEFAULT_<KEY>` defines it before it includes `settings_catalog.h`.

## The Flags

Every spec and every core object builds with the framework's own flags:

```
-std=c11 -Wall -Wextra -Wno-unused-parameter -Wno-stringop-truncation -fwrapv -O2 -Werror -DUNITY_USE_FLUSH_STDOUT
```

`-Werror` turns every warning into a failed build, the same as the watch build, so a spec that builds here has no warning left for the watch build to stop on. `-fwrapv` makes a signed sum that runs past its range wrap round. `paf spec` takes no flags of its own, so a spec builds the same in WSL, on Linux, and in CI.

## A Lib's Specs Run Once per Face

A lib's shared code can include a header each of its faces gives, such as the face's panel sizes, so a spec under the lib's `src/c/` runs once for every face the lib lists that has a `src/c/`, with that face's `src/c` on the path. A lib whose faces have no `src/c/` runs each spec once on the lib's own folders.

```mermaid
flowchart LR
  spec["libs/my-lib/src/c/rings/ring_fit.spec.c"] --> a["for face-a, with watchfaces/face-a/src/c first"]
  spec --> b["for face-b, with watchfaces/face-b/src/c first"]
  a --> pa["targets/spec/face-a/lib/src/c/rings/ring_fit.spec"]
  b --> pb["targets/spec/face-b/lib/src/c/rings/ring_fit.spec"]
```

Each run is its own program, under the face's name:

```
targets/spec/face-a/lib/src/c/rings/ring_fit.spec
targets/spec/face-b/lib/src/c/rings/ring_fit.spec
```

A face's own spec lands under its name too, as `targets/spec/face-a/src/c/...`, so every program stays inside the lib's `targets/spec/`. The heading over each run names the face it ran for:

```
== spec: libs/my-lib src/c/rings/ring_fit.spec.c for face-a ==
```

## Writing One

`my-face` fills five battery bars in its status bar, and `battery_bars` in `src/c/status/battery_bars.c` works out how many:

```c
int battery_bars(int percent)
{
    if (percent < 0)
    {
        percent = 0;
    }

    if (percent > 100)
    {
        percent = 100;
    }

    // each bar is 20 percent, rounded up so a battery with any charge left shows a bar
    return (percent + 19) / 20;
}
```

Its spec opens with a doc block saying what is worth pinning and why. Each test carries a `@brief` saying what the wearer would see go wrong if it ever failed, and its body is the setup, the one call with its value in `result`, and the check, with a blank line between each:

```c
/**
 * @file battery_bars.spec.c
 * @brief Host tests for the battery bars.
 *
 * The edges are what a wearer reads: a battery with charge left has to show a bar, and a full one
 * has to stop at five, since a sixth would draw past the end of the status bar.
 */
#include "unity.h"

#include "status/battery_bars.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief A battery with any charge left shows one bar rather than looking flat. */
void test_battery_bars_low_charge_shows_one(void)
{
    int result = battery_bars(1);

    TEST_ASSERT_EQUAL_INT(1, result);
}

/** @brief A full battery fills all five bars and no more. */
void test_battery_bars_full_is_five(void)
{
    int result = battery_bars(100);

    TEST_ASSERT_EQUAL_INT(5, result);
}

/** @brief A reading past 100 while charging still stops at five, not a sixth bar past the end. */
void test_battery_bars_past_full_is_clamped(void)
{
    int result = battery_bars(104);

    TEST_ASSERT_EQUAL_INT(5, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_battery_bars_low_charge_shows_one);
    RUN_TEST(test_battery_bars_full_is_five);
    RUN_TEST(test_battery_bars_past_full_is_clamped);

    return UNITY_END();
}
```

* **The Names:** `test_` and a sentence in snake case, leading with the function, that says what the test checks rather than repeating the function's name.
* **The Answers:** written as numbers. A check that works its answer out with the same sum the code uses only proves the test agrees with itself, and it changes along with the code when the code goes wrong.
* **`setUp` and `tearDown`:** Unity calls them around every test, so a spec has both even when they are empty.
* **`main`:** Unity runs only the tests `main` lists with `RUN_TEST`, so a new test goes on the list too.

If a `@brief` will not come, the test is probably not worth keeping.

## Running the Specs

```sh
paf spec [unit]
```

With no unit named, `paf spec` runs every unit in the repo. It readies the unit first, the way `paf test` does, then builds and runs each spec, and carries on past one that fails to build or to pass, so one failure never hides another. Unity prints a line for each test:

```
$ paf spec my-face
== spec: watchfaces/my-face ==
== spec: watchfaces/my-face src/c/status/battery_bars.spec.c ==
src/c/status/battery_bars.spec.c:43:test_battery_bars_low_charge_shows_one:PASS
src/c/status/battery_bars.spec.c:44:test_battery_bars_full_is_five:PASS
src/c/status/battery_bars.spec.c:45:test_battery_bars_past_full_is_clamped:PASS

-----------------------
3 Tests 0 Failures 0 Ignored
OK
```

A failing check prints where it failed, what it expected, and what it got, as `src/c/status/battery_bars.spec.c:20:test_battery_bars_low_charge_shows_one:FAIL: Expected 1 Was 0`. Once every unit has run, `paf spec` names each spec that failed, as `spec failed in watchfaces/my-face src/c/status/battery_bars.spec.c`, and exits `1`.

A unit with no specs says `watchfaces/my-face has no C specs` and passes without a sync. A unit on a framework older than `tools/c-spec` fails with a line saying to pin a framework that ships it.

**On WSL or Linux.** The specs are Linux programs built with gcc as `cc`, so `paf spec` refuses on Windows itself and runs from a WSL shell in the clone, where the Pebble SDK and `paf build` run too. It does not run on macOS either, where `cc` is Apple's clang. `-Wno-stringop-truncation` is a gcc flag, and clang's warning about a flag it does not know fails the build under `-Werror`. A machine with no `cc` gets a line saying to install gcc.

## Running Them in CI

A face repo runs its specs in a job of their own. The CLI's sync action with no `face` fills every unit in the repo, and `paf spec` then runs across all of them. GitHub's `ubuntu-latest` runner already has gcc:

```yaml
jobs:
  specs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - uses: AKlitbo/pebble-app-framework-cli/.github/actions/sync@v3.0.0

      - run: paf spec
```

The job needs no Pebble SDK, so it leaves out `setup-pebble`. A failing spec fails the job, and its `FAIL` line in the log names the file, the line, and the test. [Building in CI](ci-builds.md) covers the sync action and the build job beside this one.
