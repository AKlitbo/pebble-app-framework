/**
 * @file engine.c
 * @brief The skin-neutral slot engine. Builds one layer per slot and repaints them all on a
 * store change.
 *
 * @ingroup lib_ui
 */
#include "ui/engine/engine.h"
#include "text/cstring_fit.h"
#include "ui/paint_area.h"

#include <string.h>

static Window     *s_window;                          ///< The window the slots are built in
static EngineBuild s_build;                           ///< What the face passed to the engine at init
static EngineSlot  s_slots[ENGINE_SLOTS_MAX];         ///< The slots as the face defined them
static Layer      *s_layers[ENGINE_SLOTS_MAX];        ///< Draw-slot layers, NULL for text-slots
static TextLayer  *s_text_layers[ENGINE_SLOTS_MAX];   ///< Text-slot layers, NULL for draw-slots
static char        s_last_text[ENGINE_SLOTS_MAX][24]; ///< The last string set on each slot, so an unchanged one skips the re-fit
static uint8_t     s_count;                           ///< How many slots are in use

/**
 * @brief Creates a transparent text layer for a zone and attaches it to the parent layer.
 *
 * @param parent The parent layer.
 * @param zone The zone properties.
 * @return The new text layer, or NULL when the heap had no room for it. A caller holding NULL
 *   has an empty slot, so it must check before passing the layer back in.
 */
static TextLayer *zone_make_layer(Layer *parent, const Zone *zone)
{
    TextLayer *layer = text_layer_create(zone->rect);
    if (!layer)
    {
        return NULL; // no room on the heap, so the caller gets an empty slot not a bad pointer
    }

    text_layer_set_background_color(layer, GColorClear);
    text_layer_set_font(layer, fonts_get(zone->font_id));
    text_layer_set_text_alignment(layer, zone->align);
    text_layer_set_text_color(layer, zone->color);
    layer_add_child(parent, text_layer_get_layer(layer));
    return layer;
}

/**
 * @brief The rendered single-line width of text in a font. Height is irrelevant for the fit
 * test, so this only measures the width.
 *
 * @param text The text to measure.
 * @param font The font to measure it in.
 * @param align The text alignment, which the layout call needs even though it does not change
 * the measured width.
 * @return The width, in pixels.
 */
static int text_width(const char *text, GFont font, GTextAlignment align)
{
    GSize sz = graphics_text_layout_get_content_size(text, font, GRect(0, 0, 1000, 100),
        GTextOverflowModeTrailingEllipsis, align);
    return sz.w;
}

/**
 * @brief Sets a text layer's text, stepping down through the zone's font tiers to find one
 * the text fits in.
 *
 * It tries the main tier first, then each fallback tier in order, and uses the largest one
 * whose text fits. A face skips a tier by leaving its rect zero-sized, since a zero-filled
 * struct already reads that way. The main tier always exists. If the text fits nowhere, the
 * smallest defined tier wins and the text layer trails an ellipsis as a last resort.
 *
 * @param layer The text layer.
 * @param zone The zone specifying the fallback fonts and rects.
 * @param text The text to set.
 */
static void zone_set_text_fit(TextLayer *layer, const Zone *zone, const char *text)
{
    // step down through the font tiers largest first and use the largest one
    // whose text fits. a face omits a tier by leaving its rect zero-sized (C
    // zero-fills structs). tier 0 always exists. if nothing fits the smallest
    // defined tier wins and the text layer trails an ellipsis as a last resort
    const FontId fonts[4] = {zone->font_id, zone->font_id_fallback, zone->font_id_fallback2,
                             zone->font_id_fallback3};
    const GRect rects[4] = {zone->rect, zone->rect_fallback, zone->rect_fallback2,
                            zone->rect_fallback3};

    int chosen = 0;
    for (int tier = 0; tier < 4; tier++)
    {
        // a zero-sized rect means this tier (and any after it) isn't defined
        if (tier > 0 && (rects[tier].size.w == 0 || rects[tier].size.h == 0))
        {
            break;
        }

        chosen = tier;

        // 2px safety margin against the tier's own width
        if (text_width(text, fonts_get(fonts[tier]), zone->align) <= rects[tier].size.w - 2)
        {
            break;
        }
    }

    text_layer_set_font(layer, fonts_get(fonts[chosen]));
    layer_set_frame(text_layer_get_layer(layer), rects[chosen]);
    text_layer_set_text(layer, text);
}

/**
 * @name Painting Only What Changed
 *
 * PebbleOS runs every layer's paint whenever one of them is marked, so marking one slot redraws them
 * all. A face that calls engine_set_background has its slots under one more layer, the canvas. The
 * canvas is cut to what changed, and the slots the change does not reach are hidden, which PebbleOS
 * skips. Their pixels stay on the screen, since the window has no background of its own to wipe them.
 *
 * What was picked stays picked until the next mark after it was drawn. A repaint PebbleOS starts by
 * itself then draws the same slots again, and one it drops, such as under a notification, is not lost.
 * @{
 */
static Layer    *s_canvas;                    ///< Holds the slots, or NULL when the whole screen is painted each time
static bool      s_changed_only;              ///< Whether the face asked for this, by naming its background
static GColor    s_background;                ///< What the canvas fills a changed area with
static bool      s_whole;                     ///< The whole screen was marked since the last paint
static bool      s_fill_whole;                ///< The canvas is set up to paint the whole screen, rather than s_wipe
static bool      s_painted;                   ///< What was marked has been drawn, so the next mark starts over
static PaintArea s_changed[ENGINE_SLOTS_MAX]; ///< What changed in each slot since the last paint, empty for nothing
static PaintArea s_wipe[ENGINE_SLOTS_MAX];    ///< What the canvas fills before the slots draw
/** @} */

/** @brief A rect as the plain numbers paint_area.h works in. */
static PaintArea area_of(GRect rect)
{
    return (PaintArea){.x = rect.origin.x, .y = rect.origin.y, .w = rect.size.w, .h = rect.size.h};
}

/** @brief An area back as a rect to draw with. */
static GRect rect_of(PaintArea area)
{
    return GRect(area.x, area.y, area.w, area.h);
}

/** @brief The layer a slot draws on, or NULL for one that found no memory. */
static Layer *slot_layer(uint8_t i)
{
    return s_text_layers[i] ? text_layer_get_layer(s_text_layers[i]) : s_layers[i];
}

/** @brief Where a slot sits, empty for one with no layer. */
static PaintArea slot_area(uint8_t i)
{
    Layer *layer = slot_layer(i);
    return layer ? area_of(layer_get_frame(layer)) : (PaintArea){0};
}

/**
 * @brief Canvas update proc: fill what changed with the background. The slots draw on top of it.
 *
 * @param layer The canvas.
 * @param ctx The graphics context.
 */
static void canvas_update(Layer *layer, GContext *ctx)
{
    graphics_context_set_fill_color(ctx, s_background);
    if (s_fill_whole)
    {
        graphics_fill_rect(ctx, layer_get_bounds(layer), 0, GCornerNone);
    }
    else
    {
        for (uint8_t i = 0; i < s_count; i++)
        {
            if (!paint_area_empty(s_wipe[i]))
            {
                graphics_fill_rect(ctx, rect_of(s_wipe[i]), 0, GCornerNone);
            }
        }
    }
    s_painted = true;
}

/** @brief Drops what the last paint drew, once it is on the screen. One not drawn yet is added to. */
static void begin_marking(void)
{
    if (s_painted)
    {
        memset(s_changed, 0, sizeof(s_changed));
        s_whole = false;
        s_painted = false;
    }
}

/** @brief Cuts the canvas to what is marked and hides the slots it does not reach. */
static void settle_canvas(void)
{
    if (!s_canvas)
    {
        return;
    }

    GRect screen = layer_get_bounds(window_get_root_layer(s_window));
    GRect box = screen;
    if (!s_whole)
    {
        PaintArea frames[ENGINE_SLOTS_MAX];
        for (uint8_t i = 0; i < s_count; i++)
        {
            frames[i] = slot_area(i);
        }

        PaintArea reached = paint_area_spread(frames, s_changed, s_wipe, s_count);
        if (paint_area_empty(reached))
        {
            // no slot was marked, so the canvas stays set up for what it drew last
            return;
        }
        box = rect_of(reached);
    }
    s_fill_whole = s_whole;

    for (uint8_t i = 0; i < s_count; i++)
    {
        Layer *layer = slot_layer(i);
        if (layer)
        {
            layer_set_hidden(layer, !s_whole && paint_area_empty(s_wipe[i]));
        }
    }

    // the bounds shift back by as much as the frame moves in, so a slot's frame still counts from
    // the corner of the screen. setting the frame can resize the bounds, so they go second
    layer_set_frame(s_canvas, box);
    layer_set_bounds(s_canvas, GRect(-box.origin.x, -box.origin.y, screen.size.w, screen.size.h));
    layer_mark_dirty(s_canvas);
}

/**
 * @brief Draw-slot update proc: hand the module its own bounds.
 *
 * @param layer The slot layer (its data holds the slot index).
 * @param ctx The graphics context.
 */
static void draw_update(Layer *layer, GContext *ctx)
{
    uint8_t index = *(uint8_t *)layer_get_data(layer);
    if (index < s_count && s_slots[index].draw)
    {
        s_slots[index].draw(ctx, layer_get_bounds(layer), s_slots[index].data);
    }
}

/**
 * @brief Work out the current slots and make one layer per slot.
 */
static void build(void)
{
    Layer *window_root = window_get_root_layer(s_window);
    Layer *root = s_canvas ? s_canvas : window_root;
    s_count = s_build(s_slots, ENGINE_SLOTS_MAX, layer_get_bounds(window_root));
    if (s_count > ENGINE_SLOTS_MAX)
    {
        s_count = ENGINE_SLOTS_MAX;  // every slot array is this long, so a count past it would write off the end
    }

    for (uint8_t i = 0; i < s_count; i++)
    {
        s_last_text[i][0] = '\0';  // force the first fit

        if (s_slots[i].zone)
        {
            // text-slot: a TextLayer with the zone's font/align/colour and fit tiers
            s_text_layers[i] = zone_make_layer(root, s_slots[i].zone);
            s_layers[i] = NULL;
        }
        else
        {
            // draw-slot: a custom layer that paints itself. a rebuild runs on every settings save
            // with the heap at its most crowded, and the create comes back NULL when it cannot
            // find the room, so the slot is left empty rather than written through a null pointer
            Layer *layer = layer_create_with_data(s_slots[i].frame, sizeof(uint8_t));
            if (layer)
            {
                *(uint8_t *)layer_get_data(layer) = i;
                layer_set_update_proc(layer, draw_update);
                layer_add_child(root, layer);
            }
            s_layers[i] = layer;
            s_text_layers[i] = NULL;
        }
    }

    // the slots may have moved, so the gaps between them are painted too
    begin_marking();
    s_whole = true;
    engine_mark_dirty();
}

/**
 * @brief Destroy the slot layers.
 */
static void destroy(void)
{
    for (uint8_t i = 0; i < s_count; i++)
    {
        if (s_text_layers[i])
        {
            text_layer_destroy(s_text_layers[i]);
            s_text_layers[i] = NULL;
        }
        if (s_layers[i])
        {
            layer_destroy(s_layers[i]);
            s_layers[i] = NULL;
        }
    }
    s_count = 0;
}

void engine_init(Window *window, EngineBuild build_cb)
{
    s_window = window;
    s_build = build_cb;

    if (s_changed_only)
    {
        Layer *root = window_get_root_layer(window);
        s_canvas = layer_create(layer_get_bounds(root));
        if (s_canvas)
        {
            layer_set_update_proc(s_canvas, canvas_update);
            layer_add_child(root, s_canvas);
        }
        // with no room for the canvas the window fills itself, and every slot is drawn each time
        window_set_background_color(window, s_canvas ? GColorClear : s_background);
    }

    build();
}

void engine_set_background(GColor background)
{
    s_changed_only = true;
    s_background = background;

    if (s_canvas)
    {
        begin_marking();
        s_whole = true;
        settle_canvas();
    }
    else if (s_window)
    {
        window_set_background_color(s_window, background);
    }
}

void engine_deinit(void)
{
    destroy();
    if (s_canvas)
    {
        layer_destroy(s_canvas);
        s_canvas = NULL;
    }
}

void engine_rebuild(void)
{
    destroy();
    build();
}

/**
 * @brief Repaint one slot: a text-slot re-pulls and re-fits (skipping an unchanged string), a
 * draw-slot marks its layer dirty.
 *
 * @param i The slot index.
 */
static void repaint_slot(uint8_t i)
{
    // a text-slot the face gave no text function stays empty rather than calling a null pointer
    if (s_text_layers[i] && s_slots[i].text)
    {
        char buf[sizeof(s_last_text[0])]; // same width as the slot it gets copied into
        s_slots[i].text(buf, sizeof(buf));

        // most slots hold the same string most ticks (the date all day or the clock
        // between minutes) so skip the pixel-width fit + relayout unless it changed
        if (strcmp(buf, s_last_text[i]) != 0)
        {
            cstring_fit(s_last_text[i], buf, sizeof(s_last_text[i]));
            PaintArea before = slot_area(i);

            // hand the TextLayer the persistent buffer not the local one. the layer
            // holds the pointer and doesn't copy the string
            zone_set_text_fit(s_text_layers[i], s_slots[i].zone, s_last_text[i]);

            // a smaller font can sit somewhere else, so where the old text was is painted too
            s_changed[i] = paint_area_around(s_changed[i], paint_area_around(before, slot_area(i)));
        }
    }
    else if (s_layers[i])
    {
        s_changed[i] = slot_area(i);
        layer_mark_dirty(s_layers[i]);
    }
}

void engine_mark_dirty(void)
{
    // every tag set matches all-ones so this repaints the lot
    engine_mark_dirty_tags(0xFFFFFFFFu);
}

void engine_mark_dirty_tags(uint32_t changed)
{
    begin_marking();
    for (uint8_t i = 0; i < s_count; i++)
    {
        // tags == 0 means the slot declared no dependency, so repaint it on any change
        if (s_slots[i].tags == 0 || (s_slots[i].tags & changed))
        {
            repaint_slot(i);
        }
    }

    settle_canvas();
}
