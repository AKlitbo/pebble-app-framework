/**
 * @file wire_gbitmap.h
 * @brief Builds a GBitmap from a bitmap the phone sent, such as now playing art or a reading's icon.
 *
 * @ingroup lib_ui
 */
#pragma once
#include <pebble.h>

#include "wire/wire_bitmap.h"

/**
 * @addtogroup lib_ui
 * @{
 */

/**
 * @brief Builds a GBitmap from a bitmap read off the wire.
 *
 * The palette always holds all WIRE_BITMAP_PALETTE_SIZE entries a 4-bit pixel can name, with the ones
 * the phone left out see-through, so a stray index draws nothing rather than reading past the colours.
 * The GBitmap frees its palette when it is destroyed.
 *
 * @param bitmap The bitmap, checked by wire_bitmap_read.
 * @return The GBitmap, or NULL when the heap has no room for it.
 */
GBitmap *wire_gbitmap_create(const WireBitmap *bitmap);

/** @} */
