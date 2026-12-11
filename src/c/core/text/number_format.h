/**
 * @file number_format.h
 * @brief Pure number formatting, no SDK behind it.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stddef.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

/**
 * @brief Format an integer with apostrophe thousands separators (e.g. 20358 -> "20'358").
 *
 * Negative values keep their leading sign. The Swiss-style apostrophe keeps big
 * counts readable on the small display.
 *
 * @param[out] buffer Output buffer.
 * @param size Buffer size.
 * @param value The value to format.
 */
void number_group(char *buffer, size_t size, int value);

/**
 * @brief Format an integer, or "--" when there is no reading yet.
 *
 * A negative value is the no-data marker the readouts share, so this is the one place that turns
 * "I have nothing" into something to draw. The format takes exactly one int, so "%d" or "%d%%".
 *
 * @param[out] buffer Output buffer.
 * @param size Buffer size.
 * @param value The reading, or a negative number for no data yet.
 * @param fmt The printf format applied when the value is there.
 */
void fmt_int_or_dash(char *buffer, size_t size, int value, const char *fmt);

/** The most decimal places fmt_scaled writes. Ten to the ninth is as far as an unsigned int goes. */
#define FMT_SCALED_PLACES_MAX 9

/**
 * @brief Format a number scaled by ten to some places, trimmed to a width, e.g. 1234 at 8 places ->
 * "0.00001234".
 *
 * Prices ride the wire as whole numbers so they never touch a float, with the places saying where the
 * point goes. The sign is written out front rather than left to the whole part, which is what makes
 * -50 at 2 places read as "-0.50" instead of losing its minus to a whole part of zero.
 *
 * With a width, places come off the end one at a time, rounded, until the text fits in that many
 * characters, sign and point included. The whole part is never cut, since a price missing a digit
 * reads as a different price. So 9812345 at 2 places in a width of 5 reads "98123", and a whole part
 * wider than the width comes out whole. A width of 0 keeps every place.
 *
 * @param[out] buffer Output buffer.
 * @param size Buffer size.
 * @param value The number times ten to @p places.
 * @param places How many decimal places @p value is scaled by, up to FMT_SCALED_PLACES_MAX. More are
 *   read as the most.
 * @param width The most characters the text can take, or 0 for no limit.
 */
void fmt_scaled(char *buffer, size_t size, int value, uint8_t places, size_t width);

/**
 * @brief Format hundredths as a two-decimal number, e.g. 26174 -> "261.74". It is fmt_scaled at 2
 * places with no width.
 *
 * @param[out] buffer Output buffer.
 * @param size Buffer size.
 * @param value The number times 100.
 */
void fmt_hundredths(char *buffer, size_t size, int value);

/**
 * @brief Format hundredths as a signed two-decimal percent, e.g. 125 -> "+1.25%".
 *
 * A gain takes a plus, a loss a minus, and flat takes neither. Same reason as fmt_hundredths for
 * writing the sign out front: a change under one percent has a whole part of zero and would lose
 * it otherwise.
 *
 * @param[out] buffer Output buffer.
 * @param size Buffer size.
 * @param value The percent times 100, signed.
 */
void fmt_pct_signed(char *buffer, size_t size, int value);

/** @} */
