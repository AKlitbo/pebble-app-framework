/**
 * @file moment.c
 * @brief Picks how to show a moment against now, host-testable off-device.
 *
 * @ingroup lib_core
 */
#include "clock/moment.h"

#include "clock/date.h"

#define MINUTES_A_DAY 1440 ///< Minutes in a day

MomentKind moment_kind(MomentParts at, MomentParts now)
{
    int days = date_days_between(now.year, now.yday, at.year, at.yday);

    // measured on the wall clock, so a gap across a daylight saving change is out by an hour,
    // which only moves where the clock time gives way to the weekday
    long minutes = (long)days * MINUTES_A_DAY + (at.hour * 60 + at.minute) - (now.hour * 60 + now.minute);
    if (minutes > -MINUTES_A_DAY && minutes < MINUTES_A_DAY)
    {
        return MOMENT_CLOCK;
    }

    if (days >= -6 && days <= 6)
    {
        return MOMENT_WEEKDAY;
    }

    return MOMENT_DATE;
}
