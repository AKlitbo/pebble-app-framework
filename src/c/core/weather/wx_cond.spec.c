/**
 * @file wx_cond.spec.c
 * @brief Host tests for turning a condition token into its WxCond.
 *
 * A face indexes its own art by what this returns, so a wrong number draws the wrong sky and a
 * wrong unknown reads past the end of the face's table. What is worth pinning is the numbering the
 * forecast strips share, the night ending, and every token that is close to a real one but is not.
 */
#include "unity.h"

#include <stdbool.h>

#include "weather/wx_cond.h"

void setUp(void) {}
void tearDown(void) {}

/**
 * @brief Every token finds its own number, or a face shows one sky for another.
 *
 * The numbers are the forecast strips' codes, so a reorder draws the wrong sky in every column of a
 * watch built against the old list. The phone sends 255 for a sky it does not know.
 */
void test_wx_cond_parse_finds_every_token(void)
{
    static const char *const tokens[] = {
        "CLEAR", "PCLDY", "CLDY", "FOGGY", "DRZL", "FZDZ", "RAIN", "FZRN", "SNOW", "SHWR", "SNSH", "STRM",
    };

    TEST_ASSERT_EQUAL_INT(12, WX_COND_COUNT);
    TEST_ASSERT_EQUAL_INT(255, WX_COND_UNKNOWN);
    for (int i = 0; i < WX_COND_COUNT; i++)
    {
        WxCond result = wx_cond_parse(tokens[i], NULL);

        TEST_ASSERT_EQUAL_INT_MESSAGE(i, result, tokens[i]);
    }
}

/** @brief A night token is the same condition, with night set, so the face can pick its night art. */
void test_wx_cond_parse_reads_the_night_ending(void)
{
    bool night = false;

    WxCond result = wx_cond_parse("PCLDY_NIGHT", &night);

    TEST_ASSERT_EQUAL_INT(WX_COND_PCLDY, result);
    TEST_ASSERT_TRUE(night);
}

/** @brief A day token clears night, so a flag left over from the last parse never shows a moon by day. */
void test_wx_cond_parse_clears_night_for_a_day_token(void)
{
    bool night = true;

    WxCond result = wx_cond_parse("RAIN", &night);

    TEST_ASSERT_EQUAL_INT(WX_COND_RAIN, result);
    TEST_ASSERT_FALSE(night);
}

/**
 * @brief An empty token is unknown, so a face shows its not available art rather than a sky. The
 * store holds an empty token before the first reading.
 */
void test_wx_cond_parse_reads_an_empty_token_as_unknown(void)
{
    bool night = true;

    WxCond result = wx_cond_parse("", &night);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
    TEST_ASSERT_FALSE(night);
}

/** @brief No token at all is unknown rather than a read through a NULL pointer. */
void test_wx_cond_parse_reads_a_null_token_as_unknown(void)
{
    WxCond result = wx_cond_parse(NULL, NULL);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
}

/** @brief A token that only starts like a real one is unknown. A prefix match would read "RAINY" as rain. */
void test_wx_cond_parse_refuses_a_longer_token(void)
{
    WxCond result = wx_cond_parse("RAINY", NULL);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
}

/** @brief A token a real one starts with is unknown. A prefix match would read "CLD" as cloudy. */
void test_wx_cond_parse_refuses_a_shorter_token(void)
{
    WxCond result = wx_cond_parse("CLD", NULL);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
}

/** @brief The match minds case, the same as the icon lookup, so the art and the icon never disagree. */
void test_wx_cond_parse_minds_case(void)
{
    WxCond result = wx_cond_parse("rain", NULL);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
}

/**
 * @brief A token far longer than any row is unknown, and is never compared past the row's end. The
 * token comes off the phone, so its length is whatever the phone sent.
 */
void test_wx_cond_parse_refuses_a_long_token(void)
{
    bool night = true;

    WxCond result = wx_cond_parse("THUNDERSTORM_NIGHT", &night);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
    TEST_ASSERT_FALSE(night);
}

/** @brief The night ending on its own is no condition, since there is no day token in front of it. */
void test_wx_cond_parse_refuses_a_bare_night_ending(void)
{
    WxCond result = wx_cond_parse("_NIGHT", NULL);

    TEST_ASSERT_EQUAL_INT(WX_COND_UNKNOWN, result);
}

// the table a face builds, one row per condition named after it
#define NAME_ROW(name) [WX_COND_##name] = #name,

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_wx_cond_parse_finds_every_token);
    RUN_TEST(test_wx_cond_parse_reads_the_night_ending);
    RUN_TEST(test_wx_cond_parse_clears_night_for_a_day_token);
    RUN_TEST(test_wx_cond_parse_reads_an_empty_token_as_unknown);
    RUN_TEST(test_wx_cond_parse_reads_a_null_token_as_unknown);
    RUN_TEST(test_wx_cond_parse_refuses_a_longer_token);
    RUN_TEST(test_wx_cond_parse_refuses_a_shorter_token);
    RUN_TEST(test_wx_cond_parse_minds_case);
    RUN_TEST(test_wx_cond_parse_refuses_a_long_token);
    RUN_TEST(test_wx_cond_parse_refuses_a_bare_night_ending);

    return UNITY_END();
}
