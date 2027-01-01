/**
 * @file ring_letter.c
 * @brief Reads a packed letter outline and works out how much of each pixel it covers.
 *
 * @ingroup lib_core
 */
#include "ui/ring_letter.h"

#include <string.h>

/// each pixel is split into this many points each way to find how much of it a letter covers
#define SAMPLES 4

/// how far apart those points are
#define SAMPLE_STEP (RING_SUB / SAMPLES)

/// the shift right that takes steps to whole points, rounding down below zero too
#define SAMPLE_SHIFT 2

_Static_assert(1 << RING_SUB_SHIFT == RING_SUB, "RING_SUB_SHIFT has to match RING_SUB");
_Static_assert(1 << SAMPLE_SHIFT == SAMPLE_STEP, "SAMPLE_SHIFT has to match SAMPLE_STEP");

/// the most times a row can cross one letter's outlines. @ crosses the most, and takes 8
#define CROSSINGS_MAX 16

bool ring_letter_read(const uint8_t *block, size_t length, RingLetter *out)
{
    *out = (RingLetter){0};
    if (length < 2 || length < (size_t)2 + block[1])
    {
        return false;
    }

    RingLetter letter = {.advance = block[0], .outlines = block[1], .counts = block + 2};
    letter.points = letter.counts + letter.outlines;
    for (int outline = 0; outline < letter.outlines; outline++)
    {
        letter.total += letter.counts[outline];
    }

    if (length < (size_t)2 + letter.outlines + (size_t)letter.total * 2)
    {
        return false;
    }

    *out = letter;
    return true;
}

void ring_letter_place(const RingLetter *letter, RingSpot spot, RingPoint *placed)
{
    const int32_t whole = RING_TURN_ONE / 256 * RING_LETTER_UNITS;

    for (int index = 0; index < letter->total; index++)
    {
        // from the middle of the letter, in half units so an odd width keeps its middle
        int right = (letter->points[index * 2] - RING_LETTER_ORIGIN_X) * 2 - letter->advance;
        int up = (letter->points[index * 2 + 1] - RING_LETTER_ORIGIN_Y) * 2 - spot.cap;
        int32_t dx = right * spot.size * RING_SUB / 2;
        int32_t dy = up * spot.size * RING_SUB / 2;

        placed[index] = (RingPoint){
            .x = (int16_t)(spot.x + (-spot.up_y / 16 * (dx / 16) + spot.up_x / 16 * (dy / 16)) / whole),
            .y = (int16_t)(spot.y + (spot.up_x / 16 * (dx / 16) + spot.up_y / 16 * (dy / 16)) / whole),
        };
    }
}

size_t ring_cover_stride(int width)
{
    return ((size_t)width + 3) / 4;
}

int ring_cover_at(const RingCover *picture, int column, int row)
{
    const uint8_t *cover = picture->cover + (size_t)row * ring_cover_stride(picture->w);

    return (cover[column / 4] >> (column % 4 * 2)) & 3;
}

/**
 * @brief Finds where one line across the screen crosses a letter's outlines, from left to right.
 *
 * @param letter The letter.
 * @param placed Its points on the screen.
 * @param y The line.
 * @param crossings Filled with each crossing's x.
 * @return How many there are.
 */
static int find_crossings(const RingLetter *letter, const RingPoint *placed, int y, int16_t crossings[CROSSINGS_MAX])
{
    int found = 0;
    int first = 0;

    for (int outline = 0; outline < letter->outlines; outline++)
    {
        int count = letter->counts[outline];

        for (int index = 0; index < count && found < CROSSINGS_MAX; index++)
        {
            RingPoint from = placed[first + index];
            RingPoint to = placed[first + (index + 1) % count];

            if ((from.y <= y) == (to.y <= y))
            {
                continue;
            }

            int x = from.x + (y - from.y) * (to.x - from.x) / (to.y - from.y);
            int at = found++;

            for (; at > 0 && crossings[at - 1] > x; at--)
            {
                crossings[at] = crossings[at - 1];
            }

            crossings[at] = (int16_t)x;
        }

        first += count;
    }

    return found;
}

/** @brief Counts how many of one row's sample points the letter covers, a column at a time. */
static void count_row(const RingCover *picture, const RingLetter *letter, const RingPoint *placed, int row, uint8_t *hits)
{
    int left = picture->x * RING_SUB + SAMPLE_STEP / 2;

    memset(hits, 0, (size_t)picture->w);
    for (int sample = 0; sample < SAMPLES; sample++)
    {
        int16_t crossings[CROSSINGS_MAX];
        int y = (picture->y + row) * RING_SUB + sample * SAMPLE_STEP + SAMPLE_STEP / 2;
        int found = find_crossings(letter, placed, y, crossings);

        for (int pair = 0; pair + 1 < found; pair += 2)
        {
            int from = -((left - crossings[pair]) >> SAMPLE_SHIFT);
            int to = -((left - crossings[pair + 1]) >> SAMPLE_SHIFT);

            from = from < 0 ? 0 : from;
            to = to > picture->w * SAMPLES ? picture->w * SAMPLES : to;

            for (int point = from; point < to; point++)
            {
                hits[point / SAMPLES]++;
            }
        }
    }
}

void ring_letter_cover(RingCover *picture, const RingLetter *letter, const RingPoint *placed, bool bold, uint8_t *hits)
{
    const int points = SAMPLES * SAMPLES;
    int top = INT16_MAX;
    int bottom = INT16_MIN;

    for (int index = 0; index < letter->total; index++)
    {
        top = placed[index].y < top ? placed[index].y : top;
        bottom = placed[index].y > bottom ? placed[index].y : bottom;
    }

    int first_row = (top >> RING_SUB_SHIFT) - picture->y;
    int last_row = (bottom >> RING_SUB_SHIFT) - picture->y;
    first_row = first_row < 0 ? 0 : first_row;
    last_row = last_row >= picture->h ? picture->h - 1 : last_row;

    for (int row = first_row; row <= last_row; row++)
    {
        uint8_t *cover = picture->cover + (size_t)row * ring_cover_stride(picture->w);

        count_row(picture, letter, placed, row, hits);
        for (int column = 0; column < picture->w; column++)
        {
            int level = (hits[column] * (bold ? 4 : 3) + points / 2) / points;
            int shift = column % 4 * 2;

            level = level > 3 ? 3 : level;
            if (level > ((cover[column / 4] >> shift) & 3))
            {
                cover[column / 4] = (uint8_t)((cover[column / 4] & ~(3 << shift)) | (level << shift));
            }
        }
    }
}
