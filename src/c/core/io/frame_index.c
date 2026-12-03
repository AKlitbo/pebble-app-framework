/**
 * @file frame_index.c
 * @brief The frame cache's slot table and its write rules. See frame_index.h.
 */
#include "io/frame_index.h"

#include <string.h>

/** @brief A little-endian u16 at a place in the saved table. */
static uint16_t read_u16(const uint8_t *at)
{
    return (uint16_t)(at[0] | (at[1] << 8));
}

/** @brief A little-endian u32 at a place in the saved table. */
static uint32_t read_u32(const uint8_t *at)
{
    return (uint32_t)at[0] | ((uint32_t)at[1] << 8) | ((uint32_t)at[2] << 16) | ((uint32_t)at[3] << 24);
}

/** @brief Writes a little-endian u16. */
static void write_u16(uint8_t *at, uint16_t value)
{
    at[0] = (uint8_t)(value & 0xFF);
    at[1] = (uint8_t)(value >> 8);
}

/** @brief Writes a little-endian u32. */
static void write_u32(uint8_t *at, uint32_t value)
{
    write_u16(at, (uint16_t)(value & 0xFFFF));
    write_u16(at + 2, (uint16_t)(value >> 16));
}

void frame_index_reset(FrameIndex *index)
{
    memset(index, 0, sizeof(*index));
}

bool frame_index_read(FrameIndex *index, const uint8_t *data, int length)
{
    frame_index_reset(index);

    if (!data || length != FRAME_INDEX_BYTES || data[0] != FRAME_INDEX_VERSION || data[1] != FRAME_CACHE_SLOTS)
    {
        return false;
    }

    index->seq = read_u16(&data[2]);

    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        const uint8_t *at = &data[4 + slot * 12];
        FrameSlot *one = &index->slots[slot];

        one->id = read_u16(&at[0]);
        one->len = read_u16(&at[2]);
        one->hash = read_u32(&at[4]);
        one->seq = read_u16(&at[8]);
        one->state = at[10];

        // a slot that claims more than a slot can hold is not trusted to be read back
        if (one->state != FRAME_SLOT_VALID || one->len == 0 || one->len > FRAME_MAX_BYTES)
        {
            one->state = FRAME_SLOT_EMPTY;
        }
    }

    return true;
}

int frame_index_write(const FrameIndex *index, uint8_t *out)
{
    memset(out, 0, FRAME_INDEX_BYTES);
    out[0] = FRAME_INDEX_VERSION;
    out[1] = FRAME_CACHE_SLOTS;
    write_u16(&out[2], index->seq);

    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        uint8_t *at = &out[4 + slot * 12];
        const FrameSlot *one = &index->slots[slot];

        write_u16(&at[0], one->id);
        write_u16(&at[2], one->len);
        write_u32(&at[4], one->hash);
        write_u16(&at[8], one->seq);
        at[10] = one->state;
    }

    return FRAME_INDEX_BYTES;
}

int frame_index_find(const FrameIndex *index, FrameKey key)
{
    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        const FrameSlot *one = &index->slots[slot];

        if (one->state == FRAME_SLOT_VALID && one->hash == key.hash)
        {
            return slot;
        }
    }

    return -1;
}

/** @brief Whether a kept frame is one the face needs right now, by its hash. */
static bool is_needed(uint32_t hash, const FrameKey *needed, int needed_count)
{
    for (int at = 0; at < needed_count; at++)
    {
        if (needed[at].hash == hash)
        {
            return true;
        }
    }

    return false;
}

int frame_index_pick(const FrameIndex *index, const FrameKey *needed, int needed_count)
{
    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        if (index->slots[slot].state == FRAME_SLOT_EMPTY)
        {
            return slot;
        }
    }

    // the oldest is the one written longest before the last write. counting back from the last
    // write's number keeps that right once the numbers wrap round
    int oldest = -1;
    uint16_t oldest_age = 0;

    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        const FrameSlot *one = &index->slots[slot];
        uint16_t age = (uint16_t)(index->seq - one->seq);

        if (!is_needed(one->hash, needed, needed_count) && (oldest < 0 || age > oldest_age))
        {
            oldest = slot;
            oldest_age = age;
        }
    }

    return oldest;
}

void frame_index_begin(FrameIndex *index, int slot, FrameKey key, uint16_t len)
{
    FrameSlot *one = &index->slots[slot];

    one->id = key.id;
    one->hash = key.hash;
    one->len = len;
    one->state = FRAME_SLOT_EMPTY;
}

void frame_index_commit(FrameIndex *index, int slot)
{
    index->seq++;
    index->slots[slot].seq = index->seq;
    index->slots[slot].state = FRAME_SLOT_VALID;
}

void frame_index_clear(FrameIndex *index, int slot)
{
    index->slots[slot].state = FRAME_SLOT_EMPTY;
}

int frame_index_chunks(uint16_t len)
{
    return (len + FRAME_WIRE_UNIT - 1) / FRAME_WIRE_UNIT;
}

FrameChunkStep frame_transfer_step(const FrameTransfer *transfer, const FrameChunk *chunk)
{
    if (chunk->offset == 0)
    {
        // the first chunk again for the frame already coming in, after a lost ack, changes nothing
        bool same = transfer->active && transfer->id == chunk->id && transfer->hash == chunk->hash &&
                    transfer->total == chunk->total && transfer->next > 0;

        return same ? FRAME_CHUNK_SKIP : FRAME_CHUNK_START;
    }

    if (!transfer->active || transfer->id != chunk->id || transfer->hash != chunk->hash ||
        transfer->total != chunk->total)
    {
        return FRAME_CHUNK_REFUSE;
    }

    if (chunk->offset == transfer->next)
    {
        return FRAME_CHUNK_WRITE;
    }

    return chunk->offset < transfer->next ? FRAME_CHUNK_SKIP : FRAME_CHUNK_REFUSE;
}
