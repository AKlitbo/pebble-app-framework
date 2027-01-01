/**
 * @file hrv_choices.spec.c
 * @brief Host tests for the HRV settings tables.
 *
 * hrv-rows.spec.ts checks every table against the page's, entry by entry and in order, so the lookups
 * need no copy of that here. What is left to pin is the fallback that keeps a damaged index from
 * reading past a table.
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

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_hrv_choice_still_mg_falls_back_to_the_first_limit_past_the_end);
    return UNITY_END();
}
