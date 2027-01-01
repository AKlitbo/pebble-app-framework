/**
 * @file hrv_shown.spec.c
 * @brief Host tests for the HRV reading a main panel shows.
 *
 * The panel reads this straight onto the screen, and every fallback looks plausible on the wrist. So
 * the order of the fallbacks is pinned, a walking reading staying out while the wearer's setting leaves it
 * out, the words after each, and the age's edges at one minute and one hour.
 */
#include "unity.h"

#include "health/hrv_shown.h"

/** The day the readings below are taken on, counting from any fixed day. */
#define DAY 20400

/** Minutes from a fixed point, so a reading at a minute of the day has a matching time. */
#define AT(minute) ((uint32_t)DAY * 1440u + (uint32_t)(minute))

void setUp(void) {}
void tearDown(void) {}

/** @brief A current reading is shown as it is, so an older one in the log never stands in for it. */
void test_hrv_shown_takes_the_current_reading(void)
{
    HrvLog log;
    hrv_log_reset(&log);
    hrv_log_add(&log, 33, AT(900), DAY, 900, HRV_STATE_STILL, false);
    char after[8];

    int result = hrv_shown(&log, 41, HRV_COUNT_NOT_WALKING, AT(910), after, sizeof(after));

    TEST_ASSERT_EQUAL_INT(41, result);
    TEST_ASSERT_EQUAL_STRING("MS", after);
}

/**
 * @brief With no current reading the newest one that counts stands in with its age, and a newer walk the
 * setting leaves out is passed over, or the panel would show the high walking number.
 */
void test_hrv_shown_falls_back_to_the_newest_reading_that_counts(void)
{
    HrvLog log;
    hrv_log_reset(&log);
    hrv_log_add(&log, 33, AT(900), DAY, 900, HRV_STATE_STILL, false);
    hrv_log_add(&log, 38, AT(905), DAY, 905, HRV_STATE_BUSY, false);
    hrv_log_add(&log, 70, AT(910), DAY, 910, HRV_STATE_WALKING, false);
    char after[8];

    int result = hrv_shown(&log, -1, HRV_COUNT_NOT_WALKING, AT(913), after, sizeof(after));

    TEST_ASSERT_EQUAL_INT(38, result);
    TEST_ASSERT_EQUAL_STRING("8M", after);
}

/** @brief With only readings the setting leaves out, the newest shows with what the wearer was doing, so the panel is never blank. */
void test_hrv_shown_names_a_reading_the_setting_leaves_out(void)
{
    HrvLog log;
    hrv_log_reset(&log);
    hrv_log_add(&log, 70, AT(910), DAY, 910, HRV_STATE_WALKING, false);
    char after[8];

    int result = hrv_shown(&log, -1, HRV_COUNT_NOT_WALKING, AT(913), after, sizeof(after));

    TEST_ASSERT_EQUAL_INT(70, result);
    TEST_ASSERT_EQUAL_STRING("WLK", after);
}

/** @brief With no reading at all it says so, and the unit still goes after the dash rather than old words. */
void test_hrv_shown_with_nothing_is_none(void)
{
    HrvLog log;
    hrv_log_reset(&log);
    char after[8] = "8M";

    int result = hrv_shown(&log, -1, HRV_COUNT_ANY, AT(913), after, sizeof(after));

    TEST_ASSERT_EQUAL_INT(-1, result);
    TEST_ASSERT_EQUAL_STRING("MS", after);
}

/** @brief The last minute of the first hour is minutes and the hour itself is hours, so the caption never reads 60M. */
void test_hrv_age_text_turns_to_hours_on_the_hour(void)
{
    char minutes[8];
    char hours[8];

    hrv_age_text(minutes, sizeof(minutes), AT(900), AT(959));
    hrv_age_text(hours, sizeof(hours), AT(900), AT(960));

    TEST_ASSERT_EQUAL_STRING("59M", minutes);
    TEST_ASSERT_EQUAL_STRING("1H", hours);
}

/** @brief A reading from after now, such as one taken before the clock went back, reads as NOW rather than wrapping to thousands of hours. */
void test_hrv_age_text_reads_a_reading_from_after_now_as_now(void)
{
    char after[8];

    hrv_age_text(after, sizeof(after), AT(905), AT(900));

    TEST_ASSERT_EQUAL_STRING("NOW", after);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_hrv_shown_takes_the_current_reading);
    RUN_TEST(test_hrv_shown_falls_back_to_the_newest_reading_that_counts);
    RUN_TEST(test_hrv_shown_names_a_reading_the_setting_leaves_out);
    RUN_TEST(test_hrv_shown_with_nothing_is_none);
    RUN_TEST(test_hrv_age_text_turns_to_hours_on_the_hour);
    RUN_TEST(test_hrv_age_text_reads_a_reading_from_after_now_as_now);
    return UNITY_END();
}
