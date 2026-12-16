/**
 * @file icon_pack.h
 * @brief Reads where one icon sits in a pack, a raw resource holding a whole set of icons.
 *
 * An app can only hold 256 resources, and a set such as the moon's phases takes one each on its own. A
 * pack counts as one. The icons plugin writes them, and tools read and write the same layout in
 * plugins/icons/icon-pack.ts.
 *
 * A pack opens with how many icons it holds. Each icon then has four bytes: its width, its height, and
 * where its pixels start from the front of the pack, low byte first. The pixels are how see-through each
 * one is, 0 to 3, two bits each with the leftmost highest, and every row starts on a new byte.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

#define ICON_PACK_HEAD 1  ///< the bytes before the first icon's entry, which hold the count
#define ICON_PACK_ENTRY 4 ///< the bytes in one icon's entry

/** @brief One icon in a pack. */
typedef struct
{
    uint8_t  width;  ///< across, in pixels
    uint8_t  height; ///< down, in pixels
    uint8_t  row;    ///< how many bytes a row of it takes
    uint16_t start;  ///< where its pixels start, from the front of the pack
} PackedIcon;

/**
 * @brief Reads an icon's entry, refusing one whose pixels run past the end of the pack.
 *
 * @param entry The icon's ICON_PACK_ENTRY bytes.
 * @param pack_size How many bytes the whole pack is.
 * @param icon Filled with the icon, when the entry is sound.
 * @return False for an empty icon or one that does not fit the pack.
 */
bool icon_pack_read(const uint8_t *entry, uint32_t pack_size, PackedIcon *icon);

/** @} */
