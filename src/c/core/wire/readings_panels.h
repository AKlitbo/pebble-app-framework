/**
 * @file readings_panels.h
 * @brief Where each placed Plugin panel of a face reads from: the `READINGS_PANELS` text the settings
 * page saves, and the reader that unpacks it.
 *
 * A face with Plugin panels shares its READINGS_SLOTS_MAX slots between the fields of the panels its
 * layouts place, and the settings page hands each field its slot. A panel either shows fields of a
 * plugin, or follows one of the Pebble app's complications, which gives it one field. The text says
 * which slots each panel reads and how it draws, so the watch keeps no text of its own for a panel.
 * The packer on the other side is `packReadingsPanels` in ts/pkjs/wire.ts, and the two have to agree
 * exactly.
 *
 * Layout: READINGS_PANELS_MAX records of nine characters, one for each watch number, MOD_PLUGIN_1 first.
 * - What it shows: `1` to `3` for that many plugin fields, or `a` to `e` to follow complication 1 to 5,
 *   which is one field.
 * - The first field's slot as a hex digit. The other fields follow it in order.
 * - The style, `B` big or `R` rows, in lower case for a panel drawn without its border.
 * - The header, `N` the instance's name, `F` the first field's label, `O` the wearer's own text, or `-`
 *   for none.
 * - Five colours in the order accent, value, icon, subtitle, and background, one character each. A
 *   colour is the base64url digit of a GColor8's six colour bits, `A` to `Z`, `a` to `z`, `0` to `9`,
 *   `-`, and `_`, so `A` is black and `_` is white. `.` is a channel that keeps the face's theme.
 *
 * A record starting `-` is a free number. Anything that does not read clean reads as free, so a damaged
 * setting draws empty panels rather than another panel's readings. A text of any length other than
 * READINGS_PANELS_LEN - 1 reads as nothing placed, so a setting saved with a shorter record is never
 * read as records of this length.
 *
 * @ingroup lib_core
 */
#pragma once

#include <stdbool.h>
#include <stdint.h>

#include "wire/wire_caps.g.h"

/**
 * @addtogroup lib_core
 * @{
 */

/// The most fields one Plugin panel shows
#define READINGS_PANEL_FIELDS_MAX 3

/// The characters in one Plugin panel's record
#define READINGS_PANEL_RECORD 9

/** @brief The five colours a Plugin panel can set, in the order its record carries them. */
typedef enum
{
    READINGS_COLOUR_ACCENT,      ///< The header block, border, and bar
    READINGS_COLOUR_VALUE,       ///< The reading
    READINGS_COLOUR_ICON,        ///< The icon
    READINGS_COLOUR_SUBTITLE,    ///< The caption line
    READINGS_COLOUR_BACKGROUND,  ///< The fill behind the panel, which a face can paint or leave to its own background
    READINGS_COLOURS,            ///< How many there are
} ReadingsPanelColour;

/** @brief How a Plugin panel lays its fields out. */
typedef enum
{
    READINGS_STYLE_BIG,   ///< The first field large, the rest small under it
    READINGS_STYLE_ROWS,  ///< One row for each field
} ReadingsPanelStyle;

/** @brief What a Plugin panel's header shows. */
typedef enum
{
    READINGS_HEADER_NAME,   ///< The instance's name, which the phone writes into the first field's name
    READINGS_HEADER_FIELD,  ///< The first field's label
    READINGS_HEADER_OWN,    ///< The wearer's own text, which the phone writes into the first field's name
    READINGS_HEADER_OFF,    ///< No header
} ReadingsPanelHeader;

/** @brief Where one placed Plugin panel reads from, and how it draws. */
typedef struct
{
    uint8_t fields;        ///< How many fields it shows, 1 to READINGS_PANEL_FIELDS_MAX, or 0 for a free number
    uint8_t complication;  ///< The complication it follows, 1 to READINGS_COMPLICATIONS, or 0 for a plugin panel
    uint8_t first_slot;    ///< The slot of its first field. The rest follow it in order
    uint8_t style;         ///< One of ReadingsPanelStyle
    uint8_t header;        ///< One of ReadingsPanelHeader
    uint8_t colours[READINGS_COLOURS]; ///< Each colour as a GColor8's argb, by ReadingsPanelColour, or 0 for the theme's
    bool bordered;         ///< Whether it draws its border, which the wearer sets on each panel
} ReadingsPanelPlace;

/** @brief The whole `READINGS_PANELS` setting, unpacked. */
typedef struct
{
    ReadingsPanelPlace panel[READINGS_PANELS_MAX]; ///< One for each watch number, MOD_PLUGIN_1 first
} ReadingsPanels;

/**
 * @brief Unpacks the `READINGS_PANELS` text.
 *
 * A record that does not read clean, or a panel whose fields would run past the last slot, reads as a
 * free number. A text that is not exactly READINGS_PANELS_LEN - 1 characters long reads as nothing
 * placed.
 *
 * @param text The text as the settings page saved it, or NULL for none.
 * @param[out] out Receives every record.
 */
void readings_panels_read(const char *text, ReadingsPanels *out);

/**
 * @brief The slots one Plugin panel reads, as a mask.
 *
 * @param panel The panel.
 * @return One bit for each of its fields' slots, bit 0 for slot 0, or 0 for a free number.
 */
uint16_t readings_panel_mask(const ReadingsPanelPlace *panel);

/**
 * @brief How many of a panel's fields show where it is placed.
 *
 * A face sizes its panels, and a place too small for every field shows the first ones that fit. A
 * complication panel has one field, so it shows that one anywhere.
 *
 * @param panel The panel.
 * @param room How many fields the place holds, such as 1 for a small cell and 3 for a big one.
 * @return From 0 to the smaller of its fields and the room. 0 for a free number.
 */
int readings_panel_shown(const ReadingsPanelPlace *panel, int room);

/**
 * @brief The words a Plugin panel shows for a reading it cannot show.
 *
 * WAITING for a pick waiting on a permission, which the Pebble app asks for. NOT AVAILABLE for a pick no
 * plugin on the phone can read, for one nothing can serve, and for a complication with nothing picked in the
 * Pebble app, since only the Pebble app can fix it. A plugin field with nothing in it yet has no words, and
 * shows its dash under its name.
 *
 * @param kind The field's reading, one of the READINGS_KIND_ values.
 * @param complication Whether the panel follows one of the Pebble app's complications.
 * @return The words, or NULL when the reading can show.
 */
const char *readings_reason(uint8_t kind, bool complication);

/**
 * @brief Splits a reading's note into its two parts, the OF line and the word after it.
 *
 * The phone writes a goal's caption as the OF line, READINGS_NOTE_BREAK, and a word such as GOAL. A note with
 * no break is all OF line. A face draws the two apart, or together with a space between.
 *
 * @param note The note, as readings_slot_note gives it.
 * @param[out] of_line Receives the OF line, or "".
 * @param[out] word Receives the word after the break, or "".
 */
void readings_note_split(const char *note, char of_line[READINGS_NOTE_LEN], char word[READINGS_NOTE_LEN]);

/** @brief The slots the readings store keeps for the placed Plugin panels, gathered one place at a time. */
typedef struct
{
    uint16_t mask;   ///< The slots a placed panel shows, bit 0 for the first
    uint16_t icons;  ///< The slots in the mask whose panel draws an icon for them somewhere
} ReadingsPanelSlots;

/**
 * @brief Adds one place a panel is drawn at to the slots the readings store keeps.
 *
 * Call it for every place a panel is drawn on every look the watch can wear, so a panel's fields are kept
 * while any look shows them. Only the fields the place shows go in, since a slot kept for nothing wakes
 * the watch and can ask the wearer for a permission. Only a panel's first field draws an icon, so `icon`
 * covers that one, and a slot keeps its icon while any place draws one.
 *
 * @param[in,out] slots The slots so far, starting from all zero.
 * @param panel The panel.
 * @param room How many fields the place holds.
 * @param icon Whether the face draws the first field's icon at this place.
 */
void readings_panel_slots_add(ReadingsPanelSlots *slots, const ReadingsPanelPlace *panel, int room, bool icon);

/**
 * @brief The slots in the mask that no place draws an icon for, for the readings store's `iconless`, so the
 * phone sends no icon for them.
 *
 * @param slots The slots, every place added.
 * @return One bit for each such slot.
 */
uint16_t readings_panel_slots_iconless(const ReadingsPanelSlots *slots);

/** @} */
