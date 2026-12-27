/**
 * @file wire_gbitmap.c
 * @brief Builds a GBitmap from a bitmap the phone sent.
 *
 * @ingroup lib_ui
 */
#include "ui/wire_gbitmap.h"

GBitmap *wire_gbitmap_create(const WireBitmap *bitmap)
{
    GColor *palette = malloc(sizeof(GColor) * WIRE_BITMAP_PALETTE_SIZE);
    if (!palette)
    {
        return NULL;
    }

    for (int index = 0; index < WIRE_BITMAP_PALETTE_SIZE; index++)
    {
        palette[index] = index < bitmap->colours ? (GColor){.argb = bitmap->palette[index]} : GColorClear;
    }

    GBitmap *built = gbitmap_create_blank_with_palette(GSize(bitmap->width, bitmap->height), GBitmapFormat4BitPalette, palette, true);
    if (!built)
    {
        free(palette);
        return NULL;
    }

    wire_bitmap_copy_rows(bitmap, gbitmap_get_data(built), gbitmap_get_bytes_per_row(built));
    return built;
}
