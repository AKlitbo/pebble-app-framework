/**
 * @file readings_panels.c
 * @brief The reader for the `READINGS_PANELS` text, which says where each placed Plugin panel reads
 * from.
 *
 * @ingroup lib_core
 */
#include "wire/readings_panels.h"

#include <string.h>

/**
 * @brief Reads one hex digit.
 *
 * @param c The character.
 * @return Its value, or -1 for a character that is not one.
 */
static int hex_digit(char c)
{
    if (c >= '0' && c <= '9')
    {
        return c - '0';
    }

    if (c >= 'a' && c <= 'f')
    {
        return c - 'a' + 10;
    }

    if (c >= 'A' && c <= 'F')
    {
        return c - 'A' + 10;
    }

    return -1;
}

/**
 * @brief Reads one colour character, the base64url digit of a GColor8's six colour bits.
 *
 * @param c The character.
 * @return The opaque colour's argb, 0 for `.`, which keeps the theme, or -1 for a character that is
 *   not a colour.
 */
static int colour_digit(char c)
{
    int index = -1;
    if (c == '.')
    {
        return 0;
    }
    else if (c >= 'A' && c <= 'Z')
    {
        index = c - 'A';
    }
    else if (c >= 'a' && c <= 'z')
    {
        index = c - 'a' + 26;
    }
    else if (c >= '0' && c <= '9')
    {
        index = c - '0' + 52;
    }
    else if (c == '-')
    {
        index = 62;
    }
    else if (c == '_')
    {
        index = 63;
    }

    // every colour a panel can take is opaque, so both alpha bits go back on
    return index < 0 ? -1 : (0xC0 | index);
}

/**
 * @brief Reads one Plugin panel's record.
 *
 * @param record Its READINGS_PANEL_RECORD characters.
 * @param[out] out Receives it, a free number unless every part reads clean.
 */
static void read_panel(const char *record, ReadingsPanelPlace *out)
{
    *out = (ReadingsPanelPlace){0};

    // a digit is that many plugin fields, and a letter from a follows a complication, which is one
    int fields = record[0] - '0';
    int complication = 0;
    if (record[0] >= 'a' && record[0] < 'a' + READINGS_COMPLICATIONS)
    {
        complication = record[0] - 'a' + 1;
        fields = 1;
    }

    int first = hex_digit(record[1]);
    if (fields < 1 || fields > READINGS_PANEL_FIELDS_MAX || first < 0)
    {
        return;
    }

    uint8_t colours[READINGS_COLOURS];
    for (int channel = 0; channel < READINGS_COLOURS; channel++)
    {
        int colour = colour_digit(record[4 + channel]);
        if (colour < 0)
        {
            return;
        }

        colours[channel] = (uint8_t)colour;
    }

    // a run past the last slot would read slots that are not there
    if (first + fields > READINGS_SLOTS_MAX)
    {
        return;
    }

    // the style in upper case draws the border and in lower case leaves it off, so the border costs no
    // character of its own
    const char *styles = "BRbr";
    const char *headers = "NFO-";
    const char *style = strchr(styles, record[2]);
    const char *header = strchr(headers, record[3]);
    if (!record[2] || !record[3] || !style || !header)
    {
        return;
    }

    int style_index = (int)(style - styles);

    out->fields = (uint8_t)fields;
    out->complication = (uint8_t)complication;
    out->first_slot = (uint8_t)first;
    out->style = (uint8_t)(style_index % 2);
    out->bordered = style_index < 2;
    out->header = (uint8_t)(header - headers);
    memcpy(out->colours, colours, sizeof(colours));
}

void readings_panels_read(const char *text, ReadingsPanels *out)
{
    *out = (ReadingsPanels){0};
    if (!text)
    {
        return;
    }

    // the length is counted only as far as the setting's buffer, so a text with no end stops there
    size_t len = 0;
    while (len < READINGS_PANELS_LEN - 1 && text[len])
    {
        len++;
    }

    // a text of another length was saved with another record, so reading it in these records would
    // land every panel on the wrong watch number with colours made of its neighbours' characters
    if (len != READINGS_PANELS_LEN - 1)
    {
        return;
    }

    for (uint8_t index = 0; index < READINGS_PANELS_MAX; index++)
    {
        read_panel(text + index * READINGS_PANEL_RECORD, &out->panel[index]);
    }
}

uint16_t readings_panel_mask(const ReadingsPanelPlace *panel)
{
    if (!panel || panel->fields == 0)
    {
        return 0;
    }

    uint16_t run = (uint16_t)((1u << panel->fields) - 1u);
    return (uint16_t)(run << panel->first_slot);
}

int readings_panel_shown(const ReadingsPanelPlace *panel, int room)
{
    if (!panel || room <= 0)
    {
        return 0;
    }

    return panel->fields < room ? panel->fields : room;
}

const char *readings_reason(uint8_t kind, bool complication)
{
    switch (kind)
    {
        case READINGS_KIND_WAITING:
            return "WAITING";
        case READINGS_KIND_NO_PLUGIN:
        case READINGS_KIND_UNAVAILABLE:
            return "NOT AVAILABLE";
        case READINGS_KIND_EMPTY:
            // a plugin field fills in once the phone's next strip arrives, but an empty complication
            // stays empty until the wearer picks one in the Pebble app
            return complication ? "NOT AVAILABLE" : NULL;
        default:
            return NULL;
    }
}

void readings_note_split(const char *note, char of_line[READINGS_NOTE_LEN], char word[READINGS_NOTE_LEN])
{
    of_line[0] = '\0';
    word[0] = '\0';
    if (!note)
    {
        return;
    }

    const char *split = strchr(note, READINGS_NOTE_BREAK);
    size_t of_len = split ? (size_t)(split - note) : strlen(note);
    of_len = of_len < READINGS_NOTE_LEN - 1 ? of_len : READINGS_NOTE_LEN - 1;
    memcpy(of_line, note, of_len);
    of_line[of_len] = '\0';

    if (split)
    {
        size_t word_len = strlen(split + 1);
        word_len = word_len < READINGS_NOTE_LEN - 1 ? word_len : READINGS_NOTE_LEN - 1;
        memcpy(word, split + 1, word_len);
        word[word_len] = '\0';
    }
}

void readings_panel_slots_add(ReadingsPanelSlots *slots, const ReadingsPanelPlace *panel, int room, bool icon)
{
    int shown = readings_panel_shown(panel, room);
    if (shown == 0)
    {
        return;
    }

    // the record says where its fields start, and a place too small for all of them leaves the rest out
    slots->mask |= (uint16_t)(((1u << shown) - 1u) << panel->first_slot);

    if (icon)
    {
        slots->icons |= (uint16_t)(1u << panel->first_slot);
    }
}

uint16_t readings_panel_slots_iconless(const ReadingsPanelSlots *slots)
{
    return (uint16_t)(slots->mask & ~slots->icons);
}
