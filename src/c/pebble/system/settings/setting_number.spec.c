/**
 * @file setting_number.spec.c
 * @brief Host tests for what a toggle or a choice stores for the number the phone sent.
 *
 * The settings page sends every field on each save, so a number the field cannot take arrives on a
 * watch that is working fine. What is worth pinning is which of those keep the wearer's setting and
 * which put it back on the default, since the two kinds of field answer a negative number differently.
 */
#include "unity.h"

#include "system/settings/setting_number.h"

void setUp(void) {}
void tearDown(void) {}

static const SettingField s_choice = { .type = SETTING_ENUM_U8, .enum_count = 4, .default_num = 2 };
static const SettingField s_toggle = { .type = SETTING_BOOL, .default_num = 1 };

/** @brief A choice the field offers is stored, its last one included, or the wearer's pick never takes. */
void test_number_byte_takes_an_offered_choice(void)
{
    uint8_t result = setting_number_byte(&s_choice, 3, 1);

    TEST_ASSERT_EQUAL_UINT8(3, result);
}

/** @brief An empty select keeps the wearer's choice. Reading it as 0 would switch them to the first one. */
void test_number_byte_keeps_a_choice_when_no_number_came(void)
{
    uint8_t result = setting_number_byte(&s_choice, SETTING_NUMBER_NONE, 1);

    TEST_ASSERT_EQUAL_UINT8(1, result);
}

/**
 * @brief A choice this build does not offer goes back to the default, on either side of the range.
 *
 * Stored as it is, it would index past the end of whatever table the face draws the choice from.
 */
void test_number_byte_resets_a_choice_out_of_range(void)
{
    uint8_t above = setting_number_byte(&s_choice, 4, 1);
    uint8_t below = setting_number_byte(&s_choice, -2, 1);

    TEST_ASSERT_EQUAL_UINT8(2, above);
    TEST_ASSERT_EQUAL_UINT8(2, below);
}

/** @brief A toggle is on for 1 alone and off for any other number, so it never holds a byte past 1. */
void test_number_byte_reads_a_toggle_as_on_for_one_alone(void)
{
    uint8_t on = setting_number_byte(&s_toggle, 1, 0);
    uint8_t off = setting_number_byte(&s_toggle, 2, 1);

    TEST_ASSERT_EQUAL_UINT8(1, on);
    TEST_ASSERT_EQUAL_UINT8(0, off);
}

/** @brief A toggle keeps what it held for any negative number, since the phone sends none for one. */
void test_number_byte_keeps_a_toggle_for_a_negative_number(void)
{
    uint8_t result = setting_number_byte(&s_toggle, -2, 0);

    TEST_ASSERT_EQUAL_UINT8(0, result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_number_byte_takes_an_offered_choice);
    RUN_TEST(test_number_byte_keeps_a_choice_when_no_number_came);
    RUN_TEST(test_number_byte_resets_a_choice_out_of_range);
    RUN_TEST(test_number_byte_reads_a_toggle_as_on_for_one_alone);
    RUN_TEST(test_number_byte_keeps_a_toggle_for_a_negative_number);

    return UNITY_END();
}
