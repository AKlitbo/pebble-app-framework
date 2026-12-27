/**
 * @file moment.h
 * @brief Picks how to show a moment, such as a sunset or the next event, against now. A clock time
 * when it is under a day away, a weekday within the week, and a date past that.
 *
 * Breaking a time_t apart means localtime, and on the watch the SDK owns that, so the caller breaks
 * both times apart and hands in the parts. The caller also writes the text, since the weekday and
 * month names come from the watch's own strftime.
 *
 * @ingroup lib_core
 */
#pragma once

/**
 * @addtogroup lib_core
 * @{
 */

/** @brief A local time broken apart, with the fields a struct tm carries that the choice needs. */
typedef struct
{
    int year;    ///< The full year, 2026
    int yday;    ///< The day of the year, January 1st as 0
    int hour;    ///< The hour, 0 to 23
    int minute;  ///< The minute, 0 to 59
} MomentParts;

/** @brief The ways a moment can be shown. */
typedef enum
{
    MOMENT_CLOCK,    ///< A clock time, 6:40
    MOMENT_WEEKDAY,  ///< A weekday, THU
    MOMENT_DATE,     ///< A day and month, 24 DEC
} MomentKind;

/**
 * @brief Picks how to show a moment against now.
 *
 * Under 24 hours away, before or after, it is a clock time, so tomorrow's 6:40 sunrise seen tonight
 * reads 6:40. Past that and up to six calendar days away it is the weekday. Seven or more calendar
 * days away it is the date.
 *
 * @param at The moment, broken apart in local time.
 * @param now The current time, broken apart in local time.
 * @return How to show it.
 */
MomentKind moment_kind(MomentParts at, MomentParts now);

/** @} */
