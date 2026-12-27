/**
 * @file readings_kept.c
 * @brief Splits the placed Plugin panels across their persist keys and joins them back.
 *
 * @ingroup lib_io
 */
#include "io/readings_kept.h"

#include <pebble.h>
#include <string.h>

#include "io/long_text.h"
#include "system/log.h"
#include "system/settings/settings.h"

void readings_kept_write(char *out, size_t size)
{
    size_t at = 0;
    out[0] = '\0';

    for (uint32_t index = 0; index < SETTINGS_PANELS_KEY_COUNT; index++)
    {
        uint32_t key = SETTINGS_PANELS_FIRST_KEY + index;
        if (!persist_exists(key) || at + 1 >= size)
        {
            break;
        }

        // each key holds one piece and its end, so a piece reads straight onto the end of the text
        char piece[LONG_TEXT_PIECE + 1];
        persist_read_string(key, piece, sizeof(piece));
        size_t len = strlen(piece);
        if (len > size - 1 - at)
        {
            len = size - 1 - at;
        }

        memcpy(out + at, piece, len);
        at += len;
        out[at] = '\0';
    }
}

void readings_kept_store(const char *text)
{
    bool cut = false;

    for (uint8_t index = 0; index < SETTINGS_PANELS_KEY_COUNT; index++)
    {
        uint32_t key = SETTINGS_PANELS_FIRST_KEY + index;
        const char *start;
        size_t len = cut ? 0 : long_text_piece(text, index, &start);

        if (len == 0)
        {
            persist_delete(key);
            continue;
        }

        char piece[LONG_TEXT_PIECE + 1];
        memcpy(piece, start, len);
        piece[len] = '\0';

        // a write that falls short, such as on a full flash, would leave the old pieces after it, and the
        // join would put new text before old. so this key and every one after it are cleared, and the
        // panels kept end at a clean cut until the next save writes them whole
        if (persist_write_string(key, piece) < (int)len)
        {
            LIB_LOG(APP_LOG_LEVEL_ERROR, "readings: kept panel key %d not saved whole", (int)key);
            persist_delete(key);
            cut = true;
        }
    }
}
