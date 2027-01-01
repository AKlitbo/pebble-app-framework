/**
 * @file readings_fields.c
 * @brief Reads a Plugin panel's record and its fields out of the settings and the readings store.
 *
 * @ingroup lib_ui
 */
#include "ui/readings_fields.h"

#include "io/stores/readings_store.h"
#include "system/settings/settings.h"
#include "ui/readouts.h"

/**
 * @brief Reads one field from its slot.
 *
 * A slot that shows a dash has no gauge, so a lost reading never leaves its last bar behind. The label
 * and the name point into the store, and hold until its next strip, which lands between paints.
 *
 * @param slot The reading slot.
 * @param[out] field Receives the field.
 */
static void field_read(uint8_t slot, ReadingsField *field)
{
    const ReadingSlot *reading = readings_store_slot(slot);
    *field = (ReadingsField){
        .slot = slot,
        .kind = reading ? reading->kind : READINGS_KIND_EMPTY,
        .gauge = -1,
        .label = reading ? reading->label : "",
        .name = reading ? reading->name : "",
    };
    field->unit = readout_reading(field->value, sizeof(field->value), slot);

    bool with_unit = false;
    if (reading && readings_slot_shows(reading, &with_unit) != READING_SHOWS_DASH && reading->gauge != READINGS_NO_GAUGE)
    {
        // the strip's reader holds a gauge to 100, but a seeded slot never went through it
        field->gauge = reading->gauge > 100 ? 100 : reading->gauge;
    }

    readings_note_split(readings_slot_note(slot), field->of_line, field->word);
}

int readings_panel_fields(uint8_t number, int room, ReadingsPanelPlace *place,
                          ReadingsField fields[READINGS_PANEL_FIELDS_MAX])
{
    ReadingsPanels panels;
    readings_panels_read(settings_plugin_panels(), &panels);
    *place = number < READINGS_PANELS_MAX ? panels.panel[number] : (ReadingsPanelPlace){0};

    int shown = readings_panel_shown(place, room);
    for (int index = 0; index < shown; index++)
    {
        field_read((uint8_t)(place->first_slot + index), &fields[index]);
    }

    return shown;
}
