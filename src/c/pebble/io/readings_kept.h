/**
 * @file readings_kept.h
 * @brief The placed Plugin panels a face keeps on the watch, so a reinstalled Pebble app gets them back.
 *
 * The settings page sends the placed panels as one text on `READINGS_PANELS_KEPT` with every save, and
 * the watch hands it back in the settings reply. The text can run to READINGS_KEPT_LEN bytes, past what
 * one persist key holds, so it is split across the keys from SETTINGS_PANELS_FIRST_KEY up, a piece of
 * LONG_TEXT_PIECE bytes in each. Nothing is held in memory: the reply and the compare on each save read
 * it back from flash into a stack buffer.
 *
 * appmessage.c carries it as the framework's own long text, beside the face's, on a face with Plugin
 * panels.
 *
 * @ingroup lib_io
 */
#pragma once
#include <stddef.h>

/**
 * @addtogroup lib_io
 * @{
 */

/**
 * @brief Writes the kept text, joined back from its keys, as a long text provider.
 *
 * @param[out] out The buffer to fill, ended, cut short to fit.
 * @param size The size of @p out.
 */
void readings_kept_write(char *out, size_t size);

/**
 * @brief Keeps a text the phone sent, split across the keys, as a long text receiver. Keys past the
 * last piece are emptied, so a shorter text never ends with a piece of the one before it.
 *
 * @param text The text, ended.
 */
void readings_kept_store(const char *text);

/** @} */
