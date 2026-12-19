/**
 * @file beats.spec.c
 * @brief Host tests for the pure .beats clock math.
 *
 * The .beats readout splits the day into 1000 equal parts off Biel time. If the
 * division or the day wrap drifts the whole clock reads the wrong number all day,
 * so the boundaries are what these tests pin down.
 */
#include "unity.h"

#include "clock/beats.h"

#include <stddef.h>

void setUp(void) {}
void tearDown(void) {}

/** @brief If the last beat rounded up the display would flash a phantom 1000 before midnight. */
void test_beats_last_millisecond_of_day_is_999(void)
{
    int result = beats_from_ms(MS_PER_DAY - 1);

    TEST_ASSERT_EQUAL_INT(999, result);
}

/** @brief A missing day wrap would push .beats past 999 and freeze the clock after midnight. */
void test_beats_wraps_at_day_boundary(void)
{
    int result = beats_from_ms(MS_PER_DAY);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief One full beat in must read 1, else every beat lands one place early or late. */
void test_beats_one_beat_in_is_one(void)
{
    int result = beats_from_ms(MS_PER_BEAT);

    TEST_ASSERT_EQUAL_INT(1, result);
}

/**
 * @brief A negative offset (clock not set yet) must clamp to 0 rather than read garbage.
 *
 * A little over a beat below zero reads -1 without the clamp. A few milliseconds below would round
 * to 0 either way and prove nothing.
 */
void test_beats_negative_clamps_to_zero(void)
{
    int result = beats_from_ms(-90000);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief Right on a boundary the next flip is a whole beat away, never 0, or a timer fires forever. */
void test_ms_until_next_beat_on_boundary_is_full_beat(void)
{
    uint32_t result = ms_until_next_beat(0);

    TEST_ASSERT_EQUAL_UINT32((uint32_t)MS_PER_BEAT, result);
}

/** @brief One ms before a flip must return 1 so the timer fires right on the boundary. */
void test_ms_until_next_beat_one_before_flip_is_one(void)
{
    uint32_t result = ms_until_next_beat(MS_PER_BEAT - 1);

    TEST_ASSERT_EQUAL_UINT32(1, result);
}

/** @brief BMT is an hour ahead, so UTC midnight is already an hour into the BMT day. */
void test_ms_from_hms_offsets_by_an_hour(void)
{
    int32_t result = beats_ms_from_hms(0, 0, 0, 0);

    TEST_ASSERT_EQUAL_INT32(3600 * 1000, result);
}

/**
 * @brief The BMT day turns over at 23:00 UTC, and the maths has to turn over with it.
 *
 * The one boundary in the function. An hour before midnight UTC is midnight in Biel, so this must
 * read zero rather than running on to 24 hours worth of ms. Without the wrap the .beats readout
 * spends the last hour of every day counting past 999.
 */
void test_ms_from_hms_wraps_at_the_bmt_day_turn(void)
{
    int32_t result = beats_ms_from_hms(23, 0, 0, 0);

    TEST_ASSERT_EQUAL_INT32(0, result);
}

/**
 * @brief The last millisecond of the BMT day must fit, which is what keeps this in an int32.
 *
 * 22:59:59.999 UTC is the top of the BMT day at 86,399,999 ms. The whole readout is int32 maths on
 * the strength of that number staying under 86.4 million, and dropping to 64 bit division to hold
 * a bigger one would cost the image hundreds of bytes it does not have.
 */
void test_ms_from_hms_at_the_top_of_the_day_still_fits(void)
{
    int32_t result = beats_ms_from_hms(22, 59, 59, 999);

    TEST_ASSERT_EQUAL_INT32(86399999, result);
}

/** @brief Without this the face never arms the .beats ticker and the date line sits stale. */
void test_has_token_spots_a_beats_date_format(void)
{
    bool result = beats_has_token("%m%d." BEATS_TOKEN);

    TEST_ASSERT_TRUE(result);
}

/** @brief Settings can hand back NULL before the store is seeded, and that must not crash. */
void test_has_token_handles_null(void)
{
    bool result = beats_has_token(NULL);

    TEST_ASSERT_FALSE(result);
}

/** @brief A low reading keeps its padding, else the date line changes width as the day turns. */
void test_expand_pads_a_low_reading_to_three_digits(void)
{
    char text[16] = "0618." BEATS_TOKEN;

    beats_expand_token(text, 7);

    TEST_ASSERT_EQUAL_STRING("0618.007", text);
}

/** @brief Text either side of the token has to survive, since the date is built around it. */
void test_expand_leaves_the_rest_of_the_string_alone(void)
{
    char text[24] = "SOL " BEATS_TOKEN " MARK";

    beats_expand_token(text, 500);

    TEST_ASSERT_EQUAL_STRING("SOL 500 MARK", text);
}

/** @brief A token cut short at the end of the string is not a token, so it is left as it is rather than read past. */
void test_expand_leaves_a_token_cut_short_at_the_end(void)
{
    char text[16] = "0618.{B";

    beats_expand_token(text, 672);

    TEST_ASSERT_EQUAL_STRING("0618.{B", text);
    TEST_ASSERT_FALSE(beats_has_token(text));
}

/** @brief A partial token right before a real one must not hide it, or a raw {B} would show on screen. */
void test_expand_finds_a_token_right_after_a_partial_one(void)
{
    char text[16] = "{B" BEATS_TOKEN;

    beats_expand_token(text, 672);

    TEST_ASSERT_EQUAL_STRING("{B672", text);
}

/** @brief Every token gets filled, or a format using two would show a stray brace on screen. */
void test_expand_fills_every_token(void)
{
    char text[16] = BEATS_TOKEN "-" BEATS_TOKEN;

    beats_expand_token(text, 123);

    TEST_ASSERT_EQUAL_STRING("123-123", text);
}

/**
 * @brief A reading outside 0 to 999 is clamped, so the swap stays three characters wide.
 *
 * A four digit number written into a three character token would run over whatever follows it, and a
 * negative one would write a minus sign into the date.
 */
void test_expand_clamps_a_reading_outside_the_day(void)
{
    char high[16] = "X" BEATS_TOKEN "Y";
    char low[16] = "X" BEATS_TOKEN "Y";

    beats_expand_token(high, 1500);
    beats_expand_token(low, -5);

    TEST_ASSERT_EQUAL_STRING("X999Y", high);
    TEST_ASSERT_EQUAL_STRING("X000Y", low);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_beats_last_millisecond_of_day_is_999);
    RUN_TEST(test_beats_wraps_at_day_boundary);
    RUN_TEST(test_beats_one_beat_in_is_one);
    RUN_TEST(test_beats_negative_clamps_to_zero);
    RUN_TEST(test_ms_until_next_beat_on_boundary_is_full_beat);
    RUN_TEST(test_ms_until_next_beat_one_before_flip_is_one);
    RUN_TEST(test_ms_from_hms_offsets_by_an_hour);
    RUN_TEST(test_ms_from_hms_wraps_at_the_bmt_day_turn);
    RUN_TEST(test_ms_from_hms_at_the_top_of_the_day_still_fits);

    RUN_TEST(test_has_token_spots_a_beats_date_format);
    RUN_TEST(test_has_token_handles_null);
    RUN_TEST(test_expand_pads_a_low_reading_to_three_digits);
    RUN_TEST(test_expand_leaves_the_rest_of_the_string_alone);
    RUN_TEST(test_expand_leaves_a_token_cut_short_at_the_end);
    RUN_TEST(test_expand_finds_a_token_right_after_a_partial_one);
    RUN_TEST(test_expand_fills_every_token);
    RUN_TEST(test_expand_clamps_a_reading_outside_the_day);

    return UNITY_END();
}
