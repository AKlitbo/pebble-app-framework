/**
 * @file log.h
 * @brief The framework's own log lines, which only a dev build or a build with LIB_LOGS set prints.
 *
 * Each line says something went wrong in how a face set the framework up, such as a settings key
 * over its size or a font slot that never loaded. A build without --dev leaves every line out, its
 * format string and its file name with it, which keeps about 1.7 KB of app memory free for the heap.
 * To read them without --dev, add "LIB_LOGS": 1 to the defines in pebble.appinfo.json and build it.
 * A dropped message and a failed appmessage_open stay on APP_LOG, since nothing else says why the
 * settings or the phone went quiet.
 *
 * @ingroup lib_system
 */
#pragma once

#include <pebble.h>

#if (defined(DEV_MODE) && DEV_MODE) || (defined(LIB_LOGS) && LIB_LOGS)
/** @brief Prints one log line, as APP_LOG does. */
#define LIB_LOG(level, ...) APP_LOG(level, __VA_ARGS__)
#else
/**
 * @brief Leaves the line out of a build without --dev. The compiler still reads the call, so its format is
 * checked and a variable only the line uses still counts as used, then drops it with its text.
 */
#define LIB_LOG(level, ...)               \
    do                                    \
    {                                     \
        if (0)                            \
        {                                 \
            APP_LOG(level, __VA_ARGS__);  \
        }                                 \
    } while (0)
#endif
