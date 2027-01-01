/**
 * @file pixel_runs.c
 * @brief Packs a row of screen pixels into runs of one colour, and puts it back.
 *
 * @ingroup lib_core
 */
#include "ui/pixel_runs.h"

#include <string.h>

/// the most pixels one run covers, since its length is a byte
#define RUN_MAX 255

size_t pixel_runs_pack(const uint8_t *row, int width, uint8_t *out)
{
    size_t size = 0;

    for (int x = 0; x < width;)
    {
        int length = 1;
        while (length < RUN_MAX && x + length < width && row[x + length] == row[x])
        {
            length++;
        }

        if (out)
        {
            out[size] = (uint8_t)length;
            out[size + 1] = row[x];
        }

        size += 2;
        x += length;
    }

    return size;
}

const uint8_t *pixel_runs_unpack(const uint8_t *runs, uint8_t *row, int width)
{
    for (int x = 0; x < width; runs += 2)
    {
        memset(row + x, runs[1], runs[0]);
        x += runs[0];
    }

    return runs;
}
