/**
 * @file weekday.spec.c
 * @brief Host tests for the two-letter weekday lookup.
 *
 * The index comes straight from tm_wday and the phone, so the ends of the range and
 * the out of range guard are the parts worth pinning down.
 */
#include "unity.h"

#include "clock/weekday.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief The week runs from Sunday at 0 to Saturday at 6, so both ends of the table have to be reachable. */
void test_weekday_short_runs_sunday_to_saturday(void)
{
    const char *first = weekday_short(0);
    const char *last = weekday_short(6);

    TEST_ASSERT_EQUAL_STRING("SU", first);
    TEST_ASSERT_EQUAL_STRING("SA", last);
}

/** @brief An index off either end must return an empty string rather than read outside the table. */
void test_weekday_short_out_of_range_is_empty(void)
{
    const char *below = weekday_short(-1);
    const char *above = weekday_short(7);

    TEST_ASSERT_EQUAL_STRING("", below);
    TEST_ASSERT_EQUAL_STRING("", above);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_weekday_short_runs_sunday_to_saturday);
    RUN_TEST(test_weekday_short_out_of_range_is_empty);

    return UNITY_END();
}
