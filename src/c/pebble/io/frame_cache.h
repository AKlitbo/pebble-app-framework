/**
 * @file frame_cache.h
 * @brief Keeps the frames the phone sends in persist, so each one crosses from the phone once.
 *
 * The cache has FRAME_CACHE_SLOTS slots. A slot keeps its frame in up to FRAME_CACHE_CHUNKS persist
 * values of 256 bytes each, and one more value keeps the table of slots. frame_index.h has the rules
 * for writing a frame so a reset never leaves half of one.
 *
 * The face owns the persist keys, as it does for the stores. It hands over the key for the table and
 * the first of a run of FRAME_CACHE_KEY_SPAN keys for the chunks, so the cache takes up to 48 KB of
 * persist.
 *
 * On a watch whose persist holds less than FRAME_CACHE_MIN_PERSIST the cache stays off, and the face
 * draws its bundled frames only.
 *
 * Only a face that declares FRAME_REQUEST and FRAME_DATA builds this.
 *
 * @ingroup lib_io
 */
#pragma once

#include <pebble.h>

#include "io/frame_index.h"

/**
 * @addtogroup lib_io
 * @{
 */

/// the least persist a watch needs for the cache to run. Older firmware allows 6 KB, too little for a full frame beside a face's settings
#define FRAME_CACHE_MIN_PERSIST (64 * 1024)

/// how many persist keys the chunks take, counting up from the chunk base the face hands over
#define FRAME_CACHE_KEY_SPAN (FRAME_CACHE_SLOTS * FRAME_CACHE_CHUNKS)

/**
 * @brief Reads the slot table back, and turns the cache off on a watch with too little persist.
 *
 * @param index_key The persist key the slot table lives under.
 * @param chunk_base The first of FRAME_CACHE_KEY_SPAN persist keys the chunks live under. None of
 * them may be one the face uses for anything else.
 */
void frame_cache_init(uint32_t index_key, uint32_t chunk_base);

/**
 * @brief Whether the cache runs on this watch.
 *
 * @return False when persist is too small for it.
 */
bool frame_cache_enabled(void);

/**
 * @brief Whether the cache holds a frame under the hash the running build expects.
 *
 * @param key The frame and its hash.
 * @return True when it can be read.
 */
bool frame_cache_has(FrameKey key);

/**
 * @brief Reads a cached frame into a new buffer, checking its hash on the way.
 *
 * A frame that reads short or whose hash no longer matches is dropped from the cache, so the watch
 * asks the phone for it again.
 *
 * @param key The frame and its hash.
 * @param length_out Where its size goes.
 * @return The PNG's bytes, which the caller frees, or NULL.
 */
uint8_t *frame_cache_read(FrameKey key, uint16_t *length_out);

/** What taking in one chunk came to. */
typedef enum
{
    FRAME_TAKE_MORE,    ///< written, and more chunks are to come
    FRAME_TAKE_DONE,    ///< the last chunk, and the frame is now kept
    FRAME_TAKE_SKIPPED, ///< nothing written, since the chunk was already in
    FRAME_TAKE_FAILED,  ///< the frame was dropped, so the watch has to ask again
} FrameTake;

/**
 * @brief Takes one chunk of a frame from the phone.
 *
 * The first chunk picks a slot and marks it empty. Each chunk goes straight from the message into
 * persist. The last one has every chunk read back and its hash checked before the slot is marked valid.
 *
 * @param chunk The chunk, already read and checked against the build's own hash for its frame.
 * @param needed The frames the face needs right now, which a new frame never pushes out.
 * @param needed_count How many there are.
 * @return What it came to.
 */
FrameTake frame_cache_take(const FrameChunk *chunk, const FrameKey *needed, int needed_count);

/** @brief Drops whatever frame is on its way in. Its slot stays empty. */
void frame_cache_abort(void);

/** @} */
