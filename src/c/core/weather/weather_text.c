/**
 * @file weather_text.c
 * @brief A temperature, and the day's high and low, written as the readouts show them.
 *
 * @ingroup lib_core
 */
#include "weather/weather_text.h"

#include <stdio.h>

#include "wire/wire_caps.g.h"

void weather_temp_text(char *out, size_t n, int temp, char unit)
{
    if (temp == WEATHER_NO_TEMP)
    {
        snprintf(out, n, "--");
        return;
    }

    if (unit == '\0')
    {
        snprintf(out, n, "%d", temp);
        return;
    }

    snprintf(out, n, "%d%c", temp, unit);
}

void weather_high_low_text(char *out, size_t n, int high, int low)
{
    if (high == WEATHER_NO_TEMP || low == WEATHER_NO_TEMP)
    {
        snprintf(out, n, "--");
        return;
    }

    snprintf(out, n, "%d/%d", high, low);
}
