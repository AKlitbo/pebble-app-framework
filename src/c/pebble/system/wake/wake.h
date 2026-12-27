/**
 * @file wake.h
 * @brief Wakes a face on a flick of the wrist or a raise to look, and calls it back.
 *
 * The service owns the accelerometer subscription a wake needs: the tap service for a flick, or
 * batches at 10 a second for a raise, read through raise_look.h. It calls the face back on a flick or
 * a raise while the face is in view. What the face plays on a wake, and drawing it, stay with the face.
 *
 * Sampling rests during Quiet Time, on a low battery when the face asks, while a notification covers
 * the face, and while an HRV burst holds the accelerometer. A paused raise looks again a minute later.
 * A dev build starts nothing, since the dev walk owns the tap there. A face that never calls
 * wake_start pays nothing, since the linker leaves the service out.
 *
 * @ingroup lib_system
 */
#pragma once
#include <pebble.h>

/**
 * @addtogroup lib_system
 * @{
 */

/// Samples in each accelerometer batch at 10 a second, so the watch wakes twice a second to check
#define WAKE_SAMPLES 5

/// The battery level at or under which a face that asks to rest on a low battery rests, off the charger
#define WAKE_LOW_BATTERY 20

/// How long sampling waits before looking again once Quiet Time or a low battery paused it
#define WAKE_PAUSE_MS 60000

/// How often to check that an HRV burst has not taken the accelerometer batches away
#define WAKE_CHECK_MS 5000

/** @brief What wakes the face. The values are the ones a settings page saves. */
typedef enum
{
    WAKE_NONE = 0,   ///< nothing besides the face coming into view, which the face handles itself
    WAKE_FLICK = 1,  ///< a flick of the wrist, from the tap service, which costs almost nothing
    WAKE_RAISE = 2,  ///< raising the wrist to read the watch, which samples twice a second
    WAKE_TRIGGER_COUNT
} WakeTrigger;

/** @brief How the face wants waking. */
typedef struct
{
    WakeTrigger trigger;       ///< what wakes the face, besides it coming into view
    uint8_t raise_delay;       ///< 0 for Short to 2 for Long, read only for WAKE_RAISE
    bool rest_on_low_battery;  ///< rest at WAKE_LOW_BATTERY or under, off the charger
    void (*woke)(void);        ///< called on a flick or a raise while the face is in view
} WakeConfig;

/**
 * @brief Starts watching for a wake, or updates what is being watched.
 *
 * A new trigger swaps the subscription. The same trigger updates the Raise Delay, the low battery
 * flag, and the callback in place, with no new subscription, no restart of a raise in progress, and
 * the pause timers left alone, so a settings save does not reset anything. A raise starts as already
 * looking, so a watch held up as sampling starts plays nothing.
 *
 * A low battery rest reads the system store, so rest_on_low_battery needs system_store_init to have
 * run.
 *
 * @param config How the face wants waking. It is copied, so it only has to last for the call.
 */
void wake_start(const WakeConfig *config);

/** @brief Stops watching, drops the subscription, and cancels any pause. */
void wake_stop(void);

/**
 * @brief Tells the service whether the face is the one on screen.
 *
 * The face keeps its own app focus subscription and passes its events on: false from will_focus
 * false as a notification is about to cover it, and true from did_focus true once it is back. Raise
 * sampling rests while the face is covered. The face starts in view, the flag outlives wake_stop and
 * wake_start, and this works while stopped, so a face turned on under a notification starts sampling
 * only once it is back in view. True while already sampling does nothing.
 *
 * @param in_view True once the face is on screen, false as something covers it.
 */
void wake_focus(bool in_view);

/**
 * @brief Whether the watch wants the face left still right now.
 *
 * It keeps no state of its own, so it works with no wake_start and in a dev build, and a face uses it
 * for every effect it plays, so they all agree on when to rest. A low battery rest reads the system
 * store, so it needs system_store_init to have run.
 *
 * @param rest_on_low_battery True to rest at WAKE_LOW_BATTERY or under while off the charger.
 * @return True during Quiet Time, and on a low battery off the charger when asked to rest on one.
 */
bool wake_resting(bool rest_on_low_battery);

/** @} */
