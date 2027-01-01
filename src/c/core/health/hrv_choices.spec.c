/**
 * @file hrv_choices.spec.c
 * @brief Host tests for the HRV settings tables.
 *
 * hrv-rows.spec.ts checks every table against the page's, entry by entry and in order, so the lookups
 * need no copy of that here. What is left to pin is the fallback that keeps a damaged index from
 * reading past a table, and that each pick lands in its own field of the health store's rules.
 */
#include "unity.h"

#include "health/hrv_choices.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief A damaged index past the end gives the first limit rather than whatever sits after the table. */
void test_hrv_choice_still_mg_falls_back_to_the_first_limit_past_the_end(void)
{
    int result = hrv_choice_still_mg(HRV_STILL_CHOICES);

    TEST_ASSERT_EQUAL_INT(30, result);
}

/**
 * @brief Each pick turns into its own limit, and the fields that hang on the placed panels stay off.
 *
 * Two of the limits are step and gap counts of the same size, so a pick read into the other's field
 * would still look like a real number on the tuning panel.
 */
void test_hrv_config_from_puts_each_pick_in_its_own_field(void)
{
    HrvSettings picks = {.count = HRV_COUNT_STILL, .still = 2, .walk = 0, .settle = 4};

    HrvConfig result = hrv_config_from(picks);

    TEST_ASSERT_EQUAL_UINT16(50, result.still_mg);
    TEST_ASSERT_EQUAL_UINT16(5, result.walk_steps);
    TEST_ASSERT_EQUAL_UINT16(12, result.settle_gaps);
    TEST_ASSERT_EQUAL_INT(HRV_COUNT_STILL, result.count);
    TEST_ASSERT_EQUAL_UINT16(0, result.period_sec);
    TEST_ASSERT_FALSE(result.keep_all);
    TEST_ASSERT_FALSE(result.live_redraw);
    TEST_ASSERT_EQUAL_UINT32(0, result.persist_key);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_hrv_choice_still_mg_falls_back_to_the_first_limit_past_the_end);
    RUN_TEST(test_hrv_config_from_puts_each_pick_in_its_own_field);
    return UNITY_END();
}
