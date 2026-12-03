/**
 * @file frame_wire.c
 * @brief Reads and writes the frame messages. See frame_wire.h for the layout.
 */
#include "frame_wire.h"

/** @brief A little-endian u16 at a place in a message. */
static uint16_t read_u16(const uint8_t *at)
{
    return (uint16_t)(at[0] | (at[1] << 8));
}

/** @brief A little-endian u32 at a place in a message. */
static uint32_t read_u32(const uint8_t *at)
{
    return (uint32_t)at[0] | ((uint32_t)at[1] << 8) | ((uint32_t)at[2] << 16) | ((uint32_t)at[3] << 24);
}

/** @brief Writes one frame's id and hash, little-endian, and returns the place after them. */
static uint8_t *write_key(uint8_t *at, FrameKey key)
{
    at[0] = (uint8_t)(key.id & 0xFF);
    at[1] = (uint8_t)(key.id >> 8);
    at[2] = (uint8_t)(key.hash & 0xFF);
    at[3] = (uint8_t)((key.hash >> 8) & 0xFF);
    at[4] = (uint8_t)((key.hash >> 16) & 0xFF);
    at[5] = (uint8_t)(key.hash >> 24);
    return at + 6;
}

uint32_t frame_wire_fnv1a(uint32_t hash, const uint8_t *data, size_t length)
{
    for (size_t at = 0; at < length; at++)
    {
        hash ^= data[at];
        hash *= 0x01000193u;
    }

    return hash;
}

uint8_t frame_wire_budget(uint32_t inbox_size)
{
    if (inbox_size < FRAME_WIRE_INBOX_OVERHEAD + FRAME_WIRE_UNIT)
    {
        return 0;
    }

    uint32_t units = (inbox_size - FRAME_WIRE_INBOX_OVERHEAD) / FRAME_WIRE_UNIT;

    return (uint8_t)(units < FRAME_WIRE_BUDGET_CAP ? units : FRAME_WIRE_BUDGET_CAP);
}

bool frame_wire_read_chunk(const uint8_t *data, uint16_t length, uint16_t max_total, FrameChunk *out)
{
    if (!data || length < FRAME_WIRE_HEADER || data[0] != FRAME_WIRE_VERSION)
    {
        return false;
    }

    FrameChunk chunk = {
        .flags = data[1],
        .id = read_u16(&data[2]),
        .hash = read_u32(&data[4]),
        .total = read_u16(&data[8]),
        .offset = read_u16(&data[10]),
        .payload = &data[FRAME_WIRE_HEADER],
        .length = (uint16_t)(length - FRAME_WIRE_HEADER),
    };

    // a frame the phone does not have comes with nothing but its id
    if (chunk.flags & FRAME_WIRE_NOT_AVAILABLE)
    {
        *out = chunk;
        return true;
    }

    // the sums run in 32 bits, so a huge offset cannot wrap round to look like it fits
    uint32_t end = (uint32_t)chunk.offset + chunk.length;

    if (chunk.length == 0 || chunk.total == 0 || chunk.total > max_total || chunk.offset % FRAME_WIRE_UNIT != 0 ||
        end > chunk.total)
    {
        return false;
    }

    // a chunk that stops short of the end leaves the next one starting off a unit, and every chunk
    // after it would land across two persist values
    if (end < chunk.total && chunk.length % FRAME_WIRE_UNIT != 0)
    {
        return false;
    }

    *out = chunk;
    return true;
}

uint16_t frame_wire_write_request(uint8_t *out, uint8_t budget, uint8_t platform, const FrameKey *want, int want_count)
{
    int wants = want_count < FRAME_WIRE_MAX_WANT ? want_count : FRAME_WIRE_MAX_WANT;
    wants = wants > 0 ? wants : 0;

    out[0] = FRAME_WIRE_VERSION;
    out[1] = budget;
    out[2] = platform;
    out[3] = (uint8_t)wants;

    uint8_t *at = &out[FRAME_WIRE_REQUEST_HEADER];

    for (int index = 0; index < wants; index++)
    {
        at = write_key(at, want[index]);
    }

    return (uint16_t)(at - out);
}
