/**
 * @file readings_store.h
 * @brief Active readings store: the plugin readings a face shows, one in each slot, and an icon for
 * each when the face shows icons.
 *
 * A face without Plugin panels keeps READINGS_COMPLICATIONS slots, one for each complication the
 * wearer filled in the Pebble app, in order. A face with them keeps READINGS_SLOTS_MAX, which the
 * complications its Plugin panels follow and their plugin fields share as `READINGS_PANELS` sets out.
 *
 * The face says which slots it shows as a mask, bit 0 for the first, and the phone subscribes to those
 * picks and no others. A slot outside the mask reads as nothing here, so a late reply for slots the
 * face no longer shows never reaches a panel. The readings take their memory from the heap only while
 * the mask shows a slot, and give it back when it shows none.
 *
 * Nothing is saved to flash. After a launch the slots read as nothing until the phone answers, a
 * few seconds later. The readings stay through a phone link drop, since most change slowly, and the
 * store asks again when the link comes back. A face that wants to mark them as stale meanwhile reads
 * system_store_bluetooth().
 *
 * It is built only for a face that declares READINGS_STRIP and READINGS_REQUEST. The icons need
 * READINGS_ICON as well. On any other face it does nothing and every slot reads as nothing.
 *
 * @ingroup lib_stores
 */
#pragma once
#include <pebble.h>

#include "io/appmessage/appmessage_features.h"
#include "wire/readings_wire.h"

/**
 * @addtogroup lib_stores
 * @{
 */

/**
 * @brief The rules a face hands the store.
 */
typedef struct
{
    bool    live; ///< True takes the phone's readings and asks for them. False just keeps the seed for screenshots
    uint16_t mask; ///< The slots the face shows, bit 0 for the first. 0 shows none and asks the phone for none
    GSize icon_size; ///< The size the face draws an icon at, each side up to READINGS_ICON_SIDE_MAX. Left 0 by 0, the phone sends the size its phone code gives
    uint16_t iconless; ///< The slots in the mask the face draws without an icon, which the store keeps no icon for. 0 keeps one for every slot
} ReadingsConfig;

/**
 * @brief Optional prefill, or pinned state when live = false.
 */
typedef struct
{
    const ReadingSlot *slots;                    ///< The readings to show, in slot order, or NULL for none
    uint8_t  count;                              ///< How many slots hold one, up to READINGS_FACE_SLOTS
    uint32_t icon_resource[READINGS_FACE_SLOTS]; ///< A resource id for each slot's icon, or 0 for none. Needs READINGS_ICON
    uint16_t icon_tint;                          ///< One bit per slot, set for an icon to tint rather than a colour image
    const char (*notes)[READINGS_NOTE_LEN];      ///< Each slot's note, as many as count, or NULL for none. Kept only on a face with Plugin panels
} ReadingsSeed;

/**
 * @brief Start the store with its rules. Pass seed = NULL for normal use.
 *
 * A live store asks the phone shortly after launch, and listens for the phone link through the system
 * store, so the face starts that one live too. A store that is not live, or shows no slots, tells the
 * phone the face shows none, so a subscription from an earlier layout ends.
 *
 * @param cfg The rules.
 * @param seed Optional prefill, or NULL.
 */
void readings_store_init(ReadingsConfig cfg, const ReadingsSeed *seed);

/**
 * @brief Re-apply the rules after a settings save, such as a layout that shows other slots.
 *
 * A new mask or icon size goes to the phone, which sends only what changed, such as the readings and
 * icons of the slots that came into the mask, or the icons at the new size. Slots that leave the mask
 * lose their readings and icons, and a mask of 0 clears every reading. Switching `live` off here acts as a mask of 0. A store
 * its init started with `live` false stays seeded whatever this passes, and a store whose init never
 * ran ignores it.
 *
 * @param cfg The new rules.
 */
void readings_store_reconfigure(ReadingsConfig cfg);

/**
 * @brief Hand it the function to call when a reading or an icon changes (the screen redraw).
 *
 * @param cb The function, or NULL for none.
 */
void readings_store_subscribe(void (*cb)(void));

/**
 * @brief One slot's reading.
 *
 * readings_slot_shows() says what to draw for it, and readout_reading() writes it.
 *
 * @param index The slot, 0 for the first.
 * @return The reading, or NULL for a slot outside the mask or past what the phone sent.
 */
const ReadingSlot *readings_store_slot(uint8_t index);

/**
 * @brief One slot's note: the goal caption a Plugin panel draws under its number.
 *
 * The note holds two parts either side of READINGS_NOTE_BREAK, the OF line and its word, such as
 * `OF 10'000|GOAL`, so a panel can draw them as two lines, join them with a space, or leave the word
 * out. Only a face with Plugin panels keeps notes.
 *
 * @param index The slot, 0 for the first.
 * @return The note, empty for none, a slot outside the mask, or a face without Plugin panels. The
 *   store owns it, and it changes with the next strip.
 */
const char *readings_slot_note(uint8_t index);

/**
 * @brief One slot's icon.
 *
 * The store owns it. It stays valid until the store calls the face back with a change, so a face reads
 * it again on every redraw rather than keeping it.
 *
 * @param index The slot, 0 for the first.
 * @param[out] tint Set true for an icon to tint to the panel, false for a colour image to draw as it
 *   is. Left alone when there is no icon. May be NULL.
 * @return The icon, or NULL for none, a slot outside the mask, or a face built without READINGS_ICON.
 */
const GBitmap *readings_store_icon(uint8_t index, bool *tint);

/**
 * @brief Frees the readings and icons the store holds. Call it from the face's deinit.
 */
void readings_store_deinit(void);

/** @} */
