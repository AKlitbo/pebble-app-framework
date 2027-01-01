/**
 * @file wind.spec.c
 * @brief Host tests for the wind-speed conversions and labels.
 *
 * Each unit has its own integer factor and the maths rounds to the nearest whole number, so the
 * factors, the rounding, and the km/h fallback are what these tests pin down. A plugin's wind reaches
 * the watch as whole km/h, and truncating it back showed a plugin's 10 mph as 9. The written speed
 * has to tell no reading from calm, and its tight form has to fit five characters.
 */
#include "unity.h"

#include "units/wind.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief 100 km/h is about 62 mph, so a wrong factor would show the wrong gust. */
void test_wind_converts_kmh_to_mph(void)
{
    int result = wind_from_kmh(100, WIND_UNIT_MPH);

    TEST_ASSERT_EQUAL_INT(62, result);
}

/** @brief 100 km/h is about 54 knots, the sailor's reading. */
void test_wind_converts_kmh_to_knots(void)
{
    int result = wind_from_kmh(100, WIND_UNIT_KTS);

    TEST_ASSERT_EQUAL_INT(54, result);
}

/** @brief 100 km/h is 27.8 m/s, which rounds to 28. */
void test_wind_converts_kmh_to_metres_per_second(void)
{
    int result = wind_from_kmh(100, WIND_UNIT_MS);

    TEST_ASSERT_EQUAL_INT(28, result);
}

/** @brief A plugin's 10 mph reaches the watch as 16 km/h, and has to show as 10 mph again, not 9. */
void test_wind_rounds_a_plugin_mph_back_to_itself(void)
{
    int result = wind_from_kmh(16, WIND_UNIT_MPH);

    TEST_ASSERT_EQUAL_INT(10, result);
}

/**
 * @brief A unit value past the known ones still reads as km/h, number and label together.
 *
 * The unit arrives as a raw settings byte. A value the watch does not know leaves the speed in
 * km/h, so the label has to say km/h too, or the panel shows a km/h number tagged as something
 * else.
 */
void test_wind_falls_back_to_kmh_for_an_unknown_unit(void)
{
    int speed = wind_from_kmh(100, WIND_UNIT_COUNT);
    const char *label = wind_unit_label(WIND_UNIT_COUNT);

    TEST_ASSERT_EQUAL_INT(100, speed);
    TEST_ASSERT_EQUAL_STRING("KM/H", label);
}

/** @brief The full form spaces the unit off, as a wide slot shows it. */
void test_wind_format_spaces_the_unit(void)
{
    char out[16];

    wind_format(out, sizeof(out), 12, WIND_UNIT_KMH, false);

    TEST_ASSERT_EQUAL_STRING("12 km/h", out);
}

/** @brief The tight form drops the space and the slash, so a breeze fits five characters. */
void test_wind_format_tight_squeezes_kmh(void)
{
    char out[16];

    wind_format(out, sizeof(out), 12, WIND_UNIT_KMH, true);

    TEST_ASSERT_EQUAL_STRING("12kmh", out);
}

/** @brief The speed is converted before it is written, so mph shows the mph number. */
void test_wind_format_converts_to_the_unit(void)
{
    char out[16];

    wind_format(out, sizeof(out), 100, WIND_UNIT_MPH, false);

    TEST_ASSERT_EQUAL_STRING("62 mph", out);
}

/** @brief Metres per second keeps its slash in the tight form, since m/s without it reads as ms. */
void test_wind_format_tight_keeps_the_slash_in_metres_per_second(void)
{
    char out[16];

    wind_format(out, sizeof(out), 36, WIND_UNIT_MS, true);

    TEST_ASSERT_EQUAL_STRING("10m/s", out);
}

/** @brief No reading writes dashes, not a calm 0. */
void test_wind_format_negative_writes_dashes(void)
{
    char out[16];

    wind_format(out, sizeof(out), -1, WIND_UNIT_KTS, false);

    TEST_ASSERT_EQUAL_STRING("--", out);
}

/** @brief A saved unit past the list writes km/h rather than reading past the labels. */
void test_wind_format_unknown_unit_writes_kmh(void)
{
    char out[16];

    wind_format(out, sizeof(out), 20, (WindUnit)9, false);

    TEST_ASSERT_EQUAL_STRING("20 km/h", out);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_wind_converts_kmh_to_mph);
    RUN_TEST(test_wind_converts_kmh_to_knots);
    RUN_TEST(test_wind_converts_kmh_to_metres_per_second);
    RUN_TEST(test_wind_rounds_a_plugin_mph_back_to_itself);
    RUN_TEST(test_wind_falls_back_to_kmh_for_an_unknown_unit);
    RUN_TEST(test_wind_format_spaces_the_unit);
    RUN_TEST(test_wind_format_tight_squeezes_kmh);
    RUN_TEST(test_wind_format_converts_to_the_unit);
    RUN_TEST(test_wind_format_tight_keeps_the_slash_in_metres_per_second);
    RUN_TEST(test_wind_format_negative_writes_dashes);
    RUN_TEST(test_wind_format_unknown_unit_writes_kmh);

    return UNITY_END();
}
