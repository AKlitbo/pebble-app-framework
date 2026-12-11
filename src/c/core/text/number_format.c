/**
 * @file number_format.c
 * @brief Pure number formatting, no SDK behind it.
 *
 * @ingroup lib_core
 */
#include "text/number_format.h"
#include "text/cstring_fit.h"

#include <stdbool.h>
#include <stdio.h>
#include <string.h>

/**
 * @brief The size of a number without its sign, as an unsigned value.
 *
 * abs() on INT_MIN has no answer that fits an int, and the stock price comes straight off the wire.
 * Doing the negation in unsigned maths gives the right size for every int, INT_MIN included.
 *
 * @param value The number to take the size of.
 * @return The value with its sign dropped.
 */
static unsigned int magnitude_of(int value)
{
    return value < 0 ? 0u - (unsigned int)value : (unsigned int)value;
}

void number_group(char *buffer, size_t size, int value)
{
    if (size == 0)
    {
        return;
    }

    // strip the sign into an unsigned magnitude so INT_MIN stays well-defined
    // then walk the digits inserting separators
    char digits[16];
    snprintf(digits, sizeof(digits), "%u", magnitude_of(value));

    size_t len = strlen(digits);
    char out[24];
    size_t w = 0;

    if (value < 0 && w < sizeof(out) - 1)
    {
        out[w++] = '-';
    }

    for (size_t i = 0; i < len && w < sizeof(out) - 1; i++)
    {
        // a separator precedes every group of three counted from the right
        if (i > 0 && (len - i) % 3 == 0)
        {
            out[w++] = '\'';
        }

        if (w < sizeof(out) - 1)
        {
            out[w++] = digits[i];
        }
    }

    out[w] = '\0';

    cstring_fit(buffer, out, size);
}

void fmt_int_or_dash(char *buffer, size_t size, int value, const char *fmt)
{
    if (value < 0)
    {
        snprintf(buffer, size, "--");
    }
    else
    {
        snprintf(buffer, size, fmt, value);
    }
}

/** Ten to each power from 0 up to FMT_SCALED_PLACES_MAX. */
static const unsigned int POWERS_OF_TEN[FMT_SCALED_PLACES_MAX + 1] = {
    1u, 10u, 100u, 1000u, 10000u, 100000u, 1000000u, 10000000u, 100000000u, 1000000000u,
};

/**
 * @brief Write a number's size at some places, the fraction padded with zeros.
 *
 * @param[out] out Where the text goes, 24 bytes, which holds any int at any places with room over.
 * @param negative True to write a minus out front.
 * @param scaled The size, times ten to @p shown.
 * @param shown How many places to write, up to FMT_SCALED_PLACES_MAX.
 */
static void write_scaled(char *out, bool negative, unsigned int scaled, uint8_t shown)
{
    const char *sign = negative ? "-" : "";
    unsigned int unit = POWERS_OF_TEN[shown];

    if (shown == 0)
    {
        snprintf(out, 24, "%s%u", sign, scaled);
        return;
    }

    // the fraction is written a digit at a time, so its leading zeros stay without leaning on a
    // printf width the watch's printf may not have
    char fraction[FMT_SCALED_PLACES_MAX + 1];
    unsigned int rest = scaled % unit;
    for (int digit = shown - 1; digit >= 0; digit--)
    {
        fraction[digit] = (char)('0' + rest % 10);
        rest /= 10;
    }
    fraction[shown] = '\0';

    snprintf(out, 24, "%s%u.%s", sign, scaled / unit, fraction);
}

void fmt_scaled(char *buffer, size_t size, int value, uint8_t places, size_t width)
{
    if (size == 0)
    {
        return;
    }

    if (places > FMT_SCALED_PLACES_MAX)
    {
        places = FMT_SCALED_PLACES_MAX;
    }

    // pull the sign out front so a value between -1 and 0 still shows the minus, since the whole
    // part would be 0 and would otherwise drop it
    unsigned int magnitude = magnitude_of(value);
    char text[24];

    for (uint8_t shown = places;; shown--)
    {
        // the places dropped round the last one kept, half away from zero, so 0.00001999 trimmed to
        // five places reads 0.00002 rather than a cut that always reads low
        unsigned int drop = POWERS_OF_TEN[places - shown];
        unsigned int scaled = magnitude / drop + ((magnitude % drop) * 2 >= drop ? 1u : 0u);

        // a value that rounds to nothing has no sign to keep
        write_scaled(text, value < 0 && scaled != 0, scaled, shown);

        if (width == 0 || strlen(text) <= width || shown == 0)
        {
            break;
        }
    }

    cstring_fit(buffer, text, size);
}

void fmt_hundredths(char *buffer, size_t size, int value)
{
    fmt_scaled(buffer, size, value, 2, 0);
}

void fmt_pct_signed(char *buffer, size_t size, int value)
{
    // same reason as above, plus a gain wears its plus so the direction reads without the colour
    const char *sign = value > 0 ? "+" : (value < 0 ? "-" : "");
    unsigned int magnitude = magnitude_of(value);

    snprintf(buffer, size, "%s%u.%02u%%", sign, magnitude / 100, magnitude % 100);
}
