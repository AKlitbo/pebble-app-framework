/**
 * @file crypto_store.h
 * @brief Active crypto store: the crypto pairs a Pebble app plugin on the phone serves, such as
 * Stocks + Crypto. It owns the appmessage crypto channel and its place on the shared cadence, so a
 * face hands it the rules, optionally seeds it, then reads the slots and subscribes for repaints.
 *
 * The slots are the stock store's StockSlot, so a face draws both with the same code. Each quote
 * carries its own places, so a coin worth a fraction of a cent reads as more than 0.00, and
 * fmt_scaled prints it.
 *
 * Only a plugin serves crypto, so the phone subscribes only while the watch shows it. The store asks
 * with a 1 when a face starts it live and sends a 0 when a face starts it not live or a reconfigure
 * switches it off, so a layout with no crypto panel stops the phone waking the watch on every quote.
 *
 * It is built for a face that declares CRYPTO_STRIP and CRYPTO_REQUEST, which the build allows only
 * with `PLUGIN_CRYPTO` in the appinfo's defines. On any other face it asks the phone for nothing and
 * its strip stays empty.
 *
 * @ingroup lib_stores
 */
#pragma once
#include <pebble.h>

#include "wire/stock_wire.h"

/**
 * @addtogroup lib_stores
 * @{
 */

/**
 * @brief The rules a face hands the store, built from its own settings so the store names no
 * SETTING_*.
 */
typedef struct
{
    bool     live;        ///< True asks the phone and polls. False keeps the seed for screenshots and tells the phone to stop
    int      poll_min;    ///< Minutes between asks. The plugin sends on its own, so this is a long fallback
    uint32_t persist_key; ///< Slot for the last good strip so the face owns the key instead of the store
} CryptoConfig;

/**
 * @brief Optional prefill: shown until the first real reading lands, or pinned when live = false.
 */
typedef struct
{
    const StockStrip *strip; ///< The slots to show, each with its places, or NULL for none
} CryptoSeed;

/**
 * @brief Start the store with its rules. Pass seed = NULL for normal use.
 *
 * @param cfg The rules.
 * @param seed Optional prefill, or NULL.
 */
void crypto_store_init(CryptoConfig cfg, const CryptoSeed *seed);

/**
 * @brief Re-apply the rules, as stock_store_reconfigure does. Switching the store off here tells the
 * phone to stop, and switching it back on asks again.
 *
 * @param cfg The new rules.
 */
void crypto_store_reconfigure(CryptoConfig cfg);

/**
 * @brief Hand it the function to call when a quote changes (the screen redraw).
 *
 * @param cb The function, or NULL for none.
 */
void crypto_store_subscribe(void (*cb)(void));

/**
 * @brief The whole crypto strip.
 *
 * @return The strip. Its `count` is 0 until a reading lands.
 */
const StockStrip *crypto_store_strip(void);

/**
 * @brief One slot by index, or NULL when the index is past what is filled.
 *
 * @param index Which slot to read (0 based).
 * @return The slot, or NULL.
 */
const StockSlot *crypto_store_slot(uint8_t index);

/**
 * @brief How long ago the last reading turned up.
 *
 * @return The age in seconds, or -1 if none has.
 */
int crypto_store_age_s(void);

/** @} */
