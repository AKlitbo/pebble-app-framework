/**
 * @file paint_area.spec.c
 * @brief Specs for which slots are drawn again when some of them change.
 *
 * A slot missed here leaves a hole in the watchface until something else repaints it, and a slot
 * added for nothing costs the battery the change was meant to save. Worth pinning are slots that
 * overlap, a chain of them, and a backdrop as big as the screen, which touches everything.
 */
#include "ui/paint_area.h"
#include "unity.h"

#define SCREEN {0, 0, 200, 228}

void setUp(void)
{
}

void tearDown(void)
{
}

static void assert_area(PaintArea expected, PaintArea actual)
{
    TEST_ASSERT_EQUAL_INT(expected.x, actual.x);
    TEST_ASSERT_EQUAL_INT(expected.y, actual.y);
    TEST_ASSERT_EQUAL_INT(expected.w, actual.w);
    TEST_ASSERT_EQUAL_INT(expected.h, actual.h);
}

/** @brief A panel between two that changed keeps its pixels, though the box around the two covers it. */
void test_spread_leaves_a_panel_between_two_changes(void)
{
    const PaintArea frames[] = {{4, 4, 192, 40}, {4, 48, 192, 40}, {4, 92, 192, 40}};
    const PaintArea changed[] = {{4, 4, 192, 40}, {0}, {4, 92, 192, 40}};
    PaintArea wipe[3];

    PaintArea result = paint_area_spread(frames, changed, wipe, 3);

    assert_area((PaintArea){4, 4, 192, 128}, result);
    TEST_ASSERT_TRUE(paint_area_empty(wipe[1]));
}

/** @brief Wiping a slot takes the part of its neighbour that lies over it, so the neighbour is drawn again. */
void test_spread_draws_a_slot_that_overlaps(void)
{
    const PaintArea frames[] = {{120, 0, 75, 228}, {0, 92, 127, 44}};
    const PaintArea changed[] = {{120, 0, 75, 228}, {0}};
    PaintArea wipe[2];

    PaintArea result = paint_area_spread(frames, changed, wipe, 2);

    assert_area((PaintArea){120, 0, 75, 228}, result);
    assert_area((PaintArea){120, 92, 7, 44}, wipe[1]);
}

/**
 * @brief A backdrop under one change does not drag in a panel somewhere else on the screen.
 *
 * A face with a scrolling reel draws it on a full screen backdrop. Counting the whole backdrop as wiped
 * would redraw every panel on each frame of the scroll.
 */
void test_spread_cuts_a_backdrop_to_the_change(void)
{
    const PaintArea frames[] = {SCREEN, {120, 0, 75, 228}, {7, 7, 94, 40}};
    const PaintArea changed[] = {{0}, {120, 0, 75, 228}, {0}};
    PaintArea wipe[3];

    paint_area_spread(frames, changed, wipe, 3);

    assert_area((PaintArea){120, 0, 75, 228}, wipe[0]);
    TEST_ASSERT_TRUE(paint_area_empty(wipe[2]));
}

/**
 * @brief A slot reached only through another one is still drawn, even when it comes earlier in the list.
 *
 * The first slot touches the second, which touches the change. Stopping after one pass would leave
 * the first with a bite out of it. The last slot changes low down, clear of the first, so the box
 * reaches the first slot while only the second can pull it in.
 */
void test_spread_follows_a_chain_back_up_the_list(void)
{
    const PaintArea frames[] = {{0, 0, 30, 20}, {20, 0, 30, 20}, {40, 0, 30, 20}, {0, 0, 5, 40}};
    const PaintArea changed[] = {{0}, {0}, {40, 0, 30, 20}, {0, 30, 5, 10}};
    PaintArea wipe[4];

    paint_area_spread(frames, changed, wipe, 4);

    assert_area((PaintArea){20, 0, 30, 20}, wipe[1]);
    assert_area((PaintArea){0, 0, 30, 20}, wipe[0]);
}

/** @brief Panels that share an edge do not overlap, so one changing leaves the other alone. */
void test_spread_leaves_a_panel_that_only_meets_the_edge(void)
{
    const PaintArea frames[] = {{0, 0, 100, 40}, {100, 0, 100, 40}};
    const PaintArea changed[] = {{0, 0, 100, 40}, {0}};
    PaintArea wipe[2];

    paint_area_spread(frames, changed, wipe, 2);

    TEST_ASSERT_TRUE(paint_area_empty(wipe[1]));
}

/** @brief Nothing changed gives an empty box, so the engine leaves the last one alone. */
void test_spread_with_no_change_is_empty(void)
{
    const PaintArea frames[] = {SCREEN};
    const PaintArea changed[] = {{0}};
    PaintArea wipe[1];

    PaintArea result = paint_area_spread(frames, changed, wipe, 1);

    TEST_ASSERT_TRUE(paint_area_empty(result));
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_spread_leaves_a_panel_between_two_changes);
    RUN_TEST(test_spread_draws_a_slot_that_overlaps);
    RUN_TEST(test_spread_cuts_a_backdrop_to_the_change);
    RUN_TEST(test_spread_follows_a_chain_back_up_the_list);
    RUN_TEST(test_spread_leaves_a_panel_that_only_meets_the_edge);
    RUN_TEST(test_spread_with_no_change_is_empty);
    return UNITY_END();
}
