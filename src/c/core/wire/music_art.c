/**
 * @file music_art.c
 * @brief Now playing art, read and laid out by the shared bitmap reader at the art's caps.
 *
 * @ingroup lib_core
 */
#include "wire/music_art.h"

bool music_art_read(const uint8_t *buf, uint16_t len, MusicArt *out)
{
    return wire_bitmap_read(buf, len, MUSIC_ART_SIDE_MAX, MUSIC_ART_COLOURS_MAX, out);
}
