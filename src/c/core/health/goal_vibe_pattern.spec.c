/**
 * @file goal_vibe_pattern.spec.c
 * @brief Host tests for the Goal Met Vibration pick and pattern reader.
 *
 * The wearer types the Custom pattern by hand, so the reader takes whatever arrives. What is worth
 * pinning is what it does with text it did not expect: any separator, a step outside what the
 * firmware plays, more steps than the buffer holds, and a run of digits long enough to wrap a
 * number. The pick's first character picks the buzz, and the empty pick is None, which the face
 * reads before it asks the latch anything.
 */
#include "unity.h"

#include "health/goal_vibe_pattern.h"

// a marker the reader never writes, to show a slot was left alone
#define UNTOUCHED 0xDEADBEEFu

void setUp(void) {}
void tearDown(void) {}

/** @brief None is the empty pick, and a face that never placed the setting reads NULL. Both must play nothing. */
void test_goal_vibe_pattern_kind_reads_no_pick_as_none(void)
{
    GoalVibeKind empty = goal_vibe_pattern_kind("");
    GoalVibeKind missing = goal_vibe_pattern_kind(NULL);

    TEST_ASSERT_EQUAL_INT(GOAL_VIBE_KIND_NONE, empty);
    TEST_ASSERT_EQUAL_INT(GOAL_VIBE_KIND_NONE, missing);
}

/**
 * @brief Each pick plays its own buzz. S, L, and D are the watch's pulses, C is the wearer's pattern, and
 * anything else is a fanfare's own list of milliseconds.
 */
void test_goal_vibe_pattern_kind_reads_each_pick(void)
{
    static const struct
    {
        const char *pick;
        GoalVibeKind kind;
    } picks[] = {
        {"S", GOAL_VIBE_KIND_SHORT},  {"L", GOAL_VIBE_KIND_LONG},        {"D", GOAL_VIBE_KIND_DOUBLE},
        {"C", GOAL_VIBE_KIND_CUSTOM}, {"50,50,250", GOAL_VIBE_KIND_LIST},
    };

    for (size_t i = 0; i < sizeof(picks) / sizeof(picks[0]); i++)
    {
        GoalVibeKind result = goal_vibe_pattern_kind(picks[i].pick);

        TEST_ASSERT_EQUAL_INT_MESSAGE(picks[i].kind, result, picks[i].pick);
    }
}

/** @brief A wearer who types spaces, a full stop, or two commas still gets the rhythm they meant. */
void test_goal_vibe_pattern_parse_takes_any_separator(void)
{
    uint32_t steps[GOAL_VIBE_PATTERN_MAX];

    int result = goal_vibe_pattern_parse(" 100, 80.,,300 ms", steps, GOAL_VIBE_PATTERN_MAX);

    TEST_ASSERT_EQUAL_INT(3, result);
    TEST_ASSERT_EQUAL_UINT32(100, steps[0]);
    TEST_ASSERT_EQUAL_UINT32(80, steps[1]);
    TEST_ASSERT_EQUAL_UINT32(300, steps[2]);
}

/** @brief A step under 10 ms is raised to 10, so a typed 0 still takes a moment rather than vanishing. */
void test_goal_vibe_pattern_parse_raises_a_short_step(void)
{
    uint32_t steps[GOAL_VIBE_PATTERN_MAX];

    int result = goal_vibe_pattern_parse("0,5", steps, GOAL_VIBE_PATTERN_MAX);

    TEST_ASSERT_EQUAL_INT(2, result);
    TEST_ASSERT_EQUAL_UINT32(10, steps[0]);
    TEST_ASSERT_EQUAL_UINT32(10, steps[1]);
}

/**
 * @brief Twenty nines would wrap a 32-bit number round to something short. The step reads as the
 * longest one instead, and the step after it is untouched.
 */
void test_goal_vibe_pattern_parse_holds_a_long_run_of_digits_to_the_longest_step(void)
{
    uint32_t steps[GOAL_VIBE_PATTERN_MAX];

    int result = goal_vibe_pattern_parse("99999999999999999999,200", steps, GOAL_VIBE_PATTERN_MAX);

    TEST_ASSERT_EQUAL_INT(2, result);
    TEST_ASSERT_EQUAL_UINT32(10000, steps[0]);
    TEST_ASSERT_EQUAL_UINT32(200, steps[1]);
}

/** @brief Steps past the buffer's room are dropped, and nothing is written past its end. */
void test_goal_vibe_pattern_parse_drops_steps_past_the_cap(void)
{
    uint32_t steps[GOAL_VIBE_PATTERN_MAX + 1];
    steps[GOAL_VIBE_PATTERN_MAX] = UNTOUCHED;
    const char *text = "11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,"
                       "31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52";

    int result = goal_vibe_pattern_parse(text, steps, GOAL_VIBE_PATTERN_MAX);

    TEST_ASSERT_EQUAL_INT(GOAL_VIBE_PATTERN_MAX, result);
    TEST_ASSERT_EQUAL_UINT32(50, steps[GOAL_VIBE_PATTERN_MAX - 1]);
    TEST_ASSERT_EQUAL_HEX32(UNTOUCHED, steps[GOAL_VIBE_PATTERN_MAX]);
}

/** @brief A list with no numbers plays nothing rather than a buzz of whatever the buffer held. */
void test_goal_vibe_pattern_parse_finds_nothing_in_a_list_without_numbers(void)
{
    uint32_t steps[GOAL_VIBE_PATTERN_MAX];

    int result = goal_vibe_pattern_parse("on, off, on", steps, GOAL_VIBE_PATTERN_MAX);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief A face with no Custom pattern setting reads NULL, which plays nothing. */
void test_goal_vibe_pattern_parse_finds_nothing_in_null(void)
{
    uint32_t steps[GOAL_VIBE_PATTERN_MAX];

    int result = goal_vibe_pattern_parse(NULL, steps, GOAL_VIBE_PATTERN_MAX);

    TEST_ASSERT_EQUAL_INT(0, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_goal_vibe_pattern_kind_reads_no_pick_as_none);
    RUN_TEST(test_goal_vibe_pattern_kind_reads_each_pick);
    RUN_TEST(test_goal_vibe_pattern_parse_takes_any_separator);
    RUN_TEST(test_goal_vibe_pattern_parse_raises_a_short_step);
    RUN_TEST(test_goal_vibe_pattern_parse_holds_a_long_run_of_digits_to_the_longest_step);
    RUN_TEST(test_goal_vibe_pattern_parse_drops_steps_past_the_cap);
    RUN_TEST(test_goal_vibe_pattern_parse_finds_nothing_in_a_list_without_numbers);
    RUN_TEST(test_goal_vibe_pattern_parse_finds_nothing_in_null);

    return UNITY_END();
}
