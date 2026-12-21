/**
 * @file paint_area.h
 * @brief Works out which slots have to be drawn again when some of them change, for a face that
 * paints only what changed.
 *
 * Painting a slot again starts by filling its area with the background, which also wipes any part
 * of another slot under or over that area. So every slot that touches a wiped area is drawn again
 * too, in the order they stack, and the drawing is cut to one box around what changed.
 *
 * The rects here are plain numbers, since this file cannot see `GRect`.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

/**
 * @brief An area of the screen. One with no width or no height is empty.
 */
typedef struct
{
    int16_t x; ///< The left edge
    int16_t y; ///< The top edge
    int16_t w; ///< The width
    int16_t h; ///< The height
} PaintArea;

/**
 * @brief Whether an area covers nothing.
 *
 * @param area The area.
 * @return true when it has no width or no height.
 */
bool paint_area_empty(PaintArea area);

/**
 * @brief The smallest area holding both. An empty one adds nothing.
 *
 * @param first One area.
 * @param second The other.
 * @return The area around the two.
 */
PaintArea paint_area_around(PaintArea first, PaintArea second);

/**
 * @brief Works out what to wipe and draw for the slots that changed.
 *
 * @param frames Where each slot sits, empty for one that has no layer.
 * @param changed What changed in each slot, empty for a slot that did not change.
 * @param[out] wipe What to fill with the background before drawing, a slot each. A slot left empty
 * here is not touched, so it is not drawn.
 * @param count How many slots all three hold.
 * @return The box all the drawing is cut to, or an empty one when nothing changed.
 */
PaintArea paint_area_spread(const PaintArea *frames, const PaintArea *changed, PaintArea *wipe, uint8_t count);

/** @} */
