/**
 * @file raise_look.c
 * @brief Tells when the wearer has raised their wrist to read the watch, from accelerometer readings.
 *
 * @ingroup lib_core
 */
#include "motion/raise_look.h"

/// Readings in a row a raise needs for Short, Medium, and Long. At 10 a second a batch only arrives
/// every half second, so a raise can count up to that much later
static const uint8_t s_holds[RAISE_LOOK_DELAY_COUNT] = {2, 3, 5};

/**
 * @brief Whether one reading has the watch tilted between two angles.
 *
 * The screen has to face up, and the tilt along the 12 to 6 line has to sit between the two angles,
 * given as their sines squared in thousandths. Squaring the sines saves a square root, which the
 * watch has no cheap way to do.
 *
 * @param x The reading across the screen, in thousandths of a g.
 * @param y The reading along the 12 to 6 line.
 * @param z The reading out of the screen.
 * @param min_sin2 The flattest tilt, as its sine squared in thousandths.
 * @param max_sin2 The steepest tilt, the same way.
 * @return True inside the window.
 */
static bool tilted_between(int32_t x, int32_t y, int32_t z, int32_t min_sin2, int32_t max_sin2)
{
    if (z >= 0 || y >= 0)
    {
        return false;
    }

    int64_t all = (int64_t)x * x + (int64_t)y * y + (int64_t)z * z;
    int64_t along = (int64_t)y * y * 1000;

    return along >= all * min_sin2 && along <= all * max_sin2;
}

void raise_look_reset(RaiseLook *look)
{
    look->looking = true;
    look->held = 0;

    if (look->hold == 0)
    {
        look->hold = s_holds[RAISE_LOOK_DELAY_MEDIUM];
    }
}

void raise_look_set_delay(RaiseLook *look, uint8_t delay)
{
    look->hold = s_holds[delay < RAISE_LOOK_DELAY_COUNT ? delay : RAISE_LOOK_DELAY_MEDIUM];
}

bool raise_look_take(RaiseLook *look, int32_t x, int32_t y, int32_t z, bool vibrated)
{
    // a buzz breaks the run either way, going in or coming out
    if (vibrated)
    {
        look->held = 0;
        return false;
    }

    if (look->looking)
    {
        bool still_in = tilted_between(x, y, z, RAISE_LOOK_LEAVE_MIN_SIN2, RAISE_LOOK_LEAVE_MAX_SIN2);

        look->held = still_in ? 0 : look->held + 1;

        if (look->held >= RAISE_LOOK_LEAVE)
        {
            look->looking = false;
            look->held = 0;
        }

        return false;
    }

    if (!tilted_between(x, y, z, RAISE_LOOK_MIN_SIN2, RAISE_LOOK_MAX_SIN2))
    {
        look->held = 0;
        return false;
    }

    look->held++;

    uint8_t hold = look->hold ? look->hold : s_holds[RAISE_LOOK_DELAY_MEDIUM];

    if (look->held < hold)
    {
        return false;
    }

    look->looking = true;
    look->held = 0;
    return true;
}

