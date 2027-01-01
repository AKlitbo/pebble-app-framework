/**
 * @file hrv_shown.c
 * @brief Picks the HRV reading a main panel shows, and writes the words beside it.
 *
 * @ingroup lib_core
 */
#include "health/hrv_shown.h"

#include <stdio.h>

void hrv_age_text(char *out, size_t n, uint32_t at_min, uint32_t now_min)
{
    uint32_t age = now_min > at_min ? now_min - at_min : 0;

    if (age < 1)
    {
        snprintf(out, n, "NOW");
    }
    else if (age < 60)
    {
        snprintf(out, n, "%luM", (unsigned long)age);
    }
    else
    {
        snprintf(out, n, "%luH", (unsigned long)(age / 60));
    }
}

int hrv_shown(const HrvLog *log, int current_ms, HrvCount count, uint32_t now_min, char *after, size_t n)
{
    snprintf(after, n, "MS");

    if (current_ms >= 0)
    {
        return current_ms;
    }

    // the latest of each kind outlasts the history, so a resting reading from before a long walk still
    // stands in once the walk has pushed it out of the last 24
    int counted_ms = -1;
    uint32_t counted_at = 0;

    for (int state = 0; state < HRV_STATE_COUNT; state++)
    {
        int state_ms = 0;
        uint32_t state_at = 0;

        if (hrv_log_counts((HrvState)state, count) && hrv_log_last(log, (HrvState)state, &state_ms, &state_at) &&
            (counted_ms < 0 || state_at > counted_at))
        {
            counted_ms = state_ms;
            counted_at = state_at;
        }
    }

    if (counted_ms >= 0)
    {
        hrv_age_text(after, n, counted_at, now_min);
        return counted_ms;
    }

    int ms = 0;
    uint32_t at = 0;
    uint8_t flags = 0;

    // only a reading the setting leaves out is left, so the words say what the wearer was doing
    if (hrv_log_get(log, 0, &ms, &at, &flags))
    {
        snprintf(after, n, "%s", (flags & HRV_LOG_STATE_MASK) == HRV_STATE_WALKING ? "WLK" : "BSY");
        return ms;
    }

    return -1;
}
