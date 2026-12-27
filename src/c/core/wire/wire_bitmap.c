/**
 * @file wire_bitmap.c
 * @brief Checking a bitmap the phone sent, and laying its rows into a GBitmap.
 *
 * @ingroup lib_core
 */
#include "wire/wire_bitmap.h"

#include <string.h>

bool wire_bitmap_read(const uint8_t *buf, uint16_t len, uint8_t side_max, uint8_t colours_max, WireBitmap *out)
{
    if (!buf || !out || len < WIRE_BITMAP_HEADER)
    {
        return false;
    }

    uint8_t width = buf[0];
    uint8_t height = buf[1];
    uint8_t colours = buf[2];

    if (width == 0 || height == 0 || width > side_max || height > side_max)
    {
        return false;
    }

    if (colours == 0 || colours > colours_max || colours > WIRE_BITMAP_PALETTE_SIZE)
    {
        return false;
    }

    // the length has to be exactly what the header says, since a short run would leave the bottom
    // rows reading past the message and a long one means the two sides disagree on the layout
    uint16_t row_bytes = (uint16_t)((width + 1) / 2);
    uint32_t want = (uint32_t)WIRE_BITMAP_HEADER + colours + (uint32_t)row_bytes * height;

    if (len != want)
    {
        return false;
    }

    out->width = width;
    out->height = height;
    out->colours = colours;
    out->palette = buf + WIRE_BITMAP_HEADER;
    out->pixels = buf + WIRE_BITMAP_HEADER + colours;
    out->row_bytes = row_bytes;
    return true;
}

void wire_bitmap_copy_rows(const WireBitmap *bitmap, uint8_t *dst, uint16_t dst_row_bytes)
{
    for (uint8_t row = 0; row < bitmap->height; row++)
    {
        memcpy(dst + (uint32_t)row * dst_row_bytes, bitmap->pixels + (uint32_t)row * bitmap->row_bytes, bitmap->row_bytes);
    }
}
