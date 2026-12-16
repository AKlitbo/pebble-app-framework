/**
 * @file icon_pack.spec.c
 * @brief Specs for finding one icon in a pack.
 *
 * The plugin that writes a pack and this reader each hold the layout on their own, so the reading is
 * pinned against bytes written out by hand. The watch copies the pixels straight into a picture, so an
 * entry that points past the pack has to be turned away before it does.
 */
#include "ui/icon_pack.h"
#include "unity.h"

void setUp(void)
{
}

void tearDown(void)
{
}

/** @brief The layout the plugin writes. A swapped pair of bytes would draw another icon's pixels. */
void test_read_finds_the_size_and_the_start(void)
{
    const uint8_t entry[] = {17, 16, 0x21, 0x01};
    PackedIcon icon;

    bool result = icon_pack_read(entry, 1000, &icon);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT(17, icon.width);
    TEST_ASSERT_EQUAL_INT(16, icon.height);
    TEST_ASSERT_EQUAL_INT(289, icon.start);
}

/** @brief A row starts on a new byte, so 17 pixels take five bytes. Four would shear every row after the first. */
void test_read_rounds_a_row_up_to_whole_bytes(void)
{
    const uint8_t entry[] = {17, 16, 0, 0};
    PackedIcon icon;

    bool result = icon_pack_read(entry, 1000, &icon);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT(5, icon.row);
}

/** @brief The last icon ends exactly where the pack does, so it must not be turned away. */
void test_read_takes_an_icon_ending_at_the_packs_end(void)
{
    const uint8_t entry[] = {4, 10, 5, 0};
    PackedIcon icon;

    bool result = icon_pack_read(entry, 15, &icon);

    TEST_ASSERT_TRUE(result);
}

/** @brief A pack cut short would leave the bottom of the icon as whatever was in memory. */
void test_read_refuses_pixels_past_the_end(void)
{
    const uint8_t entry[] = {4, 10, 5, 0};
    PackedIcon icon;

    bool result = icon_pack_read(entry, 14, &icon);

    TEST_ASSERT_FALSE(result);
}

/** @brief An entry of zeros is not an icon, and a picture with no size cannot be made. */
void test_read_refuses_an_empty_icon(void)
{
    const uint8_t entry[] = {0, 0, 5, 0};
    PackedIcon icon;

    bool result = icon_pack_read(entry, 1000, &icon);

    TEST_ASSERT_FALSE(result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_read_finds_the_size_and_the_start);
    RUN_TEST(test_read_rounds_a_row_up_to_whole_bytes);
    RUN_TEST(test_read_takes_an_icon_ending_at_the_packs_end);
    RUN_TEST(test_read_refuses_pixels_past_the_end);
    RUN_TEST(test_read_refuses_an_empty_icon);
    return UNITY_END();
}
