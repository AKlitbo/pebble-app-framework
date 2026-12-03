/**
 * @file frame_index.h
 * @brief The frame cache's table of slots, which slot a new frame takes, and the rules for taking a
 * frame in a chunk at a time. Plain C with no SDK calls, so the host specs cover it. frame_cache
 * keeps the table in persist and the chunks beside it.
 *
 * A frame is written so a reset at any point leaves no half of one behind. The slot is marked empty
 * before its chunks change, each chunk goes into a persist value of its own, and the slot is marked
 * valid only once every chunk is read back and its hash matches. That last write is what keeps it.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

#include "wire/frame_wire.h"

/**
 * @addtogroup lib_core
 * @{
 */

/// how many frames the cache keeps
#define FRAME_CACHE_SLOTS 6

/// the persist values a slot holds its frame in
#define FRAME_CACHE_CHUNKS FRAME_WIRE_SLOT_UNITS

/// the biggest frame a slot holds
#define FRAME_MAX_BYTES FRAME_WIRE_FRAME_MAX

/// the version the saved table opens with. a table saved under another is read as empty
#define FRAME_INDEX_VERSION 1

/// the saved table's size in bytes
#define FRAME_INDEX_BYTES (4 + FRAME_CACHE_SLOTS * 12)

/** Whether a slot holds a frame that can be drawn. */
typedef enum
{
    FRAME_SLOT_EMPTY = 0, ///< nothing usable, though chunks from an unfinished write can be left
    FRAME_SLOT_VALID = 1, ///< every chunk is there and its hash matched
} FrameSlotState;

/** One slot of the cache. */
typedef struct
{
    uint16_t id;    ///< the frame it holds
    uint16_t len;   ///< its size in bytes
    uint32_t hash;  ///< its hash
    uint16_t seq;   ///< when it was written, counting up, so the oldest can be found
    uint8_t state;  ///< a FrameSlotState
} FrameSlot;

/** The whole table. */
typedef struct
{
    uint16_t seq;                        ///< the last write's number
    FrameSlot slots[FRAME_CACHE_SLOTS];  ///< the slots
} FrameIndex;

/** What to do with one chunk of a frame on its way in. */
typedef enum
{
    FRAME_CHUNK_START,  ///< the first chunk of a frame, which starts a new write
    FRAME_CHUNK_WRITE,  ///< the next chunk of the frame being written
    FRAME_CHUNK_SKIP,   ///< a chunk already written, sent again, which changes nothing
    FRAME_CHUNK_REFUSE, ///< a chunk that does not follow on, which drops the write
} FrameChunkStep;

/** The frame being written, while it comes in. */
typedef struct
{
    bool active;    ///< whether a frame is on its way in
    int8_t slot;    ///< the slot it goes into
    uint16_t id;    ///< the frame
    uint32_t hash;  ///< its hash
    uint16_t total; ///< its size
    uint16_t next;  ///< where the next chunk starts
} FrameTransfer;

/**
 * @brief Empties the table.
 *
 * @param index The table.
 */
void frame_index_reset(FrameIndex *index);

/**
 * @brief Reads the table back from what persist held. Anything that does not read as a whole table
 * of this version leaves it empty, so the cache starts over rather than trusting it.
 *
 * @param index Where it goes.
 * @param data What persist held.
 * @param length How many bytes that was, negative when nothing was saved.
 * @return True when a saved table was read.
 */
bool frame_index_read(FrameIndex *index, const uint8_t *data, int length);

/**
 * @brief Writes the table out for persist, little-endian.
 *
 * @param index The table.
 * @param out Where it goes, FRAME_INDEX_BYTES long.
 * @return FRAME_INDEX_BYTES.
 */
int frame_index_write(const FrameIndex *index, uint8_t *out);

/**
 * @brief The slot holding a frame, counting only a valid one, found by its hash.
 *
 * The hash names the bytes, so a frame kept under one id is still found after an update that gives
 * it another, and one an update changed reads as missing. The generator refuses two frames on a
 * platform that share a hash, so the hash alone is enough.
 *
 * @param index The table.
 * @param key The frame and the hash the running build expects.
 * @return The slot, or -1.
 */
int frame_index_find(const FrameIndex *index, FrameKey key);

/**
 * @brief The slot a frame on its way in goes into.
 *
 * An empty slot comes first, then the oldest one holding a frame nothing needs right now. A frame an
 * update changed is never needed under its old hash, so its slot is the first to go once the cache
 * is full.
 *
 * @param index The table.
 * @param needed The frames the face needs now, which are never pushed out.
 * @param needed_count How many there are.
 * @return The slot, or -1 when every slot holds a needed frame.
 */
int frame_index_pick(const FrameIndex *index, const FrameKey *needed, int needed_count);

/**
 * @brief Marks a slot empty and names the frame about to go in it. The table has to be saved before
 * the slot's first chunk is written.
 *
 * @param index The table.
 * @param slot The slot.
 * @param key The frame.
 * @param len Its size.
 */
void frame_index_begin(FrameIndex *index, int slot, FrameKey key, uint16_t len);

/**
 * @brief Marks a slot valid as the newest write. Saving the table after this is what keeps the frame.
 *
 * @param index The table.
 * @param slot The slot.
 */
void frame_index_commit(FrameIndex *index, int slot);

/**
 * @brief Marks a slot empty.
 *
 * @param index The table.
 * @param slot The slot.
 */
void frame_index_clear(FrameIndex *index, int slot);

/**
 * @brief How many chunks a frame of a size takes.
 *
 * @param len The size in bytes.
 * @return The chunks.
 */
int frame_index_chunks(uint16_t len);

/**
 * @brief Decides what one chunk does to the frame being written.
 *
 * The phone sends a frame's chunks in order, one at a time. A chunk at offset 0 starts the frame
 * over, whatever was on its way in before. The chunk that follows on is written. One already
 * written, sent again after a lost ack, is skipped. Any other chunk means one went missing, and the
 * write is dropped so the watch asks again.
 *
 * @param transfer The frame being written.
 * @param chunk The chunk that came in.
 * @return What to do with it.
 */
FrameChunkStep frame_transfer_step(const FrameTransfer *transfer, const FrameChunk *chunk);

/** @} */
