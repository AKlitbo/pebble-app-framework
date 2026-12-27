# The Time Store

The time store holds the current time and runs the tickers that move it on: the minute tick, the .beats timer, or both, and an hour tick for a face that runs no minute tick but still needs the top of the hour. A face picks the ticker from its settings and reads the time back, and the store swaps tickers when the wearer changes the time format. Every other store's regular work rides on the same ticker, so the time store also decides when the weather is polled and when the step count is read.

It lives in [`time_store.h`](../../src/c/pebble/io/stores/time_store.h) and [`time_store.c`](../../src/c/pebble/io/stores/time_store.c).

## Setting It Up

A face builds the store's rules from its own settings, so the store never reads a setting itself:

```c
static TimeConfig time_config(void)
{
    bool beats = settings_u8(SETTING_TIME_FORMAT) == TIME_FORMAT_BEATS;
    bool hourly = settings_u8(SETTING_HOURLY_VIBE) != VIBE_NONE;
    return (TimeConfig){.live = true, .minute_tick = !beats, .beats = beats, .hourly = hourly};
}

time_store_init(time_config(), NULL);
time_store_subscribe(on_time_changed);
```

**`minute_tick`** runs the SDK's minute tick, which is what a clock and most readouts need.

**`beats`** runs a timer that fires on each .beats boundary, every 86.4 seconds. [.beats](beats.md) covers how it finds the boundary.

**`hourly`** wakes the face at the top of each hour when `minute_tick` is off, through the SDK's hour tick. A .beats clock with an hourly buzz sets it, and wakes once an hour rather than sixty times. With the minute tick on it changes nothing, since the minute tick already lands on the hour. The SDK fires the hour tick when the hour number changes, so the hour the clocks repeat when they fall back gets none.

**`live`** runs whichever tickers are on. With `live` false the store runs none and the clock stays at the time it was seeded with.

Init takes the current time straight away, so the face's first paint has a time to draw before any tick arrives. It redraws nothing, since the face subscribes afterwards.

`time_store_tm()` returns the store's own copy of the time. The SDK's `localtime` hands back one shared buffer that the next call overwrites, so a face reading the store's copy never sees the time change under it because some other code broke a time apart.

`time_store_day_at` gives the epoch a local time of a given day falls at, such as 09:00 tomorrow. It counts on the wall clock rather than adding minutes to midnight, since on the days the clocks change the two part ways by an hour.

## Picking the Tickers

The minute tick and the .beats timer are independent, so a face can run either one or both. With the minute tick off, `hourly` adds the SDK's hour tick.

**The Minute Tick Alone.** The usual clock. The store wakes once a minute, on the minute.

**The .beats Timer Alone.** For a face whose clock shows .beats instead of hours and minutes, as in the snippet above. The minute tick would be wasted work, since nothing on screen changes on the minute.

**Both.** For a clock face that also shows a beat somewhere, such as in the date line. Each ticker moves the time and runs the stores on its own. The stores' polls go by deadline, so the extra turns never ask the phone for more.

**The Hour Tick Alone, or with the .beats Timer.** With `hourly` on and the minute tick off, the store also wakes at the top of each hour. That is a .beats clock with an hourly buzz. With the hour tick alone the time and the other stores move only once an hour, so a face that polls the weather or reads steps runs another ticker as well.

**None.** The time never moves and the other stores never get their turn, so nothing polls. Only a seeded face runs this way.

The face's callback runs on every tick from any ticker. A face that does something on the hour checks `tm_min == 0` and needs the minute tick or `hourly` on. For an hourly buzz, `vibe_hourly` does the check and buzzes each hour once. On the .beats timer alone it can miss the hour. [Vibrations](vibrations.md#on-the-hour) covers both.

## Each Tick, in Order

Every ticker ends in the same few lines:

```c
static void set(const struct tm *t)
{
    s_tm = *t;
    store_cadence_fire();
    if (s_cb) s_cb();
}
```

The store keeps the new time first, then gives every other store its turn on the cadence, then tells the face, so the face redraws once from fresh numbers. [How the Stores Work](stores.md#riding-the-faces-cadence) covers what the other stores do with their turn.

The minute tick hands the store the time the SDK broke apart for it. The .beats timer reads the clock itself, then sets itself again for the next boundary each time it fires, so a beat that wakes late never pushes the ones after it later:

```mermaid
sequenceDiagram
  participant Timer as App Timer
  participant Time as Time Store
  participant Face
  Time->>Timer: wait ms_until_next_beat
  Timer->>Time: fires on the boundary
  Time->>Time: read the clock and keep the new time
  Time->>Time: store_cadence_fire, the other stores' turn
  Time->>Face: the time moved
  Face->>Face: redraw
  Time->>Timer: wait for the next boundary
```

[.beats](beats.md#redrawing-on-each-beat) covers how the wait to the next boundary is worked out.

## Seeding a Fixed Time

A face taking screenshots pins the clock:

```c
time_t now = time(NULL);
struct tm pinned = *localtime(&now);
pinned.tm_hour = 10;
pinned.tm_min = 8;
pinned.tm_sec = 0;

time_store_init((TimeConfig){.live = false}, &pinned);
```

With `live` false no ticker runs, whatever `minute_tick`, `beats`, and `hourly` say, so the face shows 10:08 for as long as it runs. An init with `live` false also stops any ticker an earlier live init started. Starting from today's date and changing only the hour and the minute keeps the date line real. [How the Stores Work](stores.md#seeded-for-screenshots) covers the rest of seeding.

## Changing the Time Format

`time_store_reconfigure` takes new rules, and a face runs it from its settings handler, so switching between a clock and .beats swaps the ticker on the spot:

```c
static void on_settings_changed(bool time_or_date_changed)
{
    // rebuild the screen from the new settings first
    time_store_reconfigure(time_config());
}
```

Reconfigure turns the minute tick or the hour tick on or off to match. A .beats timer that is already running is left alone, so the next beat still lands on its boundary rather than one timer later. One that is no longer wanted is cancelled. With `live` false both tickers stop and the time stays at the last tick. A store its init started with `live` false stays on its pinned time whatever a reconfigure passes, so a settings save never brings the real time back. `time_config_reconfigured` in [`time_config.h`](../../src/c/core/clock/time_config.h) holds `live` off for it.

Rules that run the same tickers as the ones running change nothing, and reconfigure returns straight away. It compares what would run, so with the minute tick on a change to `hourly` alone counts as no change, and with `live` false nothing runs whatever the rest say. Most saves leave the tickers alone, and subscribing the tick again would make PebbleOS send a first tick at once, which repaints the face and gives every store another poll check for nothing. A save still starts a .beats timer that should be running and is not. The timer sets itself again on each beat, so a set that fails for want of memory ends the chain until something starts it. `time_config_same_tickers` in [`time_config.h`](../../src/c/core/clock/time_config.h) makes the check, beside `TimeConfig` itself.

Reconfigure never sets the time the store holds. The settings handler rebuilds the screen anyway, and the next tick brings the time up to date. When reconfigure subscribes a tick, that is at once, since PebbleOS sends a first tick on every subscribe.
