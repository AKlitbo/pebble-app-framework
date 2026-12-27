/**
 * @file plugin_source_panels.spec.c
 * @brief Host tests for the framework's schema on a face with Plugin panels and no weather choice.
 *
 * settings.c builds its field table from PLUGIN_SOURCE_FIELDS, so this file builds the same one. What
 * is worth pinning is that a face with panels and no weather keeps the panels' places at all, that the
 * field rides `READINGS_PANELS`, and that a saved blob from before the panels reads with the panels on
 * their empty default, that a blob saved with the shorter panel records reads with nothing placed, and
 * that a text placing every panel still fits the one persist key the schema lives on.
 */
#include "unity.h"

#include <stdint.h>

/// a stand-in for the SDK's message key, which the field table names by address
uint32_t MESSAGE_KEY_READINGS_PANELS = 12;

#define HAS_MESSAGE_KEY_READINGS_PANELS 1

#include "system/settings/plugin_source.h"
#include "text/cstring_fit.h"
#include "wire/readings_panels.h"

#include <string.h>

void setUp(void) {}
void tearDown(void) {}

static const SettingField s_fields[] = { PLUGIN_SOURCE_FIELDS };

/**
 * @brief Gives every field its default the way settings.c does before a read, with the rest of the
 * blob cleared.
 * @param settings The settings to fill.
 */
static void apply_defaults(PluginSourceSettings *settings)
{
    memset(settings, 0, sizeof(*settings));

    for (size_t i = 0; i < sizeof(s_fields) / sizeof(s_fields[0]); i++)
    {
        cstring_fit((char *)settings + s_fields[i].offset, s_fields[i].default_str, s_fields[i].size);
    }
}

/**
 * @brief Reads a saved blob over the defaults the way settings.c does, refusing a size it would refuse.
 * @param settings The settings to read into, already on their defaults.
 * @param saved The saved bytes.
 * @param size How many bytes were saved.
 * @return False for a size settings.c would refuse.
 */
static bool read_saved(PluginSourceSettings *settings, const uint8_t *saved, size_t size)
{
    if (size < PLUGIN_SOURCE_FIRST_SIZE || size > sizeof(*settings))
    {
        return false;
    }

    memcpy(settings, saved, size);
    return true;
}

/**
 * @brief A face with Plugin panels and no weather choice keeps the framework's schema, with the one
 * field on READINGS_PANELS.
 *
 * Without it the panels' places would live nowhere the settings reply reads, and a reinstalled Pebble
 * app would get every panel back on no slot.
 */
void test_a_face_with_panels_and_no_weather_keeps_the_panels(void)
{
    size_t result = sizeof(s_fields) / sizeof(s_fields[0]);

    TEST_ASSERT_TRUE(PLUGIN_SOURCE_KEEPS_ANY);
    TEST_ASSERT_EQUAL_size_t(1, result);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_READINGS_PANELS, s_fields[0].message_key);
}

/**
 * @brief A 35 byte version 2 blob reads on a face with panels, and the panels stay on their empty default.
 *
 * A struct that turned the shorter blob away would reset it and mark the watch fresh, so the first
 * launch after the update would restore every setting from the phone.
 */
void test_version_2_blob_reads_with_the_panels_on_their_default(void)
{
    uint8_t saved[35] = {0};
    saved[0] = 2;
    memcpy(&saved[1], "openmeteo", 10);
    PluginSourceSettings settings;
    apply_defaults(&settings);

    bool result = read_saved(&settings, saved, sizeof(saved));

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_STRING("", settings.panels);
}

/**
 * @brief A 132 byte version 3 blob, saved when each panel record held six characters, reads without
 * resetting the settings, and its panels read as nothing placed.
 *
 * Read as nine character records, the shorter text would put every panel on the wrong watch number
 * with colours made of its neighbours' characters, until the wearer next saved.
 */
void test_a_blob_with_six_character_records_reads_with_nothing_placed(void)
{
    uint8_t saved[132] = {0};
    saved[0] = 3;
    memcpy(&saved[1], "openmeteo", 10);
    memcpy(&saved[35], "a0BF00a1BF00", 12);
    memset(&saved[47], '-', 84);
    PluginSourceSettings settings;
    apply_defaults(&settings);
    ReadingsPanels panels;

    bool read = read_saved(&settings, saved, sizeof(saved));
    readings_panels_read(settings.panels, &panels);

    TEST_ASSERT_TRUE(read);
    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[0].fields);
    TEST_ASSERT_EQUAL_UINT8(0, panels.panel[1].fields);
}

/**
 * @brief A text placing all 16 panels, each with all five colours, fits the schema and reads back whole.
 *
 * The schema lives on one persist key, and a blob past its 256 bytes would not build, or would lose
 * the last panels' records and read every panel as free.
 */
void test_a_text_placing_every_panel_fits_one_persist_key(void)
{
    char text[READINGS_PANELS_LEN] = "";
    for (int index = 0; index < READINGS_PANELS_MAX; index++)
    {
        char record[READINGS_PANEL_RECORD + 1] = "10BNw_A.W";
        record[1] = "0123456789ABCDEF"[index];
        strcat(text, record);
    }
    PluginSourceSettings settings;
    apply_defaults(&settings);
    cstring_fit(settings.panels, text, sizeof(settings.panels));
    ReadingsPanels panels;

    readings_panels_read(settings.panels, &panels);

    TEST_ASSERT_LESS_OR_EQUAL_size_t(PERSIST_DATA_MAX_LENGTH, sizeof(PluginSourceSettings));
    TEST_ASSERT_EQUAL_size_t(180, sizeof(PluginSourceSettings));
    TEST_ASSERT_EQUAL_UINT8(15, panels.panel[15].first_slot);
    TEST_ASSERT_EQUAL_HEX8(0xD6, panels.panel[15].colours[READINGS_COLOUR_BACKGROUND]);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_a_face_with_panels_and_no_weather_keeps_the_panels);
    RUN_TEST(test_version_2_blob_reads_with_the_panels_on_their_default);
    RUN_TEST(test_a_blob_with_six_character_records_reads_with_nothing_placed);
    RUN_TEST(test_a_text_placing_every_panel_fits_one_persist_key);
    return UNITY_END();
}
