/**
 * @file tide.spec.c
 * @brief Host tests for the tidal rise and fall.
 *
 * A face draws the water from the level, so a point out at any minute shows. Every minute of one
 * cycle is pinned against a table of the rounded curve, flat at both turns, with high water centred on
 * minute 372.5 and no step of more than one point. tide_level only reads where its count lands in the
 * cycle, so those 745 minutes are every answer it can give. A count from before the epoch and the two
 * ends of a 32-bit count are read against the same table, since finding the phase is where a negative
 * remainder or an overflow would show. The direction is pinned on its own, as the arrow a face draws.
 */
#include "unity.h"

#include "clock/tide.h"

void setUp(void) {}
void tearDown(void) {}

// the level at each minute of the cycle from dead low, the curve 100 * (3t^2 - 2t^3) rounded to the
// nearest point, with t the folded climb over the period
static const int LEVEL_BY_MINUTE[TIDE_PERIOD_MIN] = {
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5,
    5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10,
    11, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15, 16, 16, 16, 17, 17, 17, 17,
    18, 18, 18, 19, 19, 19, 20, 20, 20, 21, 21, 21, 22, 22, 22, 23, 23, 23, 24, 24, 24, 25, 25, 26, 26,
    26, 27, 27, 27, 28, 28, 28, 29, 29, 30, 30, 30, 31, 31, 31, 32, 32, 33, 33, 33, 34, 34, 34, 35, 35,
    36, 36, 36, 37, 37, 38, 38, 38, 39, 39, 39, 40, 40, 41, 41, 41, 42, 42, 43, 43, 43, 44, 44, 45, 45,
    45, 46, 46, 47, 47, 47, 48, 48, 49, 49, 49, 50, 50, 51, 51, 52, 52, 52, 53, 53, 54, 54, 54, 55, 55,
    56, 56, 56, 57, 57, 58, 58, 58, 59, 59, 60, 60, 60, 61, 61, 61, 62, 62, 63, 63, 63, 64, 64, 65, 65,
    65, 66, 66, 67, 67, 67, 68, 68, 68, 69, 69, 70, 70, 70, 71, 71, 71, 72, 72, 73, 73, 73, 74, 74, 74,
    75, 75, 75, 76, 76, 76, 77, 77, 77, 78, 78, 78, 79, 79, 79, 80, 80, 80, 81, 81, 81, 82, 82, 82, 83,
    83, 83, 84, 84, 84, 85, 85, 85, 85, 86, 86, 86, 87, 87, 87, 87, 88, 88, 88, 89, 89, 89, 89, 90, 90,
    90, 90, 91, 91, 91, 91, 92, 92, 92, 92, 92, 93, 93, 93, 93, 94, 94, 94, 94, 94, 95, 95, 95, 95, 95,
    96, 96, 96, 96, 96, 96, 97, 97, 97, 97, 97, 97, 97, 98, 98, 98, 98, 98, 98, 98, 98, 99, 99, 99, 99,
    99, 99, 99, 99, 99, 99, 99, 99, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100,
    100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
    98, 98, 98, 98, 98, 98, 98, 98, 97, 97, 97, 97, 97, 97, 97, 96, 96, 96, 96, 96, 96, 95, 95, 95, 95,
    95, 94, 94, 94, 94, 94, 93, 93, 93, 93, 92, 92, 92, 92, 92, 91, 91, 91, 91, 90, 90, 90, 90, 89, 89,
    89, 89, 88, 88, 88, 87, 87, 87, 87, 86, 86, 86, 85, 85, 85, 85, 84, 84, 84, 83, 83, 83, 82, 82, 82,
    81, 81, 81, 80, 80, 80, 79, 79, 79, 78, 78, 78, 77, 77, 77, 76, 76, 76, 75, 75, 75, 74, 74, 74, 73,
    73, 73, 72, 72, 71, 71, 71, 70, 70, 70, 69, 69, 68, 68, 68, 67, 67, 67, 66, 66, 65, 65, 65, 64, 64,
    63, 63, 63, 62, 62, 61, 61, 61, 60, 60, 60, 59, 59, 58, 58, 58, 57, 57, 56, 56, 56, 55, 55, 54, 54,
    54, 53, 53, 52, 52, 52, 51, 51, 50, 50, 49, 49, 49, 48, 48, 47, 47, 47, 46, 46, 45, 45, 45, 44, 44,
    43, 43, 43, 42, 42, 41, 41, 41, 40, 40, 39, 39, 39, 38, 38, 38, 37, 37, 36, 36, 36, 35, 35, 34, 34,
    34, 33, 33, 33, 32, 32, 31, 31, 31, 30, 30, 30, 29, 29, 28, 28, 28, 27, 27, 27, 26, 26, 26, 25, 25,
    24, 24, 24, 23, 23, 23, 22, 22, 22, 21, 21, 21, 20, 20, 20, 19, 19, 19, 18, 18, 18, 17, 17, 17, 17,
    16, 16, 16, 15, 15, 15, 14, 14, 14, 14, 13, 13, 13, 12, 12, 12, 12, 11, 11, 11, 11, 10, 10, 10, 10,
    9, 9, 9, 9, 8, 8, 8, 8, 7, 7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 4, 4,
    4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
};

/**
 * @brief Reads the level for every minute of one cycle.
 *
 * @param start A minute count where the cycle sits at dead low.
 * @param levels Where each minute's level goes, TIDE_PERIOD_MIN of them.
 */
static void read_cycle(int32_t start, int levels[TIDE_PERIOD_MIN])
{
    for (int32_t offset = 0; offset < TIDE_PERIOD_MIN; offset++)
    {
        levels[offset] = tide_level(start + offset);
    }
}

/** @brief It floods over the first half, and the direction is what the arrow on the face draws. */
void test_rising_through_the_first_half(void)
{
    bool result = tide_rising(TIDE_PERIOD_MIN / 4);

    TEST_ASSERT_TRUE(result);
}

/** @brief And ebbs back over the second, since an arrow stuck one way round is worse than none at all. */
void test_falling_through_the_second_half(void)
{
    bool result = tide_rising((TIDE_PERIOD_MIN * 3) / 4);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief Every minute of a cycle lands on the exact rounded curve, so the waterline sits where it should all day.
 *
 * Working the level out in two rounded-down steps left it on 0 for 41 minutes a cycle and on 100 for
 * only 4, so a face drawing the water showed a high tide that barely arrived before it turned. The
 * table holds 31 minutes at 0 and 30 at 100.
 */
void test_matches_the_curve_every_minute_of_the_cycle(void)
{
    int levels[TIDE_PERIOD_MIN];

    read_cycle(0, levels);

    TEST_ASSERT_EQUAL_INT_ARRAY(LEVEL_BY_MINUTE, levels, TIDE_PERIOD_MIN);
}

/**
 * @brief A count from before the epoch reads the same curve.
 *
 * C leaves a negative remainder for a negative dividend, so an unguarded modulo would put the
 * water below the beach.
 */
void test_matches_the_curve_on_a_cycle_before_the_epoch(void)
{
    int levels[TIDE_PERIOD_MIN];

    read_cycle(-TIDE_PERIOD_MIN, levels);

    TEST_ASSERT_EQUAL_INT_ARRAY(LEVEL_BY_MINUTE, levels, TIDE_PERIOD_MIN);
}

/**
 * @brief The very ends of a 32-bit count read the curve, since finding the phase is where an
 * overflow would show. INT32_MIN lands 457 minutes into a cycle and INT32_MAX 287.
 */
void test_matches_the_curve_at_both_ends_of_the_count(void)
{
    int lowest = tide_level(INT32_MIN);
    int highest = tide_level(INT32_MAX);

    TEST_ASSERT_EQUAL_INT(LEVEL_BY_MINUTE[457], lowest);
    TEST_ASSERT_EQUAL_INT(LEVEL_BY_MINUTE[287], highest);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_rising_through_the_first_half);
    RUN_TEST(test_falling_through_the_second_half);
    RUN_TEST(test_matches_the_curve_every_minute_of_the_cycle);
    RUN_TEST(test_matches_the_curve_on_a_cycle_before_the_epoch);
    RUN_TEST(test_matches_the_curve_at_both_ends_of_the_count);

    return UNITY_END();
}
