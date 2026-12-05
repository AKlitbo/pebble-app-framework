/**
 * @file frame_log.h
 * @brief The served frame log lines, which only a dev build or a build with FRAMES_LOG set prints.
 *
 * They report the free heap, the persist limit, each frame shown and where it came from, and how
 * long each flash write took. A release build leaves every line and its arguments out. To read them on
 * a real watch, add "FRAMES_LOG": 1 to the defines in pebble.appinfo.json and build it.
 *
 * @ingroup lib_io
 */
#pragma once

#include <pebble.h>

#if (defined(DEV_MODE) && DEV_MODE) || (defined(FRAMES_LOG) && FRAMES_LOG)
/** @brief 1 when the log lines print, so work that only feeds them can be skipped. */
#define FRAME_LOG_ON 1
/** @brief Prints one served frame log line, as APP_LOG does at info level. */
#define FRAME_LOG(...) APP_LOG(APP_LOG_LEVEL_INFO, __VA_ARGS__)
#else
/** @brief 0 in a release build, where the log lines are left out. */
#define FRAME_LOG_ON 0
/** @brief Leaves the line and its arguments out of a release build. */
#define FRAME_LOG(...) \
    do                 \
    {                  \
    } while (0)
#endif
