/**
 * @file readings_panels.spec.c
 * @brief Host tests for unpacking the READINGS_PANELS text.
 *
 * The settings page packs the text and the watch reads it, each on its own, so the layout is pinned
 * with literal texts the phone's packer spec builds the same way. What matters most is that a record
 * that does not read clean, or one that points past the last slot, reads as free, so a damaged setting
 * draws empty panels rather than another panel's readings.
 *
 * The helpers a face reads its panels with are pinned too: a place showing only the fields that fit, the
 * slots the store keeps for them, the words for an empty complication, and the note's two parts.
 */
#include "unity.h"

#include "wire/readings_panels.h"

void setUp(void) {}
void tearDown(void) {}

/// Five free panel records
#define FIVE_FREE "---------------------------------------------"

/// Fourteen free panel records, after two panels
#define FOURTEEN_FREE FIVE_FREE FIVE_FREE "------------------------------------"

/// Fifteen free panel records after the first
#define FREE_PANELS FIVE_FREE FIVE_FREE FIVE_FREE

/**
 * @brief A panel record reads its count, first slot, style, header, and five colours where the phone
 * put them, and a dash record after it reads as free, so an empty watch number draws nothing.
 *
 * The colours are the same characters the phone's packer spec writes: red, white, black, the theme,
 * and a mid blue for the background. Black reads as an opaque 0xC0 and never as 0, so a black panel
 * never falls back to the theme.
 */
void test_readings_panels_read_reads_a_panel(void)
{
    ReadingsPanels panels;

    readings_panels_read("3AROw_A.W" FREE_PANELS, &panels);

    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[1].fields);
    TEST_ASSERT_EQUAL_UINT8(3, panels.panel[0].fields);
    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[0].complication);
    TEST_ASSERT_EQUAL_UINT8(10, panels.panel[0].first_slot);
    TEST_ASSERT_EQUAL_UINT8(READINGS_STYLE_ROWS, panels.panel[0].style);
    TEST_ASSERT_EQUAL_UINT8(READINGS_HEADER_OWN, panels.panel[0].header);
    TEST_ASSERT_EQUAL_HEX8(0xF0, panels.panel[0].colours[READINGS_COLOUR_ACCENT]);
    TEST_ASSERT_EQUAL_HEX8(0xFF, panels.panel[0].colours[READINGS_COLOUR_VALUE]);
    TEST_ASSERT_EQUAL_HEX8(0xC0, panels.panel[0].colours[READINGS_COLOUR_ICON]);
    TEST_ASSERT_EQUAL_HEX8(0x00, panels.panel[0].colours[READINGS_COLOUR_SUBTITLE]);
    TEST_ASSERT_EQUAL_HEX8(0xD6, panels.panel[0].colours[READINGS_COLOUR_BACKGROUND]);
}

/** @brief A panel following a complication reads its number and one field, so it shows that complication's reading. */
void test_readings_panels_read_reads_a_complication_panel(void)
{
    ReadingsPanels panels;

    readings_panels_read("e4BF....." FREE_PANELS, &panels);

    TEST_ASSERT_EQUAL_UINT8(5, panels.panel[0].complication);
    TEST_ASSERT_EQUAL_UINT8(1, panels.panel[0].fields);
    TEST_ASSERT_EQUAL_UINT8(4, panels.panel[0].first_slot);
}

/**
 * @brief A style in lower case reads as the same style drawn without its border, and one in upper case
 * keeps it, so a panel the wearer set borderless never draws a border and every other panel still does.
 */
void test_readings_panels_read_reads_the_border_from_the_style_case(void)
{
    ReadingsPanels panels;

    readings_panels_read("2AbN....." "e4BF....." FOURTEEN_FREE, &panels);

    TEST_ASSERT_EQUAL_UINT8(READINGS_STYLE_BIG, panels.panel[0].style);
    TEST_ASSERT_FALSE(panels.panel[0].bordered);
    TEST_ASSERT_EQUAL_UINT8(READINGS_STYLE_BIG, panels.panel[1].style);
    TEST_ASSERT_TRUE(panels.panel[1].bordered);
}

/** @brief A letter past the fifth complication reads as free, so the panel never follows one the Pebble app does not keep. */
void test_readings_panels_read_reads_a_sixth_complication_as_free(void)
{
    ReadingsPanels panels;

    readings_panels_read("f4BF....." FREE_PANELS, &panels);

    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[0].fields);
}

/** @brief A panel whose fields would run past slot 15 reads as free, so it never reads slots that are not there. */
void test_readings_panels_read_reads_a_run_past_the_last_slot_as_free(void)
{
    ReadingsPanels panels;

    readings_panels_read("2fBN....." FREE_PANELS, &panels);

    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[0].fields);
}

/**
 * @brief A colour character outside base64url, such as the `+` of plain base64, reads the record as
 * free, so a damaged colour never paints a panel.
 */
void test_readings_panels_read_reads_a_bad_colour_as_free(void)
{
    ReadingsPanels panels;

    readings_panels_read("1ABN..+.." FREE_PANELS, &panels);

    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[0].fields);
}

/**
 * @brief A setting saved with six character records is shorter. Read in nine character records, two
 * neighbouring complication panels would read as one with colours made of their characters, and every
 * later panel would land on the wrong watch number, so a text of another length reads as nothing placed.
 */
void test_readings_panels_read_reads_a_text_of_six_character_records_as_free(void)
{
    ReadingsPanels panels;

    readings_panels_read("a0BF00a1BF00" "------------------------------------------------------------"
                         "------------------------", &panels);

    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[0].fields);
}

/** @brief A place too small for every field shows the first ones that fit, or a small cell would draw three readings on top of each other. */
void test_readings_panel_shown_holds_to_the_room(void)
{
    ReadingsPanelPlace panel = {.fields = 3, .first_slot = 4};

    int result = readings_panel_shown(&panel, 2);

    TEST_ASSERT_EQUAL_INT(2, result);
}

/**
 * @brief An empty plugin field has no words and shows its dash, since the phone's next strip fills it. An
 * empty complication reads as unassigned, the plugin pages' word for it, since only the Pebble app can fill it.
 */
void test_readings_reason_tells_an_empty_complication_from_an_empty_field(void)
{
    const char *field = readings_reason(READINGS_KIND_EMPTY, false);
    const char *complication = readings_reason(READINGS_KIND_EMPTY, true);

    TEST_ASSERT_NULL(field);
    TEST_ASSERT_EQUAL_STRING("UNASSIGNED", complication);
}

/**
 * @brief A complication whose pick no plugin on the phone can read is not available, not unassigned, since the
 * Pebble app has something assigned and the wearer has a plugin to get rather than a pick to make.
 */
void test_readings_reason_keeps_not_available_for_a_complication_with_no_plugin(void)
{
    const char *result = readings_reason(READINGS_KIND_NO_PLUGIN, true);

    TEST_ASSERT_EQUAL_STRING("NOT AVAILABLE", result);
}

/** @brief A goal's caption splits at the break, so the OF line and its word can be drawn apart. */
void test_readings_note_split_splits_at_the_break(void)
{
    char of_line[READINGS_NOTE_LEN];
    char word[READINGS_NOTE_LEN];

    readings_note_split("OF 10,000|GOAL", of_line, word);

    TEST_ASSERT_EQUAL_STRING("OF 10,000", of_line);
    TEST_ASSERT_EQUAL_STRING("GOAL", word);
}

/** @brief A note with no break is all OF line, and the word is left empty rather than holding the last field's. */
void test_readings_note_split_without_a_break_is_all_of_line(void)
{
    char of_line[READINGS_NOTE_LEN];
    char word[READINGS_NOTE_LEN] = "GOAL";

    readings_note_split("OF 8 HRS", of_line, word);

    TEST_ASSERT_EQUAL_STRING("OF 8 HRS", of_line);
    TEST_ASSERT_EQUAL_STRING("", word);
}

/**
 * @brief A panel drawn small on one look and big on another keeps every field the big one shows, and its
 * first field keeps its icon while any place draws it. A slot kept for nothing wakes the watch and can ask the
 * wearer for a permission, so the small place alone keeps only the first field.
 */
void test_readings_panel_slots_add_keeps_what_any_place_shows(void)
{
    ReadingsPanelPlace panel = {.fields = 3, .first_slot = 4};
    ReadingsPanelSlots small = {0};
    ReadingsPanelSlots both = {0};
    readings_panel_slots_add(&small, &panel, 1, true);
    readings_panel_slots_add(&both, &panel, 1, true);

    readings_panel_slots_add(&both, &panel, 3, false);
    uint16_t iconless = readings_panel_slots_iconless(&both);

    TEST_ASSERT_EQUAL_HEX16(0x0010, small.mask);
    TEST_ASSERT_EQUAL_HEX16(0x0070, both.mask);
    TEST_ASSERT_EQUAL_HEX16(0x0060, iconless);
}

/** @brief A free number keeps no slots, so a watch number with no panel never asks the phone for anything. */
void test_readings_panel_slots_add_keeps_nothing_for_a_free_number(void)
{
    ReadingsPanelPlace panel = {0};
    ReadingsPanelSlots slots = {0};

    readings_panel_slots_add(&slots, &panel, 3, true);

    TEST_ASSERT_EQUAL_HEX16(0, slots.mask);
    TEST_ASSERT_EQUAL_HEX16(0, slots.icons);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_readings_panels_read_reads_a_panel);
    RUN_TEST(test_readings_panels_read_reads_a_complication_panel);
    RUN_TEST(test_readings_panels_read_reads_the_border_from_the_style_case);
    RUN_TEST(test_readings_panels_read_reads_a_sixth_complication_as_free);
    RUN_TEST(test_readings_panels_read_reads_a_run_past_the_last_slot_as_free);
    RUN_TEST(test_readings_panels_read_reads_a_bad_colour_as_free);
    RUN_TEST(test_readings_panels_read_reads_a_text_of_six_character_records_as_free);
    RUN_TEST(test_readings_panel_shown_holds_to_the_room);
    RUN_TEST(test_readings_reason_tells_an_empty_complication_from_an_empty_field);
    RUN_TEST(test_readings_reason_keeps_not_available_for_a_complication_with_no_plugin);
    RUN_TEST(test_readings_note_split_splits_at_the_break);
    RUN_TEST(test_readings_note_split_without_a_break_is_all_of_line);
    RUN_TEST(test_readings_panel_slots_add_keeps_what_any_place_shows);
    RUN_TEST(test_readings_panel_slots_add_keeps_nothing_for_a_free_number);
    return UNITY_END();
}
