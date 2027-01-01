/**
 * @file plugin_source.h
 * @brief The struct the framework keeps its own settings in: the weather source choice, for a face
 * built with PLUGIN_WEATHER, and where each reading sits, for a face with Plugin panels. And the checks
 * that decide which it keeps.
 *
 * The watch never reads the weather choice. It stores what the settings page saves and sends it back
 * when the phone asks for the watch's settings, so a wearer who picked the Pebble app's plugin still has
 * it after the Pebble app is reinstalled. settings.c builds its schema from PLUGIN_SOURCE_FIELDS and
 * walks it after the face's own, on SETTINGS_PLUGIN_SOURCE_KEY, so the face writes no field of its own
 * for it. Every save writes it, as it writes every schema.
 *
 * A face with Plugin panels keeps `READINGS_PANELS` here too, which the face reads with
 * settings_plugin_panels() to know which slot each of its readings sits in.
 *
 * The weather keeps its choice when PLUGIN_WEATHER is on and the face declares WEATHER_PROVIDER. The
 * build refuses the select key beside a plugin only providers list, so a plugin only weather keeps
 * nothing. The build also writes the default as PLUGIN_SOURCE_WEATHER_DEFAULT, from the face's
 * providers list, so the watch's default is always the settings page's. The build stops when the
 * face's own picker does not offer it, or when the page opens on another source.
 *
 * @ingroup lib_settings
 */
#pragma once
#include "system/settings/settings.h"
#include "wire/wire_caps.g.h"

#include <stddef.h>

/**
 * @addtogroup lib_settings
 * @{
 */

/// 1 when the watch keeps the weather source choice, for a face with PLUGIN_WEATHER and WEATHER_PROVIDER
#if defined(PLUGIN_WEATHER) && PLUGIN_WEATHER && defined(HAS_MESSAGE_KEY_WEATHER_PROVIDER)
#define PLUGIN_SOURCE_KEEPS_WEATHER 1
#else
#define PLUGIN_SOURCE_KEEPS_WEATHER 0
#endif

/// 1 when the watch keeps where each reading sits, for a face with Plugin panels
#if defined(HAS_MESSAGE_KEY_READINGS_PANELS)
#define PLUGIN_SOURCE_KEEPS_PANELS 1
#else
#define PLUGIN_SOURCE_KEEPS_PANELS 0
#endif

/// The watch keeps a source choice or the panels' places, so the framework's schema joins the chain
#define PLUGIN_SOURCE_KEEPS_ANY (PLUGIN_SOURCE_KEEPS_WEATHER || PLUGIN_SOURCE_KEEPS_PANELS)

/**
 * @brief The size of the weather source buffer. `openmeteo` is the longest value the settings page
 * saves, and its 9 characters plus its end leave two bytes spare. A `weatherapi` a watch already holds
 * still fits whole, and the size stays put since the panels sit at a fixed byte after it.
 */
#define PLUGIN_SOURCE_WEATHER_LEN 12

/**
 * @brief The bytes after the weather source, which the watch keeps and never reads. They put the
 * panels at byte 35, where a version 2 blob ends.
 */
#define PLUGIN_SOURCE_RESERVED_LEN 22

/**
 * @brief The size of the `READINGS_PANELS` buffer, which READINGS_PANELS_LEN in wire_caps.g.h sets
 * from the phone's cap table.
 */
#define PLUGIN_SOURCE_PANELS_LEN READINGS_PANELS_LEN

#define PLUGIN_SOURCE_VERSION    3   ///< The schema's version, raised by one with each appended field
#define PLUGIN_SOURCE_FIRST_SIZE 21  ///< The struct's size in its first release, which never changes

/**
 * @brief The saved choices, version byte first.
 *
 * Each buffer is always there, whether or not the face keeps it, so a face that turns the weather
 * plugin or Plugin panels on in a later release reads the same saved blob and starts on the default.
 * A version 1 blob is the first 21 bytes, a version 2 blob the first 35, and a version 3 blob runs to
 * the struct's end. settings.c takes a saved blob anywhere between the first size and the struct's, so
 * an older one reads and the fields past its end keep their defaults, without the watch counting as
 * fresh.
 */
typedef struct
{
    uint8_t version;                              ///< The schema version this blob was saved at
    char    weather[PLUGIN_SOURCE_WEATHER_LEN];   ///< What the weather's Data Source select saved
    uint8_t reserved[PLUGIN_SOURCE_RESERVED_LEN]; ///< Kept and never read, so a version 2 blob still lines up
    char    panels[PLUGIN_SOURCE_PANELS_LEN];     ///< Where each reading sits, the `READINGS_PANELS` text
} PluginSourceSettings;

// a saved choice is read back from its offset, so moving the weather would read other bytes into it
// after an update. a new field goes on the end
_Static_assert(offsetof(PluginSourceSettings, weather) == 1, "the weather source moved, so older saves would read wrong");
_Static_assert(offsetof(PluginSourceSettings, reserved) == 13, "the reserved bytes have to start where the weather source ends");
_Static_assert(offsetof(PluginSourceSettings, panels) == 35, "the panels have to start where a version 2 blob ends, so an older save reads into the fields it had");
_Static_assert(sizeof(PluginSourceSettings) <= PERSIST_DATA_MAX_LENGTH, "the framework's schema has to fit one persist key");

#if PLUGIN_SOURCE_KEEPS_WEATHER
#ifndef PLUGIN_SOURCE_WEATHER_DEFAULT
#error "PLUGIN_WEATHER keeps the weather source on the watch, so it needs PLUGIN_SOURCE_WEATHER_DEFAULT. Build the face with paf build, which writes it from the providers list"
#endif
// the "" in front makes anything but a string literal stop the build
_Static_assert(sizeof("" PLUGIN_SOURCE_WEATHER_DEFAULT) > 1 && sizeof("" PLUGIN_SOURCE_WEATHER_DEFAULT) <= PLUGIN_SOURCE_WEATHER_LEN,
               "the default weather source has to be 1 to 11 characters, which is as much as the watch keeps");
#endif

/**
 * @brief The field the framework keeps the weather source in, with a comma after it, or nothing when
 * the watch keeps no weather choice.
 *
 * It is a face-only text field, so it has no typed read. Its default is the one the build wrote from
 * the face's providers list, which is the settings page's own default. So a watch that never got a
 * save sends back the choice the phone would make anyway.
 */
#if PLUGIN_SOURCE_KEEPS_WEATHER
#define PLUGIN_SOURCE_WEATHER_FIELD \
    { .id = SETTING_COUNT, .message_key = &MESSAGE_KEY_WEATHER_PROVIDER, .type = SETTING_CSTRING, \
      .offset = offsetof(PluginSourceSettings, weather), .size = PLUGIN_SOURCE_WEATHER_LEN, \
      .default_str = PLUGIN_SOURCE_WEATHER_DEFAULT },
#else
#define PLUGIN_SOURCE_WEATHER_FIELD
#endif

/**
 * @brief The field the framework keeps `READINGS_PANELS` in, with a comma after it, or nothing on a
 * face without Plugin panels.
 *
 * Its default is empty, which reads as nothing placed, so a watch that never got a save shows no
 * readings rather than guessing where they sit.
 */
#if PLUGIN_SOURCE_KEEPS_PANELS
#define PLUGIN_SOURCE_PANELS_FIELD \
    { .id = SETTING_COUNT, .message_key = &MESSAGE_KEY_READINGS_PANELS, .type = SETTING_CSTRING, \
      .offset = offsetof(PluginSourceSettings, panels), .size = PLUGIN_SOURCE_PANELS_LEN, \
      .default_str = "" },
#else
#define PLUGIN_SOURCE_PANELS_FIELD
#endif

/// The framework schema's whole field table, for inside its braces
#define PLUGIN_SOURCE_FIELDS PLUGIN_SOURCE_WEATHER_FIELD PLUGIN_SOURCE_PANELS_FIELD

/** @} */
