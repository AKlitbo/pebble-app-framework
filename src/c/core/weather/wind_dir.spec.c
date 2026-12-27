/**
 * @file wind_dir.spec.c
 * @brief Host tests for the compass abbreviation and the lean it produces.
 *
 * The cases worth pinning are the ones a careless table would get wrong: that every one of the
 * sixteen points is present and in order, that "S" is not matched by the "SSE" row (a prefix
 * compare would), and that the component has the right sign. That last one is easy to invert and
 * hard to notice, since a wrong sign still produces a plausible-looking number.
 */
#include "unity.h"

#include "weather/wind_dir.h"

void setUp(void) {}
void tearDown(void) {}

/**
 * @brief Every point reads as its own bearing, or the arrow points at a wind blowing another way.
 *
 * A prefix compare would answer "SSE" for "S" and put the wind 22 degrees out.
 */
void test_every_point_reads_as_its_bearing(void)
{
    static const struct
    {
        const char *point;
        int bearing;
    } points[] = {
        {"N", 0},   {"NNE", 22},  {"NE", 45},  {"ENE", 67},  {"E", 90},  {"ESE", 112}, {"SE", 135}, {"SSE", 157},
        {"S", 180}, {"SSW", 202}, {"SW", 225}, {"WSW", 247}, {"W", 270}, {"WNW", 292}, {"NW", 315}, {"NNW", 337},
    };

    for (int i = 0; i < 16; i++)
    {
        int result = wind_bearing(points[i].point);

        TEST_ASSERT_EQUAL_INT_MESSAGE(points[i].bearing, result, points[i].point);
    }
}

/** @brief The phone's casing is not guaranteed, so matching must not depend on it. */
void test_matching_ignores_case(void)
{
    int result = wind_bearing("wsw");

    TEST_ASSERT_EQUAL_INT(247, result);
}

/** @brief Anything not on the compass is no reading, not north. */
void test_an_unknown_direction_is_no_data(void)
{
    int too_long = wind_bearing("NNNW");
    int not_a_point = wind_bearing("up");
    int empty = wind_bearing("");
    int missing = wind_bearing(NULL);

    TEST_ASSERT_EQUAL_INT(-1, too_long);
    TEST_ASSERT_EQUAL_INT(-1, not_a_point);
    TEST_ASSERT_EQUAL_INT(-1, empty);
    TEST_ASSERT_EQUAL_INT(-1, missing);
}

/** @brief A wind out of the west runs eastward, which is the way it is going, and one out of the east the other way. */
void test_a_westerly_leans_right_and_an_easterly_left(void)
{
    int westerly = wind_lean(wind_bearing("W"));
    int easterly = wind_lean(wind_bearing("E"));

    TEST_ASSERT_EQUAL_INT(100, westerly);
    TEST_ASSERT_EQUAL_INT(-100, easterly);
}

/** @brief A wind along the line of sight has no sideways part to show. */
void test_a_northerly_leans_neither_way(void)
{
    int northerly = wind_lean(wind_bearing("N"));
    int southerly = wind_lean(wind_bearing("S"));

    TEST_ASSERT_EQUAL_INT(0, northerly);
    TEST_ASSERT_EQUAL_INT(0, southerly);
}

/** @brief A corner of the compass carries about 70 percent of it, less than a wind straight across. */
void test_a_diagonal_leans_less_than_a_crosswind(void)
{
    int result = wind_lean(wind_bearing("NW"));

    TEST_ASSERT_EQUAL_INT(70, result);
}

/**
 * @brief A point between the table's 15 degree stops is read off the line between them.
 *
 * Half the sixteen points fall between stops, such as NNE at 22 degrees. Reading the stop below
 * would lean NNE at 25 rather than 37.
 */
void test_a_point_between_stops_leans_part_way(void)
{
    int result = wind_lean(wind_bearing("NNE"));

    TEST_ASSERT_EQUAL_INT(-37, result);
}

/** @brief No reading is zero, rather than being read as north. */
void test_no_bearing_leans_nothing(void)
{
    int result = wind_lean(-1);

    TEST_ASSERT_EQUAL_INT(0, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_every_point_reads_as_its_bearing);
    RUN_TEST(test_matching_ignores_case);
    RUN_TEST(test_an_unknown_direction_is_no_data);
    RUN_TEST(test_a_westerly_leans_right_and_an_easterly_left);
    RUN_TEST(test_a_northerly_leans_neither_way);
    RUN_TEST(test_a_diagonal_leans_less_than_a_crosswind);
    RUN_TEST(test_a_point_between_stops_leans_part_way);
    RUN_TEST(test_no_bearing_leans_nothing);

    return UNITY_END();
}
