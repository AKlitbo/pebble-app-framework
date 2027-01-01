/**
 * @file pixel_runs.h
 * @brief Packs a row of screen pixels into runs of one colour, and puts it back.
 *
 * A picture of flat colour packs to a small part of its pixels, so a face can hold the screen in the
 * heap for much less than the screen takes. A run is two bytes, how many pixels it covers and then their
 * colour. One covers 255 at most, so a longer stretch takes a second run. Each pixel is one byte, the way
 * an 8-bit framebuffer keeps it.
 *
 * Plain C with no Pebble calls, so its spec runs on the computer. screen_copy.h in ui/ keeps and puts
 * back a whole framebuffer with it.
 *
 * @ingroup lib_core
 */
#pragma once

#include <stddef.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

/**
 * @brief Packs one row.
 *
 * @param row The row's pixels, a byte each.
 * @param width How many there are.
 * @param out Where the runs go, or NULL to only count them.
 * @return How many bytes the runs take.
 */
size_t pixel_runs_pack(const uint8_t *row, int width, uint8_t *out);

/**
 * @brief Puts one row back.
 *
 * @param runs Where the row's runs start.
 * @param row Where its pixels go.
 * @param width How many there are, the same as it was packed with.
 * @return Where the next row's runs start.
 */
const uint8_t *pixel_runs_unpack(const uint8_t *runs, uint8_t *row, int width);

/** @} */
