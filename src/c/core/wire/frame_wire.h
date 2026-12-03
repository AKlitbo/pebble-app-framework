/**
 * @file frame_wire.h
 * @brief The two messages the watch and the phone pass served frames in, and the hash both sides check
 * a frame with.
 *
 * FRAME_REQUEST goes from the watch to the phone. It says how big a chunk the watch can take, which
 * platform it is, and which frames it wants:
 *
 *     [0] version  [1] budget in 256 byte units  [2] platform  [3] how many it wants
 *     then one {id u16, hash u32} for each
 *
 * FRAME_DATA goes from the phone to the watch, one chunk of one frame at a time:
 *
 *     [0] version  [1] flags  [2] id u16  [4] hash u32  [8] total u16  [10] offset u16  [12] the bytes
 *
 * Every number is little-endian. A chunk starts on a multiple of 256, so each one lands on whole
 * persist values and the watch never has to put a frame back together in memory.
 *
 * The other side is ts/frames/wire.ts, and the two have to agree exactly.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

// the version, the chunk unit, the want limit, the slot size, the not available flag, and the
// platform codes come from the phone's cap table, so the two sides cannot drift
#include "wire/wire_caps.g.h"

/// the bytes before a chunk's payload
#define FRAME_WIRE_HEADER 12

/// the bytes before a request's first key
#define FRAME_WIRE_REQUEST_HEADER 4

/// the bytes a request with every want takes
#define FRAME_WIRE_REQUEST_MAX (FRAME_WIRE_REQUEST_HEADER + FRAME_WIRE_MAX_WANT * 6)

/// the biggest frame the watch keeps
#define FRAME_WIRE_FRAME_MAX (FRAME_WIRE_SLOT_UNITS * FRAME_WIRE_UNIT)

/**
 * The most 256 byte units a chunk may carry. 3 KB takes most full screen frames in one message. A
 * message that fails on a weak link goes again whole, so the cap stays well under the 3.75 KB a 4 KB
 * inbox would hold, and a bigger frame crosses in more than one.
 */
#define FRAME_WIRE_BUDGET_CAP 12

/// what a message takes in the inbox besides its chunk: the dictionary, its tuple, and the header
#define FRAME_WIRE_INBOX_OVERHEAD 36

/// the FNV-1a starting value, for a hash worked out a piece at a time
#define FRAME_WIRE_FNV_START 0x811c9dc5u

/// the platform code for a platform the cap table does not list
#define FRAME_PLATFORM_UNKNOWN 0xFF

/** A frame as the two sides name it. */
typedef struct
{
    uint16_t id;   ///< its place in the face's served frame table
    uint32_t hash; ///< the FNV-1a of its packed PNG
} FrameKey;

/** One FRAME_DATA message, read. The payload points into the message it came from. */
typedef struct
{
    uint8_t flags;          ///< FRAME_WIRE_NOT_AVAILABLE, or 0
    uint16_t id;            ///< the frame
    uint32_t hash;          ///< its hash, which has to match the watch's own table
    uint16_t total;         ///< the frame's whole size, 0 for one not available
    uint16_t offset;        ///< where this chunk starts in the frame
    const uint8_t *payload; ///< the chunk's bytes
    uint16_t length;        ///< how many there are
} FrameChunk;

/**
 * @brief Carries an FNV-1a hash on over some more bytes.
 *
 * @param hash The hash so far, FRAME_WIRE_FNV_START for the first piece.
 * @param data The bytes.
 * @param length How many there are.
 * @return The hash with them taken in.
 */
uint32_t frame_wire_fnv1a(uint32_t hash, const uint8_t *data, size_t length);

/**
 * @brief How big a chunk the watch asks for, in 256 byte units, from the inbox it opened.
 *
 * @param inbox_size The inbox's size in bytes.
 * @return The units, at most FRAME_WIRE_BUDGET_CAP, and 0 when even one does not fit.
 */
uint8_t frame_wire_budget(uint32_t inbox_size);

/**
 * @brief Reads one FRAME_DATA message, turning away one that does not hold together.
 *
 * A chunk has to start on a multiple of 256 and stay inside its frame. One that stops short of the
 * end has to be a whole number of 256 byte units, so the next one starts on a unit too. A frame bigger
 * than max_total is turned away, since the watch has nowhere to keep it.
 *
 * @param data The message's bytes.
 * @param length How many there are.
 * @param max_total The biggest frame the watch takes.
 * @param out Where the chunk goes. Left alone when it is turned away.
 * @return True when the chunk reads.
 */
bool frame_wire_read_chunk(const uint8_t *data, uint16_t length, uint16_t max_total, FrameChunk *out);

/**
 * @brief Writes one FRAME_REQUEST message.
 *
 * Wants past FRAME_WIRE_MAX_WANT are left off.
 *
 * @param out Where it goes, at least FRAME_WIRE_REQUEST_MAX bytes.
 * @param budget How big a chunk the watch takes, in 256 byte units.
 * @param platform The watch's FRAME_PLATFORM_ code.
 * @param want The frames it wants, the one on screen first.
 * @param want_count How many it wants.
 * @return How many bytes it wrote.
 */
uint16_t frame_wire_write_request(uint8_t *out, uint8_t budget, uint8_t platform, const FrameKey *want, int want_count);

/** @} */
