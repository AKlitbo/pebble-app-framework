/**
 * @file text_case.spec.c
 * @brief Host tests for the in place ascii uppercase helper.
 *
 * It only shifts a through z, so the thing to guard is that everything else (capitals, digits,
 * and punctuation) is left exactly as it was.
 */
#include "unity.h"

#include "text/text_case.h"

void setUp(void) {}
void tearDown(void) {}

/** @brief Only lowercase letters move, or a label like "12:00" would get mangled. */
void test_text_to_upper_leaves_non_letters(void)
{
    char text[] = "MixedCase123!";

    text_to_upper(text);

    TEST_ASSERT_EQUAL_STRING("MIXEDCASE123!", text);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_text_to_upper_leaves_non_letters);

    return UNITY_END();
}
