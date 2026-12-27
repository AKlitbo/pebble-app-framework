/**
 * @file moment.spec.c
 * @brief Host tests for picking how to show a moment against now.
 *
 * A reading that is a moment, such as a sunset, an event, or when something last ran, is shown
 * through this. The edges worth pinning are the ones a wearer would read wrong: tomorrow morning seen
 * tonight, a minute past a day away, and the day the weekday gives way to a date, ahead and behind.
 *
 * Every test is seen from day 355 of 2026, Tuesday 22 December, at 20:00.
 */
#include "unity.h"

#include "clock/moment.h"

static const MomentParts NOW = {.year = 2026, .yday = 355, .hour = 20, .minute = 0};

/**
 * @brief A local time in 2026.
 *
 * @param yday The day of the year, January 1st as 0.
 * @param hour The hour.
 * @param minute The minute.
 * @return The parts.
 */
static MomentParts in_2026(int yday, int hour, int minute)
{
    return (MomentParts){.year = 2026, .yday = yday, .hour = hour, .minute = minute};
}

void setUp(void) {}
void tearDown(void) {}

/** @brief Tomorrow's 6:40 sunrise seen tonight is a clock time, not WED, even though the date changed. */
void test_moment_kind_shows_tomorrow_morning_as_a_clock_time(void)
{
    MomentKind result = moment_kind(in_2026(356, 6, 40), NOW);

    TEST_ASSERT_EQUAL_INT(MOMENT_CLOCK, result);
}

/** @brief A minute past a day away is a weekday, or tomorrow's 20:01 would read like tonight's. */
void test_moment_kind_shows_a_weekday_just_past_a_day_away(void)
{
    MomentKind result = moment_kind(in_2026(356, 20, 1), NOW);

    TEST_ASSERT_EQUAL_INT(MOMENT_WEEKDAY, result);
}

/** @brief Six days ahead is still a weekday, since it names one day of the coming week. */
void test_moment_kind_shows_a_weekday_six_days_ahead(void)
{
    MomentKind result = moment_kind(in_2026(361, 9, 0), NOW);

    TEST_ASSERT_EQUAL_INT(MOMENT_WEEKDAY, result);
}

/** @brief A week ahead is a date, since its weekday would read as today's. */
void test_moment_kind_shows_a_date_a_week_ahead(void)
{
    MomentKind result = moment_kind(in_2026(362, 9, 0), NOW);

    TEST_ASSERT_EQUAL_INT(MOMENT_DATE, result);
}

/** @brief A week back is a date too, so a stamp from last week never reads as a coming day. */
void test_moment_kind_shows_a_date_a_week_back(void)
{
    MomentKind result = moment_kind(in_2026(348, 9, 0), NOW);

    TEST_ASSERT_EQUAL_INT(MOMENT_DATE, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_moment_kind_shows_tomorrow_morning_as_a_clock_time);
    RUN_TEST(test_moment_kind_shows_a_weekday_just_past_a_day_away);
    RUN_TEST(test_moment_kind_shows_a_weekday_six_days_ahead);
    RUN_TEST(test_moment_kind_shows_a_date_a_week_ahead);
    RUN_TEST(test_moment_kind_shows_a_date_a_week_back);

    return UNITY_END();
}
