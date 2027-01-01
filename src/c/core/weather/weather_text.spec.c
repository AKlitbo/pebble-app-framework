/**
 * @file weather_text.spec.c
 * @brief Host tests for writing a temperature, and the day's high and low.
 *
 * WEATHER_NO_TEMP is the store's marker for no reading, and it is a real number, so a slip prints
 * -1000 on the watch. The cases worth pinning are that marker, a reading of zero, which is a real
 * temperature, the bare number for a face that cannot know its unit, and a pair with only one half.
 */
#include "unity.h"

#include "weather/weather_text.h"
#include "wire/wire_caps.g.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief A temperature carries its unit letter with no space, as the readouts show it. */
void test_temp_text_adds_the_unit_letter(void)
{
    char out[16];

    weather_temp_text(out, sizeof(out), 23, 'C');

    TEST_ASSERT_EQUAL_STRING("23C", out);
}

/** @brief A face that cannot know its unit gets the number alone, not a letter that can be wrong. */
void test_temp_text_with_no_letter_writes_the_number_alone(void)
{
    char out[16];

    weather_temp_text(out, sizeof(out), 73, '\0');

    TEST_ASSERT_EQUAL_STRING("73", out);
}

/** @brief Zero degrees is a reading, so it writes 0C rather than the dashes. */
void test_temp_text_zero_is_a_reading(void)
{
    char out[16];

    weather_temp_text(out, sizeof(out), 0, 'C');

    TEST_ASSERT_EQUAL_STRING("0C", out);
}

/** @brief The no reading marker writes dashes, where printing it would show -1000C. */
void test_temp_text_no_reading_writes_dashes(void)
{
    char out[16];

    weather_temp_text(out, sizeof(out), WEATHER_NO_TEMP, 'F');

    TEST_ASSERT_EQUAL_STRING("--", out);
}

/** @brief A pair below zero keeps both minus signs and no unit, so it stays short. */
void test_high_low_text_writes_a_pair_below_zero(void)
{
    char out[16];

    weather_high_low_text(out, sizeof(out), -3, -11);

    TEST_ASSERT_EQUAL_STRING("-3/-11", out);
}

/** @brief A high with no low writes dashes, where half a pair would read as -1000. */
void test_high_low_text_with_no_low_writes_dashes(void)
{
    char out[16];

    weather_high_low_text(out, sizeof(out), 23, WEATHER_NO_TEMP);

    TEST_ASSERT_EQUAL_STRING("--", out);
}

/** @brief A low with no high writes dashes too. */
void test_high_low_text_with_no_high_writes_dashes(void)
{
    char out[16];

    weather_high_low_text(out, sizeof(out), WEATHER_NO_TEMP, 12);

    TEST_ASSERT_EQUAL_STRING("--", out);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_temp_text_adds_the_unit_letter);
    RUN_TEST(test_temp_text_with_no_letter_writes_the_number_alone);
    RUN_TEST(test_temp_text_zero_is_a_reading);
    RUN_TEST(test_temp_text_no_reading_writes_dashes);
    RUN_TEST(test_high_low_text_writes_a_pair_below_zero);
    RUN_TEST(test_high_low_text_with_no_low_writes_dashes);
    RUN_TEST(test_high_low_text_with_no_high_writes_dashes);

    return UNITY_END();
}
