/**
 * @file scale.spec.c
 * @brief Host tests for the bar and gauge maths.
 *
 * These are the sums a battery, a gauge, and a graph all lean on, so a wrong one shows up as a bar
 * that overfills or a trace pinned to the wrong edge. The cases worth pinning are the guards that
 * keep a divide safe and the rounding choices that decide whether the first cell ever lights.
 */
#include "unity.h"

#include "math/scale.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief The gaps sit between the cells, so five cells over 100 with a 2px gap leaves 18 each. */
void test_segment_width_accounts_for_the_gaps(void)
{
    int result = segment_width(100, 2, 5);

    TEST_ASSERT_EQUAL_INT(18, result);
}

/** @brief A count of zero must answer 0 rather than divide by it. */
void test_segment_width_guards_a_zero_count(void)
{
    int result = segment_width(100, 2, 0);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief A denominator of zero must answer 0 rather than divide by it. */
void test_fraction_px_guards_a_zero_denominator(void)
{
    int result = fraction_px(60, 30, 0);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief A third of a 60px bar is 20px, so a bar filled by a fraction stops where the fraction says. */
void test_fraction_px_scales_the_total(void)
{
    int result = fraction_px(60, 1, 3);

    TEST_ASSERT_EQUAL_INT(20, result);
}

/** @brief Any charge at all lights a cell, since a near-empty gauge that reads empty looks broken. */
void test_segments_filled_rounds_the_first_cell_up(void)
{
    int result = segments_filled(1, 10);

    TEST_ASSERT_EQUAL_INT(1, result);
}

/** @brief A level past 100 is pinned first, so it cannot light more cells than there are. */
void test_segments_filled_caps_over_full(void)
{
    int result = segments_filled(150, 10);

    TEST_ASSERT_EQUAL_INT(10, result);
}

/** @brief A window with no height cannot map anything, so it falls back to the bottom row. */
void test_plot_y_guards_a_flat_window(void)
{
    int result = plot_y(0, 50, 40, 40, 40);

    TEST_ASSERT_EQUAL_INT(49, result);
}

/** @brief A value above the window pins to the top row rather than mapping off-area. */
void test_plot_y_pins_a_value_above_the_window(void)
{
    int result = plot_y(0, 50, 40, 120, 200);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief A value below the window pins to the bottom row rather than mapping off-area. */
void test_plot_y_pins_a_value_below_the_window(void)
{
    int result = plot_y(0, 50, 40, 120, 10);

    TEST_ASSERT_EQUAL_INT(49, result);
}

/**
 * @brief A value inside the window maps between the area's top and bottom rows.
 *
 * 80 is halfway up a window of 40 to 120, so in an area 50 rows tall starting at row 10 it lands on
 * row 35. A dropped start row or a wrong slope draws the trace off the graph.
 */
void test_plot_y_maps_a_value_inside_the_window(void)
{
    int result = plot_y(10, 50, 40, 120, 80);

    TEST_ASSERT_EQUAL_INT(35, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_segment_width_accounts_for_the_gaps);
    RUN_TEST(test_segment_width_guards_a_zero_count);
    RUN_TEST(test_fraction_px_guards_a_zero_denominator);
    RUN_TEST(test_fraction_px_scales_the_total);
    RUN_TEST(test_segments_filled_rounds_the_first_cell_up);
    RUN_TEST(test_segments_filled_caps_over_full);
    RUN_TEST(test_plot_y_guards_a_flat_window);
    RUN_TEST(test_plot_y_pins_a_value_above_the_window);
    RUN_TEST(test_plot_y_pins_a_value_below_the_window);
    RUN_TEST(test_plot_y_maps_a_value_inside_the_window);

    return UNITY_END();
}
