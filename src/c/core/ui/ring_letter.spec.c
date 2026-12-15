/**
 * @file ring_letter.spec.c
 * @brief Specs for reading a packed letter and filling it.
 *
 * The packer and this reader each hold the byte layout on their own, so the reading is pinned against
 * bytes written out by hand. The filling decides which pixels of a word are dark, where a slip shows as
 * a filled in O or a letter with a bite out of it, so a hole, a half covered pixel, and a letter hanging
 * off the picture each have a case.
 */
#include "ui/ring_letter.h"
#include "unity.h"

#include <string.h>

#define PX(pixels) ((pixels) * RING_SUB)

static uint8_t s_cover[64];
static uint8_t s_hits[32];
static RingCover s_picture;

void setUp(void)
{
    memset(s_cover, 0, sizeof(s_cover));
    s_picture = (RingCover){.x = 0, .y = 0, .w = 8, .h = 8, .cover = s_cover};
}

void tearDown(void)
{
}

/** @brief The layout the packer writes. A shift of one byte would draw every letter as a scribble. */
void test_read_finds_the_points_after_the_counts(void)
{
    const uint8_t block[] = {108, 2, 3, 1, 10, 11, 12, 13, 14, 15, 16, 17};
    RingLetter letter;

    bool result = ring_letter_read(block, sizeof(block), &letter);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT(108, letter.advance);
    TEST_ASSERT_EQUAL_INT(4, letter.total);
    TEST_ASSERT_EQUAL_INT(10, letter.points[0]);
    TEST_ASSERT_EQUAL_INT(17, letter.points[7]);
}

/** @brief A space has no outlines, and it still has to move the next letter along. */
void test_read_keeps_the_width_of_a_space(void)
{
    const uint8_t block[] = {108, 0};
    RingLetter letter;

    bool result = ring_letter_read(block, sizeof(block), &letter);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT(108, letter.advance);
    TEST_ASSERT_EQUAL_INT(0, letter.total);
}

/** @brief A letter cut short is refused, rather than its points read from whatever follows it. */
void test_read_refuses_points_past_the_end(void)
{
    const uint8_t block[] = {108, 1, 3, 10, 11, 12, 13};
    RingLetter letter;

    bool result = ring_letter_read(block, sizeof(block), &letter);

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_INT(0, letter.total);
}

/** @brief The inside of an O stays empty. Filling it would turn every O, A, and R into a blot. */
void test_cover_leaves_a_hole_empty(void)
{
    const uint8_t block[] = {0, 2, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
    const RingPoint placed[] = {
        {PX(1), PX(1)}, {PX(7), PX(1)}, {PX(7), PX(7)}, {PX(1), PX(7)},
        {PX(3), PX(3)}, {PX(5), PX(3)}, {PX(5), PX(5)}, {PX(3), PX(5)},
    };
    RingLetter letter;
    ring_letter_read(block, sizeof(block), &letter);

    ring_letter_cover(&s_picture, &letter, placed, false, s_hits);

    TEST_ASSERT_EQUAL_INT(0, ring_cover_at(&s_picture, 0, 4));
    TEST_ASSERT_EQUAL_INT(3, ring_cover_at(&s_picture, 1, 4));
    TEST_ASSERT_EQUAL_INT(0, ring_cover_at(&s_picture, 4, 4));
    TEST_ASSERT_EQUAL_INT(3, ring_cover_at(&s_picture, 6, 4));
}

/** @brief Bold takes a pixel half under a stroke up to two levels of three, or thin letters fade into their block. */
void test_cover_counts_a_half_pixel_for_more_in_bold(void)
{
    const uint8_t block[] = {0, 1, 4, 0, 0, 0, 0, 0, 0, 0, 0};
    const RingPoint placed[] = {{PX(2), PX(0)}, {PX(2) + 12, PX(0)}, {PX(2) + 12, PX(8)}, {PX(2), PX(8)}};
    RingLetter letter;
    ring_letter_read(block, sizeof(block), &letter);
    uint8_t bold_cover[16] = {0};
    RingCover bold = {.x = 0, .y = 0, .w = 8, .h = 8, .cover = bold_cover};

    ring_letter_cover(&s_picture, &letter, placed, false, s_hits);
    ring_letter_cover(&bold, &letter, placed, true, s_hits);

    TEST_ASSERT_EQUAL_INT(2, ring_cover_at(&s_picture, 2, 3));
    TEST_ASSERT_EQUAL_INT(3, ring_cover_at(&bold, 2, 3));
}

/** @brief A letter past the picture's edge is cut off there. Writing on would run over the heap. */
void test_cover_stays_inside_the_picture(void)
{
    const uint8_t block[] = {0, 1, 4, 0, 0, 0, 0, 0, 0, 0, 0};
    const RingPoint placed[] = {{PX(-4), PX(-4)}, {PX(12), PX(-4)}, {PX(12), PX(12)}, {PX(-4), PX(12)}};
    RingLetter letter;
    ring_letter_read(block, sizeof(block), &letter);

    ring_letter_cover(&s_picture, &letter, placed, false, s_hits);

    TEST_ASSERT_EQUAL_INT(3, ring_cover_at(&s_picture, 0, 0));
    TEST_ASSERT_EQUAL_INT(3, ring_cover_at(&s_picture, 7, 7));
    TEST_ASSERT_EACH_EQUAL_UINT8(0, s_cover + 16, sizeof(s_cover) - 16);
    TEST_ASSERT_EACH_EQUAL_UINT8(0, s_hits + 8, sizeof(s_hits) - 8);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_read_finds_the_points_after_the_counts);
    RUN_TEST(test_read_keeps_the_width_of_a_space);
    RUN_TEST(test_read_refuses_points_past_the_end);
    RUN_TEST(test_cover_leaves_a_hole_empty);
    RUN_TEST(test_cover_counts_a_half_pixel_for_more_in_bold);
    RUN_TEST(test_cover_stays_inside_the_picture);
    return UNITY_END();
}
