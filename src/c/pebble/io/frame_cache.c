/**
 * @file frame_cache.c
 * @brief The frame cache's persist reads and writes. See frame_cache.h.
 */
#include "io/frame_cache.h"

#include "io/appmessage/appmessage_features.h"
#include "io/frame_log.h"

// only a face that declares the frame keys keeps served frames, so every other face builds none of this
#if defined(APPMESSAGE_HAS_FRAMES)

static uint32_t s_index_key;      ///< the persist key the slot table lives under
static uint32_t s_chunk_base;     ///< the first persist key the chunks live under
static bool s_enabled;            ///< false on a watch with too little persist
static FrameIndex s_index;        ///< the slot table as last saved, or about to be
static FrameTransfer s_transfer;  ///< the frame on its way in

/** @brief The persist key one chunk of one slot lives under. */
static uint32_t chunk_key(int slot, int chunk)
{
    return s_chunk_base + (uint32_t)(slot * FRAME_CACHE_CHUNKS + chunk);
}

/** @brief Saves the slot table, returning false when persist turned it away. */
static bool save_index(void)
{
    uint8_t data[FRAME_INDEX_BYTES];
    int length = frame_index_write(&s_index, data);

    return persist_write_data(s_index_key, data, length) == length;
}

void frame_cache_init(uint32_t index_key, uint32_t chunk_base)
{
    s_index_key = index_key;
    s_chunk_base = chunk_base;
    s_transfer = (FrameTransfer){0};
    frame_index_reset(&s_index);

    // persist_get_max_size is in every firmware SDK 4.44 builds for. on older firmware the whole of
    // persist was 6 KB, which the face's own settings and stores already use much of
    size_t max = persist_get_max_size();
    s_enabled = max >= FRAME_CACHE_MIN_PERSIST;

    FRAME_LOG("frames: persist max %d, cache %s", (int)max, s_enabled ? "on" : "off");

    if (!s_enabled)
    {
        return;
    }

    uint8_t data[FRAME_INDEX_BYTES];
    int length = persist_read_data(s_index_key, data, sizeof(data));

    // a table that does not read leaves the cache empty. whatever chunks are left get written over
    frame_index_read(&s_index, data, length);
}

bool frame_cache_enabled(void)
{
    return s_enabled;
}

bool frame_cache_has(FrameKey key)
{
    return s_enabled && frame_index_find(&s_index, key) >= 0;
}

/** @brief Marks a slot empty in the saved table, so the watch fetches its frame again. */
static void drop_slot(int slot)
{
    frame_index_clear(&s_index, slot);
    save_index();
}

uint8_t *frame_cache_read(FrameKey key, uint16_t *length_out)
{
    int slot = s_enabled ? frame_index_find(&s_index, key) : -1;

    if (slot < 0)
    {
        return NULL;
    }

    uint16_t length = s_index.slots[slot].len;
    uint8_t *data = malloc(length);

    if (!data)
    {
        // out of heap is not the cache's fault, so the frame stays kept
        return NULL;
    }

    for (int chunk = 0; chunk < frame_index_chunks(length); chunk++)
    {
        int want = length - chunk * FRAME_WIRE_UNIT < FRAME_WIRE_UNIT ? length - chunk * FRAME_WIRE_UNIT : FRAME_WIRE_UNIT;

        if (persist_read_data(chunk_key(slot, chunk), data + chunk * FRAME_WIRE_UNIT, want) != want)
        {
            free(data);
            drop_slot(slot);
            return NULL;
        }
    }

    if (frame_wire_fnv1a(FRAME_WIRE_FNV_START, data, length) != key.hash)
    {
        free(data);
        drop_slot(slot);
        return NULL;
    }

    *length_out = length;
    return data;
}

void frame_cache_abort(void)
{
    s_transfer.active = false;
}

/**
 * @brief Starts a frame's write: picks its slot, and marks the slot empty in the saved table first
 * when it held a frame, so its chunks never change under a valid entry.
 */
static bool start(const FrameChunk *chunk, const FrameKey *needed, int needed_count)
{
    s_transfer.active = false;

    int slot = frame_index_pick(&s_index, needed, needed_count);

    if (slot < 0)
    {
        return false;
    }

    bool held = s_index.slots[slot].state == FRAME_SLOT_VALID;
    frame_index_begin(&s_index, slot, (FrameKey){.id = chunk->id, .hash = chunk->hash}, chunk->total);

    if (held && !save_index())
    {
        return false;
    }

    s_transfer = (FrameTransfer){
        .active = true,
        .slot = (int8_t)slot,
        .id = chunk->id,
        .hash = chunk->hash,
        .total = chunk->total,
        .next = 0,
    };

    return true;
}

/** @brief Writes a chunk's 256 byte units into their persist values. */
static bool write_units(const FrameChunk *chunk)
{
    int first = chunk->offset / FRAME_WIRE_UNIT;

    for (int unit = 0; unit * FRAME_WIRE_UNIT < chunk->length; unit++)
    {
        int left = chunk->length - unit * FRAME_WIRE_UNIT;
        int size = left < FRAME_WIRE_UNIT ? left : FRAME_WIRE_UNIT;

        if (persist_write_data(chunk_key(s_transfer.slot, first + unit), chunk->payload + unit * FRAME_WIRE_UNIT, size) != size)
        {
            return false;
        }
    }

    return true;
}

/**
 * @brief Keeps a frame whose chunks are all written: reads every chunk back to check the hash,
 * deletes the chunks an older, bigger frame left past its end, and marks the slot valid.
 */
static bool commit(void)
{
    int slot = s_transfer.slot;
    int chunks = frame_index_chunks(s_transfer.total);
    uint32_t hash = FRAME_WIRE_FNV_START;
    uint8_t unit[FRAME_WIRE_UNIT];

    for (int chunk = 0; chunk < chunks; chunk++)
    {
        int left = s_transfer.total - chunk * FRAME_WIRE_UNIT;
        int want = left < FRAME_WIRE_UNIT ? left : FRAME_WIRE_UNIT;

        if (persist_read_data(chunk_key(slot, chunk), unit, want) != want)
        {
            return false;
        }

        hash = frame_wire_fnv1a(hash, unit, want);
    }

    if (hash != s_transfer.hash)
    {
        return false;
    }

    for (int chunk = chunks; chunk < FRAME_CACHE_CHUNKS; chunk++)
    {
        if (persist_exists(chunk_key(slot, chunk)))
        {
            persist_delete(chunk_key(slot, chunk));
        }
    }

    frame_index_commit(&s_index, slot);

    if (!save_index())
    {
        frame_index_clear(&s_index, slot);
        return false;
    }

    return true;
}

FrameTake frame_cache_take(const FrameChunk *chunk, const FrameKey *needed, int needed_count)
{
    if (!s_enabled)
    {
        return FRAME_TAKE_FAILED;
    }

    switch (frame_transfer_step(&s_transfer, chunk))
    {
        case FRAME_CHUNK_SKIP:
            return FRAME_TAKE_SKIPPED;
        case FRAME_CHUNK_REFUSE:
            s_transfer.active = false;
            return FRAME_TAKE_FAILED;
        case FRAME_CHUNK_START:
            if (!start(chunk, needed, needed_count))
            {
                return FRAME_TAKE_FAILED;
            }
            break;
        case FRAME_CHUNK_WRITE:
            break;
    }

    if (!write_units(chunk))
    {
        s_transfer.active = false;
        return FRAME_TAKE_FAILED;
    }

    s_transfer.next = (uint16_t)(chunk->offset + chunk->length);

    if (s_transfer.next < s_transfer.total)
    {
        return FRAME_TAKE_MORE;
    }

    s_transfer.active = false;
    return commit() ? FRAME_TAKE_DONE : FRAME_TAKE_FAILED;
}

#endif
