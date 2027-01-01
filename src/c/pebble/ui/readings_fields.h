/**
 * @file readings_fields.h
 * @brief A Plugin panel's fields, read out of the readings store ready to draw.
 *
 * A face draws each Plugin panel in its own look, but reading one is the same everywhere: find the
 * panel's record in `READINGS_PANELS` by its watch number, take as many of its fields as the place holds,
 * and read each one's value, unit, gauge, note, and names from its slot. This does the reading, and the
 * drawing stays with the face. readings_reason in wire/readings_panels.h gives the words for a field
 * that cannot show.
 *
 * @ingroup lib_ui
 */
#pragma once
#include <pebble.h>

#include "wire/readings_panels.h"

/**
 * @addtogroup lib_ui
 * @{
 */

/// The room a field's value takes, a moment the watch writes out included
#define READINGS_FIELD_VALUE_LEN 24

/** @brief One field of a Plugin panel, read from its slot and ready to draw. */
typedef struct
{
    uint8_t slot;                          ///< The reading slot it reads
    uint8_t kind;                          ///< One of the READINGS_KIND_ values
    char value[READINGS_FIELD_VALUE_LEN];  ///< The reading as text, a moment already written out, or "--"
    const char *unit;                      ///< The unit beside it, AM or PM beside a time, or NULL
    int gauge;                             ///< How far along its range or goal, 0 to 100, or -1 for no bar
    char of_line[READINGS_NOTE_LEN];       ///< A goal's OF line, or ""
    char word[READINGS_NOTE_LEN];          ///< The word after the goal, such as GOAL, or ""
    const char *label;                     ///< The field's name, such as BATTERY LEVEL. Never NULL
    const char *name;                      ///< The instance's name, or the wearer's own header text. Never NULL
} ReadingsField;

/**
 * @brief Reads one field from its slot.
 *
 * A slot that shows a dash has no gauge, so a lost reading never leaves its last bar behind. The label
 * and the name point into the store, and hold until its next strip, which lands between paints.
 *
 * @param slot The reading slot.
 * @param[out] field Receives the field.
 */
void readings_field_read(uint8_t slot, ReadingsField *field);

/**
 * @brief Reads one Plugin panel's record and the fields it shows at a place.
 *
 * @param number The panel's watch number, 0 for the first, below READINGS_PANELS_MAX.
 * @param room How many fields the place holds, such as 1 for a small cell and 3 for a big one.
 * @param[out] place Receives the panel's record. A free number reads as no fields.
 * @param[out] fields Receives the fields, in order.
 * @return How many fields it shows, 0 for a free number.
 */
int readings_panel_fields(uint8_t number, int room, ReadingsPanelPlace *place,
                          ReadingsField fields[READINGS_PANEL_FIELDS_MAX]);

/** @} */
