/**
 * @file ring_words.c
 * @brief Words that bend around the middle of the screen. See ring_words.h.
 *
 * tools/ring-letters/generate-ring-letters.ts packs the outlines and says how the resource is laid out.
 *
 * @ingroup lib_ui
 */
#include "ui/ring_words.h"

#include "ui/ring_letter.h"

/// the resource opens with the capitals' height, and then where each character starts
#define STARTS_AT 1

/// how many paints a word short of some letters waits before it is tried again. that is about once an
/// animation, or ten minutes on a face that only repaints with the clock
#define RETRY_PAINTS 10

/// how many places along a word its box is worked out from
#define BOX_STEPS 8

/** @brief Where a character starts in the resource, and how long it is. */
static bool letter_range(ResHandle letters, char character, uint32_t *at, size_t *length)
{
    if (character < RING_LETTER_FIRST || character > RING_LETTER_LAST)
    {
        return false;
    }

    uint8_t starts[4] = {0};
    bool last = character == RING_LETTER_LAST;
    size_t wanted = last ? 2 : 4;
    if (resource_load_byte_range(letters, STARTS_AT + (character - RING_LETTER_FIRST) * 2, starts, wanted) != wanted)
    {
        return false;
    }

    size_t end = last ? resource_size(letters) : (size_t)(starts[2] | (starts[3] << 8));
    *at = starts[0] | (starts[1] << 8);
    *length = end > *at ? end - *at : 0;
    return *length > 0;
}

/** @brief How wide a character is, in the outlines' units, or 0 for one the resource doesn't hold. */
static int letter_width(ResHandle letters, char character)
{
    uint32_t at;
    size_t length;
    uint8_t width = 0;

    if (letter_range(letters, character, &at, &length))
    {
        resource_load_byte_range(letters, at, &width, 1);
    }

    return width;
}

/** @brief How wide a text is, in the outlines' units. */
static int text_units(ResHandle letters, const char *text)
{
    int width = 0;

    for (int index = 0; text[index] && index < RING_TEXT_MAX - 1; index++)
    {
        width += letter_width(letters, text[index]);
    }

    return width;
}

/** @brief A division that rounds down for a number below zero too. */
static int floor_div(int number, int by)
{
    return number >= 0 ? number / by : -((by - 1 - number) / by);
}

/**
 * @brief Puts a letter's points on the curve.
 *
 * @param letter The letter.
 * @param place The word's place.
 * @param cap The capitals' height, in the outlines' units.
 * @param along How far the letter's middle is from the word's, in 1/16ths of a pixel.
 * @param placed Filled with the points on the screen.
 */
static void place_letter(const RingLetter *letter, RingPlace place, int cap, int along, RingPoint *placed)
{
    int radius = place.radius * RING_SUB / 10;
    int32_t middle = DEG_TO_TRIGANGLE(place.degrees);

    // in the lower half a word runs the other way round, with its feet outward
    int way = sin_lookup(middle) > 0 ? -1 : 1;

    // a whole turn is TRIG_MAX_ANGLE, so a length along the curve over its radius is this much of one
    int32_t angle = middle + way * along * (TRIG_MAX_ANGLE * 100 / 628) / radius;
    int32_t up_x = way * cos_lookup(angle);
    int32_t up_y = way * sin_lookup(angle);
    int centre_x = PBL_DISPLAY_WIDTH * RING_SUB / 2 + cos_lookup(angle) * radius / TRIG_MAX_RATIO;
    int centre_y = PBL_DISPLAY_HEIGHT * RING_SUB / 2 + sin_lookup(angle) * radius / TRIG_MAX_RATIO;

    for (int index = 0; index < letter->total; index++)
    {
        // from the middle of the letter, in half units so an odd width keeps its middle
        int right = (letter->points[index * 2] - RING_LETTER_ORIGIN_X) * 2 - letter->advance;
        int up = (letter->points[index * 2 + 1] - RING_LETTER_ORIGIN_Y) * 2 - cap;
        int32_t dx = right * place.size * RING_SUB / 2;
        int32_t dy = up * place.size * RING_SUB / 2;
        int32_t whole = TRIG_MAX_RATIO / 256 * RING_LETTER_UNITS;

        placed[index] = (RingPoint){
            .x = (int16_t)(centre_x + (-up_y / 16 * (dx / 16) + up_x / 16 * (dy / 16)) / whole),
            .y = (int16_t)(centre_y + (up_x / 16 * (dx / 16) + up_y / 16 * (dy / 16)) / whole),
        };
    }
}

/**
 * @brief The box a word can't reach out of.
 *
 * @param place The word's place.
 * @param length Its length along the curve, in 1/16ths of a pixel.
 * @return The box, cut to the screen.
 */
static GRect word_box(RingPlace place, int length)
{
    int left = INT16_MAX;
    int top = INT16_MAX;
    int right = INT16_MIN;
    int bottom = INT16_MIN;
    int32_t middle = DEG_TO_TRIGANGLE(place.degrees);
    int32_t sweep = length * (TRIG_MAX_ANGLE * 100 / 628) / (place.radius * RING_SUB / 10);

    // a comma hangs down to six tenths of the size from the middle of the capitals, the furthest any letter goes
    int reach = place.size * RING_SUB * 6 / 10 + RING_SUB;

    for (int step = 0; step <= BOX_STEPS; step++)
    {
        int32_t angle = middle + sweep * step / BOX_STEPS - sweep / 2;

        for (int side = -1; side <= 1; side += 2)
        {
            int radius = place.radius * RING_SUB / 10 + side * reach;
            int x = PBL_DISPLAY_WIDTH * RING_SUB / 2 + cos_lookup(angle) * radius / TRIG_MAX_RATIO;
            int y = PBL_DISPLAY_HEIGHT * RING_SUB / 2 + sin_lookup(angle) * radius / TRIG_MAX_RATIO;

            left = x < left ? x : left;
            right = x > right ? x : right;
            top = y < top ? y : top;
            bottom = y > bottom ? y : bottom;
        }
    }

    GRect box = GRect(floor_div(left, RING_SUB) - 1, floor_div(top, RING_SUB) - 1, 0, 0);
    box.size = GSize(floor_div(right, RING_SUB) + 2 - box.origin.x, floor_div(bottom, RING_SUB) + 2 - box.origin.y);
    grect_clip(&box, &GRect(0, 0, PBL_DISPLAY_WIDTH, PBL_DISPLAY_HEIGHT));
    return box;
}

/**
 * @brief Loads one letter and adds it to a word's picture.
 *
 * @return False when the heap had no room for it. A character the resource doesn't hold, or one with
 * nothing to draw such as a space, is true.
 */
static bool add_letter(RingCover *picture, const RingWord *word, ResHandle letters, char character, int cap, int along,
                       uint8_t *hits)
{
    uint32_t at;
    size_t length;
    if (!letter_range(letters, character, &at, &length) || length <= 2)
    {
        return true;
    }

    uint8_t *block = malloc(length);
    if (!block)
    {
        return false;
    }

    RingLetter letter = {0};
    RingPoint *placed = NULL;
    if (resource_load_byte_range(letters, at, block, length) == length && ring_letter_read(block, length, &letter))
    {
        placed = malloc(sizeof(RingPoint) * letter.total);
    }
    if (placed)
    {
        place_letter(&letter, word->place, cap, along, placed);
        ring_letter_cover(picture, &letter, placed, word->place.bold, hits);
    }

    bool drawn = placed != NULL;
    free(placed);
    free(block);
    return drawn;
}

/**
 * @brief Works out a word's picture from its text and place.
 *
 * @param word The word, with its text, font, and place set and no picture.
 * @return False when the heap ran short, which can leave the picture missing or short of some letters.
 */
static bool make_word(RingWord *word)
{
    ResHandle letters = resource_get_handle(word->letters);
    uint8_t cap = 0;
    resource_load_byte_range(letters, 0, &cap, 1);
    word->units = (int16_t)text_units(letters, word->text);

    int size = word->place.size;
    int length = word->units * size * RING_SUB / RING_LETTER_UNITS;
    if (length == 0)
    {
        return true; // nothing in it the resource can draw
    }
    word->box = word_box(word->place, length);

    uint8_t *hits = malloc(word->box.size.w);
    word->cover = calloc(word->box.size.h, ring_cover_stride(word->box.size.w));
    if (!word->cover || !hits)
    {
        free(word->cover);
        free(hits);
        word->cover = NULL;
        return false;
    }

    RingCover picture = {.x = word->box.origin.x, .y = word->box.origin.y, .w = word->box.size.w, .h = word->box.size.h, .cover = word->cover};
    bool whole = true;
    int along = -length / 2;
    for (const char *next = word->text; *next; next++)
    {
        int width = letter_width(letters, *next) * size * RING_SUB / RING_LETTER_UNITS;
        whole = add_letter(&picture, word, letters, *next, cap, along + width / 2, hits) && whole;
        along += width;
    }

    free(hits);
    return whole;
}

/** @brief A colour with ink over a third, two thirds, or all of a pixel. */
static uint8_t inked(uint8_t under, int level, uint8_t ink)
{
    uint8_t out = 0xC0;

    for (int shift = 0; shift < 6; shift += 2)
    {
        out |= (uint8_t)((((under >> shift) & 3) * (3 - level) + ((ink >> shift) & 3) * level + 1) / 3 << shift);
    }

    return out;
}

/** @brief Whether two places are the same. Field by field, since the bytes between fields can hold anything. */
static bool same_place(RingPlace one, RingPlace other)
{
    return one.degrees == other.degrees && one.radius == other.radius && one.size == other.size && one.bold == other.bold;
}

/** @brief Whether a word last drew this text in this font. */
static bool same_text(const RingWord *word, uint32_t letters, const char *text)
{
    return word->made && word->letters == letters && strncmp(word->text, text, RING_TEXT_MAX - 1) == 0;
}

void ring_word_draw(GContext *ctx, RingWord *word, uint32_t letters, const char *text, RingPlace place, GColor ink)
{
    bool same = same_text(word, letters, text) && same_place(word->place, place);

    // a word the heap had no room for all of keeps what it has and is tried again now and then. trying on
    // every paint would read the letters again for each frame of an animation
    bool retry = same && word->wait > 0 && --word->wait == 0;

    if (!same || retry)
    {
        free(word->cover);
        word->cover = NULL;
        snprintf(word->text, sizeof(word->text), "%s", text);
        word->letters = letters;
        word->place = place;
        word->made = true;
        word->wait = make_word(word) ? 0 : RETRY_PAINTS;
    }

    GBitmap *screen = word->cover ? graphics_capture_frame_buffer(ctx) : NULL;
    if (!screen)
    {
        return;
    }

    RingCover picture = {.w = word->box.size.w, .h = word->box.size.h, .cover = word->cover};
    for (int row = 0; row < picture.h; row++)
    {
        GBitmapDataRowInfo info = gbitmap_get_data_row_info(screen, word->box.origin.y + row);

        for (int column = 0; column < picture.w; column++)
        {
            int level = ring_cover_at(&picture, column, row);
            int x = word->box.origin.x + column;

            if (level > 0 && x >= info.min_x && x <= info.max_x)
            {
                info.data[x] = inked(info.data[x], level, ink.argb);
            }
        }
    }

    graphics_release_frame_buffer(ctx, screen);
}

int ring_word_length(const RingWord *word, uint32_t letters, const char *text, int size)
{
    int units = same_text(word, letters, text) ? word->units : text_units(resource_get_handle(letters), text);

    return (units * size + RING_LETTER_UNITS - 1) / RING_LETTER_UNITS;
}

void ring_word_free(RingWord *word)
{
    free(word->cover);
    *word = (RingWord){0};
}
