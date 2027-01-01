/**
 * @file clock_format.h
 * @brief Writes an hour and minute the way the wearer's clock does, in 24-hour, 12-hour, or
 * 12-hour with no leading zero.
 *
 * The caller works out the style from its own settings and hands it in, so this needs no settings
 * and no SDK, and its specs run on a PC.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stddef.h>

/**
 * @addtogroup lib_core
 * @{
 */

/** @brief The ways a clock can write a time. */
typedef enum
{
    CLOCK_STYLE_24H,          ///< 14:30
    CLOCK_STYLE_12H,          ///< 02:30, with PM beside it
    CLOCK_STYLE_12H_NO_LEAD,  ///< 2:30, with PM beside it
} ClockStyle;

/**
 * @brief The AM or PM marker for an hour, or NULL on a 24-hour clock.
 *
 * @param hour24 The hour, 0 to 23.
 * @param style The clock style.
 * @return "AM", "PM", or NULL when the style is 24-hour.
 */
const char *clock_meridiem(int hour24, ClockStyle style);

/**
 * @brief Writes an hour and minute in a clock style. Midnight and noon both read as 12 on a
 * 12-hour clock.
 *
 * An hour or minute outside its range is pulled back to 0, so the text always fits five
 * characters.
 *
 * @param[out] out Where the text goes.
 * @param n The size of out.
 * @param hour24 The hour, 0 to 23.
 * @param minute The minute, 0 to 59.
 * @param style The clock style.
 * @return "AM", "PM", or NULL on a 24-hour clock, for the caller to draw beside the time.
 */
const char *clock_format_hm(char *out, size_t n, int hour24, int minute, ClockStyle style);

/**
 * @brief Writes minutes past midnight as a 24-hour time, such as 06:42, or "--" when negative.
 *
 * Always 24-hour, with no AM or PM, so a sunrise or an alarm fits five characters in any slot. A
 * negative count is how the stores say they have no reading.
 *
 * @param[out] out Where the text goes.
 * @param n The size of out.
 * @param minutes Minutes past midnight, 0 to 1439, or negative for no reading.
 */
void clock_format_minutes(char *out, size_t n, int minutes);

/** @} */
