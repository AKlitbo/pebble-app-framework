/**
 * @file appmessage.c
 * @brief AppMessage transport: weather requests out, settings + readings in. Decodes
 * the wire format and hands results to the app through handlers, so it never
 * reaches into the UI itself.
 *
 * @ingroup lib_io
 */
#include "io/appmessage/appmessage_stores.h"
#include "io/appmessage/appmessage_features.h"

#include "io/callback_list.h"
#if defined(APPMESSAGE_HAS_READINGS_PANELS)
#include "io/readings_kept.h"
#endif
#include "io/outbox_queue.h"
#include "io/tuple_read.h"
#include "math/scale.h"
#include "wire/phone_level.h"
#include "system/log.h"
#include "system/settings/settings.h"
#include "wire/wire_caps.g.h"
#if defined(APPMESSAGE_HAS_SETTINGS_PREVIEW)
#include "settings/preview.h"
#endif
#include <limits.h>

#if defined(DEV_MODE) && DEV_MODE
// a dev build always lists the dev plugin, since paf build --dev refuses a unit that does not
#include "dev/dev_config.h"
#endif

/**
 * @var s_handlers
 * @brief The registered channel handlers. Each one stays NULL until a consumer opts in.
 */
static struct
{
    WeatherHandler              on_weather;             ///< A weather message arrived
    CoordsHandler               on_coords;              ///< The phone's coordinates arrived
    SettingsChangedHandler      on_settings_changed;    ///< A settings push was applied
    UnitChangedHandler          on_unit_changed;        ///< The wearer switched the temperature unit
    StockStripHandler           on_stock_strip;         ///< The stock strip arrived
#if defined(APPMESSAGE_HAS_CRYPTO)
    StockStripHandler           on_crypto_strip;        ///< The crypto strip arrived
#endif
    CalendarStripHandler        on_calendar_strip;      ///< The calendar strip arrived
#if defined(APPMESSAGE_HAS_PHONE)
    PhoneBatteryHandler         on_phone_battery;       ///< The phone's battery arrived
#endif
#if defined(APPMESSAGE_HAS_MUSIC)
    MusicHandler                on_music;               ///< What the phone is playing arrived
    MusicNoPluginHandler        on_music_no_plugin;     ///< Whether no plugin serves now playing, ahead of each music message
#endif
#if defined(APPMESSAGE_HAS_MUSIC_ART)
    MusicArtHandler             on_music_art;           ///< The album art arrived
#endif
#if defined(APPMESSAGE_HAS_READINGS)
    ReadingsHandler             on_readings_strip;      ///< The readings strip arrived
#endif
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    ReadingsHandler             on_readings_icon;       ///< One reading's icon arrived
#endif
} s_handlers;

static LongText s_long_text; ///< The face's text setting too long for the settings blob, zeroed for none
static LongText s_kept_text; ///< The framework's own long text, the placed Plugin panels, zeroed on a face without them
static bool     s_opened;    ///< Whether appmessage_open has run, after which the outbox size is fixed

/// Both long texts, the face's first, so the reply, a save, and the open treat them alike
static LongText *const s_long_texts[] = {&s_long_text, &s_kept_text};

/// How many long texts there are room for
#define LONG_TEXT_SLOTS (sizeof(s_long_texts) / sizeof(s_long_texts[0]))

/// Room for the work that waits for a whole inbound message, one entry per store that wants it
#define INBOX_COMPLETE_MAX 4

static CallbackListFn s_inbox_complete_entries[INBOX_COMPLETE_MAX]; ///< That work, in the order it was added
static CallbackList s_inbox_complete = {s_inbox_complete_entries, INBOX_COMPLETE_MAX, 0}; ///< The list over that storage

void appmessage_on_weather(WeatherHandler cb)                  { s_handlers.on_weather = cb; }
void appmessage_on_coords(CoordsHandler cb)                    { s_handlers.on_coords = cb; }
void appmessage_on_settings_changed(SettingsChangedHandler cb) { s_handlers.on_settings_changed = cb; }
void appmessage_on_unit_changed(UnitChangedHandler cb)         { s_handlers.on_unit_changed = cb; }
void appmessage_on_stock_strip(StockStripHandler cb)          { s_handlers.on_stock_strip = cb; }
void appmessage_on_calendar_strip(CalendarStripHandler cb)   { s_handlers.on_calendar_strip = cb; }

void appmessage_on_crypto_strip(StockStripHandler cb)
{
#if defined(APPMESSAGE_HAS_CRYPTO)
    s_handlers.on_crypto_strip = cb;
#else
    (void)cb;
#endif
}

void appmessage_on_phone_battery(PhoneBatteryHandler cb)
{
#if defined(APPMESSAGE_HAS_PHONE)
    s_handlers.on_phone_battery = cb;
#else
    (void)cb;
#endif
}

void appmessage_on_music(MusicHandler cb)
{
#if defined(APPMESSAGE_HAS_MUSIC)
    s_handlers.on_music = cb;
#else
    (void)cb;
#endif
}

void appmessage_on_music_no_plugin(MusicNoPluginHandler cb)
{
#if defined(APPMESSAGE_HAS_MUSIC)
    s_handlers.on_music_no_plugin = cb;
#else
    (void)cb;
#endif
}

void appmessage_on_music_art(MusicArtHandler cb)
{
#if defined(APPMESSAGE_HAS_MUSIC_ART)
    s_handlers.on_music_art = cb;
#else
    (void)cb;
#endif
}

void appmessage_on_readings_strip(ReadingsHandler cb)
{
#if defined(APPMESSAGE_HAS_READINGS)
    s_handlers.on_readings_strip = cb;
#else
    (void)cb;
#endif
}

void appmessage_on_readings_icon(ReadingsHandler cb)
{
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    s_handlers.on_readings_icon = cb;
#else
    (void)cb;
#endif
}

void appmessage_set_long_text(uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver)
{
    (void)long_text_set(&s_long_text, key, cap, provider, receiver, s_opened);
}

void appmessage_add_inbox_complete(InboxCompleteHandler cb)
{
    // a full list means a store never commits what a message brought, so say so
    if (!callback_list_add(&s_inbox_complete, cb))
    {
        LIB_LOG(APP_LOG_LEVEL_ERROR, "inbox complete list full, dropping a handler");
    }
}

/**
 * @name Outbox queue limits
 *
 * Only one AppMessage send can be in flight at a time, so every outbound message (the weather,
 * stock and calendar requests plus the settings reply) goes through one queue. It sends the head,
 * waits for its sent or failed callback, then sends the next, and drains a pass at a time.
 *
 * A job the phone nacks is held in a failed set and retried on a later pass. Its pkjs was usually
 * asleep or busy, and that first send is often what wakes it. Holding it back means a whole poll is
 * not lost to one nack and left stale until the next interval, and neither is a settings reply.
 * @{
 */
#define REQUEST_RETRY_MAX 3          ///< Retry passes a nacked job gets before it is dropped
#define REQUEST_RETRY_DELAY_MS 5000  ///< Delay before the next retry pass, in ms
/** @} */

static OutboxQueue s_outbox;    ///< What is queued, what nacked, and what is in flight

// whether the face shows the phone's battery, what is playing, crypto, and stocks. the
// request carries it as 1 or 0, read when the request is written rather than when it is queued, so a
// change while the request waits in the queue goes out in it. a change while the request is in flight
// queues one more behind it through outbox_push_changed, so the last message the phone gets always
// carries the latest answer
#if defined(APPMESSAGE_HAS_PHONE)
static bool s_phone_shown = true; ///< PHONE_REQUEST says 1 while true and 0 once the face released it
#endif
#if defined(APPMESSAGE_HAS_MUSIC)
static bool s_music_shown = true; ///< MUSIC_REQUEST says 1 while true and 0 once the face released it
#endif
#if defined(APPMESSAGE_HAS_CRYPTO)
static bool s_crypto_shown = true; ///< CRYPTO_REQUEST says 1 while true and 0 once the face released it
#endif
#if defined(APPMESSAGE_HAS_STOCKS)
static bool s_stock_shown = true; ///< STOCK_REQUEST says 1 while true and 0 once the face released it
#endif
#if defined(APPMESSAGE_HAS_READINGS)
static uint32_t s_readings_ask; ///< READINGS_REQUEST carries this, the slots the face shows and its icon size, read when it is written
#endif
static AppTimer *s_retry_timer; ///< Delay before the next retry pass
static uint32_t  s_outbox_size; ///< The outbox buffer size appmessage_open asked for

static void pump(void);
static uint32_t settings_reply_size(void);
#if defined(APPMESSAGE_HAS_SETTINGS)
static bool write_settings(DictionaryIterator *iter);
#endif

/**
 * @brief Build the message for @p kind and hand it to the outbox.
 *
 * @param kind The job kind to send.
 * @return False if the outbox refused it.
 */
static bool send_job(OutboxKind kind)
{
    // once the outbox opens the message always goes out. one opened and never sent stays half written,
    // and every later begin fails, which would stop every request and reply for the rest of the session
    DictionaryIterator *iter;
    if (app_message_outbox_begin(&iter) != APP_MSG_OK)
    {
        return false;
    }

    switch (kind)
    {
#if defined(APPMESSAGE_HAS_WEATHER)
        case OUTBOX_WEATHER:
            dict_write_uint8(iter, MESSAGE_KEY_WEATHER_REQUEST, 1);
            break;
#endif
#if defined(APPMESSAGE_HAS_STOCKS)
        case OUTBOX_STOCK:
            dict_write_uint8(iter, MESSAGE_KEY_STOCK_REQUEST, s_stock_shown ? 1 : 0);
            break;
#endif
#if defined(HAS_MESSAGE_KEY_CALENDAR_REQUEST)
        case OUTBOX_CALENDAR:
            dict_write_uint8(iter, MESSAGE_KEY_CALENDAR_REQUEST, 1);
            break;
#endif
#if defined(APPMESSAGE_HAS_PHONE)
        case OUTBOX_PHONE:
            dict_write_uint8(iter, MESSAGE_KEY_PHONE_REQUEST, s_phone_shown ? 1 : 0);
            break;
#endif
#if defined(APPMESSAGE_HAS_MUSIC)
        case OUTBOX_MUSIC:
            dict_write_uint8(iter, MESSAGE_KEY_MUSIC_REQUEST, s_music_shown ? 1 : 0);
            break;
#endif
#if defined(APPMESSAGE_HAS_CRYPTO)
        case OUTBOX_CRYPTO:
            dict_write_uint8(iter, MESSAGE_KEY_CRYPTO_REQUEST, s_crypto_shown ? 1 : 0);
            break;
#endif
#if defined(APPMESSAGE_HAS_READINGS)
        case OUTBOX_READINGS:
            dict_write_uint32(iter, MESSAGE_KEY_READINGS_REQUEST, s_readings_ask);
            break;
#endif
#if defined(APPMESSAGE_HAS_SETTINGS)
        case OUTBOX_FRESH:
            // the request key rides back as the marker the phone knows a settings reply by
            dict_write_uint8(iter, MESSAGE_KEY_SETTINGS_REQUEST, SETTINGS_REQUEST_FRESH);
            dict_write_uint8(iter, MESSAGE_KEY_SETTINGS_FRESH, settings_was_fresh() ? 1 : 0);
            break;
        case OUTBOX_SETTINGS:
            if (!write_settings(iter))
            {
                // the outbox is opened at the reply's largest size, so this only happens when that
                // is more than the platform allows, which appmessage_open logs. the phone reads a
                // reply as the whole snapshot, and half of one would seed the config page with the
                // rest missing. so empty it, and still send it so the outbox is left ready
                const uint8_t *start = (const uint8_t *)iter->dictionary;
                dict_write_begin(iter, (uint8_t *)start, (uint16_t)((const uint8_t *)iter->end - start));
            }
            break;
#endif
        default:
            break; // every enqueue sits behind its key's #if, so a kind with no key never gets here
    }

    return app_message_outbox_send() == APP_MSG_OK;
}

/**
 * @brief Add a job to the work queue unless its kind is already pending, then pump either way.
 *
 * @param kind The job kind to send.
 * @param retries Retry passes left if the first send nacks.
 */
// a face that declares no message keys at all has no request to queue, so nothing calls this
__attribute__((unused)) static void enqueue(OutboxKind kind, int retries)
{
    // outbox_push turns away a kind that is already waiting, so a poll that repeats keeps the one
    // already queued. the pump still runs, which only sends when the outbox is free
    outbox_push(&s_outbox, kind, retries);
    pump();
}

/**
 * @brief Queue a kind's answer, with one more send behind an answer already in flight when it changed.
 *
 * @param kind The job kind the answer goes out on.
 * @param changed True when the answer differs from the last one, so one already in flight is stale.
 */
// a face with none of the kinds that ask and release has nothing to call this
__attribute__((unused)) static void enqueue_changed(OutboxKind kind, bool changed)
{
    // an unchanged answer only queues when nothing of its kind is waiting, as any request does
    if (changed)
    {
        outbox_push_changed(&s_outbox, kind, REQUEST_RETRY_MAX);
    }
    else
    {
        outbox_push(&s_outbox, kind, REQUEST_RETRY_MAX);
    }

    pump();
}

/**
 * @brief Note whether the face shows a kind, then queue its ask or release.
 *
 * @param kind The job kind the answer goes out on.
 * @param shown The kind's answer, which the send reads when it is written.
 * @param wanted The new answer, true for an ask and false for a release.
 */
// a face with none of the kinds that ask and release has nothing to call this
__attribute__((unused)) static void enqueue_shown(OutboxKind kind, bool *shown, bool wanted)
{
    bool changed = *shown != wanted;

    *shown = wanted;
    enqueue_changed(kind, changed);
}

/**
 * @brief Move the whole failed set back into the work queue for another pass, then pump.
 *
 * @param data The timer context (unused).
 */
static void retry_pass(void *data)
{
    s_retry_timer = NULL;
    outbox_retry_pass(&s_outbox);
    pump();
}

/**
 * @brief Send the head job when the outbox is free, once the phone is there.
 */
static void pump(void)
{
    if (outbox_busy(&s_outbox))
    {
        return;
    }

    // nothing reaches a phone that isn't there. dump everything and let a store's next poll ask
    // again once it reconnects
    if (!connection_service_peek_pebble_app_connection())
    {
        outbox_clear(&s_outbox);
        if (s_retry_timer)
        {
            app_timer_cancel(s_retry_timer);
            s_retry_timer = NULL;
        }
        return;
    }

    // this pass is done: if any request failed, arm the next pass and stop
    if (s_outbox.queue_len == 0)
    {
        if (s_outbox.failed_len > 0 && !s_retry_timer)
        {
            s_retry_timer = app_timer_register(REQUEST_RETRY_DELAY_MS, retry_pass, NULL);
        }
        return;
    }

    if (send_job(s_outbox.queue[0].kind))
    {
        // taking the head is what marks the outbox busy, so it happens only once the send landed
        outbox_take_head(&s_outbox);
    }
    else
    {
        // the outbox refused it even though the phone is there (rare). hold it for a retry pass and
        // move on, so a stuck head can't wedge the queue
        outbox_hold_failed(&s_outbox, s_outbox.queue[0]);
        outbox_pop_front(&s_outbox);
        pump();
    }
}

void appmessage_request_weather(void)
{
#if defined(APPMESSAGE_HAS_WEATHER)
    enqueue(OUTBOX_WEATHER, REQUEST_RETRY_MAX);
#else
    // a face that starts the weather store live without declaring the keys asks on every poll and
    // never hears back, so say so once rather than leave the panels on placeholders with no clue
    static bool s_warned = false;
    if (!s_warned)
    {
        s_warned = true;
        LIB_LOG(APP_LOG_LEVEL_WARNING, "Weather asked for, but this face declares no weather keys");
    }
#endif
}

void appmessage_request_stock(void)
{
#if defined(APPMESSAGE_HAS_STOCKS)
    enqueue_shown(OUTBOX_STOCK, &s_stock_shown, true);
#endif
}

void appmessage_release_stock(void)
{
#if defined(APPMESSAGE_HAS_STOCKS)
    enqueue_shown(OUTBOX_STOCK, &s_stock_shown, false);
#endif
}

void appmessage_request_calendar(void)
{
#if defined(HAS_MESSAGE_KEY_CALENDAR_REQUEST)
    enqueue(OUTBOX_CALENDAR, REQUEST_RETRY_MAX);
#endif
}

void appmessage_request_phone(void)
{
#if defined(APPMESSAGE_HAS_PHONE)
    enqueue_shown(OUTBOX_PHONE, &s_phone_shown, true);
#endif
}

void appmessage_release_phone(void)
{
#if defined(APPMESSAGE_HAS_PHONE)
    enqueue_shown(OUTBOX_PHONE, &s_phone_shown, false);
#endif
}

void appmessage_request_crypto(void)
{
#if defined(APPMESSAGE_HAS_CRYPTO)
    enqueue_shown(OUTBOX_CRYPTO, &s_crypto_shown, true);
#endif
}

void appmessage_release_crypto(void)
{
#if defined(APPMESSAGE_HAS_CRYPTO)
    enqueue_shown(OUTBOX_CRYPTO, &s_crypto_shown, false);
#endif
}

void appmessage_request_music(void)
{
#if defined(APPMESSAGE_HAS_MUSIC)
    enqueue_shown(OUTBOX_MUSIC, &s_music_shown, true);
#endif
}

void appmessage_release_music(void)
{
#if defined(APPMESSAGE_HAS_MUSIC)
    enqueue_shown(OUTBOX_MUSIC, &s_music_shown, false);
#endif
}

void appmessage_request_readings(uint32_t ask)
{
#if defined(APPMESSAGE_HAS_READINGS)
    // an ask still to be written goes out holding this one, so a fresh flag it carried is kept. the
    // phone would otherwise never hear that the watch is missing what it sent
    if (outbox_unwritten(&s_outbox, OUTBOX_READINGS))
    {
        ask |= s_readings_ask & (uint32_t)READINGS_ASK_FRESH;
    }

    bool changed = s_readings_ask != ask;

    s_readings_ask = ask;
    enqueue_changed(OUTBOX_READINGS, changed);
#else
    (void)ask;
#endif
}

/**
 * @brief The most outbox bytes the settings reply could take, counting everything write_settings
 * writes but the long text. The outbox is opened at this and the long text at its cap, so no
 * settings change can outgrow it later.
 *
 * @return The whole message's size, the dictionary's own header included, or 0 for a face without
 * the settings keys, which never sends it.
 */
static uint32_t settings_reply_size(void)
{
#if defined(APPMESSAGE_HAS_SETTINGS)
    // the dictionary's header, the request marker, and the fields, then the fresh flag. appmessage_open
    // adds the long text once it has checked the text fits
    uint32_t size = dict_calc_buffer_size(1, (uint32_t)sizeof(uint8_t)) + settings_serialized_size_max();
    size += dict_calc_buffer_size(1, (uint32_t)sizeof(uint8_t)) - dict_calc_buffer_size(0);

    return size;
#else
    return 0;
#endif
}

// a face without the settings keys never asks for its settings back, so it sends no reply
#if defined(APPMESSAGE_HAS_SETTINGS)
/**
 * @brief Write the settings reply payload into the outbox iterator.
 *
 * The watch persist is the source of truth so Clay can seed its store from it. Carries the request
 * key as a marker, the current settings, a fresh flag, and the face's long text setting.
 * settings_reply_size counts the first three, and appmessage_open adds the long text once it fits.
 *
 * @param iter The outbox iterator to write into.
 * @return True when all of it was written, false when the outbox ran out of room partway.
 */
static bool write_settings(DictionaryIterator *iter)
{
    // the request key rides back as the marker the phone knows a settings reply by, so it never has
    // to guess from which settings happen to be in the message
    bool written = dict_write_uint8(iter, MESSAGE_KEY_SETTINGS_REQUEST, SETTINGS_REQUEST_FULL) == DICT_OK;
    written = settings_serialize(iter) && written;

    // tell the phone whether we booted with no saved settings (wiped by an install/update), so it
    // can push its own config back instead of letting these defaults seed over it
    written = dict_write_uint8(iter, MESSAGE_KEY_SETTINGS_FRESH, settings_was_fresh() ? 1 : 0) == DICT_OK && written;

    // each long text rides its own key, since it is kept outside the settings table. the provider
    // writes it into a stack buffer that lives only for this send, since dict_write_cstring copies it
    // into the outbox. long_text_set holds the cap to LONG_TEXT_CAP_MAX
    for (size_t index = 0; index < LONG_TEXT_SLOTS; index++)
    {
        const LongText *slot = s_long_texts[index];
        if (slot->cap)
        {
            char held[slot->cap];
            long_text_held(slot, held);
            written = dict_write_cstring(iter, slot->key, held) == DICT_OK && written;
        }
    }

    return written;
}

/**
 * @brief Queue the settings reply so it serializes with the data requests through the one outbox.
 */
static void send_settings(void)
{
    // the phone asks for settings once per launch, so a reply lost to a busy phone at cold boot
    // would leave a wiped watch on defaults all session. it is rebuilt on every send, so a retry
    // always carries the settings as they are now
    enqueue(OUTBOX_SETTINGS, REQUEST_RETRY_MAX);
}
#endif

// only a face with the stock strip, the crypto strip, the calendar strip, album art, or readings calls
// this, and a face with none of them would warn it goes unused. the weather strips ride inside the
// weather message instead
#if defined(HAS_MESSAGE_KEY_STOCK_STRIP) || defined(APPMESSAGE_HAS_CRYPTO) || \
    defined(HAS_MESSAGE_KEY_CALENDAR_STRIP) || defined(APPMESSAGE_HAS_MUSIC_ART) || \
    defined(APPMESSAGE_HAS_READINGS)
/**
 * @brief Find a byte array tuple by key and hand its bytes to a handler.
 *
 * The stock, crypto, and calendar strips, the album art, and the readings all ride as packed byte arrays through a
 * same-signature handler, so one dispatcher covers them. The handler comes in as an argument
 * rather than a table, so it stays out of the binary's .data section.
 *
 * @param iter The dictionary iterator to search.
 * @param key The message key to look up.
 * @param cb The handler to call with the raw bytes, or NULL to do nothing.
 */
static void dispatch_bytes(DictionaryIterator *iter, uint32_t key,
                           void (*cb)(const uint8_t *data, uint16_t len))
{
    if (!cb)
    {
        return;
    }
    Tuple *tuple = dict_find(iter, key);
    if (tuple && tuple->type == TUPLE_BYTE_ARRAY)
    {
        cb(tuple->value->data, tuple->length);
    }
}
#endif

// only a face with one of these weather groups calls this, and a face with none would warn it goes unused
#if defined(APPMESSAGE_HAS_WEATHER_EXTRAS) || defined(APPMESSAGE_HAS_WEATHER_FORECAST) || \
    defined(APPMESSAGE_HAS_WEATHER_AIR)
/**
 * @brief Read one of a weather group's whole numbers, and mark the group as sent when it is there.
 *
 * @param iter The dictionary iterator to search.
 * @param key The message key to look up.
 * @param groups The message's group bits, which gain @p group when the key is there.
 * @param group The WEATHER_GROUP_ bit the key belongs to.
 * @return The number, or INT_MIN when the phone left it out.
 */
static int group_int(DictionaryIterator *iter, uint32_t key, uint8_t *groups, uint8_t group)
{
    Tuple *tuple = dict_find(iter, key);
    if (tuple)
    {
        *groups |= group;
    }

    return tuple_int_or(tuple, INT_MIN);
}
#endif

/**
 * @brief Tell the face its settings moved, with the redraw and the unit switch a save takes.
 *
 * @param layout_changed Whether a field that re-renders the clock moved.
 * @param unit_before The temperature unit before the settings moved.
 * @param restoring True for a restore from the phone, which brings the unit any reading in hand was
 *   fetched in, so nothing converts.
 */
static void settings_moved(bool layout_changed, uint8_t unit_before, bool restoring)
{
    if (s_handlers.on_settings_changed)
    {
        s_handlers.on_settings_changed(layout_changed);
    }

    // a restore brings the phone's unit, which is the unit any reading already here was fetched
    // in. an edit on the page, or a plugin's reading in another unit, is a switch, so the
    // reading in hand converts to match
    uint8_t unit_after = settings_u8(SETTING_TEMPERATURE_UNIT);
    if (unit_after != unit_before && !restoring && s_handlers.on_unit_changed)
    {
        s_handlers.on_unit_changed(unit_after != 0);
    }
}

#if defined(APPMESSAGE_HAS_SETTINGS_PREVIEW)
static SettingsPreview s_preview;  ///< Whether a settings preview is on, and when the page last sent one
static AppTimer *s_preview_timer;  ///< Goes off once the page has been quiet for the preview timeout

static void preview_timed_out(void *data);

/**
 * @brief Put the saved settings back after a preview, and redraw what that moved.
 */
static void preview_revert(void)
{
#if defined(DEV_MODE) && DEV_MODE
    // a dev build keeps the preview on screen after the end. it never saves, so flash holds the
    // wearer's settings from before the dev config, and a reload would put those over the config's
    // values. the cost is a closed page's untried edits showing until the next launch, which only a
    // developer sees
#else
    // the reload brings back the unit the reading in hand was converted away from, so it converts
    // back. no weather is asked for, since a preview never asked for any
    uint8_t unit_before = settings_u8(SETTING_TEMPERATURE_UNIT);
    SettingsInbound settings = settings_reload();
    if (settings.changed)
    {
        settings_moved(settings.layout_changed, unit_before, false);
    }
#endif
}

/**
 * @brief Start the preview timeout, or move it out to a whole timeout from now.
 */
static void preview_timer_arm(void)
{
    uint32_t timeout_ms = SETTINGS_PREVIEW_TIMEOUT_S * 1000;
    if (!s_preview_timer || !app_timer_reschedule(s_preview_timer, timeout_ms))
    {
        s_preview_timer = app_timer_register(timeout_ms, preview_timed_out, NULL);
    }
}

/**
 * @brief The page went quiet for the preview timeout, so put the saved settings back.
 *
 * @param data The timer context (unused).
 */
static void preview_timed_out(void *data)
{
    s_preview_timer = NULL;

    if (settings_preview_timeout(&s_preview, time(NULL)) == SETTINGS_PREVIEW_REVERT)
    {
        preview_revert();
    }
    else if (s_preview.previewing)
    {
        // the timer counts in ms and the clock in whole seconds, so a timer that beats the clock to the
        // timeout waits one more round rather than leave the preview on with no timer to end it
        preview_timer_arm();
    }
}

/**
 * @brief Take a message into the preview state, starting or stopping the timeout to match.
 *
 * @param iter The message.
 * @return What to do with it.
 */
static SettingsPreviewAction preview_take(DictionaryIterator *iter)
{
    // a preview key that does not read as a number counts as a preview, so it saves nothing and the
    // timeout still ends it
    Tuple *preview_t = dict_find(iter, MESSAGE_KEY_SETTINGS_PREVIEW);
    bool fresh_sent = dict_find(iter, MESSAGE_KEY_SETTINGS_FRESH) != NULL;
    SettingsMessageKind kind = settings_preview_kind(preview_t != NULL, tuple_int_or(preview_t, 1), fresh_sent);

    SettingsPreviewAction action = settings_preview_take(&s_preview, kind, time(NULL));

    // only a preview or a keep-alive moves the timeout out. a message that lands during a preview
    // leaves it where it is
    if (action == SETTINGS_PREVIEW_APPLY)
    {
        preview_timer_arm();
    }
    else if (!s_preview.previewing && s_preview_timer)
    {
        app_timer_cancel(s_preview_timer);
        s_preview_timer = NULL;
    }

    return action;
}
#endif

bool appmessage_settings_previewing(void)
{
#if defined(APPMESSAGE_HAS_SETTINGS_PREVIEW)
    return settings_preview_holds_readings(&s_preview);
#else
    return false;
#endif
}

/**
 * @brief Apply an inbox message: weather, coords, and any changed settings.
 *
 * @param iterator The dictionary iterator containing the message.
 * @param context Application context (unused).
 */
static void inbox_received_callback(DictionaryIterator *iterator, void *context)
{
    // the phone asks for the watch's settings on launch, so reply and stop. a phone that already
    // holds settings only asks whether the watch booted empty, which is one field rather than the
    // whole table
#if defined(APPMESSAGE_HAS_SETTINGS)
    Tuple *request = dict_find(iterator, MESSAGE_KEY_SETTINGS_REQUEST);
    if (request)
    {
        if (tuple_int_or(request, SETTINGS_REQUEST_FULL) == SETTINGS_REQUEST_FRESH)
        {
            enqueue(OUTBOX_FRESH, REQUEST_RETRY_MAX);
            return;
        }
        send_settings();
        return;
    }
#endif

    // the settings go in before any reading. a plugin's weather carries the units it is in as
    // settings, so the reading in hand converts to them first and the new reading then lands as it is

    // the long text rides its own key, not the settings table, since it can run past what one persist
    // key holds. it is read straight off the tuple and the face stores it however it splits it
    bool long_text_changed = false;
#if defined(DEV_MODE) && DEV_MODE
    // a dev build never saves, so the phone sends its saved long text back on every launch, and it
    // would land over a walk the dev config lays out after its first screen, so it is held through such
    // a walk. the config itself cannot set the long text, which rides its own channel rather than the
    // settings table, so a face sets it per screen in its own dev_show_layout
    bool long_text_held = dev_config_walk_count() > 0;
#else
    bool long_text_held = false;
#endif

    // a preview lands in memory only. it skips the fresh handling and the weather fetch, and writes no
    // long text, since the long text receivers write straight to flash. a custom colour riding the long
    // text shows with the commit instead
    bool previewing = false;
#if defined(APPMESSAGE_HAS_SETTINGS_PREVIEW)
    SettingsPreviewAction preview = preview_take(iterator);
    if (preview == SETTINGS_PREVIEW_REVERT || preview == SETTINGS_PREVIEW_NOTHING)
    {
        // the end carries only the preview key, so nothing else is read
        if (preview == SETTINGS_PREVIEW_REVERT)
        {
            preview_revert();
        }
        return;
    }
    previewing = preview == SETTINGS_PREVIEW_APPLY;
    long_text_held = long_text_held || previewing;
#endif

    for (size_t index = 0; index < LONG_TEXT_SLOTS && !long_text_held; index++)
    {
        const LongText *slot = s_long_texts[index];
        if (!slot->cap)
        {
            continue;
        }

        Tuple *long_text_t = dict_find(iterator, slot->key);
        // the receiver writes this text straight to flash, so an unended one would carry whatever
        // followed it in the inbox all the way there
        const char *text = long_text_t ? tuple_str_or(long_text_t, NULL) : NULL;
        if (text && long_text_arrived(slot, text))
        {
            long_text_changed = true;
        }
    }

    // decode every settings field the message carries. the table owns which keys
    // exist and how each encodes so this transport never names a field
    // the unit the weather in hand was fetched in, to tell a switch from a save that kept it
    uint8_t unit_before = settings_u8(SETTING_TEMPERATURE_UNIT);

#if defined(DEV_MODE) && DEV_MODE
    // a dev build never saves, so the watch reads as fresh and the phone sends its saved settings back
    // on every launch. the keys the dev config names keep the config's values through that
    SettingsInbound settings = settings_apply_inbox_holding(iterator, dev_config_holds);
#else
    SettingsInbound settings = settings_apply_inbox(iterator);
#endif
    bool moved = settings.changed || long_text_changed;

    // a long text change saves too. a face that keeps the text in storage-only schemas in the chain
    // has it written by this save. every schema is rewritten, which costs a write per
    // blob on a save the wearer made by hand, where a checksum per schema would cost bytes on every face
    bool save = moved;
    bool restoring = false;
#if defined(APPMESSAGE_HAS_SETTINGS)
    // the phone marks a save or a restore from its settings page by sending SETTINGS_FRESH along
    // with it. while the watch is fresh only that message writes to flash, and it always does, since
    // the key existing is what stops the watch asking to be restored on the next launch.
    // anything else that lands first stays in memory. the time zone push on every ready carries a
    // settings field too, and saving it would end fresh before the restore arrived. the phone would
    // then see a watch with settings and never restore it
    // the value tells a restore, 1, from a save on the page, 0. a restore brings the unit the
    // reading in hand was fetched in, and a first save on a fresh watch is the wearer switching
    // a preview carries SETTINGS_FRESH too, the same dict as a save, but only the commit is the page's save
    Tuple *page_t = dict_find(iterator, MESSAGE_KEY_SETTINGS_FRESH);
    bool page = page_t != NULL && !previewing;
    restoring = page && tuple_int_or(page_t, 0) == 1;
    if (settings_was_fresh())
    {
        save = page;
    }
#endif

#if defined(APPMESSAGE_HAS_SETTINGS_PREVIEW)
    // the commit saves even with nothing moved, since the previews already moved every field. a
    // preview, or anything landing during one, saves nothing until the commit
    if (preview == SETTINGS_PREVIEW_SAVE)
    {
        save = true;
    }
    else if (preview != SETTINGS_PREVIEW_SAVE_IF_MOVED)
    {
        save = false;
    }
#endif

    if (save)
    {
        settings_save();
    }

#if defined(APPMESSAGE_HAS_SETTINGS)
    if (page)
    {
        settings_mark_restored();
    }
#endif

    if (moved)
    {
        settings_moved(settings.layout_changed, unit_before, restoring);

        // the phone fetches after the commit, so a preview asks for nothing
        if (settings.weather_changed && !previewing)
        {
            appmessage_request_weather();
        }
    }

    // a face that opts out of weather leaves this whole block out with its keys
#if defined(APPMESSAGE_HAS_WEATHER)
    if (s_handlers.on_weather)
    {
        // the payload is phone-controlled so everything here reads through the tuple helpers. they
        // check the width as well as the type, which the type on its own cannot do: the SDK sizes
        // an int by its length and packs the tuples back to back, so reading int32 off a narrower
        // one picks up the next tuple's key. a value the phone left out of a group it sent reads
        // INT_MIN or NULL, the message's one mark for missing, and weather_reading_apply turns it into
        // no data. nothing reads the values of a group that was not sent
        WeatherMessage msg = {0};

        Tuple *temp_t = dict_find(iterator, MESSAGE_KEY_WEATHER_TEMPERATURE);
        const char *cond = tuple_str_or(dict_find(iterator, MESSAGE_KEY_WEATHER_CONDITIONS), NULL);
        if (temp_t && (temp_t->type == TUPLE_INT || temp_t->type == TUPLE_UINT) && cond)
        {
            // only a flag that reads as 1 makes this a real reading. a missing or malformed one keeps
            // it on the unavailable side, so a failed fetch's status text never shows as a live 0
            msg.groups |= WEATHER_GROUP_CURRENT;
            msg.ok = tuple_int_or(dict_find(iterator, MESSAGE_KEY_WEATHER_OK), 0) == 1;
            msg.temp = tuple_int_or(temp_t, INT_MIN);  // a width it cannot read is no reading, not 0
            msg.cond = cond;
#if defined(HAS_MESSAGE_KEY_WEATHER_CONDITION_LABEL)
            // the sky in words, which only a face that shows it declares a key for
            msg.cond_label = tuple_str_or(dict_find(iterator, MESSAGE_KEY_WEATHER_CONDITION_LABEL), NULL);
#endif
            if (!msg.ok)
            {
                LIB_LOG(APP_LOG_LEVEL_INFO, "Weather Unavailable: %s", cond);
            }
        }

        // each group below is only read by a face that declares all of its keys, the rest leave it
        // out with them. any one of a group's keys present means the phone sent the group
#if defined(APPMESSAGE_HAS_WEATHER_EXTRAS)
        msg.humidity = group_int(iterator, MESSAGE_KEY_WEATHER_HUMIDITY, &msg.groups, WEATHER_GROUP_EXTRA);
        msg.wind_kmh = group_int(iterator, MESSAGE_KEY_WEATHER_WIND_SPEED, &msg.groups, WEATHER_GROUP_EXTRA);
        msg.sunrise = group_int(iterator, MESSAGE_KEY_WEATHER_SUNRISE, &msg.groups, WEATHER_GROUP_EXTRA);
        msg.sunset = group_int(iterator, MESSAGE_KEY_WEATHER_SUNSET, &msg.groups, WEATHER_GROUP_EXTRA);
        Tuple *wind_dir_t = dict_find(iterator, MESSAGE_KEY_WEATHER_WIND_DIR);
        if (wind_dir_t)
        {
            msg.groups |= WEATHER_GROUP_EXTRA;
            msg.wind_dir = tuple_str_or(wind_dir_t, NULL);
        }
#endif

#if defined(APPMESSAGE_HAS_WEATHER_FORECAST)
        msg.uv = group_int(iterator, MESSAGE_KEY_WEATHER_UV_INDEX, &msg.groups, WEATHER_GROUP_FORECAST);
        msg.temp_max = group_int(iterator, MESSAGE_KEY_WEATHER_TEMP_MAX, &msg.groups, WEATHER_GROUP_FORECAST);
        msg.temp_min = group_int(iterator, MESSAGE_KEY_WEATHER_TEMP_MIN, &msg.groups, WEATHER_GROUP_FORECAST);
        msg.precip_chance = group_int(iterator, MESSAGE_KEY_WEATHER_PRECIP_CHANCE, &msg.groups, WEATHER_GROUP_FORECAST);
#endif

#if defined(APPMESSAGE_HAS_WEATHER_AIR)
        msg.feels_like = group_int(iterator, MESSAGE_KEY_WEATHER_FEELS_LIKE, &msg.groups, WEATHER_GROUP_AIR);
        msg.pressure = group_int(iterator, MESSAGE_KEY_WEATHER_PRESSURE, &msg.groups, WEATHER_GROUP_AIR);
        msg.dew_point = group_int(iterator, MESSAGE_KEY_WEATHER_DEW_POINT, &msg.groups, WEATHER_GROUP_AIR);
#endif

        // the forecast strips ride as packed byte arrays. the reader owns the wire format, so they
        // go across as the raw bytes and their length
#if defined(HAS_MESSAGE_KEY_WEATHER_FORECAST_HOURLY)
        Tuple *hourly_t = dict_find(iterator, MESSAGE_KEY_WEATHER_FORECAST_HOURLY);
        if (hourly_t && hourly_t->type == TUPLE_BYTE_ARRAY)
        {
            msg.hourly = hourly_t->value->data;
            msg.hourly_len = hourly_t->length;
        }
#endif
#if defined(HAS_MESSAGE_KEY_WEATHER_FORECAST_DAILY)
        Tuple *daily_t = dict_find(iterator, MESSAGE_KEY_WEATHER_FORECAST_DAILY);
        if (daily_t && daily_t->type == TUPLE_BYTE_ARRAY)
        {
            msg.daily = daily_t->value->data;
            msg.daily_len = daily_t->length;
        }
#endif

        if (msg.groups || msg.hourly || msg.daily)
        {
            s_handlers.on_weather(&msg);
        }
    }
#endif

    // the stock, crypto, and calendar strips ride as packed byte arrays. each is opt-in via its own key,
    // and the store owns the wire format, so we just hand the raw bytes on
#if defined(HAS_MESSAGE_KEY_STOCK_STRIP)
    dispatch_bytes(iterator, MESSAGE_KEY_STOCK_STRIP, s_handlers.on_stock_strip);
#endif
#if defined(APPMESSAGE_HAS_CRYPTO)
    dispatch_bytes(iterator, MESSAGE_KEY_CRYPTO_STRIP, s_handlers.on_crypto_strip);
#endif
#if defined(HAS_MESSAGE_KEY_CALENDAR_STRIP)
    dispatch_bytes(iterator, MESSAGE_KEY_CALENDAR_STRIP, s_handlers.on_calendar_strip);
#endif
#if defined(APPMESSAGE_HAS_MUSIC_ART)
    dispatch_bytes(iterator, MESSAGE_KEY_MUSIC_ARTWORK, s_handlers.on_music_art);
#endif
    // the strip goes before the icon, so an icon riding in the same message lands on the new strip
#if defined(APPMESSAGE_HAS_READINGS)
    dispatch_bytes(iterator, MESSAGE_KEY_READINGS_STRIP, s_handlers.on_readings_strip);
#endif
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    dispatch_bytes(iterator, MESSAGE_KEY_READINGS_ICON, s_handlers.on_readings_icon);
#endif

    // the phone's battery rides as one whole number. a width the helper cannot read is no reading
#if defined(APPMESSAGE_HAS_PHONE)
    Tuple *phone_t = dict_find(iterator, MESSAGE_KEY_PHONE_BATTERY);
    if (phone_t && s_handlers.on_phone_battery)
    {
        s_handlers.on_phone_battery(phone_level_read(tuple_int_or(phone_t, PHONE_NO_LEVEL)));
    }
#endif

    // the phone sends the title, the artist, and playing together. playing is always a number, so a
    // message holding it is a whole track. a bridge can drop a tuple holding an empty string, so the
    // title and the artist are not what marks one, and a line left out, or one that is not text,
    // reads as empty. that is how a clear for nothing playing still lands. playing carries the no
    // plugin marker in place of 1 or 0 while nothing on the phone serves now playing, and that goes to
    // its own handler just before the music handler
#if defined(APPMESSAGE_HAS_MUSIC)
    Tuple *music_playing_t = dict_find(iterator, MESSAGE_KEY_MUSIC_PLAYING);
    if (music_playing_t)
    {
        int32_t music_playing = tuple_int_or(music_playing_t, 0);

        if (s_handlers.on_music_no_plugin)
        {
            s_handlers.on_music_no_plugin(music_playing == WIRE_NO_PLUGIN);
        }

        if (s_handlers.on_music)
        {
            const char *music_title = tuple_str_or(dict_find(iterator, MESSAGE_KEY_MUSIC_TITLE), "");
            const char *music_artist = tuple_str_or(dict_find(iterator, MESSAGE_KEY_MUSIC_ARTIST), "");
            s_handlers.on_music(music_title, music_artist, music_playing == 1);
        }
    }
#endif

    // coordinates arrive as strings already laid out by the face's own formatter, so their shape is
    // the face's choice and nothing here reads it. a fix is the pair, so both have to be there and
    // both have to be strings. one missing, or one a face's formatter sent as a number, would hand
    // the store an empty half and blank a good coordinate
#if defined(APPMESSAGE_HAS_LOCATION)
    const char *lat = tuple_str_or(dict_find(iterator, MESSAGE_KEY_LOCATION_LATITUDE), NULL);
    const char *lon = tuple_str_or(dict_find(iterator, MESSAGE_KEY_LOCATION_LONGITUDE), NULL);
    if (lat && lon && s_handlers.on_coords)
    {
        s_handlers.on_coords(lat, lon);
    }
#endif

    // the whole message is dispatched: let a store that took several channels commit them
    // once (the weather store repaints and saves once here rather than once per channel)
    callback_list_fire(&s_inbox_complete);
}

/**
 * @brief Log a dropped inbox message.
 *
 * @param reason The reason the message was dropped.
 * @param context Application context (unused).
 */
static void inbox_dropped_callback(AppMessageResult reason, void *context)
{
    // a message bigger than the inbox is dropped whole with APP_MSG_BUFFER_OVERFLOW, which is the
    // sign a face's inbox size is too small for its settings page. it logs in every build, since a
    // save dropped this way leaves the settings looking broken with nothing else to say why
    APP_LOG(APP_LOG_LEVEL_ERROR, "Message dropped: %d", (int)reason);
}

/**
 * @brief Outbox send was nacked (usually the phone's pkjs is asleep).
 *
 * Frees the outbox and holds the job for a later retry pass while it has retries left, then pumps
 * the rest of the queue.
 *
 * @param iter The dictionary iterator.
 * @param reason The reason the message failed.
 * @param context Application context (unused).
 */
static void outbox_failed_callback(DictionaryIterator *iter, AppMessageResult reason, void *context)
{
    LIB_LOG(APP_LOG_LEVEL_WARNING, "Outbox failed: %d", (int)reason);

    // the in-flight send is done (nacked). hold a real request for a later retry pass, then carry
    // on with the queue. the send often wakes an asleep pkjs so the next pass tends to land.
    // outbox_release hands back what was in flight as it frees the slot, so the kind hold_failed
    // reads is the nacked job's rather than the cleared one's
    outbox_hold_failed(&s_outbox, outbox_release(&s_outbox));
    pump();
}

/**
 * @brief Outbox delivered. Frees the outbox and sends the next queued job.
 *
 * @param iter The dictionary iterator.
 * @param context Application context (unused).
 */
static void outbox_sent_callback(DictionaryIterator *iter, void *context)
{
    // the in-flight send landed, so free the outbox and send the next queued job
    outbox_release(&s_outbox);
    pump();
}

void appmessage_open(uint32_t inbox_size)
{
    app_message_register_inbox_received(inbox_received_callback);
    app_message_register_inbox_dropped(inbox_dropped_callback);
    app_message_register_outbox_failed(outbox_failed_callback);
    app_message_register_outbox_sent(outbox_sent_callback);

    // both buffers come off the heap, and the platform maximum is the most the SDK will open
    uint32_t outbox_max = app_message_outbox_size_maximum();
    uint32_t inbox_max = app_message_inbox_size_maximum();

    // an inbox under the SDK minimum would drop every message the phone sends
    inbox_size = (uint32_t)clamp_int((int)inbox_size, APP_MESSAGE_INBOX_SIZE_MINIMUM, (int)inbox_max);

    // the biggest thing the watch sends is the settings reply, and every string in it is counted at
    // its full buffer, so no settings change can outgrow the outbox later. a face with no settings
    // at all still needs room for a one byte request
    uint32_t outbox_size = settings_reply_size();
    uint32_t request_size = dict_calc_buffer_size(1, (uint32_t)sizeof(uint8_t));
#if defined(APPMESSAGE_HAS_READINGS)
    // the readings ask packs the slots and the icon size into four bytes
    if (request_size < dict_calc_buffer_size(1, (uint32_t)sizeof(uint32_t)))
    {
        request_size = dict_calc_buffer_size(1, (uint32_t)sizeof(uint32_t));
    }
#endif
    if (outbox_size < request_size)
    {
        outbox_size = request_size;
    }

#if defined(APPMESSAGE_HAS_READINGS_PANELS)
    // the placed Plugin panels ride the framework's own long text, so a face's own long text, such as a
    // packed list of colours, keeps its slot
    (void)long_text_set(&s_kept_text, MESSAGE_KEY_READINGS_PANELS_KEPT, READINGS_KEPT_LEN, readings_kept_write,
                        readings_kept_store, false);
#endif

    // a long text the outbox cannot hold beside the rest of the reply would send every reply empty,
    // and one the inbox cannot hold beside the texts before it would drop every save, since a save
    // carries them all at once. one that misses either is left out
    uint32_t inbox_left = inbox_size - dict_calc_buffer_size(0);
    for (size_t index = 0; index < LONG_TEXT_SLOTS; index++)
    {
        LongText *slot = s_long_texts[index];
        if (!slot->cap)
        {
            continue;
        }

        uint32_t text_bytes = dict_calc_buffer_size(1, (uint32_t)slot->cap) - dict_calc_buffer_size(0);
#if defined(APPMESSAGE_HAS_SETTINGS)
        uint32_t *reply = &outbox_size;
#else
        // with no settings reply the text never goes out, so the outbox stays as it is
        uint32_t reply_only = outbox_size;
        uint32_t *reply = &reply_only;
#endif
        if (!long_text_take(text_bytes, reply, outbox_max, &inbox_left))
        {
            LIB_LOG(APP_LOG_LEVEL_ERROR, "long text cap %d does not fit outbox %d or inbox %d, so it is left out",
                    (int)slot->cap, (int)outbox_max, (int)inbox_size);
            *slot = (LongText){0};
        }
    }

    s_outbox_size = outbox_size < outbox_max ? outbox_size : outbox_max;
    if (outbox_size > outbox_max)
    {
        // a settings table this big could write a reply the outbox cannot hold, and one that
        // does not fit goes out empty
        LIB_LOG(APP_LOG_LEVEL_ERROR, "settings reply %d over outbox %d", (int)outbox_size, (int)outbox_max);
    }

    // the outbox size is fixed from here, which is what makes appmessage_set_long_text refuse a later call
    s_opened = true;

    // a failed open leaves every message in both directions going nowhere, so say so rather than
    // leave the panels on placeholders with no clue why. like a dropped message, it logs in every build
    AppMessageResult result = app_message_open(inbox_size, s_outbox_size);
    if (result != APP_MSG_OK)
    {
        APP_LOG(APP_LOG_LEVEL_ERROR, "open failed %d in %d out %d",
                (int)result, (int)inbox_size, (int)s_outbox_size);
    }
}
