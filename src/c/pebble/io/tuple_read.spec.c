/**
 * @file tuple_read.spec.c
 * @brief Host tests for reading a whole number out of a tuple, whichever way the phone sent it.
 *
 * A face's choices reach the watch either as text or as an int. Clay and the settings page store a
 * select as text, so a choice arrives as "0", and a page default can be a plain number. The watch
 * has to read all of them the same, or a choice saved one way lands on another entry than the same
 * choice saved the other way. What is worth pinning is that text, a one-byte int, and a four-byte
 * int agree, and that text which is not a number, or which runs past its own length, gives the
 * fallback rather than a guess. How the digits are read is pinned in wire_read.spec.c.
 */
#include "unity.h"

#include "io/tuple_read.h"

#include "pack_le.h"

#include <stddef.h>
#include <string.h>

/** Any key, since the reading never looks at it. */
#define KEY 10042

/** A fallback no value in these tests reads as, so landing on it is always the fallback. */
#define FALLBACK 5

static uint8_t s_bytes[64];  ///< the message the tuple is laid out in

/** Lays a tuple out as the SDK hands one over: its key, type, and length, then the bytes. */
static const Tuple *tuple_of(TupleType type, const void *value, uint16_t length)
{
    Tuple *tuple = (Tuple *)s_bytes;
    tuple->key = KEY;
    tuple->type = type;
    tuple->length = length;
    memcpy(s_bytes + offsetof(Tuple, value), value, length);
    return tuple;
}

/** A select's value as Clay sends it, the text and its end. */
static const Tuple *text(const char *value)
{
    return tuple_of(TUPLE_CSTRING, value, (uint16_t)(strlen(value) + 1));
}

/** A small number as a toggle or a page default can send it, in one byte. */
static const Tuple *byte(uint8_t value)
{
    return tuple_of(TUPLE_UINT, &value, 1);
}

/** A number as a page default can send it, in four bytes. */
static const Tuple *int32(int32_t value)
{
    uint8_t bytes[4];
    put_i32_le(bytes, 0, value);
    return tuple_of(TUPLE_INT, bytes, 4);
}

void setUp(void)
{
    memset(s_bytes, 0, sizeof(s_bytes));
}

void tearDown(void) {}

/**
 * @brief The first choice reads as 0 whether it came as "0", a byte, or an int, so a select saved as
 * text and a page default saved as a number land on the same entry.
 */
void test_number_or_reads_zero_the_same_every_way(void)
{
    int32_t from_text = tuple_number_or(text("0"), FALLBACK);
    int32_t from_byte = tuple_number_or(byte(0), FALLBACK);
    int32_t from_int = tuple_number_or(int32(0), FALLBACK);

    TEST_ASSERT_EQUAL_INT32(0, from_text);
    TEST_ASSERT_EQUAL_INT32(0, from_byte);
    TEST_ASSERT_EQUAL_INT32(0, from_int);
}

/** @brief A choice past the first reads as itself every way too, not only the 0 an empty read would give. */
void test_number_or_reads_forty_two_the_same_every_way(void)
{
    int32_t from_text = tuple_number_or(text("42"), FALLBACK);
    int32_t from_byte = tuple_number_or(byte(42), FALLBACK);
    int32_t from_int = tuple_number_or(int32(42), FALLBACK);

    TEST_ASSERT_EQUAL_INT32(42, from_text);
    TEST_ASSERT_EQUAL_INT32(42, from_byte);
    TEST_ASSERT_EQUAL_INT32(42, from_int);
}

/** @brief A select saved before it had a value sends empty text, which keeps the fallback rather than reading as 0. */
void test_number_or_gives_the_fallback_for_empty_text(void)
{
    int32_t result = tuple_number_or(text(""), FALLBACK);

    TEST_ASSERT_EQUAL_INT32(FALLBACK, result);
}

/** @brief Text that is not a number keeps the fallback, so a stray word never picks the first choice. */
void test_number_or_gives_the_fallback_for_text_that_is_not_a_number(void)
{
    int32_t result = tuple_number_or(text("on"), FALLBACK);

    TEST_ASSERT_EQUAL_INT32(FALLBACK, result);
}

/** @brief Text with no end inside its own length keeps the fallback, rather than reading on past the tuple. */
void test_number_or_gives_the_fallback_for_text_with_no_end(void)
{
    const Tuple *tuple = tuple_of(TUPLE_CSTRING, "42", 2);

    int32_t result = tuple_number_or(tuple, FALLBACK);

    TEST_ASSERT_EQUAL_INT32(FALLBACK, result);
}

/** @brief A key the save left out keeps the fallback, so the setting stays as it was. */
void test_number_or_gives_the_fallback_for_a_missing_key(void)
{
    int32_t result = tuple_number_or(NULL, FALLBACK);

    TEST_ASSERT_EQUAL_INT32(FALLBACK, result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_number_or_reads_zero_the_same_every_way);
    RUN_TEST(test_number_or_reads_forty_two_the_same_every_way);
    RUN_TEST(test_number_or_gives_the_fallback_for_empty_text);
    RUN_TEST(test_number_or_gives_the_fallback_for_text_that_is_not_a_number);
    RUN_TEST(test_number_or_gives_the_fallback_for_text_with_no_end);
    RUN_TEST(test_number_or_gives_the_fallback_for_a_missing_key);
    return UNITY_END();
}
