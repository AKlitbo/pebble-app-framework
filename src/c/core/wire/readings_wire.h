/**
 * @file readings_wire.h
 * @brief Plugin readings as the phone packs them, and the readers that unpack them.
 *
 * The phone sends up to READINGS_SLOTS_MAX readings on `READINGS_STRIP` in slot order, and each slot's
 * icon on its own `READINGS_ICON` message. A face without Plugin panels has one slot for each of the
 * Pebble app's complications, and a face with them shares the slots between the complications its
 * Plugin panels follow and the plugin fields they show. The packer on the other side is ts/pkjs/wire.ts, and the two have to
 * agree exactly.
 *
 * @ingroup lib_core
 */
#pragma once

#include <stdbool.h>
#include <stdint.h>

// the slot count, the text lengths, the kinds, and the icon cap are generated from the phone's cap
// table, so the two sides of the strip cannot drift
#include "wire/wire_caps.g.h"
#include "wire/wire_bitmap.h"

/**
 * @addtogroup lib_core
 * @{
 */

/** @brief One reading, already text on the phone, except a timestamp, which the watch writes. */
typedef struct
{
    int32_t epoch;                     ///< The moment for a timestamp, in epoch seconds, 0 otherwise
    uint8_t kind;                      ///< One of the READINGS_KIND_ values
    uint8_t gauge;                     ///< 0 to 100 along the reading's range, or READINGS_NO_GAUGE
    char name[READINGS_NAME_LEN];      ///< The instance's name, or a complication's category such as PHONE on a face without Plugin panels
    char label[READINGS_LABEL_LEN];    ///< The property's name made readable, such as BATTERY LEVEL
    char value[READINGS_VALUE_LEN];    ///< The reading as text, empty for a timestamp
    char unit[READINGS_UNIT_LEN];      ///< The unit beside a number, or empty
} ReadingSlot;

/** @brief What a slot shows as its value. */
typedef enum
{
    READING_SHOWS_DASH,    ///< "--", for a slot with nothing to show
    READING_SHOWS_VALUE,   ///< The text the phone sent
    READING_SHOWS_MOMENT,  ///< The epoch, written on the watch as a time, weekday, or date
} ReadingShows;

/** @brief One slot's icon off the wire. */
typedef struct
{
    uint8_t slot;       ///< The slot it belongs to, 0 to READINGS_SLOTS_MAX - 1
    bool tint;          ///< True for an icon to tint to the panel, false for a colour image to draw as sent
    bool clear;         ///< True when the slot has no icon any more, and bitmap is unset
    WireBitmap bitmap;  ///< The bitmap, pointing into the message, when clear is false
} ReadingIcon;

/**
 * @brief Unpacks the readings strip off the wire, straight into the caller's slots.
 *
 * Layout is [count] then per slot [kind][gauge][epoch int32 LE] then the name, the label, the value,
 * the unit, and the note, each a length byte and its text. The note is the goal caption a Plugin panel
 * draws under a number, its two parts either side of READINGS_NOTE_BREAK. It sits outside ReadingSlot,
 * so the slot is the same size on every face, and a face that keeps no notes passes NULL and the
 * decode steps past them. A count past @p cap is pinned to it, and the slots past it are neither
 * read nor checked, so a strip whose later slots are cut short still lands when the kept ones are
 * whole. A kind the watch does not know reads as
 * READINGS_KIND_UNAVAILABLE so it draws as unreadable, and a gauge past 100 other than
 * READINGS_NO_GAUGE reads as 100.
 *
 * The whole run is walked once before anything is written, so a message that stops halfway leaves the
 * caller's last readings alone rather than half replacing them. The slots are then written in place,
 * since a whole strip built on the stack first would be over 1 KB inside the inbox callback.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param[out] slots The caller's slots. Untouched unless this returns true.
 * @param cap How many slots @p slots holds.
 * @param[out] count Receives how many slots were written. Untouched unless this returns true.
 * @param[out] notes The caller's notes, one for each of its slots, or NULL to keep none. Untouched
 *   unless this returns true.
 * @return Whether the run read clean.
 */
bool readings_wire_decode(const uint8_t *buf, uint16_t len, ReadingSlot *slots, uint8_t cap, uint8_t *count,
                          char (*notes)[READINGS_NOTE_LEN]);

/**
 * @brief Reads one slot's icon off the wire.
 *
 * Layout is [slot][flags] then a bitmap in wire_bitmap.h's layout, at READINGS_ICON_SIDE_MAX and
 * WIRE_BITMAP_PALETTE_SIZE. Bit 0 of the flags marks an icon to tint. A width and height of 0 is the
 * phone clearing the slot's icon, which reads true with clear set.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param[out] out Receives the icon. Untouched unless this returns true.
 * @return True for an icon or a clear. False for a slot past READINGS_SLOTS_MAX and for a bitmap
 *   that does not read clean, which leaves the slot's icon as it was.
 */
bool readings_icon_read(const uint8_t *buf, uint16_t len, ReadingIcon *out);

/**
 * @brief Packs the watch's ask for its readings: the slots it shows, the size it draws an icon at, and
 * whether it may be missing what the phone sent.
 *
 * Layout is the mask in bits 0 to 15, the icon's width in bits 16 to 22, READINGS_ASK_FRESH in bit 23,
 * and the icon's height in bits 24 to 31. A side is at most READINGS_ICON_SIDE_MAX, so it never reaches
 * the fresh bit, and the top bit never sets. The phone holds the size to the largest icon the face's
 * phone code says it draws, so one face built for two watches gets each watch's icons at that watch's
 * size. A side of 0 has the phone use the size the phone code gives.
 *
 * A fresh ask has the phone send the strip and every icon again. Any other ask has it send only what
 * changed, and forget the slots that left the mask, since the watch lets those go itself.
 *
 * @param mask One bit per slot, bit 0 for the first. Bits past READINGS_SLOTS_MAX are dropped.
 * @param icon_w The width the face draws an icon at, held to 0 to READINGS_ICON_SIDE_MAX.
 * @param icon_h The height, held the same way.
 * @param fresh True when the watch may be missing readings or icons the phone already sent.
 * @return The ask, as READINGS_REQUEST carries it.
 */
uint32_t readings_wire_ask(uint16_t mask, int icon_w, int icon_h, bool fresh);

/**
 * @brief Picks what a slot shows as its value, and whether its unit goes beside it.
 *
 * An empty slot, one waiting on a permission, one no plugin on the phone can read, an
 * unavailable one, a missing one, and an empty value all show a dash with no unit, so a slot that
 * lost its reading never shows the last one. A timestamp with no time shows a dash too.
 *
 * @param slot The slot, or NULL for one the strip does not hold.
 * @param[out] with_unit Set true when the slot's unit goes beside the value. May be NULL.
 * @return What the slot shows.
 */
ReadingShows readings_slot_shows(const ReadingSlot *slot, bool *with_unit);

/** @} */
