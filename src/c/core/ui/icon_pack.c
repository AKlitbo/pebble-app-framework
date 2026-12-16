/**
 * @file icon_pack.c
 * @brief Reads where one icon sits in a pack. See the header for the layout.
 *
 * @ingroup lib_core
 */
#include "ui/icon_pack.h"

bool icon_pack_read(const uint8_t *entry, uint32_t pack_size, PackedIcon *icon)
{
    *icon = (PackedIcon){
        .width = entry[0],
        .height = entry[1],
        .row = (uint8_t)((entry[0] + 3) / 4),
        .start = (uint16_t)(entry[2] | entry[3] << 8),
    };

    uint32_t end = icon->start + (uint32_t)icon->row * icon->height;
    return icon->width > 0 && icon->height > 0 && end <= pack_size;
}
