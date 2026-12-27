/**
 * @file readings_wire.c
 * @brief The readings strip and each slot's icon as the phone packs them, and the readers that unpack them.
 *
 * @ingroup lib_core
 */
#include "wire/readings_wire.h"

#include "io/bytes_le.h"
#include "text/cstring_fit.h"

/// The fixed part of a slot: kind(1) + gauge(1) + epoch(4)
#define SLOT_FIXED 6

/// The bytes in front of an icon's bitmap: the slot and the flags
#define ICON_HEADER 2

/**
 * @brief Reads one length-prefixed text into a field, taking what fits.
 *
 * It steps past the whole wire text however long it was, or a long one would leave the walk pointing
 * into the middle of itself and the next field reads as noise.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param[in,out] offset Where the length byte sits, moved past the text.
 * @param[out] dst The field.
 * @param dst_size The field's size, terminator included.
 * @return False when the length byte or the text runs past the message.
 */
static bool read_text(const uint8_t *buf, uint16_t len, uint16_t *offset, char *dst, uint8_t dst_size)
{
    if (*offset + 1 > len)
    {
        return false;
    }

    uint8_t text_len = buf[*offset];
    *offset += 1;

    if (*offset + text_len > len)
    {
        return false;
    }

    copy_bounded(dst, dst_size, buf + *offset, text_len);
    *offset += text_len;
    return true;
}

bool readings_wire_decode(const uint8_t *buf, uint16_t len, ReadingsStrip *out)
{
    if (!buf || !out || len < 1)
    {
        return false;
    }

    uint8_t count = buf[0];
    if (count > READINGS_SLOTS_MAX)
    {
        // the phone's word for how many, pinned to how many there is room for
        count = READINGS_SLOTS_MAX;
    }

    ReadingsStrip built = {0};
    uint16_t offset = 1;

    for (uint8_t index = 0; index < count; index++)
    {
        if (offset + SLOT_FIXED > len)
        {
            return false; // malformed, the caller keeps the old strip
        }

        ReadingSlot *slot = &built.slot[index];
        slot->kind = buf[offset];
        slot->gauge = buf[offset + 1];
        slot->epoch = read_i32_le(buf + offset + 2);
        offset += SLOT_FIXED;

        // a kind from a newer phone draws as unreadable rather than as some other kind's layout
        if (slot->kind > READINGS_KIND_UNAVAILABLE)
        {
            slot->kind = READINGS_KIND_UNAVAILABLE;
        }

        if (slot->gauge > 100 && slot->gauge != READINGS_NO_GAUGE)
        {
            slot->gauge = 100;
        }

        if (!read_text(buf, len, &offset, slot->name, READINGS_NAME_LEN) ||
            !read_text(buf, len, &offset, slot->label, READINGS_LABEL_LEN) ||
            !read_text(buf, len, &offset, slot->value, READINGS_VALUE_LEN) ||
            !read_text(buf, len, &offset, slot->unit, READINGS_UNIT_LEN))
        {
            return false;
        }

        built.count++;
    }

    // only now, once the whole run has read clean
    *out = built;
    return true;
}

/**
 * @brief Holds an icon side to what the ask carries.
 *
 * @param side The side in pixels.
 * @return The side, held to 0 to READINGS_ICON_SIDE_MAX.
 */
static uint32_t ask_side(int side)
{
    if (side < 0)
    {
        return 0;
    }

    return (uint32_t)(side > READINGS_ICON_SIDE_MAX ? READINGS_ICON_SIDE_MAX : side);
}

uint32_t readings_wire_ask(uint8_t mask, int icon_w, int icon_h)
{
    uint32_t slots = mask & ((1u << READINGS_SLOTS_MAX) - 1u);

    return slots | (ask_side(icon_w) << 8) | (ask_side(icon_h) << 16);
}

bool readings_icon_read(const uint8_t *buf, uint16_t len, ReadingIcon *out)
{
    if (!buf || !out || len < ICON_HEADER + WIRE_BITMAP_HEADER)
    {
        return false;
    }

    uint8_t slot = buf[0];
    if (slot >= READINGS_SLOTS_MAX)
    {
        return false;
    }

    // the phone's marker for none is a width and height of 0 with nothing after the header
    if (buf[ICON_HEADER] == 0 && buf[ICON_HEADER + 1] == 0)
    {
        if (len != ICON_HEADER + WIRE_BITMAP_HEADER)
        {
            return false;
        }

        out->slot = slot;
        out->tint = false;
        out->clear = true;
        return true;
    }

    WireBitmap bitmap;
    if (!wire_bitmap_read(buf + ICON_HEADER, (uint16_t)(len - ICON_HEADER), READINGS_ICON_SIDE_MAX, WIRE_BITMAP_PALETTE_SIZE, &bitmap))
    {
        return false;
    }

    out->slot = slot;
    out->tint = (buf[1] & 1) != 0;
    out->clear = false;
    out->bitmap = bitmap;
    return true;
}

ReadingShows readings_slot_shows(const ReadingSlot *slot, bool *with_unit)
{
    if (with_unit)
    {
        *with_unit = false;
    }

    if (!slot)
    {
        return READING_SHOWS_DASH;
    }

    switch (slot->kind)
    {
        case READINGS_KIND_TIMESTAMP:
            // the wire sends 0 for a moment it has no time for, which would read as 1 JAN 1970
            return slot->epoch > 0 ? READING_SHOWS_MOMENT : READING_SHOWS_DASH;

        case READINGS_KIND_TEXT:
        case READINGS_KIND_NUMBER:
        case READINGS_KIND_BOOLEAN:
            if (!slot->value[0])
            {
                return READING_SHOWS_DASH;
            }
            if (with_unit)
            {
                *with_unit = slot->unit[0] != '\0';
            }
            return READING_SHOWS_VALUE;

        default:
            return READING_SHOWS_DASH;
    }
}
