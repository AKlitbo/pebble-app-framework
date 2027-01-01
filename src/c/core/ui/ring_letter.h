/**
 * @file ring_letter.h
 * @brief Reads a packed letter outline and works out how much of each pixel it covers.
 *
 * ring_words.h bends a word around the screen's edge by putting each letter's outline in place and
 * filling it here, since the watch's own fonts only sit level. The outlines come from
 * tools/ring-letters/generate-ring-letters.ts, which has the same numbers as this file.
 *
 * Places on the screen are in 1/16ths of a pixel, so a letter keeps its shape at any turn.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

#define RING_SUB 16           ///< a pixel is this many steps across
#define RING_SUB_SHIFT 4      ///< the shift right that takes steps to whole pixels, rounding down below zero too
#define RING_TURN_ONE 0xFFFF  ///< one whole in a direction, the same as the SDK's TRIG_MAX_RATIO
#define RING_LETTER_FIRST ' ' ///< the first character a resource holds
#define RING_LETTER_LAST 'Z'  ///< the last one, so a word is in capitals
#define RING_LETTER_UNITS 200 ///< lengths in an outline are this many to the font's size
#define RING_LETTER_ORIGIN_X 20 ///< added to every x, so one left of the letter's start fits a byte
#define RING_LETTER_ORIGIN_Y 50 ///< added to every y, so one under the line does too

/** @brief A place on the screen, in 1/16ths of a pixel. */
typedef struct
{
    int16_t x; ///< across
    int16_t y; ///< down
} RingPoint;

/** @brief Where a letter goes on the screen, and which way is up for it. */
typedef struct
{
    int x;        ///< the middle of the letter across, in 1/16ths of a pixel
    int y;        ///< the middle of its capitals down, in 1/16ths of a pixel
    int32_t up_x; ///< which way its top points across, where RING_TURN_ONE is all of it
    int32_t up_y; ///< which way its top points down, so below zero for a level letter
    int size;     ///< the font size, in pixels
    int cap;      ///< the capitals' height, in the outlines' units
} RingSpot;

/** @brief One letter's outlines, pointing into the bytes they were read from. */
typedef struct
{
    uint8_t advance;       ///< how far it moves the next letter along
    uint8_t outlines;      ///< how many outlines it has
    const uint8_t *counts; ///< how many points are in each
    const uint8_t *points; ///< the points, x then y
    int total;             ///< how many points in all
} RingLetter;

/** @brief A picture of how much of each pixel is covered, 0 to 3, four pixels to a byte. */
typedef struct
{
    int16_t x;      ///< its left edge on the screen, in whole pixels
    int16_t y;      ///< its top edge
    int16_t w;      ///< its width
    int16_t h;      ///< its height
    uint8_t *cover; ///< the levels, ring_cover_stride bytes a row
} RingCover;

/**
 * @brief Reads a letter's outlines out of its bytes.
 *
 * @param block The letter's bytes, which have to outlive the letter.
 * @param length How many there are.
 * @param out Filled in with the letter.
 * @return False when the bytes run out before the points do, and the letter is not to be drawn.
 */
bool ring_letter_read(const uint8_t *block, size_t length, RingLetter *out);

/**
 * @brief Puts a letter's points on the screen, turned to stand the way the spot says.
 *
 * @param letter The letter.
 * @param spot Where it goes.
 * @param placed Filled with the points, one for each of the letter's.
 */
void ring_letter_place(const RingLetter *letter, RingSpot spot, RingPoint *placed);

/**
 * @brief How many bytes a row of a picture takes.
 *
 * @param width The picture's width in pixels.
 * @return The bytes.
 */
size_t ring_cover_stride(int width);

/**
 * @brief How covered one pixel is.
 *
 * @param picture The picture.
 * @param column The pixel, from the picture's left.
 * @param row The pixel, from its top.
 * @return 0 for none of it to 3 for all of it.
 */
int ring_cover_at(const RingCover *picture, int column, int row);

/**
 * @brief Adds a letter to a picture. A pixel two letters touch keeps whichever covers more of it.
 *
 * @param picture The picture. Anything of the letter outside it is left off.
 * @param letter The letter.
 * @param placed Its points on the screen, one for each of the letter's, in order.
 * @param bold Counts a partly covered pixel for more, which keeps thin strokes from fading.
 * @param hits A byte for each column of the picture, used as it goes.
 */
void ring_letter_cover(RingCover *picture, const RingLetter *letter, const RingPoint *placed, bool bold, uint8_t *hits);

/** @} */
