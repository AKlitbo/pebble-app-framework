/**
 * @file frame_show.spec.c
 * @brief Specs for what a face with served frames shows while a frame is on its way.
 *
 * The hold is what stops a new pick flashing the fallback before its frame lands. Worth pinning are
 * the cases that show the fallback straight away, the hold running out, and a new pick starting a
 * fresh hold rather than inheriting a spent one.
 */
#include "ui/frame_show.h"
#include "unity.h"

void setUp(void)
{
}

void tearDown(void)
{
}

/** @brief A frame the watch has shows at once, with no hold. */
void test_decide_shows_a_frame_the_watch_has(void)
{
    FrameHold hold = {0};

    FrameShowStep result = frame_show_decide(&hold, 7, true, true, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_WANTED, result.show);
    TEST_ASSERT_FALSE(result.start);
}

/** @brief A missing frame keeps the face on show and starts the hold, so the switch is one step. */
void test_decide_keeps_the_face_while_the_frame_comes(void)
{
    FrameHold hold = {0};

    FrameShowStep result = frame_show_decide(&hold, 7, false, true, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_KEEP, result.show);
    TEST_ASSERT_TRUE(result.start);
}

/** @brief Asking again before the hold runs out keeps waiting, without starting the timer over. */
void test_decide_keeps_waiting_on_the_same_frame(void)
{
    FrameHold hold = {0};
    frame_show_decide(&hold, 7, false, true, true);

    FrameShowStep result = frame_show_decide(&hold, 7, false, true, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_KEEP, result.show);
    TEST_ASSERT_FALSE(result.start);
}

/** @brief Once the hold runs out the face shows its fallback, rather than an old pick forever. */
void test_decide_falls_back_once_the_hold_runs_out(void)
{
    FrameHold hold = {0};
    frame_show_decide(&hold, 7, false, true, true);
    frame_show_hold_over(&hold);

    FrameShowStep result = frame_show_decide(&hold, 7, false, true, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_FALLBACK, result.show);
}

/** @brief A new pick gets its own hold, so it does not fall back on a hold another frame spent. */
void test_decide_starts_a_new_hold_for_a_new_pick(void)
{
    FrameHold hold = {0};
    frame_show_decide(&hold, 7, false, true, true);
    frame_show_hold_over(&hold);

    FrameShowStep result = frame_show_decide(&hold, 8, false, true, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_KEEP, result.show);
    TEST_ASSERT_TRUE(result.start);
}

/** @brief With the phone away the frame cannot come, so the fallback shows straight away. */
void test_decide_falls_back_with_the_phone_away(void)
{
    FrameHold hold = {0};

    FrameShowStep result = frame_show_decide(&hold, 7, false, true, false);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_FALLBACK, result.show);
    TEST_ASSERT_FALSE(result.start);
}

/** @brief At launch there is no face on show to keep, so the fallback shows rather than nothing. */
void test_decide_falls_back_with_nothing_on_show(void)
{
    FrameHold hold = {0};

    FrameShowStep result = frame_show_decide(&hold, 7, false, false, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_FALLBACK, result.show);
}

/** @brief The frame landing ends the hold, so its timer can go and a later miss starts fresh. */
void test_decide_ends_the_hold_when_the_frame_lands(void)
{
    FrameHold hold = {0};
    frame_show_decide(&hold, 7, false, true, true);

    FrameShowStep result = frame_show_decide(&hold, 7, true, true, true);

    TEST_ASSERT_EQUAL_INT(FRAME_SHOW_WANTED, result.show);
    TEST_ASSERT_TRUE(result.stop);
    TEST_ASSERT_FALSE(hold.active);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_decide_shows_a_frame_the_watch_has);
    RUN_TEST(test_decide_keeps_the_face_while_the_frame_comes);
    RUN_TEST(test_decide_keeps_waiting_on_the_same_frame);
    RUN_TEST(test_decide_falls_back_once_the_hold_runs_out);
    RUN_TEST(test_decide_starts_a_new_hold_for_a_new_pick);
    RUN_TEST(test_decide_falls_back_with_the_phone_away);
    RUN_TEST(test_decide_falls_back_with_nothing_on_show);
    RUN_TEST(test_decide_ends_the_hold_when_the_frame_lands);
    return UNITY_END();
}
