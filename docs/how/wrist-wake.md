# Wrist Wake

A face can play something when the wearer flicks their wrist or raises it to read the watch, such as an animation that runs for a second and settles. The wrist wake watches the accelerometer for either and calls the face back. What the face plays, and drawing it, stay with the face.

It lives in [`wake.h`](../../src/c/pebble/system/wake/wake.h) and [`wake.c`](../../src/c/pebble/system/wake/wake.c) under `src/c/pebble/system/wake/`. The part that tells a raise from an arm swinging past, which can go wrong unseen, is pure math in [`raise_look.c`](../../src/c/core/motion/raise_look.c) under `src/c/core/motion/`, with host specs beside it (see [Where the Code Lives](index.md#where-the-code-lives)).

## Setting It Up

The face starts the wake with the trigger the wearer picked, and passes its focus events on as [Focus](#focus) shows:

```c
static void woke(void)
{
    play_burst();
}

wake_start(&(WakeConfig){.trigger = WAKE_RAISE, .raise_delay = 1, .rest_on_low_battery = true,
                         .woke = woke});
```

* **`trigger`** is `WAKE_NONE`, `WAKE_FLICK`, or `WAKE_RAISE`, saved by the settings page as 0, 1, and 2.
* **`raise_delay`** is 0 for Short, 1 for Medium, or 2 for Long, which hold a raise for 2, 3, or 5 readings at 10 a second. Anything else takes Medium. `RAISE_LOOK_DELAY_COUNT` and `RAISE_LOOK_DELAY_MEDIUM` size and seed its settings row.
* **`rest_on_low_battery`** rests at `WAKE_LOW_BATTERY` (20%) or under while off the charger. It reads the [system store](system-store.md), so the face starts that store first with `system_store_init`.
* **`woke`** is called on a flick or a raise while the face is on screen.

Calling `wake_start` again with the same trigger takes the new delay, flag, and callback in place. Nothing is subscribed again, a raise in progress carries on, and a paused look keeps its timer, so a settings save resets nothing. A new trigger swaps the subscription. `wake_stop` drops it.

A dev build watches for nothing, since the [dev plugin](dev-plugin.md)'s walk steps on the same tap and shoots still frames.

## The Two Triggers

| Trigger | What It Watches | What It Costs |
| :-- | :-- | :-- |
| Flick | the watch's tap service | almost nothing, since the watch's own motion chip does the work |
| Raise | accelerometer batches of 5 at 10 a second | the watch wakes twice a second to check them |

A raise counts when the screen faces up and the 12 edge is tilted up between 20° and 60° for the Raise Delay's readings in a row, so an arm swinging through the window while walking wakes nothing. A reading taken while the watch was buzzing breaks the run, so a notification's buzz cannot shake the watch into a raise. Once a raise has counted, the watch has to tilt past a wider window, 15° to 70°, for 5 readings in a row before another can count, so a watch held up near either edge gives one wake rather than one per wobble. The tilt is measured against the whole pull the accelerometer feels, so a reading taken mid-swing reads about the same as one held still.

Sampling starts as already looking. A face that plays its own opening as it comes into view does not get a second one from a watch that was already held up.

## Focus

The watch gives an app one focus subscription, and a face usually needs it for its own work, such as ending an animation as a notification covers it. So the face keeps the subscription and passes the events on:

```c
static void will_focus(bool in_focus)
{
    if (!in_focus)
    {
        wake_focus(false);
    }
}

static void did_focus(bool in_focus)
{
    if (in_focus)
    {
        wake_focus(true);
    }
}
```

Raise sampling rests while the face is covered, since nothing a raise does could wake it there. The service starts with the face in view, and the flag carries over `wake_stop` and `wake_start`, so a face turned on while a notification covers it starts sampling once the face is back.

## Resting

`wake_resting(rest_on_low_battery)` says whether the face should rest: during Quiet Time, and on a low battery off the charger when asked. It keeps no state, so a face calls it for every effect it plays, the wake's own and any others, and they all rest together. It works with no `wake_start` and in a dev build.

While resting, a flick wakes nothing. Raise sampling stops, along with its two wakes a second, and looks again every `WAKE_PAUSE_MS`, a minute.

## Heart Rate Variability

The watch gives an app one accelerometer batch subscription, and the [health store](health-store.md) takes it for each heart rate variability burst, up to 90 seconds every few minutes. The wake leaves it alone. It does not subscribe while `health_store_hrv_measuring()` says a burst holds the batches, and it does not unsubscribe during one, so the burst keeps the movement score it judges its reading by. The health store says nothing when a burst ends, so the wake checks every `WAKE_CHECK_MS`, 5 seconds, for its batches having stopped and subscribes again. A raise during a burst wakes nothing. On a face built without HRV all of this compiles out.
