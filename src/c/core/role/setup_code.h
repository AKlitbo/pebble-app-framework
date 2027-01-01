/**
 * @file setup_code.h
 * @brief Reads a saved setup sent as text, a run of numbers split by commas, such as "1,0,3,0,5,24,0".
 *
 * A face that keeps a Night or a Quiet Time look can have the phone send each one as a single text
 * setting, its setup code. Each number is one choice of the look, and each has its own limit. A code
 * is refused whole when anything in it is wrong, so a damaged one means no setup rather than half a
 * look drawn with the day's other half.
 *
 * What each number means is the face's own. This only reads them.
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

/**
 * @brief Reads a run of numbers split by commas, each under its own limit, with a given character
 * after the last.
 *
 * Every number has to start with a digit, sit under its limit, and be followed by a comma, or by
 * `end` when it is the last. A code that stops early, carries one number too many, holds a number
 * too big, or has anything else where a separator should be is refused. `end` is the character
 * after the run, such as `'\0'` for a run that ends the code or `'|'` for a run that another follows.
 *
 * On a refusal the cursor stays where it was, but out can hold part of the run. Read into a look of
 * your own and keep it only on true.
 *
 * A count of 0 reads no numbers. It still needs `end` at the cursor, and steps past it the same way.
 *
 * @param cursor The cursor. On true it moves past the run and past `end` too, unless `end` is `'\0'`.
 * @param limits The first value too big to take, one for each number. A limit past 256 still stops at 255.
 * @param count How many numbers the run holds.
 * @param end What has to follow the last number.
 * @param out Receives the numbers, count of them.
 * @return True when the whole run read.
 */
bool setup_code_numbers(const char **cursor, const int *limits, int count, char end, uint8_t *out);

/** @} */
