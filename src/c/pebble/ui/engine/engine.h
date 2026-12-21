/**
 * @file engine.h
 * @brief The skin-neutral slot engine: builds one layer per slot from a face's slot list
 * and repaints them all when a store changes. A slot is either a text-slot (a TextLayer built
 * from a Zone, so the font-fit tiers still apply) or a draw-slot (a custom layer whose
 * update_proc paints a gauge, icon, or panel). A face supplies a build callback. A dynamic
 * face (the grid) re-runs it on a layout change. This is the shared core a face's own engine
 * sits on.
 *
 * @ingroup lib_ui
 */
#pragma once
#include <pebble.h>

#include "ui/zone.h"

/**
 * @addtogroup lib_ui
 * @{
 */

/// Most slots a single face can declare. Ten covers the largest layout the framework expects, so the
/// slot arrays hold no dead entries. A face that needs more sets it in its appinfo's `defines`
#ifndef ENGINE_SLOTS_MAX
#define ENGINE_SLOTS_MAX 10
#endif

// the engine sizes its arrays by ENGINE_SLOTS_MAX alone, so a face setting this name for twelve slots
// would size its own loops by twelve and write past the engine's ten
#ifdef ENGINE_MAX_SLOTS
#error "ENGINE_MAX_SLOTS is not read by the engine. Set ENGINE_SLOTS_MAX instead"
#endif

// the slot count and every slot index are a uint8_t, and the clamp on the count needs one value
// above the cap to compare against. at 255 the SDK's -Werror stops the build on a compare that
// can never be true
#if ENGINE_SLOTS_MAX < 1 || ENGINE_SLOTS_MAX > 254
#error "ENGINE_SLOTS_MAX has to be 1 to 254"
#endif

/**
 * @brief One slot of a face. Set `zone` (+ `text`) for a text-slot, or `frame` (+ `draw`)
 * for a draw-slot. Never both. A text-slot with no `text` stays empty, and so does a draw-slot
 * with no `draw`.
 */
typedef struct
{
    GRect frame;                                                  ///< Draw slot layer frame
    void (*draw)(GContext *ctx, GRect bounds, const void *data);  ///< Draw slot paint
    const void *data;                                             ///< Draw slot data

    const Zone *zone;                                             ///< Text slot area and font tiers
    void (*text)(char *out, size_t n);                            ///< Text slot, pulls and formats from a store

    uint32_t tags;                                                ///< Which stores this slot reads from, for `engine_mark_dirty_tags` (0 means repaint on any change)
} EngineSlot;

/**
 * @brief Fills the caller's slots and returns the count. A static face returns a fixed list.
 * A dynamic face works it out from settings.
 *
 * @param out Where to write the slots.
 * @param max How many slots `out` holds. Never write past it. The engine cuts a count past `max`
 * back, but a write past the end has already landed on the engine's other state by then.
 * @param bounds The window's root bounds, handy for a full-window draw-slot (overlays that
 * paint at absolute coords).
 * @return How many slots were written.
 */
typedef uint8_t (*EngineBuild)(EngineSlot *out, uint8_t max, GRect bounds);

/**
 * @brief Build the slot layers for a face and paint them once.
 *
 * @param window The main window.
 * @param build The face's slot-builder.
 */
void engine_init(Window *window, EngineBuild build);

/**
 * @brief Paint only the slots that changed, over this background.
 *
 * PebbleOS draws every layer whenever one is marked. A face that calls this before engine_init has
 * only the slots a change reaches drawn, and the rest keep their pixels. That is worth it for a face
 * that tags its slots, or draws a few of them often, such as an animation in one corner. Slots can
 * overlap. One that touches a changed slot is drawn again with it.
 *
 * The engine owns the window's background from then on, so the face calls this rather than
 * window_set_background_color, and again whenever the colour changes. That repaints the whole screen.
 * A face with a layer of its own on the window, such as a background picture, cannot use this, since
 * the engine fills behind each slot it draws. That picture goes in a draw slot.
 *
 * @param background The colour behind the slots.
 */
void engine_set_background(GColor background);

/** @brief Tear down the slot layers. */
void engine_deinit(void);

/** @brief Rebuild the slot layers (after a layout or theme change). */
void engine_rebuild(void);

/** @brief Repaint every slot: text-slots re-pull + fit, draw-slots mark dirty. */
void engine_mark_dirty(void);

/**
 * @brief Repaint only the slots whose tags intersect `changed` (plus any slot with no tags).
 * Lets a face route a store change to just the slots that read from it.
 *
 * @param changed The dependency bits that changed.
 */
void engine_mark_dirty_tags(uint32_t changed);

/** @} */
