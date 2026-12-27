/**
 * @file appmessage.h
 * @brief AppMessage transport. Decodes the inbox and notifies the app through per-channel
 * handlers, and queues the outbound weather, stock, calendar, phone battery, now playing, and crypto
 * requests through one outbox.
 *
 * @ingroup lib_io
 */
#pragma once
#include <pebble.h>

#include "io/long_text.h"
#include "weather/weather_reading.h"

/**
 * @addtogroup lib_io
 * @{
 */

// per-channel handler types. a store or a face registers only the channels it cares about, so
// the appmessage pipeline stays separate from who reads the data

/**
 * @brief Called with one weather message, holding every group of readings it carried.
 *
 * The message is read straight off the inbox, so it only lives for this call. The pipeline does
 * not know the unit label. The face adds "°C" or "°F" from its own setting when it draws.
 *
 * @param msg The message. weather_reading_apply turns it into the kept reading.
 */
typedef void (*WeatherHandler)(const WeatherMessage *msg);

/**
 * @brief Called with a fresh pair of coordinates.
 *
 * @param lat Latitude, pre-formatted as a dash string like "33-44".
 * @param lon Longitude, pre-formatted as a dash string like "-112-07".
 */
typedef void (*CoordsHandler)(const char *lat, const char *lon);

/**
 * @brief Called after a settings save that changed something.
 *
 * @param time_or_date_changed True when the date or time format changed, so the face should
 *   re-render the clock.
 */
typedef void (*SettingsChangedHandler)(bool time_or_date_changed);

/**
 * @brief Called when the wearer switches the temperature unit on the settings page.
 *
 * Not called for a restore, which brings the unit any reading already on the watch was fetched in.
 *
 * @param fahrenheit True when the new unit is Fahrenheit.
 */
typedef void (*UnitChangedHandler)(bool fahrenheit);

/**
 * @brief Called with a packed watchlist strip, the stock one or the crypto one. The handler owns the
 * wire format.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 */
typedef void (*StockStripHandler)(const uint8_t *buf, uint16_t len);

/**
 * @brief Called with a packed agenda strip. The store owns the wire format.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 */
typedef void (*CalendarStripHandler)(const uint8_t *buf, uint16_t len);

/**
 * @brief Called with the phone's battery level.
 *
 * @param level The level from 0 to 100, PHONE_NO_LEVEL when the phone has no reading yet, or
 *   WIRE_NO_PLUGIN while no plugin on the phone serves it.
 */
typedef void (*PhoneBatteryHandler)(int level);

/**
 * @brief Called with what the phone is playing.
 *
 * The text is read straight off the inbox, so it only lives for this call.
 *
 * @param title The song's title, empty for none.
 * @param artist Who it is by, empty for none.
 * @param playing True while it plays.
 */
typedef void (*MusicHandler)(const char *title, const char *artist, bool playing);

/**
 * @brief Called with whether the phone says no plugin on it serves now playing, which it sends as
 * WIRE_NO_PLUGIN in place of playing.
 *
 * It is called for every now playing message, just before the music handler for the same message, so
 * a store can take both in together.
 *
 * @param no_plugin True while no plugin on the phone serves now playing.
 */
typedef void (*MusicNoPluginHandler)(bool no_plugin);

/**
 * @brief Called with the album art the phone sent, as raw wire bytes.
 *
 * The bytes are read straight off the inbox, so they only live for this call. wire/music_art.h reads
 * them.
 *
 * @param buf The art as the phone packed it.
 * @param len How many bytes there are.
 */
typedef void (*MusicArtHandler)(const uint8_t *buf, uint16_t len);

/**
 * @brief Called with a packed readings strip or one reading's icon, as raw wire bytes.
 *
 * The bytes are read straight off the inbox, so they only live for this call. wire/readings_wire.h
 * reads them.
 *
 * @param buf The bytes as the phone packed them.
 * @param len How many bytes there are.
 */
typedef void (*ReadingsHandler)(const uint8_t *buf, uint16_t len);

/**
 * @brief Called with one chunk of a served frame, as the phone packed it.
 *
 * @param buf The chunk's bytes, which only live for this call.
 * @param len How many there are.
 */
typedef void (*FrameDataHandler)(const uint8_t *buf, uint16_t len);

/**
 * @brief Writes a served frame request at the moment it goes out.
 *
 * @param out Where it goes, at least FRAME_WIRE_REQUEST_MAX bytes.
 * @return How many bytes it wrote.
 */
typedef uint16_t (*FrameRequestWriter)(uint8_t *out);

/**
 * @brief Called once after every inbox message is fully handled.
 *
 * Lets a store that took several channels in one push save them together in one write, rather
 * than once per channel.
 */
typedef void (*InboxCompleteHandler)(void);

// each channel holds one handler, and a later call replaces it. NULL clears it, so the channel's
// messages are dropped
void appmessage_on_weather(WeatherHandler cb);                   /**< @brief One weather message, every group it carried */
void appmessage_on_coords(CoordsHandler cb);                     /**< @brief Latitude and longitude */
void appmessage_on_settings_changed(SettingsChangedHandler cb);  /**< @brief A setting changed on the phone */
void appmessage_on_unit_changed(UnitChangedHandler cb);          /**< @brief The wearer switched the temperature unit */
void appmessage_on_stock_strip(StockStripHandler cb);            /**< @brief Packed watchlist strip */
void appmessage_on_crypto_strip(StockStripHandler cb);           /**< @brief Packed crypto strip. Does nothing on a face without the crypto keys */
void appmessage_on_calendar_strip(CalendarStripHandler cb);      /**< @brief Packed agenda strip */
void appmessage_on_phone_battery(PhoneBatteryHandler cb);        /**< @brief The phone's battery. Does nothing on a face without the phone keys */
void appmessage_on_music(MusicHandler cb);                       /**< @brief What the phone is playing. Does nothing on a face without the music keys */
void appmessage_on_music_no_plugin(MusicNoPluginHandler cb);     /**< @brief Whether no plugin serves now playing, just before each music message. Does nothing on a face without the music keys */
void appmessage_on_music_art(MusicArtHandler cb);                /**< @brief Album art. Does nothing on a face without the album art key */
void appmessage_on_readings_strip(ReadingsHandler cb);           /**< @brief Packed readings strip. Does nothing on a face without the readings keys */
void appmessage_on_readings_icon(ReadingsHandler cb);            /**< @brief One reading's icon. Does nothing on a face without the reading icon key */
void appmessage_on_frame_data(FrameDataHandler cb);              /**< @brief A served frame chunk. Does nothing on a face without the frame keys */
void appmessage_on_frame_request(FrameRequestWriter cb);         /**< @brief Writes the served frame request when it goes. Does nothing on a face without the frame keys */

/**
 * @brief Queues a served frame request. The writer appmessage_on_frame_request set runs when the
 * request actually goes, so it says what the watch wants then rather than when it was queued. A
 * request already waiting is kept.
 *
 * Does nothing on a face without the frame keys.
 */
void appmessage_send_frame_request(void);

/**
 * @brief The inbox size appmessage_open settled on, after holding it to what the platform allows.
 *
 * @return The size in bytes, or 0 before appmessage_open.
 */
uint32_t appmessage_inbox_size(void);

/**
 * @brief Sets up one text setting too long for the settings blob, on a message key of the face's own.
 *
 * A settings field lives in a blob of at most 256 bytes, so a face keeps a longer text itself, split
 * over as many persist keys as it needs. The phone sends it on its key with every save. The transport
 * hands it to the receiver only when it differs from what the provider writes, so an unchanged save
 * changes nothing, and adds the provider's text to the settings reply so the settings page reopens on
 * it. A later call replaces the setting.
 *
 * Call it before appmessage_open, which sizes the outbox to hold the text at its cap. A call after that
 * is logged and refused, and so is one missing the provider or the receiver, or with a cap past
 * LONG_TEXT_CAP_MAX. appmessage_open also logs and leaves out a text whose cap the outbox cannot hold
 * beside the rest of the settings reply, or the inbox cannot hold on its own. The provider writes into
 * a stack buffer of the cap's size for the one send or compare, so nothing holds a worst case buffer
 * between them.
 *
 * @code
 * appmessage_set_long_text(MESSAGE_KEY_APPEARANCE_PALETTE, 400, palette_write, palette_store);
 * appmessage_open(4096);
 * @endcode
 *
 * @param key The `MESSAGE_KEY_*` value the text rides on, which the face declares.
 * @param cap The most bytes the text takes, its end included, up to LONG_TEXT_CAP_MAX.
 * @param provider Writes the text the face holds.
 * @param receiver Stores a text that arrived.
 */
void appmessage_set_long_text(uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver);

/**
 * @brief Adds work to run once after a whole inbound message is handled, after every channel in it.
 *
 * Unlike the channel handlers, this adds to a list rather than replacing a handler, so several
 * stores can each commit what one message brought them. Adding the same function twice does
 * nothing.
 *
 * @param cb The work to run. NULL is ignored.
 */
void appmessage_add_inbox_complete(InboxCompleteHandler cb);

/**
 * @brief Register the SDK callbacks and open the inbox and outbox.
 *
 * Call after settings_init and after the channel handlers are installed. The outbox is sized from
 * the face's settings table, counting every string at its full buffer, so it needs nothing from the
 * face.
 *
 * The inbox is the face's to size, because the biggest message in is the settings page's save and
 * Clay sends every message key in it, including ones the watch never reads. Add up the longest
 * value each key on the settings page can hold plus 7 bytes of header per key, and leave some room
 * over. A message bigger than the inbox is dropped whole and logged with its reason, so a settings
 * save that never lands is the sign the number is too small.
 *
 * @param inbox_size The inbox buffer in bytes. Anything over the platform maximum opens at the
 *   maximum.
 */
void appmessage_open(uint32_t inbox_size);

/**
 * @brief Asks the phone for a fresh weather reading. The weather store calls this on its
 * turn on the shared cadence. On a face that does not declare the weather keys it sends
 * nothing and logs one warning the first time it is called. The weather keys are
 * WEATHER_REQUEST, WEATHER_TEMPERATURE, WEATHER_CONDITIONS, and WEATHER_OK, and a face that
 * declares only some of them fails to build, with each missing one named.
 */
void appmessage_request_weather(void);

/**
 * @brief Asks the phone for fresh quotes. The stock store calls this on its turn on the
 * shared cadence. On a face whose stocks come from a plugin alone it also tells the phone the face
 * shows them, so it subscribes to the plugin.
 * Does nothing on faces that do not declare the stock keys.
 */
void appmessage_request_stock(void);

/**
 * @brief Tells the phone the face no longer shows stocks, so it ends its plugin subscription and stops
 * waking the watch on every quote. The stock store calls this when a face whose stocks come from a
 * plugin alone starts it not live or switches it off. Goes out as STOCK_REQUEST 0, and does nothing on
 * any other face, where the phone has its own providers to fetch from.
 */
void appmessage_release_stock(void);

/**
 * @brief Asks the phone for a fresh agenda. The calendar store calls this on its turn on the
 * shared cadence. Does nothing on faces that do not declare the calendar keys.
 */
void appmessage_request_calendar(void);

/**
 * @brief Asks the phone for its battery level. The phone battery store calls this at launch and when
 * the phone comes back. Does nothing on a face that does not declare PHONE_BATTERY and PHONE_REQUEST.
 */
void appmessage_request_phone(void);

/**
 * @brief Tells the phone the face no longer shows the phone's battery, so it ends its subscription and
 * stops waking the watch on every change in the level. The phone battery store calls this when a face
 * starts it not live. Goes out as PHONE_REQUEST 0, and does nothing on a face without the keys.
 */
void appmessage_release_phone(void);

/**
 * @brief Asks the phone for its crypto pairs, which also tells it the face shows them, so it
 * subscribes to the plugin. The crypto store calls this at launch and on its turn on the shared
 * cadence. Goes out as CRYPTO_REQUEST 1, and does nothing on a face that does not declare CRYPTO_STRIP
 * and CRYPTO_REQUEST.
 */
void appmessage_request_crypto(void);

/**
 * @brief Tells the phone the face no longer shows crypto, so it ends its subscription and stops
 * waking the watch on every quote. The crypto store calls this when a face starts it not live or
 * switches it off. Goes out as CRYPTO_REQUEST 0, and does nothing on a face without the keys.
 */
void appmessage_release_crypto(void);

/**
 * @brief Asks the phone what it is playing. The now playing store calls this at launch and when the
 * phone comes back. Does nothing on a face that does not declare the four music keys.
 */
void appmessage_request_music(void);

/**
 * @brief Tells the phone the face no longer shows what is playing, so it ends its subscription and
 * stops waking the watch on every change of track. The now playing store calls this when a face starts
 * it not live. Goes out as MUSIC_REQUEST 0, and does nothing on a face without the keys.
 */
void appmessage_release_music(void);

/**
 * @brief Tells the phone which of the Pebble app's complication slots the face shows, so it
 * subscribes to those picks and no others. Every ask has the phone send the strip and the shown
 * slots' icons again. The readings store calls this at launch, when the phone comes back, and when
 * the slots it shows or its icon size change. Goes out as READINGS_REQUEST holding the ask, and does
 * nothing on a face without the readings keys.
 *
 * @param ask The slots and the icon size, packed by readings_wire_ask. An ask with no slots tells
 *   the phone the face shows none, so it ends its subscriptions.
 */
void appmessage_request_readings(uint32_t ask);

/** @} */
