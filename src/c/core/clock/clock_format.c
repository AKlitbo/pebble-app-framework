/**
 * @file clock_format.c
 * @brief Writes an hour and minute in the wearer's clock style, host-testable off-device.
 *
 * @ingroup lib_core
 */
#include "clock/clock_format.h"

#include <stdio.h>

const char *clock_meridiem(int hour24, ClockStyle style)
{
    if (style == CLOCK_STYLE_24H)
    {
        return NULL;
    }

    return hour24 < 12 ? "AM" : "PM";
}

const char *clock_format_hm(char *out, size_t n, int hour24, int minute, ClockStyle style)
{
    // keep the numbers in range so the text can never outgrow five characters
    if (hour24 < 0 || hour24 > 23)
    {
        hour24 = 0;
    }
    if (minute < 0 || minute > 59)
    {
        minute = 0;
    }

    if (style == CLOCK_STYLE_24H)
    {
        snprintf(out, n, "%02d:%02d", hour24, minute);
        return NULL;
    }

    // 0 and 12 both read as 12
    int hour12 = hour24 % 12 == 0 ? 12 : hour24 % 12;
    snprintf(out, n, style == CLOCK_STYLE_12H_NO_LEAD ? "%d:%02d" : "%02d:%02d", hour12, minute);
    return clock_meridiem(hour24, style);
}
