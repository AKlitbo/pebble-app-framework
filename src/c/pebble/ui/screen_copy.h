/**
 * @file screen_copy.h
 * @brief Holds what is on the screen in the heap and puts it back, for a face that paints the same
 * picture under something that moves.
 *
 * A face that animates in front of a still picture can paint the picture once, keep it, and put it back
 * on each later frame rather than paint it again. The copy keeps every visible pixel as runs of one
 * colour with pixel_runs.h in core/ui/, so a picture of flat colour takes a small part of the screen's
 * bytes. What the picture was painted for, and when it stops being right, stay with the face, which drops
 * the copy then.
 *
 * It reads the framebuffer a byte a pixel, so it holds nothing on a watch with a black and white screen.
 *
 * @ingroup lib_ui
 */
#pragma once
#include <pebble.h>

/**
 * @addtogroup lib_ui
 * @{
 */

/** @brief A held screen. Start it all zero. */
typedef struct
{
    uint8_t *runs;  ///< Every visible pixel as runs of one colour, row after row, or NULL when nothing is held
    bool no_room;   ///< The heap had no room for the last try, so nothing is asked of it again until a drop
} ScreenCopy;

/**
 * @brief Keeps what is on the screen right now. Call it from a draw, once what is to be kept is painted.
 *
 * It packs the framebuffer twice, once to count and once to write, so the heap only gives up what the
 * runs take. With too little heap it keeps nothing and sets no_room, and every later call does nothing
 * until screen_copy_drop, so a face short of heap paints in full rather than asking on every frame. It
 * does nothing too while a copy is held.
 *
 * @param copy The copy.
 * @param ctx The draw's graphics context.
 * @return True when it kept the screen just now.
 */
bool screen_copy_keep(ScreenCopy *copy, GContext *ctx);

/**
 * @brief Puts the held screen back into the framebuffer. Call it from a draw, before what goes over it.
 *
 * @param copy The copy.
 * @param ctx The draw's graphics context.
 * @return True when it went back, false when nothing is held and the face has to paint it itself.
 */
bool screen_copy_restore(const ScreenCopy *copy, GContext *ctx);

/**
 * @brief Lets go of the held screen and clears no_room, so the next keep asks the heap again.
 *
 * @param copy The copy.
 */
void screen_copy_drop(ScreenCopy *copy);

/** @} */
