/**
 * @file stock_wire.c
 * @brief The watchlist as the phone packs it, and the reader that unpacks it.
 *
 * @ingroup lib_core
 */
#include "wire/stock_wire.h"

#include "io/bytes_le.h"
#include "text/cstring_fit.h"

/** A stock strip carries no places, so every price in it is in cents. */
#define STOCK_WIRE_CENTS 2

bool stock_wire_decode(const uint8_t *buf, uint16_t len, bool has_places, StockStrip *out)
{
    if (!buf || !out || len < 1)
    {
        return false;
    }

    uint8_t count = buf[0];
    if (count > STOCK_SLOTS_MAX)
    {
        // the phone's word for how many, pinned to how many there is room for. without this the
        // fill below walks straight off the end of the slot array
        count = STOCK_SLOTS_MAX;
    }

    // zero-init so the unused slot[count..MAX-1] bytes are deterministic, not stale
    // stack, once the whole strip gets persisted to flash
    StockStrip built = {0};

    // the fixed part of a slot is ok(1) + price(4) + pct(2) + symLen(1) = 8 bytes, and places(1)
    // after ok makes it 9
    uint16_t fixed = has_places ? 9 : 8;
    uint16_t offset = 1;
    for (uint8_t i = 0; i < count; i++)
    {
        if (offset + fixed > len)
        {
            return false; // malformed, the caller keeps the old strip
        }

        StockSlot *slot = &built.slot[i];
        slot->ok = buf[offset] != 0;
        offset += 1;

        slot->places = STOCK_WIRE_CENTS;
        if (has_places)
        {
            slot->places = buf[offset];
            offset += 1;

            // ten to more places than this does not fit the int the price is read into
            if (slot->places > STOCK_PLACES_MAX)
            {
                return false;
            }
        }

        slot->price_cents = read_i32_le(buf + offset);
        slot->change_pct = read_i16_le(buf + offset + 4);
        uint8_t sym_len = buf[offset + 6];
        offset += 7;

        if (offset + sym_len > len)
        {
            return false; // symbol runs past the buffer
        }

        // take what fits, then step past the whole wire symbol however long it was, or a long one
        // would leave the walk pointing into the middle of itself and the next slot reads as noise
        copy_bounded(slot->symbol, STOCK_SYMBOL_LEN, buf + offset, sym_len);
        offset += sym_len;

        built.count++;
    }

    // only now, once the whole run has read clean
    *out = built;
    return true;
}
