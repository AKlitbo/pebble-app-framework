/**
 * @file screen_copy.c
 * @brief Keeps the framebuffer in the heap as runs of one colour, and puts it back.
 *
 * @ingroup lib_ui
 */
#include "ui/screen_copy.h"

#include "ui/pixel_runs.h"

#include <stdlib.h>

/**
 * @brief Whether the framebuffer keeps a byte a pixel, which is all the runs can read.
 *
 * @param fb The captured framebuffer.
 * @return True for an 8-bit one, round or not.
 */
static bool byte_a_pixel(GBitmap *fb)
{
    GBitmapFormat format = gbitmap_get_format(fb);

    return format == GBitmapFormat8Bit || format == GBitmapFormat8BitCircular;
}

/**
 * @brief Packs every visible pixel in the framebuffer into runs of one colour.
 *
 * A round screen's framebuffer only stores the pixels inside the circle, so it goes row by row and takes
 * each row's own span.
 *
 * @param fb The captured framebuffer.
 * @param out Where the runs go, or NULL to only count them.
 * @return How many bytes the runs take.
 */
static size_t pack(GBitmap *fb, uint8_t *out)
{
    int rows = gbitmap_get_bounds(fb).size.h;
    size_t size = 0;

    for (int y = 0; y < rows; y++)
    {
        GBitmapDataRowInfo row = gbitmap_get_data_row_info(fb, y);
        size += pixel_runs_pack(row.data + row.min_x, row.max_x - row.min_x + 1, out ? out + size : NULL);
    }

    return size;
}

bool screen_copy_keep(ScreenCopy *copy, GContext *ctx)
{
    if (copy->runs || copy->no_room)
    {
        return false;
    }

    GBitmap *fb = graphics_capture_frame_buffer(ctx);
    if (!fb)
    {
        return false;
    }

    if (byte_a_pixel(fb))
    {
        copy->runs = malloc(pack(fb, NULL));
        copy->no_room = !copy->runs;
        if (copy->runs)
        {
            pack(fb, copy->runs);
        }
    }

    graphics_release_frame_buffer(ctx, fb);
    return copy->runs != NULL;
}

bool screen_copy_restore(const ScreenCopy *copy, GContext *ctx)
{
    if (!copy->runs)
    {
        return false;
    }

    GBitmap *fb = graphics_capture_frame_buffer(ctx);
    if (!fb)
    {
        return false;
    }

    const uint8_t *runs = copy->runs;
    int rows = gbitmap_get_bounds(fb).size.h;
    for (int y = 0; y < rows; y++)
    {
        GBitmapDataRowInfo row = gbitmap_get_data_row_info(fb, y);
        runs = pixel_runs_unpack(runs, row.data + row.min_x, row.max_x - row.min_x + 1);
    }

    graphics_release_frame_buffer(ctx, fb);
    return true;
}

void screen_copy_drop(ScreenCopy *copy)
{
    free(copy->runs);
    copy->runs = NULL;
    copy->no_room = false;
}
