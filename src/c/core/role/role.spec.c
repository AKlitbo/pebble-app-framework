/**
 * @file role.spec.c
 * @brief Host tests for which of day, night, and Quiet Time wins.
 *
 * Swap the order of the first two checks and Quiet Time never wins, which looks like the setting
 * doing nothing at all. Drop one of the "is something assigned" guards and a trigger with nothing
 * behind it takes the screen and draws an empty look, which looks like the watchface crashed.
 * Neither failure shows up in review.
 *
 * The falling through is the part worth pinning hardest. It is what lets someone set up Quiet Time
 * on its own without also having to build a night look.
 *
 * role_now joins the night schedule to that order. nightsched.spec.c pins the window itself, so the
 * cases here are the join: each reading handed on in its own place, so the sun's times and the fixed
 * pair are never swapped, and a missing clock that has to read as day while Quiet Time still wins.
 */
#include "unity.h"

#include "clock/nightsched.h"
#include "role/role.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief Quiet Time beats the night schedule, so a quiet night gets the quiet look, not the night one. */
void test_quiet_wins_over_night(void)
{
    Role result = role_pick(true, true, true, true);

    TEST_ASSERT_EQUAL_INT(ROLE_QUIET, result);
}

/** @brief Quiet Time with nothing assigned hands the screen to night rather than blanking it. */
void test_quiet_with_nothing_falls_through_to_night(void)
{
    Role result = role_pick(true, false, true, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief And with neither assigned it lands on day, which always has something. */
void test_neither_assigned_falls_through_to_day(void)
{
    Role result = role_pick(true, false, true, false);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief Nothing firing is the ordinary case, and it has to be the day look. */
void test_nothing_firing_is_day(void)
{
    Role result = role_pick(false, true, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

// the readings role_now is asked with. sunset at 19:00 and sunrise at 07:00
#define SUNRISE 420
#define SUNSET 1140

// a fixed pair of 21:00 to 07:00, the half hour steps 42 and 14
#define FIXED_START 1260
#define FIXED_END 420

/** @brief Quiet Time wins over a night that is on, so a quiet night shows the Quiet Time look. */
void test_now_quiet_wins_over_night(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1380, SUNRISE, SUNSET, FIXED_START, FIXED_END, true, true, true);

    TEST_ASSERT_EQUAL_INT(ROLE_QUIET, result);
}

/** @brief Quiet Time with nothing assigned hands a night that is on to the night look. */
void test_now_quiet_with_nothing_assigned_gives_night(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1380, SUNRISE, SUNSET, FIXED_START, FIXED_END, true, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief A night with nothing assigned stays on the day look rather than drawing an empty one. */
void test_now_night_with_nothing_assigned_gives_day(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1380, SUNRISE, SUNSET, FIXED_START, FIXED_END, false, true, false);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief Following the sun, 19:30 is night after a 19:00 sunset, though the fixed pair would not start till 21:00. */
void test_now_sun_times_win_over_the_fixed_pair(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1170, SUNRISE, SUNSET, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief A 21:00 to 07:00 window runs past midnight, so 00:30 is night. */
void test_now_window_across_midnight_holds_after_midnight(void)
{
    Role result = role_now(NIGHT_SCHED_FIXED, 30, -1, -1, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief A missing clock reading reads as day, so a watch with no time yet never sticks on the night look. */
void test_now_missing_clock_is_day(void)
{
    Role result = role_now(NIGHT_SCHED_FIXED, -1, SUNRISE, SUNSET, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief Quiet Time needs no clock, so it still wins with the clock reading missing. */
void test_now_missing_clock_still_takes_quiet_time(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, -1, SUNRISE, SUNSET, FIXED_START, FIXED_END, true, true, true);

    TEST_ASSERT_EQUAL_INT(ROLE_QUIET, result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_quiet_wins_over_night);
    RUN_TEST(test_quiet_with_nothing_falls_through_to_night);
    RUN_TEST(test_neither_assigned_falls_through_to_day);
    RUN_TEST(test_nothing_firing_is_day);
    RUN_TEST(test_now_quiet_wins_over_night);
    RUN_TEST(test_now_quiet_with_nothing_assigned_gives_night);
    RUN_TEST(test_now_night_with_nothing_assigned_gives_day);
    RUN_TEST(test_now_sun_times_win_over_the_fixed_pair);
    RUN_TEST(test_now_window_across_midnight_holds_after_midnight);
    RUN_TEST(test_now_missing_clock_is_day);
    RUN_TEST(test_now_missing_clock_still_takes_quiet_time);
    return UNITY_END();
}
