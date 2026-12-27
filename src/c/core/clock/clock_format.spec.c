/**
 * @file clock_format.spec.c
 * @brief Host tests for writing an hour and minute in the wearer's clock style.
 *
 * The clock and every time a panel shows go through this, so a slip reads wrong on the watch all
 * day. The edges worth pinning are midnight and noon on a 12-hour clock, the leading zero, and the
 * marker that must never show beside a 24-hour time.
 */
#include "unity.h"

#include "clock/clock_format.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief Noon on a 12-hour clock reads 12:00 PM, not 00:00 PM. */
void test_clock_format_hm_reads_noon_as_twelve_pm(void)
{
    char out[8];

    const char *result = clock_format_hm(out, sizeof(out), 12, 0, CLOCK_STYLE_12H);

    TEST_ASSERT_EQUAL_STRING("12:00", out);
    TEST_ASSERT_EQUAL_STRING("PM", result);
}

/** @brief Midnight on a 12-hour clock reads 12:05 AM, not 00:05 AM. */
void test_clock_format_hm_reads_midnight_as_twelve_am(void)
{
    char out[8];

    const char *result = clock_format_hm(out, sizeof(out), 0, 5, CLOCK_STYLE_12H);

    TEST_ASSERT_EQUAL_STRING("12:05", out);
    TEST_ASSERT_EQUAL_STRING("AM", result);
}

/** @brief The no-lead clock drops only the hour's leading zero, so 9:05 never reads 9:5. */
void test_clock_format_hm_no_lead_drops_only_the_hours_zero(void)
{
    char out[8];

    clock_format_hm(out, sizeof(out), 21, 5, CLOCK_STYLE_12H_NO_LEAD);

    TEST_ASSERT_EQUAL_STRING("9:05", out);
}

/** @brief A 24-hour clock gets no marker, or PM would sit beside 14:30. */
void test_clock_format_hm_gives_no_marker_on_a_24_hour_clock(void)
{
    char out[8];

    const char *result = clock_format_hm(out, sizeof(out), 14, 30, CLOCK_STYLE_24H);

    TEST_ASSERT_EQUAL_STRING("14:30", out);
    TEST_ASSERT_NULL(result);
}

/** @brief A 24-hour clock keeps the hour's leading zero, so nine in the morning reads 09:05 and not 9:05. */
void test_clock_format_hm_pads_a_single_digit_hour_on_a_24_hour_clock(void)
{
    char out[8];

    clock_format_hm(out, sizeof(out), 9, 5, CLOCK_STYLE_24H);

    TEST_ASSERT_EQUAL_STRING("09:05", out);
}

/** @brief The padded 12-hour clock keeps the hour's leading zero, so nine at night reads 09:05 and not 9:05. */
void test_clock_format_hm_pads_a_single_digit_hour_on_a_12_hour_clock(void)
{
    char out[8];

    clock_format_hm(out, sizeof(out), 21, 5, CLOCK_STYLE_12H);

    TEST_ASSERT_EQUAL_STRING("09:05", out);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_clock_format_hm_reads_noon_as_twelve_pm);
    RUN_TEST(test_clock_format_hm_reads_midnight_as_twelve_am);
    RUN_TEST(test_clock_format_hm_no_lead_drops_only_the_hours_zero);
    RUN_TEST(test_clock_format_hm_gives_no_marker_on_a_24_hour_clock);
    RUN_TEST(test_clock_format_hm_pads_a_single_digit_hour_on_a_24_hour_clock);
    RUN_TEST(test_clock_format_hm_pads_a_single_digit_hour_on_a_12_hour_clock);

    return UNITY_END();
}
