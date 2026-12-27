/**
 * @file plugin_source.spec.c
 * @brief Host tests for the framework's plugin source schema, built with every kind on and their
 * defaults at the longest the watch keeps.
 *
 * settings.c builds its field table from PLUGIN_SOURCE_FIELDS, so this file builds the same one. What
 * is worth pinning is that a default at the limit still builds and is kept whole, that each kind's
 * field rides its own key, and that a saved blob of either size the watch has kept reads with the
 * wearer's picks. The defaults that have to stop the build sit in tests/c/spec/stops/.
 */
#include "unity.h"

#include <stdint.h>

/// stand-ins for the SDK's message keys, which the field table names by address
uint32_t MESSAGE_KEY_WEATHER_PROVIDER = 10;
uint32_t MESSAGE_KEY_CALENDAR_SOURCE = 11;

#define PLUGIN_WEATHER 1
#define HAS_MESSAGE_KEY_WEATHER_PROVIDER 1
#define PLUGIN_CALENDAR 1
#define HAS_MESSAGE_KEY_CALENDAR_SOURCE 1
// 11 and 7 characters, the most each buffer keeps with its end
#define PLUGIN_SOURCE_WEATHER_DEFAULT "weatherabcd"
#define PLUGIN_SOURCE_CALENDAR_DEFAULT "calenda"

#include "system/settings/plugin_source.h"
#include "text/cstring_fit.h"

#include <string.h>

void setUp(void) {}
void tearDown(void) {}

static const SettingField s_fields[] = { PLUGIN_SOURCE_FIELDS };

/** Gives every field its default the way settings.c does before a read, with the rest of the blob cleared. */
static void apply_defaults(PluginSourceSettings *settings)
{
    memset(settings, 0, sizeof(*settings));

    for (size_t i = 0; i < sizeof(s_fields) / sizeof(s_fields[0]); i++)
    {
        cstring_fit((char *)settings + s_fields[i].offset, s_fields[i].default_str, s_fields[i].size);
    }
}

/**
 * Reads a saved blob over the defaults the way settings.c does. A size under the first release's or
 * over the struct is refused, and a shorter blob leaves the bytes past its end on their defaults.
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

/** @brief A 7 character calendar default is kept whole too. */
void test_calendar_default_at_the_limit_is_kept_whole(void)
{
    PluginSourceSettings settings = {0};

    cstring_fit((char *)&settings + s_fields[1].offset, s_fields[1].default_str, s_fields[1].size);

    TEST_ASSERT_EQUAL_STRING("calenda", settings.calendar);
}

/** @brief Each kind's field rides its own select key, or a save of one source would land in another's buffer. */
void test_each_field_rides_its_own_key(void)
{
    size_t result = sizeof(s_fields) / sizeof(s_fields[0]);

    TEST_ASSERT_EQUAL_size_t(2, result);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_WEATHER_PROVIDER, s_fields[0].message_key);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_CALENDAR_SOURCE, s_fields[1].message_key);
    TEST_ASSERT_EQUAL_UINT16(13, s_fields[1].offset);
}

/**
 * @brief A 21 byte version 1 blob reads with the wearer's weather and calendar picks.
 *
 * The watch keeps the blob through a face update. Turning that save away would drop the picks and
 * mark the watch fresh, which loses them in the reinstall the copy on the watch is there for.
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
    TEST_ASSERT_EQUAL_STRING("plugin", settings.calendar);
}

/**
 * @brief A 35 byte version 2 blob, holding a stock pick in its last bytes, reads with the weather pick.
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
    TEST_ASSERT_EQUAL_STRING("ical", settings.calendar);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_weather_default_at_the_limit_is_kept_whole);
    RUN_TEST(test_calendar_default_at_the_limit_is_kept_whole);
    RUN_TEST(test_each_field_rides_its_own_key);
    RUN_TEST(test_version_1_blob_keeps_the_weather_choice);
    RUN_TEST(test_version_2_blob_keeps_the_weather_choice);
    return UNITY_END();
}
