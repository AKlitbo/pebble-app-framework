/**
 * @file pebble.h
 * @brief The sliver of the SDK the host specs need, for the pure sources that include it.
 *
 * A few files under src/c/pebble are plain logic that happen to include <pebble.h> for a constant
 * or the log macro, settings.h names the dictionary type in its prototypes, and tuple_read.c reads
 * the fields of one tuple. This stands in for that much and nothing else: no persist, no timers, no
 * dictionary reads, no AppMessage. Nothing here mirrors SDK behaviour, so nothing here can drift
 * out of step with it and quietly turn a passing test into a wrong watch.
 *
 * That is the whole line. A source that wants a real SDK call tested is a source this cannot help,
 * and it stays on the device.
 */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <time.h>

/** The SDK's own value, which the poll maths multiplies minutes by. */
#define SECONDS_PER_MINUTE (60)

/** The SDK's own value, the most one persist key holds, which SETTINGS_BLOB_SIZE checks a struct against. */
#define PERSIST_DATA_MAX_LENGTH 256

/** Left with no body, so settings.h can name it in a prototype and nothing can read through it. */
typedef struct DictionaryIterator DictionaryIterator;

/** The SDK's own values for what a tuple's bytes hold. */
typedef enum
{
    TUPLE_BYTE_ARRAY = 0,
    TUPLE_CSTRING = 1,
    TUPLE_UINT = 2,
    TUPLE_INT = 3,
} TupleType;

/**
 * The SDK's own layout for one key and its value, which a spec lays out in a buffer by hand. It is
 * plain data with no calls behind it, so the copy has nothing to drift but the fields themselves.
 */
typedef struct __attribute__((__packed__))
{
    uint32_t key;
    TupleType type : 8;
    uint16_t length;  ///< how many bytes of value follow
    union
    {
        uint8_t data[0];
        char cstring[0];
        uint8_t uint8;
        uint16_t uint16;
        uint32_t uint32;
        int8_t int8;
        int16_t int16;
        int32_t int32;
    } value[];
} Tuple;

#define APP_LOG_LEVEL_ERROR 1
#define APP_LOG_LEVEL_WARNING 50
#define APP_LOG_LEVEL_INFO 100
#define APP_LOG_LEVEL_DEBUG 200

/** Swallows a log line. Takes the arguments so an unused variable still counts as used. */
static inline void host_app_log(int level, const char *fmt, ...)
{
    (void)level;
    (void)fmt;
}

#define APP_LOG(level, ...) host_app_log(level, __VA_ARGS__)
