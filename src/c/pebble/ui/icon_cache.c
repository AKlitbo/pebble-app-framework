/**
 * @file icon_cache.c
 * @brief Icon store. A small cache that maps a resource id to its picture and is shared
 * across a face, so each icon loads once and is freed in one place. Also carries the
 * palette tint and the auto-trim margin scan.
 *
 * @ingroup lib_ui
 */
#include "ui/icon_cache.h"
#include "ui/icon_pack.h"
#include <string.h>

/**
 * @brief How many distinct icons the cache holds at once.
 *
 * It has to cover every icon one redraw touches. A busy layout, two eight column forecast strips
 * with a pair of two icon panels under them, touches 20, so 24 leaves a little room. Past that
 * the cache still works but thrashes. A redraw walks its icons in the same order every time, so
 * the coldest entry is always the next one wanted, and every lookup reloads the resource and
 * rescans its margins.
 *
 * Icons nothing draws any more, such as the moon glyphs of days gone by, are what gets dropped. A
 * face that draws more at once sets its own cap in its appinfo's `defines`. A load that fails on a
 * busy heap drops the coldest icons one at a time until it fits, so a cache that never fills still
 * gives way to the icon being drawn.
 */
#ifndef ICON_CACHE_MAX
#define ICON_CACHE_MAX 24
#endif

// the entry count and the eviction walk's index are a uint8_t, and the walk stops below the cap
#if ICON_CACHE_MAX < 1 || ICON_CACHE_MAX > 255
#error "ICON_CACHE_MAX has to be 1 to 255"
#endif

/**
 * @brief One cached icon. Its resource id, the loaded picture, and the extra state `icon_tint`
 * and the auto-trim scan keep between calls.
 */
typedef struct
{
    uint32_t    res;     ///< The resource id this entry was loaded for
    GBitmap    *bmp;     ///< The loaded picture
    IconMargins margin;  ///< Measured once when the icon is first cached
    GColor      tint;    ///< Last colour written into the palette
    bool        tinted;  ///< False until the first tint so the first draw always writes
    uint32_t    used;    ///< Stamp of the last time anything asked for this icon
} IconEntry;

static IconEntry s_cache[ICON_CACHE_MAX]; ///< The cached icons
static uint8_t   s_cache_count;           ///< How many cache entries are in use
/**
 * @brief Ticks once per lookup and gets stamped onto whichever entry was touched.
 *
 * The entry holding the lowest stamp is the one nothing has wanted for the longest.
 */
static uint32_t  s_use_clock;

// paints an icon the given colour while keeping its see-through bits see-through so the
// smooth edges stay smooth. lets one white master icon take any theme colour. does
// nothing to other kinds of picture as they keep their own colours
void icon_tint(GBitmap *bmp, GColor color)
{
    if (!bmp)
    {
        return;
    }

    GColor *palette = gbitmap_get_palette(bmp);
    if (!palette)
    {
        return;
    }

    // the palette sticks on the cached picture between draws, so once an icon already
    // carries this colour skip the rewrite. a cached entry remembers its last tint
    for (uint8_t i = 0; i < s_cache_count; i++)
    {
        if (s_cache[i].bmp == bmp)
        {
            if (s_cache[i].tinted && gcolor_equal(s_cache[i].tint, color))
            {
                return;
            }
            s_cache[i].tint = color;
            s_cache[i].tinted = true;
            break;
        }
    }

    int entries;
    switch (gbitmap_get_format(bmp))
    {
        case GBitmapFormat1BitPalette: entries = 2; break;
        case GBitmapFormat2BitPalette: entries = 4; break;
        case GBitmapFormat4BitPalette: entries = 16; break;
        default: return;
    }

    for (int i = 0; i < entries; i++)
    {
        if (palette[i].a != 0)
        {
            palette[i].r = color.r;
            palette[i].g = color.g;
            palette[i].b = color.b;
        }
    }
}

/**
 * @brief Alpha of a single pixel, 0 to 3, across the bitmap formats the colour platforms produce.
 *
 * A `GColor8` keeps alpha in its top 2 bits, and colour-table pixels index a `GColor8`
 * palette. Colour-table pixels pack MSB first, so the leftmost pixel sits in the high-order
 * bits.
 *
 * @param fmt The bitmap's pixel format.
 * @param data The row's raw pixel bytes.
 * @param palette The bitmap's colour palette, for a colour-table format.
 * @param x The pixel's column within the row.
 * @return The pixel's alpha, 0 (fully see-through) to 3 (fully opaque).
 */
static uint8_t px_alpha(GBitmapFormat fmt, const uint8_t *data, const GColor *palette, int x)
{
    switch (fmt)
    {
        case GBitmapFormat8Bit:
            return (data[x] >> 6) & 0x3;
        case GBitmapFormat4BitPalette:
            return palette[(data[x >> 1] >> (4 * (1 - (x & 1)))) & 0xF].a;
        case GBitmapFormat2BitPalette:
            return palette[(data[x >> 2] >> (6 - 2 * (x & 3))) & 0x3].a;
        case GBitmapFormat1BitPalette:
            return palette[(data[x >> 3] >> (7 - (x & 7))) & 0x1].a;
        default:
            // 1-bit b/w and anything else carry no alpha so treat every pixel as opaque
            return 3;
    }
}

// scans the alpha channel for the opaque bounding box and returns the transparent border
// around it. all zero for a fully transparent or unreadable icon
IconMargins icon_margins_of(GBitmap *bmp)
{
    IconMargins m = { 0, 0, 0, 0 };
    if (!bmp)
    {
        return m;
    }
    GRect bounds = gbitmap_get_bounds(bmp);
    GBitmapFormat fmt = gbitmap_get_format(bmp);
    const GColor *palette = gbitmap_get_palette(bmp);

    int min_x = bounds.size.w, max_x = -1;
    int min_y = bounds.size.h, max_y = -1;
    for (int row = 0; row < bounds.size.h; row++)
    {
        GBitmapDataRowInfo info = gbitmap_get_data_row_info(bmp, bounds.origin.y + row);
        int start = info.min_x > bounds.origin.x ? info.min_x : bounds.origin.x;
        int end   = info.max_x < bounds.origin.x + bounds.size.w - 1
                        ? info.max_x : bounds.origin.x + bounds.size.w - 1;
        for (int col = start; col <= end; col++)
        {
            if (px_alpha(fmt, info.data, palette, col) != 0)
            {
                int local_x = col - bounds.origin.x;
                if (local_x < min_x) { min_x = local_x; }
                if (local_x > max_x) { max_x = local_x; }
                if (row < min_y)     { min_y = row; }
                if (row > max_y)     { max_y = row; }
            }
        }
    }

    if (max_x >= 0)
    {
        m.n = min_y;
        m.e = (bounds.size.w - 1) - max_x;
        m.s = (bounds.size.h - 1) - max_y;
        m.w = min_x;
    }
    return m;
}

/**
 * @brief Loads one icon out of a pack, as the same two bit picture the SDK makes of a white icon.
 *
 * @param res An ICON_IN_PACK id.
 * @param[out] no_room Set true when the load failed for want of heap, and left alone otherwise.
 * @return The picture, or NULL when the pack has no such icon or the heap has no room.
 */
static GBitmap *load_packed(uint32_t res, bool *no_room)
{
    ResHandle pack = resource_get_handle(res & 0xFFFF);
    uint32_t index = (res >> 16) - 1;
    uint8_t count = 0;
    uint8_t entry[ICON_PACK_ENTRY];
    PackedIcon icon;
    if (resource_load_byte_range(pack, 0, &count, 1) != 1 || index >= count ||
        resource_load_byte_range(pack, ICON_PACK_HEAD + index * ICON_PACK_ENTRY, entry, sizeof(entry)) != sizeof(entry) ||
        !icon_pack_read(entry, resource_size(pack), &icon))
    {
        return NULL;
    }

    GColor *palette = malloc(4 * sizeof(GColor));
    if (!palette)
    {
        *no_room = true;
        return NULL;
    }
    for (int level = 0; level < 4; level++)
    {
        palette[level] = (GColor){ .argb = (uint8_t)(level << 6 | 0x3F) };
    }

    // the bitmap frees the palette with itself, but only once there is one
    GBitmap *bmp = gbitmap_create_blank_with_palette(GSize(icon.width, icon.height), GBitmapFormat2BitPalette, palette, true);
    if (!bmp)
    {
        free(palette);
        *no_room = true;
        return NULL;
    }

    uint8_t *data = gbitmap_get_data(bmp);
    uint16_t stride = gbitmap_get_bytes_per_row(bmp);
    for (int row = 0; row < icon.height; row++)
    {
        if (resource_load_byte_range(pack, icon.start + row * icon.row, data + row * stride, icon.row) != icon.row)
        {
            gbitmap_destroy(bmp);
            return NULL;
        }
    }
    return bmp;
}

/**
 * @brief Loads one icon, from a pack or from its own resource.
 *
 * @param res The resource id.
 * @param[out] no_room Set true when the load failed for want of heap, and left alone otherwise.
 * @return The picture, or NULL when it did not load.
 */
static GBitmap *load_icon(uint32_t res, bool *no_room)
{
    if (res >> 16)
    {
        return load_packed(res, no_room);
    }

    // a resource id is built into the app, so a picture of its own that does not load is out of heap
    GBitmap *bmp = gbitmap_create_with_resource(res);
    *no_room = !bmp;
    return bmp;
}

/**
 * @brief The entry nothing has asked for the longest, the one with the lowest stamp.
 *
 * @return Its index. The cache has to hold at least one entry.
 */
static uint8_t coldest(void)
{
    uint8_t found = 0;
    for (uint8_t i = 1; i < s_cache_count; i++)
    {
        if (s_cache[i].used < s_cache[found].used)
        {
            found = i;
        }
    }
    return found;
}

/**
 * @brief Frees one entry's picture and moves the last entry into its place.
 *
 * @param index The entry.
 */
static void drop_entry(uint8_t index)
{
    gbitmap_destroy(s_cache[index].bmp);
    s_cache[index] = s_cache[--s_cache_count];
}

/**
 * @brief Finds or loads the cache entry for a resource id.
 *
 * One scan feeds `icon_get`, `icon_margins`, and `icon_size`, so a caller that reads more than one
 * of them on every panel repaint does not re-scan the same icon for each.
 *
 * @param res The resource id.
 * @return The cache entry, or NULL when the icon can't be cached.
 */
static IconEntry *icon_entry(uint32_t res)
{
    // 0 is no resource, so it never loads and never frees anything
    if (!res)
    {
        return NULL;
    }

    for (uint8_t i = 0; i < s_cache_count; i++)
    {
        if (s_cache[i].res == res)
        {
            s_cache[i].used = ++s_use_clock;
            return &s_cache[i];
        }
    }

    // load before freeing anything, so a pack index that is not there costs nothing. a load that ran
    // out of heap frees the coldest icon and tries again, until it fits or the cache is empty. a caller
    // draws what it asked for straight away, and the only call it makes in between is icon_margins for
    // the same res, which hits and frees nothing. so nothing still points at a freed bitmap
    // an icon that does not fit even in an empty cache comes back NULL for this redraw and empties the
    // cache again on the next, so the icons that do fit reload from flash each redraw. that takes a
    // heap with less room than one icon's decode while nothing is cached, a few KB, and a face that
    // low is already failing elsewhere. the reloads cost less than a latch that leaves icons blank
    // after one brief squeeze
    bool no_room = false;
    GBitmap *bmp = load_icon(res, &no_room);
    while (!bmp && no_room && s_cache_count > 0)
    {
        drop_entry(coldest());
        no_room = false;
        bmp = load_icon(res, &no_room);
    }
    if (!bmp)
    {
        return NULL;
    }

    // full, so the coldest entry gives up its slot. the cache never keeps a held icon alive, which
    // would cost the heap it is sized to save
    if (s_cache_count == ICON_CACHE_MAX)
    {
        drop_entry(coldest());
    }
    IconEntry *entry = &s_cache[s_cache_count++];

    IconMargins margin = icon_margins_of(bmp);
    // the fresh value clears tint and tinted too, so a reused slot never carries the old icon's
    // colour and the first draw always writes the palette
    *entry = (IconEntry){ .res = res, .bmp = bmp, .margin = margin, .used = ++s_use_clock };
    return entry;
}

GBitmap *icon_get(uint32_t res)
{
    IconEntry *entry = icon_entry(res);
    return entry ? entry->bmp : NULL;
}

IconMargins icon_margins(uint32_t res)
{
    IconEntry *entry = icon_entry(res);
    return entry ? entry->margin : (IconMargins){ 0, 0, 0, 0 };
}

GSize icon_size(uint32_t res)
{
    IconEntry *entry = icon_entry(res);
    return entry ? gbitmap_get_bounds(entry->bmp).size : GSize(0, 0);
}

void icon_align_trim(GAlign align, IconMargins m, int *trim_dx, int *trim_dy)
{
    switch (align)
    {
        case GAlignTopLeft:     *trim_dx = -m.w;            *trim_dy = -m.n;            break;
        case GAlignTop:         *trim_dx = (m.e - m.w) / 2; *trim_dy = -m.n;            break;
        case GAlignTopRight:    *trim_dx = m.e;             *trim_dy = -m.n;            break;
        case GAlignLeft:        *trim_dx = -m.w;            *trim_dy = (m.s - m.n) / 2; break;
        case GAlignCenter:      *trim_dx = (m.e - m.w) / 2; *trim_dy = (m.s - m.n) / 2; break;
        case GAlignRight:       *trim_dx = m.e;             *trim_dy = (m.s - m.n) / 2; break;
        case GAlignBottomLeft:  *trim_dx = -m.w;            *trim_dy = m.s;             break;
        case GAlignBottom:      *trim_dx = (m.e - m.w) / 2; *trim_dy = m.s;             break;
        case GAlignBottomRight: *trim_dx = m.e;             *trim_dy = m.s;             break;
        default:                *trim_dx = 0;               *trim_dy = 0;               break;
    }
}

void icons_cleanup(void)
{
    for (uint8_t i = 0; i < s_cache_count; i++)
    {
        if (s_cache[i].bmp)
        {
            gbitmap_destroy(s_cache[i].bmp);
            s_cache[i].bmp = NULL;
        }
    }

    s_cache_count = 0;
    s_use_clock = 0;
}
