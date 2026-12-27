/**
 * @file wire_bitmap.spec.c
 * @brief Host tests for the shared bitmap reader's caps.
 *
 * The length checks are pinned through now playing art in music_art.spec.c. What is worth pinning
 * here is that each caller's own caps hold, since a reading's icon is allocated at a much smaller size
 * than art, and a bitmap past it would not fit. The row copy is pinned too, since a bitmap can pad its
 * rows wider than the picture's.
 */
#include "unity.h"

#include <string.h>

#include "wire/wire_bitmap.h"

void setUp(void) {}
void tearDown(void) {}

// a 3 by 2 picture in two colours, so each row takes two bytes and the last nibble is padding
static const uint8_t BITMAP_3X2[] = {3, 2, 2, 0xC0, 0xFF, 0x01, 0x00, 0x10, 0x10};

/** @brief A side past the caller's cap is refused, so a small icon slot never takes a wide bitmap. */
void test_wire_bitmap_refuses_a_side_past_the_cap(void)
{
    WireBitmap bitmap;

    bool result = wire_bitmap_read(BITMAP_3X2, sizeof(BITMAP_3X2), 2, 16, &bitmap);

    TEST_ASSERT_FALSE(result);
}

/** @brief More colours than the caller takes are refused, so its palette never comes up short. */
void test_wire_bitmap_refuses_colours_past_the_cap(void)
{
    WireBitmap bitmap;

    bool result = wire_bitmap_read(BITMAP_3X2, sizeof(BITMAP_3X2), 16, 1, &bitmap);

    TEST_ASSERT_FALSE(result);
}

/** @brief Each row lands at the start of the bitmap's own row, so a wider stride leaves the padding alone. */
void test_wire_bitmap_copies_rows_to_the_bitmap_stride(void)
{
    WireBitmap picture;
    bool read = wire_bitmap_read(BITMAP_3X2, sizeof(BITMAP_3X2), 3, 2, &picture);
    uint8_t bitmap[8];
    memset(bitmap, 0xEE, sizeof(bitmap));

    wire_bitmap_copy_rows(&picture, bitmap, 4);

    const uint8_t expected[8] = {0x01, 0x00, 0xEE, 0xEE, 0x10, 0x10, 0xEE, 0xEE};
    TEST_ASSERT_TRUE(read);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(expected, bitmap, sizeof(expected));
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_wire_bitmap_refuses_a_side_past_the_cap);
    RUN_TEST(test_wire_bitmap_refuses_colours_past_the_cap);
    RUN_TEST(test_wire_bitmap_copies_rows_to_the_bitmap_stride);
    return UNITY_END();
}
