/**
 * @file minute_window.spec.c
 * @brief Host tests for placing minute records in the heart rate window.
 *
 * The watch's minute log runs behind the clock and can start late, so the backfill has to place
 * each record by its own minute rather than by how many came back. Placing them by count drew old
 * readings as recent ones, which is the bug these pin.
 */
#include "unity.h"

#include "health/minute_window.h"

/** The minute the window ends on, somewhere in 2026, and the window's length. */
#define END_MIN 29600000
#define MINUTES 60

void setUp(void) {}
void tearDown(void) {}

/**
 * @brief A log starting on the window's first minute fills from the first slot, however few records it holds.
 *
 * A log twelve minutes behind has 48 records, and placing them by count drew readings from 12 to 60
 * minutes ago as the last 48 minutes after a first launch.
 */
void test_a_log_from_the_first_minute_fills_from_the_first_slot(void)
{
    int result = minute_window_first_slot(END_MIN - 59, END_MIN, MINUTES);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief A record older than the window lands below zero, so the caller skips it. */
void test_a_record_older_than_the_window_lands_below_zero(void)
{
    int result = minute_window_first_slot(END_MIN - 70, END_MIN, MINUTES);

    TEST_ASSERT_EQUAL_INT(-11, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_a_log_from_the_first_minute_fills_from_the_first_slot);
    RUN_TEST(test_a_record_older_than_the_window_lands_below_zero);

    return UNITY_END();
}
