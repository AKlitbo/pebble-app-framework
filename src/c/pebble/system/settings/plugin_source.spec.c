/**
 * @file plugin_source.spec.c
 * @brief Host tests for the framework's plugin source schema, built with the weather choice kept and
 * its default at the longest the watch keeps.
 *
 * settings.c builds its field table from PLUGIN_SOURCE_FIELDS, so this file builds the same one. What
 * is worth pinning is that a default at the limit still builds and is kept whole, that the field rides
 * the weather's own key, and that a saved blob of either size the watch has kept reads with the
 * wearer's pick. The defaults that have to stop the build sit in tests/c/spec/stops/.
 */
#include "unity.h"

#include <stdint.h>

/// a stand-in for the SDK's message key, which the field table names by address
uint32_t MESSAGE_KEY_WEATHER_PROVIDER = 10;

#define PLUGIN_WEATHER 1
#define HAS_MESSAGE_KEY_WEATHER_PROVIDER 1
// 11 characters, the most the buffer keeps with its end
#define PLUGIN_SOURCE_WEATHER_DEFAULT "weatherabcd"

#include "system/settings/plugin_source.h"
#include "text/cstring_fit.h"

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
 * @brief Reads a saved blob over the defaults the way settings.c does. A size under the first
 * release's or over the struct is refused, and a shorter blob leaves the bytes past its end on their
 * defaults.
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

/** @brief An 11 character weather default is kept whole, as the defaults pass writes it, rather than cut to fit. */
void test_weather_default_at_the_limit_is_kept_whole(void)
{
    PluginSourceSettings settings = {0};

    cstring_fit((char *)&settings + s_fields[0].offset, s_fields[0].default_str, s_fields[0].size);

    TEST_ASSERT_EQUAL_STRING("weatherabcd", settings.weather);
}

/** @brief The one field rides the weather's select key, or a save of the weather source would land nowhere. */
void test_the_field_rides_the_weather_key(void)
{
    size_t result = sizeof(s_fields) / sizeof(s_fields[0]);

    TEST_ASSERT_EQUAL_size_t(1, result);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_WEATHER_PROVIDER, s_fields[0].message_key);
    TEST_ASSERT_EQUAL_UINT16(1, s_fields[0].offset);
}

/**
 * @brief A 21 byte version 1 blob, holding a calendar pick after the weather, reads with the weather pick.
 *
 * The watch keeps the blob through a face update. Turning that save away would drop the pick and
 * mark the watch fresh, which loses it in the reinstall the copy on the watch is there for.
 */
void test_version_1_blob_keeps_the_weather_choice(void)
{
    uint8_t saved[21] = {0};
    saved[0] = 1;
    memcpy(&saved[1], "plugin", 7);
    memcpy(&saved[13], "plugin", 7);
    PluginSourceSettings settings;
    apply_defaults(&settings);

    bool result = read_saved(&settings, saved, sizeof(saved));

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(1, settings.version);
    TEST_ASSERT_EQUAL_STRING("plugin", settings.weather);
}

/**
 * @brief A 35 byte version 2 blob, holding calendar and stock picks after the weather, reads with the
 * weather pick.
 *
 * A struct shorter than the saved blob would turn the save away, reset the weather choice, and mark
 * the watch fresh on every face that keeps one.
 */
void test_version_2_blob_keeps_the_weather_choice(void)
{
    uint8_t saved[35] = {0};
    saved[0] = 2;
    memcpy(&saved[1], "openmeteo", 10);
    memcpy(&saved[13], "ical", 5);
    memcpy(&saved[21], "plugin", 7);
    PluginSourceSettings settings;
    apply_defaults(&settings);

    bool result = read_saved(&settings, saved, sizeof(saved));

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_STRING("openmeteo", settings.weather);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_weather_default_at_the_limit_is_kept_whole);
    RUN_TEST(test_the_field_rides_the_weather_key);
    RUN_TEST(test_version_1_blob_keeps_the_weather_choice);
    RUN_TEST(test_version_2_blob_keeps_the_weather_choice);
    return UNITY_END();
}
