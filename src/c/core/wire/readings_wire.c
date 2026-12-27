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
 * @brief Reads one length-prefixed text into a field, taking what fits, or only steps past it.
 *
 * It steps past the whole wire text however long it was, or a long one would leave the walk pointing
 * into the middle of itself and the next field reads as noise.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param[in,out] offset Where the length byte sits, moved past the text.
 * @param[out] dst The field, or NULL to step past the text and keep nothing.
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

    if (dst)
    {
        copy_bounded(dst, dst_size, buf + *offset, text_len);
    }
    *offset += text_len;
    return true;
}

/**
 * @brief Walks one slot off the wire, writing it into @p slot when given one.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param[in,out] offset Where the slot starts, moved past it.
 * @param[out] slot The slot to write, or NULL to check the bytes and keep nothing.
 * @param[out] note The slot's note, READINGS_NOTE_LEN bytes, or NULL to step past it.
 * @return False when the slot runs past the message.
 */
static bool read_slot(const uint8_t *buf, uint16_t len, uint16_t *offset, ReadingSlot *slot, char *note)
{
    if (*offset + SLOT_FIXED > len)
    {
        return false;
    }

    if (slot)
    {
        slot->kind = buf[*offset];
        slot->gauge = buf[*offset + 1];
        slot->epoch = read_i32_le(buf + *offset + 2);

        // a kind from a newer phone draws as unreadable rather than as some other kind's layout
        if (slot->kind > READINGS_KIND_UNAVAILABLE)
        {
            slot->kind = READINGS_KIND_UNAVAILABLE;
        }

        if (slot->gauge > 100 && slot->gauge != READINGS_NO_GAUGE)
        {
            slot->gauge = 100;
        }
    }
    *offset += SLOT_FIXED;

    return read_text(buf, len, offset, slot ? slot->name : NULL, READINGS_NAME_LEN) &&
           read_text(buf, len, offset, slot ? slot->label : NULL, READINGS_LABEL_LEN) &&
           read_text(buf, len, offset, slot ? slot->value : NULL, READINGS_VALUE_LEN) &&
           read_text(buf, len, offset, slot ? slot->unit : NULL, READINGS_UNIT_LEN) &&
           read_text(buf, len, offset, note, READINGS_NOTE_LEN);
}

bool readings_wire_decode(const uint8_t *buf, uint16_t len, ReadingSlot *slots, uint8_t cap, uint8_t *count,
                          char (*notes)[READINGS_NOTE_LEN])
{
    if (!buf || !slots || !count || len < 1)
    {
        return false;
    }

    // the phone's word for how many, pinned to how many the caller has room for
    uint8_t taken = buf[0] < cap ? buf[0] : cap;

    // the first walk only checks, so a message that stops partway leaves every slot as it was
    uint16_t offset = 1;
    for (uint8_t index = 0; index < taken; index++)
    {
        if (!read_slot(buf, len, &offset, NULL, NULL))
        {
            return false; // malformed, so the caller keeps the old strip
        }
    }

    // only now, once the whole run has read clean
    offset = 1;
    for (uint8_t index = 0; index < taken; index++)
    {
        slots[index] = (ReadingSlot){0};
        if (notes)
        {
            notes[index][0] = '\0';
        }
        (void)read_slot(buf, len, &offset, &slots[index], notes ? notes[index] : NULL);
    }

    *count = taken;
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

uint32_t readings_wire_ask(uint16_t mask, int icon_w, int icon_h, bool fresh)
{
    uint32_t slots = (uint32_t)mask & ((1u << READINGS_SLOTS_MAX) - 1u);
    uint32_t flag = fresh ? (uint32_t)READINGS_ASK_FRESH : 0u;

    return slots | (ask_side(icon_w) << 16) | flag | (ask_side(icon_h) << 24);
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
