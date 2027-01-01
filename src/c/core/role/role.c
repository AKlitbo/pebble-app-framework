/**
 * @file role.c
 * @brief The order the day, night, and Quiet Time triggers are asked in.
 *
 * @ingroup lib_core
 */
#include "role.h"

#include "clock/nightsched.h"

Role role_pick(bool quiet_on, bool quiet_set, bool night_on, bool night_set)
{
    if (quiet_on && quiet_set)
    {
        return ROLE_QUIET;
    }

    if (night_on && night_set)
    {
        return ROLE_NIGHT;
    }

    return ROLE_DAY;
}

Role role_now(int mode, int now, int rise, int set, int fixed_start, int fixed_end,
              bool quiet_on, bool quiet_set, bool night_set)
{
    // a now of -1 is no reading, which night_schedule_active already reads as not night
    bool night_on = night_schedule_active(mode, now, rise, set, fixed_start, fixed_end, night_set);

    return role_pick(quiet_on, quiet_set, night_on, night_set);
}
