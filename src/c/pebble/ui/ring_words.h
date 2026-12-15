/**
 * @file ring_words.h
 * @brief Words that bend around the middle of the screen, such as a label along a round watch's edge.
 *
 * The SDK only draws text level, so these come from a font's letter outlines, packed into a raw
 * resource by `paf gen <face> ring-letters`. Each word is worked out once into a small picture of how
 * much of each pixel it covers, and kept until its text, font, or place changes, so most repaints only
 * copy it to the screen.
 *
 * The caller owns each word, one RingWord for each place on the screen that shows one.
 *
 * @ingroup lib_ui
 */
#pragma once
#include <pebble.h>

/**
 * @addtogroup lib_ui
 * @{
 */

/// The longest word with its NUL. Anything past it is cut off
#define RING_TEXT_MAX 40

/** @brief Where a word sits. */
typedef struct
{
    int16_t degrees;  ///< the middle of the word, clockwise from three o'clock
    int16_t radius;   ///< from the middle of the screen to the middle of its capitals, in tenths of a pixel
    uint8_t size;     ///< its font size
    bool bold;        ///< darkens partly covered pixels, for a font whose strokes are under a pixel wide
} RingPlace;

/** @brief A word and the picture of what it last drew. Start it zeroed, and only this file reads inside. */
typedef struct
{
    char text[RING_TEXT_MAX]; ///< what the picture says
    uint32_t letters;         ///< the resource it came from
    RingPlace place;          ///< where it was made for
    GRect box;                ///< the pixels it covers, on the screen
    uint8_t *cover;           ///< how covered each one is, or NULL for nothing to draw
    int16_t units;            ///< the text's width, in the outlines' units
    bool made;                ///< whether cover is for this text and place, whole or not
    uint8_t wait;             ///< paints until a word short of some letters is tried again
} RingWord;

/**
 * @brief Draws a word along its curve. In the lower half of the screen its feet point outward, so it
 * never reads upside down.
 *
 * It draws straight onto the screen, so it is not cut to the layer calling it.
 *
 * @param ctx The graphics context.
 * @param word The word.
 * @param letters The resource `paf gen <face> ring-letters` packed for the font.
 * @param text What it says, in capitals. A character past Z is left out.
 * @param place Where it goes.
 * @param ink Its colour, blended at the edges with whatever is under it.
 */
void ring_word_draw(GContext *ctx, RingWord *word, uint32_t letters, const char *text, RingPlace place, GColor ink);

/**
 * @brief How long a text is along its curve, for a caller picking a size that fits or drawing a block
 * behind it.
 *
 * The answer is kept with the word once it is drawn, so asking again for the same text reads nothing.
 *
 * @param word The word the text is for.
 * @param letters The font's resource.
 * @param text What it says.
 * @param size The font size.
 * @return The length in pixels, rounded up.
 */
int ring_word_length(const RingWord *word, uint32_t letters, const char *text, int size);

/**
 * @brief Frees a word's picture, for a change of layout and for closing the face.
 *
 * @param word The word, which draws again as new afterwards.
 */
void ring_word_free(RingWord *word);

/** @} */
