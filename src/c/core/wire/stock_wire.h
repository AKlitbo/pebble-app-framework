/**
 * @file stock_wire.h
 * @brief The watchlist as the phone packs it, and the reader that unpacks it.
 *
 * The phone sends the watchlist as one run of bytes with the quotes laid end to end, each carrying
 * its own symbol length. Nothing about it is fixed width, so the reader walks it and checks every
 * step against the length it was handed. The bytes come off a phone, so none of it is trusted.
 *
 * The packer on the other side is ts/pkjs/wire.ts, and the two have to agree exactly.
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

// STOCK_SLOTS_MAX, STOCK_SYMBOL_LEN, and STOCK_PLACES_MAX are generated from the phone's cap table,
// so the two sides of the strip cannot drift. A ticker runs to about six characters and a status
// word such as "INVALID KEY" to eleven, which is what the label width is sized for
#include "wire/wire_caps.g.h"

/**
 * @brief One quote slot. When ok is false the symbol field carries a short status word
 * ("RATE LIMIT" and friends) instead of a ticker so the watch has something to show.
 *
 * The stock strip and the crypto strip both hold these. A stock quote always has 2 places, and a
 * crypto quote has as many as its price needs, up to STOCK_PLACES_MAX, so a coin worth a fraction of
 * a cent still reads as more than 0.00.
 */
typedef struct
{
    char    symbol[STOCK_SYMBOL_LEN]; ///< Ticker, or status text when ok is false, or empty when there is none
    int     price_cents;              ///< The price times ten to `places`, so times 100 for a stock
    int     change_pct;               ///< Percent change times 100, can be negative
    bool    ok;                       ///< True for a live reading, false for a status message
    uint8_t places;                   ///< How many decimal places price_cents is scaled by, 2 for a stock
} StockSlot;

/** @brief The watchlist strip. count is 0 until a reading lands. */
typedef struct
{
    uint8_t   count;                 ///< How many slots are filled (0 means none yet)
    StockSlot slot[STOCK_SLOTS_MAX]; ///< The quote slots, filled up to count
} StockStrip;

/**
 * @brief Unpacks a watchlist off the wire.
 *
 * Layout is [count] then per slot [ok][price int32 LE cents][pct int16 LE hundredths][symLen]
 * [sym bytes]. A strip with places carries one more byte in each slot, right after ok, saying how
 * many decimal places its price is scaled by, so [ok][places][price int32 LE][pct][symLen][sym].
 * A strip without them reads every slot at 2 places. A count past what the strip holds is pinned to
 * it rather than walking off the end, and a slot with more places than STOCK_PLACES_MAX is refused.
 *
 * Nothing is written to @p out until the whole run reads clean, so a message that stops halfway
 * leaves the caller's last good watchlist alone rather than half replacing it.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 * @param has_places True for a strip whose slots carry their places, such as the crypto strip.
 * @param[out] out Receives the watchlist. Untouched unless this returns true.
 * @return Whether the run read clean.
 */
bool stock_wire_decode(const uint8_t *buf, uint16_t len, bool has_places, StockStrip *out);

/** @} */
