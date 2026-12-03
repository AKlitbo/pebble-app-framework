/**
 * @file frame_link.c
 * @brief Asks the phone for frames, takes them in, and loads them. See frame_link.h.
 */
#include "io/frame_link.h"

#include "io/appmessage/appmessage.h"
#include "io/appmessage/appmessage_features.h"
#include "io/frame_cache.h"
#include "io/frame_log.h"
#include "io/stores/system_store.h"

// only a face that declares the frame keys has served frames, so every other face builds none of this
#if defined(APPMESSAGE_HAS_FRAMES)

#define LAUNCH_DELAY_MS 3000 ///< the first ask after launch, once the phone's code has had time to start
#define SOON_DELAY_MS 500    ///< an ask after a settings change or a missed frame, which lets a burst of them settle
#define UNAVAILABLE_MAX 16   ///< the frames the phone said it does not have, which are not asked for again

/// how long an ask waits for its frames before going again, each in turn, then nothing till the next reason
static const uint32_t s_retry_ms[] = {15000, 60000, 300000};

static FrameLinkConfig s_config;       ///< the face's table, keys, and hooks
static bool s_open;                    ///< whether frame_link_open has run
static FrameHold s_hold;               ///< the hold on the face on show while a frame comes
static AppTimer *s_hold_timer;         ///< runs the hold out, or NULL

static AppTimer *s_ask_timer;          ///< the next ask
static bool s_launch_pending;          ///< the launch ask is still to come, and covers any reason before it
static uint8_t s_retry_stage;          ///< which of s_retry_ms the next unanswered ask waits
static uint16_t s_unavailable[UNAVAILABLE_MAX];
static int s_unavailable_count;
static uint16_t s_missed;              ///< the last frame the face missed, so one miss asks once
static bool s_has_missed;
static uint16_t s_failed;              ///< a kept frame that would not decode, shown as the fallback until the settings change
static bool s_has_failed;

/** @brief The resource of a frame the watch keeps, or 0 for one it does not. */
static uint32_t bundled_resource(uint16_t id)
{
    for (int at = 0; at < s_config.bundled_count; at++)
    {
        if (s_config.bundled[at].id == id)
        {
            return s_config.bundled[at].resource;
        }
    }

    return 0;
}

/** @brief The key the phone knows a served frame by, or false for a bundled or unknown one. */
static bool served_key(uint16_t id, FrameKey *out)
{
    if (!s_config.hashes || id >= s_config.count || !s_config.hashes[id])
    {
        return false;
    }

    *out = (FrameKey){.id = id, .hash = s_config.hashes[id]};
    return true;
}

FrameSource frame_link_source(uint16_t id)
{
    if (bundled_resource(id))
    {
        return FRAME_SOURCE_RESOURCE;
    }

    FrameKey key;

    return served_key(id, &key) && frame_cache_has(key) ? FRAME_SOURCE_CACHE : FRAME_SOURCE_NONE;
}

GBitmap *frame_link_load(uint16_t id)
{
    FrameSource source = frame_link_source(id);

    if (source == FRAME_SOURCE_RESOURCE)
    {
        return gbitmap_create_with_resource(bundled_resource(id));
    }

    FrameKey key;

    if (source != FRAME_SOURCE_CACHE || !served_key(id, &key))
    {
        return NULL;
    }

    uint16_t length = 0;
    uint8_t *png = frame_cache_read(key, &length);

    if (!png)
    {
        return NULL;
    }

    GBitmap *bitmap = gbitmap_create_from_png_data(png, length);
    free(png);

    // PebbleOS hands back a bitmap with no pixels when the decode fails, rather than NULL, so the pixels
    // are what show whether it worked
    if (bitmap && !gbitmap_get_data(bitmap))
    {
        gbitmap_destroy(bitmap);
        bitmap = NULL;
    }

    // a frame that will not decode is not tried again until the settings change. every repaint would
    // otherwise free the fallback, read the frame back, and fail on it once more
    if (!bitmap)
    {
        s_failed = id;
        s_has_failed = true;
        FRAME_LOG("frames: %d would not decode, heap %d", (int)id, (int)heap_bytes_free());
    }

    return bitmap;
}

static void ask(void *data);

/** @brief Asks after a delay, moving an ask already waiting to that time. */
static void ask_in(uint32_t ms)
{
    if (s_ask_timer)
    {
        app_timer_reschedule(s_ask_timer, ms);
    }
    else
    {
        s_ask_timer = app_timer_register(ms, ask, NULL);
    }
}

/** @brief A new reason to ask, which starts the retries over. */
static void trigger(uint32_t ms)
{
    if (!s_open || !frame_cache_enabled())
    {
        return;
    }

    s_retry_stage = 0;

    if (!s_launch_pending)
    {
        ask_in(ms);
    }
}

/** @brief Whether the phone said it does not have a frame. */
static bool is_unavailable(uint16_t id)
{
    for (int at = 0; at < s_unavailable_count; at++)
    {
        if (s_unavailable[at] == id)
        {
            return true;
        }
    }

    return false;
}

/** @brief Notes a frame the phone does not have, so it is not asked for again this session. */
static void mark_unavailable(uint16_t id)
{
    if (!is_unavailable(id) && s_unavailable_count < UNAVAILABLE_MAX)
    {
        s_unavailable[s_unavailable_count++] = id;
    }
}

/** @brief The served frames the face needs, as keys. Bundled and unknown ids are left out. */
static int needed_keys(FrameKey *out)
{
    uint16_t ids[FRAME_LINK_NEEDS_MAX];
    int count = s_config.needs ? s_config.needs(ids) : 0;
    int keys = 0;

    for (int at = 0; at < count && at < FRAME_LINK_NEEDS_MAX; at++)
    {
        if (served_key(ids[at], &out[keys]))
        {
            keys++;
        }
    }

    return keys;
}

/**
 * @brief The frames to ask for: what the face needs, less what the cache holds and what the phone
 * said it does not have.
 */
static int missing(FrameKey *want)
{
    FrameKey needs[FRAME_LINK_NEEDS_MAX];
    int count = needed_keys(needs);
    int wants = 0;

    for (int at = 0; at < count && wants < FRAME_WIRE_MAX_WANT; at++)
    {
        if (!frame_cache_has(needs[at]) && !is_unavailable(needs[at].id))
        {
            want[wants++] = needs[at];
        }
    }

    return wants;
}

/** @brief The platform code this build sends, so the phone serves frames drawn for this screen. */
static uint8_t this_platform(void)
{
#if defined(PBL_PLATFORM_APLITE)
    return FRAME_PLATFORM_APLITE;
#elif defined(PBL_PLATFORM_BASALT)
    return FRAME_PLATFORM_BASALT;
#elif defined(PBL_PLATFORM_CHALK)
    return FRAME_PLATFORM_CHALK;
#elif defined(PBL_PLATFORM_DIORITE)
    return FRAME_PLATFORM_DIORITE;
#elif defined(PBL_PLATFORM_EMERY)
    return FRAME_PLATFORM_EMERY;
#elif defined(PBL_PLATFORM_FLINT)
    return FRAME_PLATFORM_FLINT;
#elif defined(PBL_PLATFORM_GABBRO)
    return FRAME_PLATFORM_GABBRO;
#else
    return FRAME_PLATFORM_UNKNOWN;
#endif
}

/** @brief Writes the request when the outbox sends it, from what is missing right then. */
static uint16_t write_request(uint8_t *out)
{
    FrameKey want[FRAME_WIRE_MAX_WANT];
    int wants = missing(want);

    // the inbox is open by the time anything sends, so its size is read here rather than at open
    uint8_t budget = frame_wire_budget(appmessage_inbox_size());

    FRAME_LOG("frames: ask %d, first %d, budget %d", wants, wants > 0 ? (int)want[0].id : -1, (int)budget);

    return frame_wire_write_request(out, budget, this_platform(), want, wants);
}

/** @brief Queues one request for what is missing, and sets up the next try if it goes unanswered. */
static void ask(void *data)
{
    s_ask_timer = NULL;
    s_launch_pending = false;

    FrameKey want[FRAME_WIRE_MAX_WANT];

    if (missing(want) == 0)
    {
        s_retry_stage = 0;
        return;
    }

    // a phone that is not there hears nothing. the link coming back asks again. this reads the same
    // link state the link listener hears change, so the two always agree on whether the phone is there
    if (!system_store_bluetooth())
    {
        return;
    }

    appmessage_send_frame_request();

    // the outbox queue already tries a nacked send again, so this covers an ask the phone took and
    // never answered
    if (s_retry_stage < ARRAY_LENGTH(s_retry_ms))
    {
        ask_in(s_retry_ms[s_retry_stage++]);
    }
}

/** @brief The hold ran out without its frame, so the face decides again and shows its fallback. */
static void on_hold_over(void *data)
{
    s_hold_timer = NULL;
    frame_show_hold_over(&s_hold);

    if (s_config.changed)
    {
        s_config.changed();
    }
}

/**
 * @brief The phone turned a frame down. It is not asked for again, and a hold waiting on it ends now
 * rather than when its time runs out.
 */
static void turned_down(uint16_t id)
{
    mark_unavailable(id);

    if (s_hold.active && !s_hold.over && s_hold.id == id)
    {
        if (s_hold_timer)
        {
            app_timer_cancel(s_hold_timer);
        }

        on_hold_over(NULL);
    }
}

#if FRAME_LOG_ON
/** @brief The time in ms, for the log's write timings. */
static int32_t now_ms(void)
{
    time_t seconds;
    uint16_t ms;
    time_ms(&seconds, &ms);
    return (int32_t)(seconds % 100000) * 1000 + ms;
}
#endif

/** @brief Takes one FRAME_DATA chunk in. */
static void take(const uint8_t *data, uint16_t length)
{
    FrameChunk chunk;

    if (!frame_wire_read_chunk(data, length, FRAME_MAX_BYTES, &chunk))
    {
        FRAME_LOG("frames: chunk of %d bytes turned away", (int)length);
        return;
    }

    if (chunk.flags & FRAME_WIRE_NOT_AVAILABLE)
    {
        FRAME_LOG("frames: phone has no %d", (int)chunk.id);
        turned_down(chunk.id);
        return;
    }

    // a phone running other code than this build could send a frame of the same id that draws
    // something else. only the hash this build expects is taken, and that phone will never send it
    FrameKey key;

    if (!served_key(chunk.id, &key) || key.hash != chunk.hash)
    {
        FRAME_LOG("frames: %d does not match this build", (int)chunk.id);
        turned_down(chunk.id);
        return;
    }

    // a frame nothing needs now, or one the cache holds already, writes nothing
    FrameKey needs[FRAME_LINK_NEEDS_MAX];
    int count = needed_keys(needs);
    bool needed = false;

    for (int at = 0; at < count; at++)
    {
        needed = needed || needs[at].id == chunk.id;
    }

    if (!needed || frame_cache_has(key))
    {
        return;
    }

#if FRAME_LOG_ON
    int32_t started = now_ms();
#endif
    FrameTake took = frame_cache_take(&chunk, needs, count);

    FRAME_LOG("frames: chunk %d at %d, %d bytes, %d ms, heap %d", (int)chunk.id, (int)chunk.offset,
              (int)chunk.length, (int)(now_ms() - started), (int)heap_bytes_free());

    if (took == FRAME_TAKE_FAILED)
    {
        FRAME_LOG("frames: %d dropped", (int)chunk.id);
        return;
    }

    if (took != FRAME_TAKE_DONE)
    {
        return;
    }

    FRAME_LOG("frames: kept %d, %d bytes", (int)chunk.id, (int)chunk.total);

    if (s_has_missed && s_missed == chunk.id)
    {
        s_has_missed = false;
    }

    if (s_config.changed)
    {
        s_config.changed();
    }

    // a request carries 3 frames and a face can need more, so the rest are asked for now rather than
    // at the next retry. with nothing left, the retry waiting for these frames goes
    FrameKey want[FRAME_WIRE_MAX_WANT];

    if (missing(want) > 0)
    {
        trigger(SOON_DELAY_MS);
    }
    else if (s_ask_timer)
    {
        app_timer_cancel(s_ask_timer);
        s_ask_timer = NULL;
        s_retry_stage = 0;
    }
}

/** @brief The face wanted a frame the watch does not have. Asks soon, once for each frame missed. */
static void missed(uint16_t id)
{
    if (s_has_missed && s_missed == id)
    {
        return;
    }

    s_missed = id;
    s_has_missed = true;
    trigger(SOON_DELAY_MS);
}

#if defined(SYSTEM_STORE_LINK_LISTENERS)
/** @brief The phone link dropped or came back. A return asks for whatever is still missing. */
static void on_link(void)
{
    FRAME_LOG("frames: link %d", (int)system_store_bluetooth());

    if (system_store_bluetooth())
    {
        trigger(SOON_DELAY_MS);
    }
}
#endif

void frame_link_open(const FrameLinkConfig *config)
{
    s_config = *config;
    frame_cache_init(config->index_key, config->chunk_base);
    s_open = true;
    appmessage_on_frame_data(take);
    appmessage_on_frame_request(write_request);

#if defined(SYSTEM_STORE_LINK_LISTENERS)
    system_store_add_link_listener(on_link);
#endif

    if (frame_cache_enabled())
    {
        s_launch_pending = true;
        ask_in(LAUNCH_DELAY_MS);
    }
}

void frame_link_sync(void)
{
    // new settings are a new chance for a frame that would not decode, since the heap is laid out afresh
    s_has_failed = false;
    trigger(SOON_DELAY_MS);
}

/**
 * @brief Whether a missing frame can still reach the watch: one the phone serves for this platform,
 * has not turned down, and that did not fail to decode.
 */
static bool can_come(uint16_t id)
{
    FrameKey key;

    return frame_cache_enabled() && served_key(id, &key) && !is_unavailable(id) && !(s_has_failed && s_failed == id);
}

FrameShow frame_link_pick(uint16_t id, bool showing)
{
    bool failed = s_has_failed && s_failed == id;
    bool available = !failed && frame_link_source(id) != FRAME_SOURCE_NONE;

    if (!available && !failed)
    {
        missed(id);
    }

    // a frame that can never come is not held for, so the fallback shows at once
    bool coming = can_come(id) && system_store_bluetooth();
    FrameShowStep step = frame_show_decide(&s_hold, id, available, showing, coming);

    if ((step.start || step.stop) && s_hold_timer)
    {
        app_timer_cancel(s_hold_timer);
        s_hold_timer = NULL;
    }

    if (step.start)
    {
        s_hold_timer = app_timer_register(FRAME_LINK_HOLD_MS, on_hold_over, NULL);
    }

    return step.show;
}

void frame_link_end_hold(void)
{
    if (s_hold_timer)
    {
        app_timer_cancel(s_hold_timer);
        s_hold_timer = NULL;
    }

    s_hold = (FrameHold){0};
}

#endif
