# Layout Strings

Some faces let the wearer build their own screen on the settings page, placing panels on a grid, and can hold more than one grid: one for the day, one for after dark, and one for while Quiet Time is on. The layout code is the part of that every such face needs the same way. It reads the numbers out of a grid sent as text without ever overflowing on a damaged one, tells a grid with real panels in it from an empty or broken one, and picks which of the three grids belongs on the screen right now. A face that adds a night or Quiet Time grid gets the fallbacks for free, so a trigger with no grid behind it never leaves the wearer looking at a blank screen.

It lives in [`layout_string.h`](../../src/c/core/layout/layout_string.h) and [`layout_string.c`](../../src/c/core/layout/layout_string.c) under `src/c/core/layout/`, with the grid picker in [`role.h`](../../src/c/core/role/role.h) and [`role.c`](../../src/c/core/role/role.c) under `src/c/core/role/`, and the setup code reader in [`setup_code.h`](../../src/c/core/role/setup_code.h) and [`setup_code.c`](../../src/c/core/role/setup_code.c) beside them (see [Where the Code Lives](index.md#where-the-code-lives)). These take plain answers and strings. The role switch in [`role_switch.h`](../../src/c/pebble/system/role/role_switch.h) and [`role_switch.c`](../../src/c/pebble/system/role/role_switch.c) under `src/c/pebble/system/role/` reads Quiet Time, the clock, and the sun's times for the face and hands them down.

## A Grid as Text

A grid reaches the watch as one text setting, a run of records separated by semicolons. A grid face might write each record as five numbers, the panel and then its row, column, width, and height:

```
3,0,0,2,1;7,1,0,4,2;12,3,2,2,1
```

Each lib, or face of its own, has its own catalogue of panels, so the panel number means something different on each, and each face parses the rest of a record its own way. The framework only fixes what they all share: records end at a semicolon, every record starts with its panel number, and panel 0 is an empty spot rather than a panel.

Text takes more bytes than packed numbers would, but it rides in a settings message like any other text setting, with no message format of its own between the page and the watch.

**What an Empty Grid Looks Like.** The settings page sends a grid the wearer cleared as `0`, a single empty spot, rather than as an empty string. The watch keeps a text setting's old value when an empty one arrives for a field whose default is not empty (see [Settings on the Watch](settings-on-the-watch.md)), so an empty string would leave the old grid in place.

## Reading a Number

`layout_parse_int` reads a run of digits at a cursor and moves the cursor past them. Every face's parser is built on it:

```c
const char *cursor = layout;
int panel = layout_parse_int(&cursor);
if (*cursor == ',')
{
    cursor++;
}
int row = layout_parse_int(&cursor);
```

**No Digits Reads as 0.** A field with no number in it reads as 0, which makes a record with a missing or mangled panel number an empty spot.

**Too Big Reads as -1.** The grid is saved to flash and read back at launch, and a damaged copy can hold a run of digits far longer than any real field. Reading that into an `int` one digit at a time would overflow it, which C leaves undefined. So the number stops growing past 9999, far above anything the settings page writes, and comes back as -1. A panel number of -1 drops the record, and a face's parser pulls a -1 row or size back to the nearest one that fits, so a damaged number never places a panel off the grid.

**The Cursor Always Moves On.** Even a number that is too big has all its digits skipped. The cursor lands on the next field either way, so one bad field never pushes every field after it out of step.

## Is There Anything in It

`layout_has_any_block(layout, type_count)` answers whether a grid holds at least one real panel. It reads only the first number of each record, and stops at the first one that names a panel between 1 and the end of the face's catalogue.

One test covers every way a grid can be nothing: the `0` of a cleared grid, an empty string, a NULL, and whatever a damaged copy left behind. A panel number past the end of the catalogue does not count either. The settings page's grid builder is shared by a lib's faces, and a grid made for a face with more panels can name ones this face does not have.

The answer decides whether a night or Quiet Time grid counts as set. A night schedule over an empty night grid, or Quiet Time with an empty Quiet Time grid, leaves the day grid up.

## Which Grid Is Showing

`role_pick` takes four answers and returns the grid that wins:

```c
Role role_pick(bool quiet_on, bool quiet_set, bool night_on, bool night_set)
{
    if (quiet_on && quiet_set)
    {
        return ROLE_QUIET;
    }

    if (night_on && night_set)
    {
        return ROLE_NIGHT;
    }

    return ROLE_DAY;
}
```

**Quiet Time Comes First.** Someone who set both a Quiet Time grid and a night grid is asking for a quieter screen while the watch is quiet, and that holds whether it is dark out or not.

**A Trigger with No Grid Is Skipped.** Each trigger arrives as a pair, whether it is on and whether it has a grid. One that is on with nothing behind it passes to the next, and the day grid catches everything else. So a wearer can set up only a night grid and Quiet Time changes nothing, or only a Quiet Time grid and the night schedule changes nothing.

Whether it is night comes from the night schedule, which asks whether now falls inside the night window, as [Time Bands and Night Hours](time-bands.md#is-it-night) covers. `role_now` asks it and hands the answer to `role_pick` in one call, from the plain readings: the mode, now, the sunrise and sunset, the two set times in minutes, whether Quiet Time is on, and whether Quiet Time and night each have something assigned, in the order `role_pick` takes them. A clock reading of -1 is no reading, and reads as not night. Quiet Time still wins then, since it needs no clock.

## The Role Switch

`role_switch.h` is the part that reads the watch. A face saves when night comes as a `RoleSchedule`, three bytes in this order:

| Byte | Holds |
| :-- | :-- |
| `mode` | a `NightSchedMode`: off, at sunset and sunrise, or at the set times |
| `start` | when night starts at the set times, in half hours from midnight, so 42 is 21:00 |
| `end` | when it ends, the same way |

`ROLE_SCHEDULE_FIELDS` writes the three settings fields for it, with the face's own message keys. Each field takes its default from the settings page through `SETTINGS_DEFAULT`, so a fresh watch starts on the schedule the page opens with, and the build stops unless the page offers the three modes and the 48 half hours. The settings loader puts anything else back on the default. The rows are the ones `nightScheduleRows` builds on the settings page, as [The Night Schedule on the Page](settings-page.md#the-night-schedule-on-the-page) covers:

```c
typedef struct
{
    uint8_t      version;
    RoleSchedule schedule;
    char         night_setup[24];
} MyFaceRoles;

static const SettingField s_role_fields[] = {
    ROLE_SCHEDULE_FIELDS(MyFaceRoles, schedule, NIGHT_MODE, NIGHT_START, NIGHT_END),
    // the face's own fields after it
};
```

`role_switch_sync(&schedule, night_set, quiet_set)` reads the time store's clock, the weather store's sunrise and sunset, and Quiet Time, asks `role_now`, and returns true when the role on show moved. `role_switch_role()` gives the role on show, which starts on the day role. Whether night and Quiet Time have something assigned is the face's to say, since only the face knows what a look holds. The weather store builds into every face, so a face with no weather keys can use the switch too. Without a sun reading, the mode that follows the sun uses the set times.

**After the Time Store.** Before `time_store_init` the time store reads 00:00, so a face calls `role_switch_sync` after it, or a face launched at noon comes up on its night look.

**At Launch.** The role starts on day, so the first call says the role moved whenever night or Quiet Time is already on. Nothing is built yet, so the face leaves that answer unused and its first build reads `role_switch_role()`.

**Quiet Time without a Look of Its Own.** A face with no Quiet Time look keeps its role when Quiet Time starts, so `role_switch_sync` returns false. `role_switch_quiet_moved()` says whether Quiet Time started or ended at any sync since it last answered, and clears, so a face repaints whatever shows Quiet Time then. The answer waits to be read, so a face can read it on the minute tick alone and still catch a flip that a save or a weather sync saw first.

**Nothing on a Reconnect.** A reconnect needs no call of its own. The clock and Quiet Time are the watch's, and any sun times a reconnect brings come in through the weather store's callback, where the face already calls the switch.

## A Look as a Setup Code

A face can keep a whole Night or Quiet Time look as one text setting, a setup code. Each number in it is one choice of the look, split by commas, such as `1,0,3,0,5,24,0`. The settings page sends `-` for no setup, as `NO_SETUP` from the settings plugin's `setup-library.ts`. The watch's loader ignores an empty string, so a face's own default for the setting is `-` too.

`setup_code_numbers(&cursor, limits, count, end, out)` reads a run of `count` numbers, each under its own limit in `limits`, with `end` after the last. `end` is `'\0'` for a run that ends the code, or another character, such as a bar, when a second run follows. On true the cursor has moved past the run and past `end`, ready for the next run:

```c
static const int head_limits[3] = {6, 7, 4};
const char *cursor = code;
uint8_t head[3];
uint8_t panels[PANELS_MAX];

bool whole = setup_code_numbers(&cursor, head_limits, 3, '|', head) &&
             setup_code_numbers(&cursor, panel_limits, panels_for(head[0]), '\0', panels);
```

**Refused Whole.** The reader refuses a code that stops early, carries one number too many, holds a number at or past its limit, or has an empty field or anything but a digit where a number should be. It refuses the `-` for no setup too, since a code starts with a digit, even for a face whose code is a single number. A damaged code then means no setup, and the face shows the day look rather than half a look.

**Kept Only on True.** On a refusal the cursor stays where it was, but `out` can hold part of the run. Read into a look of the face's own and keep it only when every run reads.

**A Byte Each.** Each number lands in a `uint8_t`, so a limit past 256 still stops at 255.

## Putting It Together in a Face

A face with more than one grid checks again on every minute tick, after a settings save, and when a weather reply lands, since a newly arrived sunset can mean the night grid should already be up. A new grid moves every panel, which a repaint cannot do, so a change of grid rebuilds the screen:

```mermaid
sequenceDiagram
  participant Time as Time Store
  participant Face
  participant Switch as Role Switch
  participant Layout as Layout Code
  participant Engine
  Time->>Face: the minute tick
  Face->>Layout: layout_has_any_block, for the night and Quiet Time grids
  Face->>Switch: role_switch_sync
  Switch->>Switch: read the clock, the sun, and Quiet Time
  Switch->>Layout: role_now
  Layout-->>Switch: day, night, or quiet
  Switch-->>Face: whether the role moved
  alt the role moved
    Face->>Engine: engine_rebuild
    Engine->>Face: build, which parses the new grid
  else the same role
    Face->>Engine: repaint only
  end
```

Most minutes the answer is the same, and the face only repaints. The rebuild happens a few times a day at most, when the night window opens or closes or Quiet Time starts or ends. On launch the face calls `role_switch_sync` before the engine builds its first screen, so a face started at midnight comes straight up on the night grid rather than flashing the day one first.

**Checked Again When Parsing.** The face's parser checks the chosen grid with `layout_has_any_block` once more before reading it, and falls back to the day grid if it comes up empty. The pick and the parse happen at different moments, and a grid that went bad in between still never leaves the screen blank.

**Parsed Once per Change.** A face can keep the last string it parsed and the panels it read from it, so a repaint compares the string and only reads the text again when the grid really changed.

[The Engine](engine.md) covers the rebuild itself.
