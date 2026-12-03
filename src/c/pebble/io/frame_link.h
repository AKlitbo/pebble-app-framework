/**
 * @file frame_link.h
 * @brief Served frames on the watch: asks the phone for the frames it is missing, keeps the ones that
 * arrive, and loads a frame whether the watch keeps it as a resource or the phone sent it.
 *
 * The frame plugin writes the face's table of frames: the hash of each served frame's packed PNG by
 * id, and a short list of the bundled frames with their resources. A face keeps few frames bundled, so
 * the list costs less than a resource beside every hash. The face says which ids it needs and hears
 * when what it should show may have changed. The requests go through the framework's outbox queue,
 * and the chunks come in through its inbox, both on the FRAME_REQUEST and FRAME_DATA keys.
 *
 * The watch asks 3 seconds after launch, after a settings change, when the phone link comes back, and
 * when the face wants a frame it does not have. An ask that goes unanswered goes again 15, 60, and 300
 * seconds later, then waits for the next of those.
 *
 * frame_link_pick keeps the face already on show for up to FRAME_LINK_HOLD_MS while a new pick's frame
 * is on its way, so the switch is one step. With the phone away, for a frame that can never come, or
 * once the hold runs out, the face shows its own fallback until the frame comes.
 *
 * Only a face that declares FRAME_REQUEST and FRAME_DATA builds this.
 *
 * @ingroup lib_io
 */
#pragma once

#include <pebble.h>

#include "ui/frame_show.h"
#include "wire/frame_wire.h"

/**
 * @addtogroup lib_io
 * @{
 */

/// the most frames a face needs at once, such as the one on screen and the ones a schedule swaps to
#define FRAME_LINK_NEEDS_MAX 4

/// how long the face on show stays up waiting for a new pick's frame before frame_link_pick falls back, in ms
#define FRAME_LINK_HOLD_MS 8000

/** One frame the watch keeps as a resource. The frame plugin writes the list. */
typedef struct
{
    uint16_t id;       ///< the frame
    uint16_t resource; ///< its resource id, which the SDK numbers from 1 and caps at 256 a face
} BundledFrame;

/** Where the watch can get a frame right now, without asking the phone. */
typedef enum
{
    FRAME_SOURCE_NONE,     ///< not on the watch, or not a frame the table has
    FRAME_SOURCE_RESOURCE, ///< bundled with the face
    FRAME_SOURCE_CACHE,    ///< sent by the phone earlier and kept
} FrameSource;

/**
 * @brief Lists the frames the face needs now, the one it wants on screen first. Bundled frames can
 * be listed too, and are left out of what the watch asks for.
 *
 * @param out Where the ids go, FRAME_LINK_NEEDS_MAX long.
 * @return How many it wrote.
 */
typedef int (*FrameNeedsFn)(uint16_t *out);

/** What a face hands frame_link_open. */
typedef struct
{
    const uint32_t *hashes;      ///< each served frame's hash by id, 0 for a bundled frame or one this platform lacks
    uint16_t count;              ///< how many ids there are
    const BundledFrame *bundled; ///< the frames the watch keeps
    uint8_t bundled_count;       ///< how many there are
    uint32_t index_key;        ///< the persist key the cache's slot table lives under
    uint32_t chunk_base;       ///< the first of FRAME_CACHE_KEY_SPAN persist keys the cache's chunks live under
    FrameNeedsFn needs;        ///< lists the frames the face needs
    void (*changed)(void);     ///< hears a frame arrive or a hold run out, so the face decides what to show again
} FrameLinkConfig;

/**
 * @brief Reads the cache back and starts the launch ask. Call it before the face loads its first frame,
 * so a kept frame shows at once. It can come before appmessage_open, since the chunk size is read from
 * the inbox when a request goes. The config is copied.
 *
 * @param config The face's table, persist keys, and hooks.
 */
void frame_link_open(const FrameLinkConfig *config);

/** @brief The frames the face needs may have changed, such as after a settings save, so ask soon. */
void frame_link_sync(void);

/**
 * @brief Where the watch can get a frame right now.
 *
 * @param id The frame.
 * @return Bundled, kept, or neither.
 */
FrameSource frame_link_source(uint16_t id);

/**
 * @brief Loads a frame's bitmap, from its resource or from the cache.
 *
 * A frame that will not decode, such as when the heap is short, comes back NULL, so the face can show
 * its fallback. A kept one stays kept, since its hash was checked as it was read and the same bytes
 * would only come again.
 *
 * @param id The frame.
 * @return The bitmap, which the caller destroys, or NULL.
 */
GBitmap *frame_link_load(uint16_t id);

/**
 * @brief Works out what the face shows for a frame it wants, and asks for the frame when the watch
 * does not have it.
 *
 * @param id The frame the face wants.
 * @param showing Whether a face is already on show to keep while it comes.
 * @return The frame, what is already on show, or the face's fallback.
 */
FrameShow frame_link_pick(uint16_t id, bool showing);

/** @brief Ends any hold, such as when the face's window goes. */
void frame_link_end_hold(void);

/** @} */
