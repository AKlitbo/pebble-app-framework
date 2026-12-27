/**
 * @file music_art.h
 * @brief Now playing art as the phone packs it, read with the shared bitmap reader at the art's caps.
 *
 * The phone sends the art as one run of bytes on `MUSIC_ARTWORK`, in the layout wire_bitmap.h sets
 * out. A width or a height of 0 means no art. The packer on the other side is ts/pkjs/wire.ts, and
 * the two have to agree exactly.
 *
 * @ingroup lib_core
 */
#pragma once

#include <stdbool.h>
#include <stdint.h>

// MUSIC_ART_SIDE_MAX and MUSIC_ART_COLOURS_MAX are generated from the phone's cap table, so the two
// sides cannot drift
#include "wire/wire_caps.g.h"
#include "wire/wire_bitmap.h"

/**
 * @addtogroup lib_core
 * @{
 */

/// The bytes in front of the palette: the width, the height, and how many colours follow
#define MUSIC_ART_HEADER WIRE_BITMAP_HEADER

/// Art read off the wire. It points into the bytes it was read from, so it lives only as long as they do
typedef WireBitmap MusicArt;

/**
 * @brief Reads art off the wire.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param[out] out Receives the art. Untouched unless this returns true.
 * @return True for art the watch can draw. False for no art, and for a run that is short, long, or
 *   past either cap, which the store clears to as well.
 */
bool music_art_read(const uint8_t *buf, uint16_t len, MusicArt *out);

/**
 * @brief Copies the art's rows into a bitmap's own rows.
 *
 * @param art The art read off the wire.
 * @param[out] dst The bitmap's first row.
 * @param dst_row_bytes How far apart the bitmap's rows sit, at least art->row_bytes.
 */
void music_art_copy_rows(const MusicArt *art, uint8_t *dst, uint16_t dst_row_bytes);

/** @} */
