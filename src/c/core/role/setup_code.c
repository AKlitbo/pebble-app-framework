/**
 * @file setup_code.c
 * @brief Walking a setup code one number at a time, and refusing it at the first thing wrong.
 *
 * @ingroup lib_core
 */
#include "setup_code.h"

#include "layout/layout_string.h"

/// the biggest number a uint8_t holds, so a limit past it still cannot wrap a value
#define SETUP_CODE_VALUE_MAX 255

/**
 * @brief Reads one number and the separator after it.
 *
 * @param cursor The cursor, moved past the number and its separator.
 * @param limit The first value too big to take.
 * @param separator What has to follow the number. `'\0'` is checked but not stepped past.
 * @param out Receives the number.
 * @return True when there was a number under the limit with the right separator after it.
 */
static bool read_number(const char **cursor, int limit, char separator, uint8_t *out)
{
    // layout_parse_int reads no digits as 0, so an empty field would pass as a real 0 without this
    if (**cursor < '0' || **cursor > '9')
    {
        return false;
    }

    int value = layout_parse_int(cursor);

    if (value < 0 || value >= limit || value > SETUP_CODE_VALUE_MAX || **cursor != separator)
    {
        return false;
    }

    if (separator != '\0')
    {
        (*cursor)++;
    }

    *out = (uint8_t)value;
    return true;
}

bool setup_code_numbers(const char **cursor, const int *limits, int count, char end, uint8_t *out)
{
    if (!cursor || !*cursor)
    {
        return false;
    }

    const char *walk = *cursor;

    // a run of none still has to sit on its end, so junk after the last run is refused
    if (count <= 0)
    {
        if (*walk != end)
        {
            return false;
        }

        *cursor = end != '\0' ? walk + 1 : walk;
        return true;
    }

    for (int index = 0; index < count; index++)
    {
        char separator = index < count - 1 ? ',' : end;

        if (!read_number(&walk, limits[index], separator, &out[index]))
        {
            return false;
        }
    }

    *cursor = walk;
    return true;
}
