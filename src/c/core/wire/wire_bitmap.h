/**
 * @file wire_bitmap.h
 * @brief A bitmap as the phone packs it, and the reader that checks it against caps the caller gives.
 *
 * The phone sends a bitmap as [width][height][colours], then the palette, one GColor8 byte per
 * colour, then the pixels as the watch's own 4-bit colour-table bitmap holds them. Two pixels go to a
 * byte with the even x in the high nibble, and each row is padded to `(width + 1) / 2` bytes. A width
 * or a height of 0 means none. The bytes come off a phone, so every part of the header is checked,
 * and a run whose length does not match its header is refused whole.
 *
 * Now playing art and a plugin reading's icon both come this way, each with its own caps. The packer
 * on the other side is `packBitmap` in ts/pkjs/wire.ts, and the two have to agree exactly.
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

/// The bytes in front of the palette: the width, the height, and how many colours follow
#define WIRE_BITMAP_HEADER 3

/// The palette entries a 4-bit pixel can name, so a palette built at this size covers any stray index
#define WIRE_BITMAP_PALETTE_SIZE 16

/**
 * @brief A bitmap read off the wire. It points into the bytes it was read from, so it lives only as
 * long as they do.
 */
typedef struct
{
    uint8_t width;          ///< Width in pixels, 1 to the caller's side cap
    uint8_t height;         ///< Height in pixels, 1 to the caller's side cap
    uint8_t colours;        ///< How many palette entries follow, 1 to the caller's colour cap
    const uint8_t *palette; ///< One GColor8 byte for each colour
    const uint8_t *pixels;  ///< The rows, each row_bytes long
    uint16_t row_bytes;     ///< Bytes in one row of pixels, (width + 1) / 2
} WireBitmap;

/**
 * @brief Reads a bitmap off the wire.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param side_max The widest and tallest the caller takes, in pixels.
 * @param colours_max The most palette entries the caller takes, no more than WIRE_BITMAP_PALETTE_SIZE.
 * @param[out] out Receives the bitmap. Untouched unless this returns true.
 * @return True for a bitmap the watch can draw. False for none, and for a run that is short, long,
 *   or past either cap.
 */
bool wire_bitmap_read(const uint8_t *buf, uint16_t len, uint8_t side_max, uint8_t colours_max, WireBitmap *out);

/**
 * @brief Copies the bitmap's rows into a GBitmap's own rows.
 *
 * A GBitmap can pad each row past what the wire rows need, so each row goes to its own start.
 *
 * @param bitmap The bitmap read off the wire.
 * @param[out] dst The GBitmap's first row.
 * @param dst_row_bytes How far apart the GBitmap's rows sit, at least bitmap->row_bytes.
 */
void wire_bitmap_copy_rows(const WireBitmap *bitmap, uint8_t *dst, uint16_t dst_row_bytes);

/** @} */
