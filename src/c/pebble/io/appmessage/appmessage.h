/**
 * @file appmessage.h
 * @brief AppMessage transport. Decodes the inbox and hands each channel to its handler, and queues
 * the outbound requests through one outbox.
 *
 * A face opens it, hears a settings save, keeps a long text setting, and can ask for the weather.
 * The stores' own channels, requests, and releases are in appmessage_stores.h, which a face never
 * includes.
 *
 * @ingroup lib_io
 */
#pragma once
#include <pebble.h>

#include "io/long_text.h"

/**
 * @addtogroup lib_io
 * @{
 */

/**
 * @brief Called after a settings save that changed something.
 *
 * @param time_or_date_changed True when the date or time format changed, so the face should
 *   re-render the clock.
 */
typedef void (*SettingsChangedHandler)(bool time_or_date_changed);

/**
 * @brief Hand it the function to call after a settings save that changed something. A later call
 * replaces it, and NULL clears it.
 *
 * @param cb The function, or NULL for none.
 */
void appmessage_on_settings_changed(SettingsChangedHandler cb);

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
 * is refused, and so is one missing the provider or the receiver, or with a cap past
 * LONG_TEXT_CAP_MAX. appmessage_open also leaves out a text whose cap the outbox cannot hold beside the
 * rest of the settings reply, or the inbox cannot hold on its own. A dev build logs each of these. The provider writes into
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
 * @brief Register the SDK callbacks and open the inbox and outbox.
 *
 * Call after settings_init and after the channel handlers are installed. The outbox is sized from
 * the face's settings table, counting every string at its full buffer, so it needs nothing from the
 * face.
 *
 * The inbox is the face's to size, because the biggest message in is the settings page's save and
 * Clay sends every message key in it, including ones the watch never reads. Add up the longest
 * value each key on the settings page can hold plus 7 bytes of header per key, and leave some room
 * over. A long text setting, and the kept Plugin panels on a face with them, ride the same save, so
 * count each at its full cap too. The check this runs at open weighs each long text against the
 * inbox on its own and not the rest of the save beside it, so it cannot catch an inbox sized for the
 * long texts alone. A message bigger than the inbox is dropped whole and logged with its reason, so a
 * settings save that never lands is the sign the number is too small.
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

/** @} */
