/**
 * @file raise_look.h
 * @brief Tells when the wearer has raised their wrist to read the watch, from accelerometer readings.
 *
 * A raise counts when the screen faces up and the 12 edge is tilted up between 20° and 60°, and the
 * watch stays there for a few readings in a row. Once it has counted, the watch has to tilt past a
 * wider window, 15° to 70°, before another raise can count, so a watch held up near either edge gives
 * one raise rather than one per wobble. Plain C with no SDK, so its specs run on a PC.
 *
 * Readings are in thousandths of a g, as the watch's accelerometer gives them, taken at 10 a second.
 * The hold counts mean nothing at another rate.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

/// sin² of the flattest tilt that counts as looking, 20°, in thousandths
#define RAISE_LOOK_MIN_SIN2 117

/// sin² of the steepest, 60°, in thousandths
#define RAISE_LOOK_MAX_SIN2 750

/// sin² of the flattest tilt that still counts once looking, 15°, in thousandths. The gap below 20°
/// keeps a watch held near the edge from wobbling in and out
#define RAISE_LOOK_LEAVE_MIN_SIN2 67

/// sin² of the steepest that still counts once looking, 70°, in thousandths
#define RAISE_LOOK_LEAVE_MAX_SIN2 883

/// Readings in a row past the wider window before another raise can count, half a second
#define RAISE_LOOK_LEAVE 5

/// How many Raise Delay choices there are, Short, Medium, and Long
#define RAISE_LOOK_DELAY_COUNT 3

/// The Raise Delay a new watch starts on, and the one an out of range delay takes
#define RAISE_LOOK_DELAY_MEDIUM 1

/**
 * @brief Where a raise stands. Start it with raise_look_reset.
 */
typedef struct
{
    bool looking;  ///< counted as looking, until the watch tilts past the wider window
    uint8_t held;  ///< readings in a row towards going in, or towards coming out once looking
    uint8_t hold;  ///< readings in a row inside the window a raise needs
} RaiseLook;

/**
 * @brief Starts a raise over as already looking, keeping its Raise Delay.
 *
 * The first readings after a reset never count as a raise. A face that starts sampling as it comes
 * into view plays its own opening, so a watch already held up does not get a second one straight
 * after. A look that has never had a delay set takes Medium.
 *
 * @param look The raise to start over.
 */
void raise_look_reset(RaiseLook *look);

/**
 * @brief Sets how long a raise has to be held, without touching the run in progress.
 *
 * @param look The raise.
 * @param delay 0 for Short, 1 for Medium, or 2 for Long, which hold for 2, 3, or 5 readings. Anything
 * else takes Medium.
 */
void raise_look_set_delay(RaiseLook *look, uint8_t delay);

/**
 * @brief Counts one reading towards a raise, or towards leaving the window after one.
 *
 * Each reading counts on its own rather than as an average, so a raise that settles partway through
 * a batch counts from where it settled. A reading taken while the watch was buzzing breaks the run,
 * so a notification's buzz cannot shake the watch into a raise. The tilt is measured against the
 * whole pull the reading feels rather than a fixed 1000, so a reading taken mid-swing reads about the
 * same as one held still.
 *
 * @param look The raise.
 * @param x The reading across the screen, in thousandths of a g.
 * @param y The reading along the 12 to 6 line. It goes negative as 12 rises.
 * @param z The reading out of the screen. It goes negative as the screen faces up.
 * @param vibrated True when the watch was buzzing as the reading was taken.
 * @return True on the reading that counts as a raise, false on every other.
 */
bool raise_look_take(RaiseLook *look, int32_t x, int32_t y, int32_t z, bool vibrated);

/** @} */
