/**
 * @file wire_bitmap.spec.c
 * @brief Host tests for the shared bitmap reader's caps.
 *
 * The length checks and the row copy are pinned through now playing art in music_art.spec.c. What is
 * worth pinning here is that each caller's own caps hold, since a reading's icon is allocated at a
 * much smaller size than art, and a bitmap past it would not fit.
 */
#include "unity.h"

#include "wire/wire_bitmap.h"

void setUp(void) {}
void tearDown(void) {}

// a 3 by 2 picture in two colours, so each row takes two bytes and the last nibble is padding
static const uint8_t BITMAP_3X2[] = {3, 2, 2, 0xC0, 0xFF, 0x01, 0x00, 0x10, 0x10};

/** @brief A bitmap inside both caps reads. */
void test_wire_bitmap_reads_inside_the_caps(void)
{
    WireBitmap bitmap;

    bool result = wire_bitmap_read(BITMAP_3X2, sizeof(BITMAP_3X2), 3, 2, &bitmap);

    TEST_ASSERT_TRUE(result);
}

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

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_wire_bitmap_reads_inside_the_caps);
    RUN_TEST(test_wire_bitmap_refuses_a_side_past_the_cap);
    RUN_TEST(test_wire_bitmap_refuses_colours_past_the_cap);
    return UNITY_END();
}
