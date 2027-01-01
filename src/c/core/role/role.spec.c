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
 * role_now joins the night schedule to that order, and a face's switch is nothing but its answer. So
 * its cases are the ones a wearer would see go wrong: the sun's times over the fixed pair and the
 * pair standing in when a sun time is missing, the window across midnight and its two edges, an
 * equal start and end, an off or unknown mode, and a missing clock that has to read as day.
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

// a fixed pair of 18:00 to 06:00, the steps 36 and 12
#define EVENING_START 1080
#define EVENING_END 360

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

/** @brief With no sunrise the sun mode uses the fixed pair, so 19:30 is still day before a 21:00 start. */
void test_now_missing_sunrise_uses_the_fixed_pair(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1170, -1, SUNSET, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief With no sunset either, the fixed pair still brings night in at 21:30. */
void test_now_missing_sunset_still_brings_night_from_the_pair(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1290, SUNRISE, -1, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief The fixed mode ignores a sun reading, so 19:30 is day even after the sun has set. */
void test_now_fixed_mode_ignores_the_sun(void)
{
    Role result = role_now(NIGHT_SCHED_FIXED, 1170, SUNRISE, SUNSET, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief A 21:00 to 07:00 window runs past midnight, so 00:30 is night. */
void test_now_window_across_midnight_holds_after_midnight(void)
{
    Role result = role_now(NIGHT_SCHED_FIXED, 30, -1, -1, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief The end minute is outside, so 07:00 is day again on the minute night ends. */
void test_now_window_end_minute_is_day(void)
{
    Role result = role_now(NIGHT_SCHED_FIXED, 420, -1, -1, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief The start minute is inside, so an 18:00 start shows the night look at 18:00 with no sun reading. */
void test_now_window_start_minute_is_night(void)
{
    Role result = role_now(NIGHT_SCHED_SOLAR, 1080, -1, -1, EVENING_START, EVENING_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_NIGHT, result);
}

/** @brief A start and end on the same minute is never night, not all day. */
void test_now_equal_start_and_end_is_never_night(void)
{
    Role result = role_now(NIGHT_SCHED_FIXED, 1260, -1, -1, 1260, 1260, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief The off mode is never night, inside the fixed pair or not. */
void test_now_off_mode_is_never_night(void)
{
    Role result = role_now(NIGHT_SCHED_OFF, 1290, SUNRISE, SUNSET, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
}

/** @brief A mode past the last one, such as a damaged save, reads as off. */
void test_now_unknown_mode_is_never_night(void)
{
    Role result = role_now(NIGHT_SCHED_COUNT, 1290, SUNRISE, SUNSET, FIXED_START, FIXED_END, false, false, true);

    TEST_ASSERT_EQUAL_INT(ROLE_DAY, result);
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
    RUN_TEST(test_now_missing_sunrise_uses_the_fixed_pair);
    RUN_TEST(test_now_missing_sunset_still_brings_night_from_the_pair);
    RUN_TEST(test_now_fixed_mode_ignores_the_sun);
    RUN_TEST(test_now_window_across_midnight_holds_after_midnight);
    RUN_TEST(test_now_window_end_minute_is_day);
    RUN_TEST(test_now_window_start_minute_is_night);
    RUN_TEST(test_now_equal_start_and_end_is_never_night);
    RUN_TEST(test_now_off_mode_is_never_night);
    RUN_TEST(test_now_unknown_mode_is_never_night);
    RUN_TEST(test_now_missing_clock_is_day);
    RUN_TEST(test_now_missing_clock_still_takes_quiet_time);
    return UNITY_END();
}
