/**
 * @file readings_panels.spec.c
 * @brief Host tests for unpacking the READINGS_PANELS text.
 *
 * The settings page packs the text and the watch reads it, each on its own, so the layout is pinned
 * with literal texts the phone's packer spec builds the same way. What matters most is that a record
 * that does not read clean, or one that points past the last slot, reads as free, so a damaged setting
 * draws empty panels rather than another panel's readings.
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

/** @brief A panel's mask holds one bit for each of its slots, so the watch asks for every field it shows. */
void test_readings_panel_mask_covers_each_field(void)
{
    ReadingsPanelPlace panel = {.fields = 3, .first_slot = 13};

    uint16_t result = readings_panel_mask(&panel);

    TEST_ASSERT_EQUAL_HEX16(0xE000, result);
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
    RUN_TEST(test_readings_panel_mask_covers_each_field);
    return UNITY_END();
}
