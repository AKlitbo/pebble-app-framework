/**
 * @file pixel_runs.spec.c
 * @brief Host tests for the runs a held screen picture is kept in.
 *
 * A slip here smears the held picture for as long as it is put back, or writes past the copy into the
 * heap. Worth pinning are the byte layout, a count that matches what is written, since the copy is
 * allocated from it, a stretch longer than one run holds, which the round screen's widest rows have, and
 * the step from one row's runs to the next.
 */
#include "unity.h"

#include "ui/pixel_runs.h"

#include <string.h>

/// a byte nothing here packs, so a write past the end shows
#define UNTOUCHED 0xEE

void setUp(void) {}
void tearDown(void) {}

/** @brief The layout itself, written out by hand, so a swap of the length and the colour paints garbage. */
void test_pixel_runs_pack_writes_a_length_then_a_colour(void)
{
    const uint8_t row[] = {7, 7, 7, 9};
    const uint8_t expected[] = {3, 7, 1, 9};
    uint8_t runs[4];

    size_t result = pixel_runs_pack(row, sizeof(row), runs);

    TEST_ASSERT_EQUAL_UINT(4, result);
    TEST_ASSERT_EQUAL_HEX8_ARRAY(expected, runs, sizeof(expected));
}

/**
 * @brief A row with no two pixels alike takes two bytes a pixel, and the count has to say so.
 *
 * The copy is allocated from the count, so a count under what is written runs over the heap. The byte
 * just past the count is marked, so a single byte written past it shows.
 */
void test_pixel_runs_pack_fits_a_row_of_all_different_pixels_in_its_count(void)
{
    const uint8_t row[] = {1, 2, 1, 2, 1, 2};
    uint8_t runs[13];
    memset(runs, UNTOUCHED, sizeof(runs));
    size_t count = pixel_runs_pack(row, sizeof(row), NULL);

    size_t result = pixel_runs_pack(row, sizeof(row), runs);

    TEST_ASSERT_EQUAL_UINT(12, count);
    TEST_ASSERT_EQUAL_UINT(count, result);
    TEST_ASSERT_EQUAL_HEX8(UNTOUCHED, runs[12]);
}

/** @brief A flat sky across the round screen is 260 pixels, more than a run's length byte can say. */
void test_pixel_runs_pack_splits_a_stretch_past_one_run(void)
{
    uint8_t row[260];
    const uint8_t expected[] = {255, 5, 5, 5};
    uint8_t runs[4];
    memset(row, 5, sizeof(row));

    size_t result = pixel_runs_pack(row, sizeof(row), runs);

    TEST_ASSERT_EQUAL_UINT(4, result);
    TEST_ASSERT_EQUAL_HEX8_ARRAY(expected, runs, sizeof(expected));
}

/** @brief A long stretch comes back whole and stops at the row's end, or the pixel after it is painted over. */
void test_pixel_runs_unpack_puts_back_a_stretch_past_one_run(void)
{
    uint8_t row[260];
    uint8_t back[261];
    uint8_t runs[4];
    memset(row, 5, sizeof(row));
    memset(back, UNTOUCHED, sizeof(back));
    pixel_runs_pack(row, sizeof(row), runs);

    pixel_runs_unpack(runs, back, sizeof(row));

    TEST_ASSERT_EQUAL_HEX8_ARRAY(row, back, sizeof(row));
    TEST_ASSERT_EQUAL_HEX8(UNTOUCHED, back[260]);
}

/** @brief A row of mixed colours comes back exactly, or whatever is drawn over it lands on a picture that has shifted. */
void test_pixel_runs_unpack_puts_back_a_mixed_row(void)
{
    const uint8_t row[] = {3, 3, 8, 8, 8, 8, 1, 3, 3, 3};
    uint8_t back[sizeof(row)];
    uint8_t runs[2 * sizeof(row)];
    pixel_runs_pack(row, sizeof(row), runs);

    pixel_runs_unpack(runs, back, sizeof(row));

    TEST_ASSERT_EQUAL_HEX8_ARRAY(row, back, sizeof(row));
}

/**
 * @brief A row's runs end at its last pixel, even when that pixel's colour carries on into the next row.
 *
 * Rows share one block of runs, so a run that crossed into the next row would shift every row below it.
 */
void test_pixel_runs_unpack_stops_at_the_end_of_its_row(void)
{
    const uint8_t top[] = {4, 4, 6};
    const uint8_t bottom[] = {6, 6, 8};
    uint8_t back[3];
    uint8_t runs[12];
    size_t used = pixel_runs_pack(top, sizeof(top), runs);
    pixel_runs_pack(bottom, sizeof(bottom), runs + used);

    const uint8_t *result = pixel_runs_unpack(runs, back, sizeof(top));

    TEST_ASSERT_EQUAL_PTR(runs + 4, result);
    TEST_ASSERT_EQUAL_HEX8_ARRAY(top, back, sizeof(top));
}

/**
 * @brief The next row comes back from where the last one's unpack stopped.
 *
 * The watch puts the rows back one after another from that pointer, so a pointer a byte off scrambles every
 * row after the first.
 */
void test_pixel_runs_unpack_puts_back_the_next_row_from_where_the_last_stopped(void)
{
    const uint8_t top[] = {4, 4, 6};
    const uint8_t bottom[] = {6, 6, 8};
    uint8_t back[3];
    uint8_t runs[12];
    size_t used = pixel_runs_pack(top, sizeof(top), runs);
    pixel_runs_pack(bottom, sizeof(bottom), runs + used);
    const uint8_t *next = pixel_runs_unpack(runs, back, sizeof(top));

    pixel_runs_unpack(next, back, sizeof(bottom));

    TEST_ASSERT_EQUAL_HEX8_ARRAY(bottom, back, sizeof(bottom));
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_pixel_runs_pack_writes_a_length_then_a_colour);
    RUN_TEST(test_pixel_runs_pack_fits_a_row_of_all_different_pixels_in_its_count);
    RUN_TEST(test_pixel_runs_pack_splits_a_stretch_past_one_run);
    RUN_TEST(test_pixel_runs_unpack_puts_back_a_stretch_past_one_run);
    RUN_TEST(test_pixel_runs_unpack_puts_back_a_mixed_row);
    RUN_TEST(test_pixel_runs_unpack_stops_at_the_end_of_its_row);
    RUN_TEST(test_pixel_runs_unpack_puts_back_the_next_row_from_where_the_last_stopped);
    return UNITY_END();
}
