/**
 * @file plugin_source.h
 * @brief The struct the framework keeps the weather source choice in, for a face built with
 * PLUGIN_WEATHER, and the check that decides whether it keeps it.
 *
 * The watch never reads the choice. It stores what the settings page saves and sends it back when the
 * phone asks for the watch's settings, so a wearer who picked the Pebble app's plugin still has it
 * after the Pebble app is reinstalled. settings.c builds its schema from PLUGIN_SOURCE_FIELDS and
 * walks it after the face's own, on SETTINGS_PLUGIN_SOURCE_KEY, so the face writes no field of its own
 * for it. A save skips the write while flash already holds the choices.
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

/// The watch keeps a source choice, so the framework's schema joins the chain
#define PLUGIN_SOURCE_KEEPS_ANY PLUGIN_SOURCE_KEEPS_WEATHER

/**
 * @brief The size of the weather source buffer. `weatherapi` is the longest value the settings page
 * saves, and its 10 characters plus its end leave one byte spare.
 */
#define PLUGIN_SOURCE_WEATHER_LEN 12

/**
 * @brief The bytes after the weather source, which the watch keeps and never reads. A saved blob runs
 * to the struct's whole size, so they hold the struct at the size every saved blob has.
 */
#define PLUGIN_SOURCE_RESERVED_LEN 22

#define PLUGIN_SOURCE_VERSION    2   ///< The schema's version, raised by one with each appended field
#define PLUGIN_SOURCE_FIRST_SIZE 21  ///< The struct's size in its first release, which never changes

/**
 * @brief The saved choices, version byte first.
 *
 * The buffer is always there, whether or not the face keeps the weather choice, so a face that turns
 * the weather plugin on in a later release reads the same saved blob and starts on its default. A
 * version 1 blob is the first 21 bytes, and a version 2 blob runs to the struct's end. settings.c takes
 * a saved blob only between those two sizes, so the reserved bytes keep the struct at 35, and a
 * wearer's saved choice reads on either.
 */
typedef struct
{
    uint8_t version;                              ///< The schema version this blob was saved at
    char    weather[PLUGIN_SOURCE_WEATHER_LEN];   ///< What the weather's Data Source select saved
    uint8_t reserved[PLUGIN_SOURCE_RESERVED_LEN]; ///< Kept and never read, so a saved blob still fits
} PluginSourceSettings;

// a saved choice is read back from its offset, so moving the weather would read other bytes into it
// after an update. a new field goes on the end
_Static_assert(offsetof(PluginSourceSettings, weather) == 1, "the weather source moved, so older saves would read wrong");
_Static_assert(offsetof(PluginSourceSettings, reserved) == 13, "the reserved bytes have to start where the weather source ends");
_Static_assert(sizeof(PluginSourceSettings) == 35, "a saved version 2 blob is 35 bytes, so a struct of another size would turn it away and reset the choice");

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

/// The framework schema's whole field table, for inside its braces
#define PLUGIN_SOURCE_FIELDS PLUGIN_SOURCE_WEATHER_FIELD

/** @} */
