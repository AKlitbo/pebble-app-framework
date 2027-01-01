/**
 * @file role_switch.c
 * @brief The role switch, wired to the time store, the weather store, and Quiet Time.
 *
 * @ingroup lib_system
 */
#include "system/role/role_switch.h"

#include "io/stores/time_store.h"
#include "io/stores/weather_store.h"

/// the role on show, as the last sync left it
static Role s_role = ROLE_DAY;

static bool s_quiet_on;     ///< Quiet Time as the last sync read it
static bool s_quiet_moved;  ///< whether a sync found it moved since role_switch_quiet_moved last answered

bool role_switch_sync(const RoleSchedule *schedule, bool night_set, bool quiet_set)
{
    const struct tm *now = time_store_tm();
    bool quiet_on = quiet_time_is_active();
    int minutes = now ? now->tm_hour * 60 + now->tm_min : -1;

    // the sun's times are used however old they are, which night_schedule_active covers
    Role want = role_now(schedule->mode, minutes, weather_store_sunrise(), weather_store_sunset(),
                         schedule->start * ROLE_SCHEDULE_STEP_MIN, schedule->end * ROLE_SCHEDULE_STEP_MIN,
                         quiet_on, quiet_set, night_set);
    bool moved = want != s_role;

    // held until it is read, so a sync whose caller only looks at the return value never loses a flip
    s_quiet_moved = s_quiet_moved || quiet_on != s_quiet_on;
    s_quiet_on = quiet_on;
    s_role = want;
    return moved;
}

Role role_switch_role(void)
{
    return s_role;
}

bool role_switch_quiet_moved(void)
{
    bool moved = s_quiet_moved;

    s_quiet_moved = false;
    return moved;
}
