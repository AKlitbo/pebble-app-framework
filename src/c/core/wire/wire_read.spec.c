/**
 * @file wire_read.spec.c
 * @brief Host tests for reading the values the phone packs into a message.
 *
 * This is the width table, and it is the densest patch of trouble in the codebase: three separate
 * findings landed in it, twice over, because the same fourteen lines were written out in two files
 * and only one copy ever got fixed. The bug each time was reading four bytes off a value that only
 * had one, and picking up whatever was packed behind it.
 *
 * So the widths are pinned at the signs they can read, and so is the refusal of a width no sender may use. The
 * buffers below carry a marker behind the value on purpose: a reader that overruns lands on it,
 * which is exactly what the watch would do to the next value along.
 *
 * The digits reader is how every toggle and choice from the settings page takes a number sent as
 * text. What is worth pinning there is what it turns away, since a value it takes wrongly
 * moves the wearer's setting and one it drops leaves the setting as it was.
 */
#include "unity.h"

#include "wire/wire_read.h"

void setUp(void) {}
void tearDown(void) {}

// a value followed by bytes that are not part of it. a reader that takes more than the width says
// picks these up, the same way it would pick up the next value in a real message
#define TRAILING 0xAA, 0xBB, 0xCC, 0xDD

/**
 * @brief One byte read signed, so 0xFF is -1 and not 255, with rubbish behind it that must not be read.
 *
 * This is the exact shape of the finding: a temperature of 23 sent as a single byte. Take four
 * bytes and the answer is millions, which the display then clamps to something almost plausible.
 */
void test_one_byte_signed_reads_negative(void)
{
    const uint8_t bytes[] = { 0xFF, TRAILING };

    int32_t result = wire_int_or(true, 1, bytes, 0);

    TEST_ASSERT_EQUAL_INT32(-1, result);
}

/** @brief The same byte unsigned is 255, which is the only thing the signedness decides here. */
void test_one_byte_unsigned_reads_the_top_of_the_range(void)
{
    const uint8_t bytes[] = { 0xFF, TRAILING };

    int32_t result = wire_int_or(false, 1, bytes, 0);

    TEST_ASSERT_EQUAL_INT32(255, result);
}

/** @brief Two bytes signed, low first, with rubbish behind that must not be read. */
void test_two_bytes_signed_stops_at_two_bytes(void)
{
    const uint8_t bytes[] = { 0x83, 0xFF, TRAILING };  // -125

    int32_t result = wire_int_or(true, 2, bytes, 0);

    TEST_ASSERT_EQUAL_INT32(-125, result);
}

/**
 * @brief Two bytes unsigned must land on 0 to 65535 and not go negative at the top.
 *
 * The pair is read signed and the sign taken back off, so this is the case that catches the
 * taking-off going missing.
 */
void test_two_bytes_unsigned_does_not_go_negative(void)
{
    const uint8_t bytes[] = { 0xFF, 0xFF, TRAILING };

    int32_t result = wire_int_or(false, 2, bytes, 0);

    TEST_ASSERT_EQUAL_INT32(65535, result);
}

/** @brief Four bytes signed is the everyday case and fills the whole width. */
void test_four_bytes_signed(void)
{
    const uint8_t bytes[] = { 0x9C, 0xFF, 0xFF, 0xFF };  // -100

    int32_t result = wire_int_or(true, 4, bytes, 0);

    TEST_ASSERT_EQUAL_INT32(-100, result);
}

/**
 * @brief A width no sender may use is refused rather than guessed at.
 *
 * Three bytes is not a width the phone can send. Reading it anyway means picking a size, and every
 * size is wrong, so the caller keeps what it had instead.
 */
void test_an_odd_width_is_refused(void)
{
    const uint8_t bytes[] = { 1, 2, 3, TRAILING };

    int32_t result = wire_int_or(true, 3, bytes, -999);

    TEST_ASSERT_EQUAL_INT32(-999, result);
}

/** @brief No value means the fallback, so a caller may pass one straight through. */
void test_no_value_is_refused(void)
{
    int32_t result = wire_int_or(true, 4, NULL, -999);

    TEST_ASSERT_EQUAL_INT32(-999, result);
}

/** @brief A terminated string is safe to read, the case everything else is measured against. */
void test_a_terminated_string_is_readable(void)
{
    const char s[] = "SUNNY";

    bool result = wire_cstring_terminated(s, sizeof(s));  // 6, terminator included

    TEST_ASSERT_TRUE(result);
}

/** @brief The terminator has to be the last byte and not merely somewhere about. */
void test_a_terminator_past_the_length_is_refused(void)
{
    const char s[] = { 'S', 'U', 'N', '\0' };

    bool result = wire_cstring_terminated(s, 3);  // the length stops before the terminator

    TEST_ASSERT_FALSE(result);
}

/** @brief A length of zero carries nothing, terminator included, so there is nothing to read. */
void test_an_empty_string_is_refused(void)
{
    const char s[] = "";

    bool result = wire_cstring_terminated(s, 0);

    TEST_ASSERT_FALSE(result);
}

/** @brief A string of nothing but a terminator is a real empty string and is readable. */
void test_a_string_of_just_a_terminator_is_readable(void)
{
    const char s[] = "";

    bool result = wire_cstring_terminated(s, 1);

    TEST_ASSERT_TRUE(result);
}

/**
 * @brief A select's value of "0" is the first choice and not the fallback.
 *
 * The first option on a page is a real choice. Read as the fallback, picking it would leave the
 * setting on whatever it held before.
 */
void test_digits_zero_reads_as_zero(void)
{
    int32_t result = wire_digits_or("0", -1);

    TEST_ASSERT_EQUAL_INT32(0, result);
}

/** @brief The biggest number an int32_t holds still reads as itself. */
void test_digits_reads_up_to_the_largest_int32(void)
{
    int32_t result = wire_digits_or("2147483647", -1);

    TEST_ASSERT_EQUAL_INT32(INT32_MAX, result);
}

/**
 * @brief One past the biggest int32_t reads as INT32_MAX rather than wrapping round or falling back.
 *
 * Wrapped, a long run of digits could land on a small number and move the setting to a choice
 * nobody picked. As the fallback it would leave the setting as it was, where "300" resets it. Held
 * at the top, it lands past the end of every list and resets the same way, however long the run is.
 */
void test_digits_past_the_largest_int32_holds_at_the_top(void)
{
    int32_t one_past = wire_digits_or("2147483648", -1);
    int32_t long_run = wire_digits_or("99999999999999999999", -1);

    TEST_ASSERT_EQUAL_INT32(INT32_MAX, one_past);
    TEST_ASSERT_EQUAL_INT32(INT32_MAX, long_run);
}

/** @brief A letter after a long run of digits still turns the text away, so holding at the top stops nothing early. */
void test_digits_a_long_run_with_a_letter_is_refused(void)
{
    int32_t result = wire_digits_or("99999999999999999999x", -1);

    TEST_ASSERT_EQUAL_INT32(-1, result);
}

/** @brief An empty select sends empty text, which is no choice at all, so the setting stays as it was. */
void test_digits_empty_text_is_refused(void)
{
    int32_t result = wire_digits_or("", -1);

    TEST_ASSERT_EQUAL_INT32(-1, result);
}

/** @brief No text means the fallback, so a caller can pass a failed string read straight through. */
void test_digits_no_text_is_refused(void)
{
    int32_t result = wire_digits_or(NULL, -1);

    TEST_ASSERT_EQUAL_INT32(-1, result);
}

/**
 * @brief Only digits count, so text with anything else in it gives the fallback.
 *
 * Read as 3, a page sending "3a" would switch the watch to the fourth theme, or whatever else sits
 * fourth on that list, when nobody picked it.
 */
void test_digits_text_with_anything_else_is_refused(void)
{
    static const char *const texts[] = {"3a", "openmeteo", "-1", "+3", " 3", "3 "};

    for (size_t i = 0; i < sizeof(texts) / sizeof(texts[0]); i++)
    {
        int32_t result = wire_digits_or(texts[i], -99);

        TEST_ASSERT_EQUAL_INT32_MESSAGE(-99, result, texts[i]);
    }
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_one_byte_signed_reads_negative);
    RUN_TEST(test_one_byte_unsigned_reads_the_top_of_the_range);
    RUN_TEST(test_two_bytes_signed_stops_at_two_bytes);
    RUN_TEST(test_two_bytes_unsigned_does_not_go_negative);
    RUN_TEST(test_four_bytes_signed);
    RUN_TEST(test_an_odd_width_is_refused);
    RUN_TEST(test_no_value_is_refused);
    RUN_TEST(test_a_terminated_string_is_readable);
    RUN_TEST(test_a_terminator_past_the_length_is_refused);
    RUN_TEST(test_an_empty_string_is_refused);
    RUN_TEST(test_a_string_of_just_a_terminator_is_readable);
    RUN_TEST(test_digits_zero_reads_as_zero);
    RUN_TEST(test_digits_reads_up_to_the_largest_int32);
    RUN_TEST(test_digits_past_the_largest_int32_holds_at_the_top);
    RUN_TEST(test_digits_a_long_run_with_a_letter_is_refused);
    RUN_TEST(test_digits_empty_text_is_refused);
    RUN_TEST(test_digits_no_text_is_refused);
    RUN_TEST(test_digits_text_with_anything_else_is_refused);

    return UNITY_END();
}
