/**
 * @file duration.spec.c
 * @brief Host tests for the minute-to-duration formatting.
 *
 * The arithmetic is a divide and a modulo, so the cases worth pinning are the display decisions:
 * the zero-padded minute, the dropped hours under an hour, and a negative reading not printing a
 * stray minus. A readout's reading has to tell no reading from zero, and its tight form has to fit
 * five characters.
 */
#include "unity.h"

#include "clock/duration.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief The minute is zero-padded, or "7:05" reads as "7:5". */
void test_hm_pads_the_minute(void)
{
    char out[16];

    duration_hm(out, sizeof(out), 425);

    TEST_ASSERT_EQUAL_STRING("7:05", out);
}

/** @brief A negative reading reads as nothing, no stray minus. */
void test_hm_negative_is_zero(void)
{
    char out[16];

    duration_hm(out, sizeof(out), -1);

    TEST_ASSERT_EQUAL_STRING("0:00", out);
}

/** @brief Under an hour drops the hours part entirely. */
void test_compact_under_an_hour_has_no_hours(void)
{
    char out[16];

    duration_hm_compact(out, sizeof(out), 45);

    TEST_ASSERT_EQUAL_STRING("45m", out);
}

/** @brief An hour or more shows both parts, minute not padded here. */
void test_compact_hours_and_minutes(void)
{
    char out[16];

    duration_hm_compact(out, sizeof(out), 200);

    TEST_ASSERT_EQUAL_STRING("3h 20m", out);
}

/** @brief On the hour keeps the "0m" so the shape does not jump between forms. */
void test_compact_on_the_hour(void)
{
    char out[16];

    duration_hm_compact(out, sizeof(out), 180);

    TEST_ASSERT_EQUAL_STRING("3h 0m", out);
}

/** @brief A negative reading reads "0m", the same nothing the H:MM form gives. */
void test_compact_negative_is_zero(void)
{
    char out[16];

    duration_hm_compact(out, sizeof(out), -5);

    TEST_ASSERT_EQUAL_STRING("0m", out);
}

/** @brief A reading keeps the compact text, so a sleep readout reads the same as a countdown. */
void test_reading_matches_the_compact_text(void)
{
    char out[16];

    duration_reading(out, sizeof(out), 431, false);

    TEST_ASSERT_EQUAL_STRING("7h 11m", out);
}

/** @brief The tight form drops the space, so a night's sleep fits five characters. */
void test_reading_tight_drops_the_space(void)
{
    char out[16];

    duration_reading(out, sizeof(out), 431, true);

    TEST_ASSERT_EQUAL_STRING("7h11m", out);
}

/** @brief Under an hour the tight form is the same minutes alone. */
void test_reading_tight_under_an_hour_has_no_hours(void)
{
    char out[16];

    duration_reading(out, sizeof(out), 45, true);

    TEST_ASSERT_EQUAL_STRING("45m", out);
}

/** @brief No reading writes dashes, so a missing sleep does not read as no sleep at all. */
void test_reading_negative_writes_dashes(void)
{
    char out[16];

    duration_reading(out, sizeof(out), -1, false);

    TEST_ASSERT_EQUAL_STRING("--", out);
}

/** @brief A reading of zero is a real reading and writes 0m, not the dashes. */
void test_reading_zero_is_a_reading(void)
{
    char out[16];

    duration_reading(out, sizeof(out), 0, true);

    TEST_ASSERT_EQUAL_STRING("0m", out);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_hm_pads_the_minute);
    RUN_TEST(test_hm_negative_is_zero);
    RUN_TEST(test_compact_under_an_hour_has_no_hours);
    RUN_TEST(test_compact_hours_and_minutes);
    RUN_TEST(test_compact_on_the_hour);
    RUN_TEST(test_compact_negative_is_zero);
    RUN_TEST(test_reading_matches_the_compact_text);
    RUN_TEST(test_reading_tight_drops_the_space);
    RUN_TEST(test_reading_tight_under_an_hour_has_no_hours);
    RUN_TEST(test_reading_negative_writes_dashes);
    RUN_TEST(test_reading_zero_is_a_reading);

    return UNITY_END();
}
