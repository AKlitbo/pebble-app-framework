/**
 * @file layout_string.spec.c
 * @brief Host tests for reading a layout string.
 *
 * This decides whether an alternate layout is real, so both ways of getting it wrong show on the
 * watch. Say yes to an empty one and the face swaps to a blank screen at dusk. Say no to a good
 * one and the layout the user built never appears at all.
 *
 * The "0" marker is the case worth pinning hardest. A cleared grid is sent as that rather than
 * as an empty string, because an empty cstring is skipped on the way in and would never reach the
 * watch to clear anything.
 */
#include "unity.h"

#include "layout/layout_string.h"

void setUp(void) {}
void tearDown(void) {}

// as many module numbers as a face's catalogue might hold, which is all this needs to know
#define TYPES 40

/** @brief The marker a cleared grid is sent as reads as empty, or clearing one would never take. */
void test_the_cleared_marker_is_empty(void)
{
    bool result = layout_has_any_block("0", TYPES);

    TEST_ASSERT_FALSE(result);
}

/** @brief An unset layout on a fresh install is an empty string, and a corrupt blob can hand over NULL. Both are empty. */
void test_no_text_is_empty(void)
{
    bool empty = layout_has_any_block("", TYPES);
    bool missing = layout_has_any_block(NULL, TYPES);

    TEST_ASSERT_FALSE(empty);
    TEST_ASSERT_FALSE(missing);
}

/** @brief A module number the catalogue does not have is junk, not something to place. */
void test_a_module_past_the_catalog_does_not_count(void)
{
    bool result = layout_has_any_block("99,0,0,2,2", TYPES);

    TEST_ASSERT_FALSE(result);
}

/** @brief A good record after a junk one still counts, so one bad entry cannot hide the rest. */
void test_a_later_record_is_still_found(void)
{
    bool result = layout_has_any_block("99,0,0,2,2;3,1,0,2,1", TYPES);

    TEST_ASSERT_TRUE(result);
}

/** @brief Whatever a corrupt blob left behind reads as empty rather than running off the end. */
void test_junk_is_empty(void)
{
    bool result = layout_has_any_block(";;;,,,", TYPES);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief A number too big for an int is refused rather than wrapped onto a real module.
 *
 * 4294967298 wraps to 2 in 32-bit maths, so an overflowing parse turned a corrupt record into a
 * placed block and the face swapped to a layout that was never built.
 */
void test_a_module_number_too_big_does_not_count(void)
{
    bool result = layout_has_any_block("4294967298,0,0,2,2", TYPES);

    TEST_ASSERT_FALSE(result);
}

/** @brief A field reads as its number and the cursor stops on what follows, where there are no digits and a read gives 0. */
void test_parse_int_reads_a_field_and_stops_after_it(void)
{
    const char *cursor = "12,3";

    int field = layout_parse_int(&cursor);
    int no_digits = layout_parse_int(&cursor);

    TEST_ASSERT_EQUAL_INT(12, field);
    TEST_ASSERT_EQUAL_INT(0, no_digits);
    TEST_ASSERT_EQUAL_STRING(",3", cursor);
}

/** @brief The cap itself is still a number, so the check does not cut a real field short. */
void test_parse_int_keeps_the_biggest_field(void)
{
    const char *cursor = "9999";

    int result = layout_parse_int(&cursor);

    TEST_ASSERT_EQUAL_INT(LAYOUT_INT_MAX, result);
}

/**
 * @brief A number past the cap is -1, and every one of its digits is still skipped.
 *
 * Stopping partway would leave the rest of the digits to be read as the next field, so one bad
 * number would shift every field after it.
 */
void test_parse_int_refuses_a_number_past_the_cap_and_skips_it(void)
{
    const char *cursor = "99999999999,3";

    int result = layout_parse_int(&cursor);

    TEST_ASSERT_EQUAL_INT(-1, result);
    TEST_ASSERT_EQUAL_STRING(",3", cursor);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_the_cleared_marker_is_empty);
    RUN_TEST(test_no_text_is_empty);
    RUN_TEST(test_a_module_past_the_catalog_does_not_count);
    RUN_TEST(test_a_later_record_is_still_found);
    RUN_TEST(test_junk_is_empty);
    RUN_TEST(test_a_module_number_too_big_does_not_count);
    RUN_TEST(test_parse_int_reads_a_field_and_stops_after_it);
    RUN_TEST(test_parse_int_keeps_the_biggest_field);
    RUN_TEST(test_parse_int_refuses_a_number_past_the_cap_and_skips_it);
    return UNITY_END();
}
