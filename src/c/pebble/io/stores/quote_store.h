/**
 * @file quote_store.h
 * @brief The strip of quotes the stock and crypto stores share. It holds the quotes, saves and
 * restores them, polls the phone on its turn on the face's cadence, and for a store fed only by a
 * plugin, tells the phone when the face stops showing them.
 *
 * Each store keeps one QuoteStore and a QuoteKind saying how it talks to the phone. The appmessage
 * channel, the cadence, and the link listener each take a plain function with no context, so the
 * store wires those to small functions of its own that hand its QuoteStore on to the calls here.
 *
 * A store with a release asks with a 1 when it starts live and sends a 0 when it starts not live or
 * a reconfigure switches it off, so the phone subscribes to the plugin only while the face shows
 * the quotes. Its first poll is the ask, which goes out shortly after a live start even with polling
 * off, and it asks again every time the phone comes back while it is live, so an ask lost on the way
 * is made good on the next return.
 *
 * @ingroup lib_stores
 */
#pragma once
#include <pebble.h>

#include "io/stores/store_fetch.h"
#include "wire/stock_wire.h"

/**
 * @addtogroup lib_stores
 * @{
 */

/** @brief How one store talks to the phone and keeps its quotes. The store holds it as a constant. */
typedef struct
{
    uint8_t  tag;              ///< The STORE_TAG_* the saved strip is stamped with
    bool     has_places;       ///< True when the phone sends each quote's places, false for a strip in cents
    uint32_t first_ms;         ///< How long after launch the first poll, or the release, goes out
    void (*request)(void);     ///< Asks the phone for the quotes
    void (*release)(void);     ///< Tells the phone the face no longer shows them, or NULL for a store that never does
} QuoteKind;

/** @brief The quotes as they get saved. The tag leads, as store_persist.h needs. */
typedef struct
{
    uint8_t    tag;       ///< The store's tag, so a restore can tell this blob from another shape
    StockStrip strip;     ///< The quotes as the phone last sent them
    time_t     last_sync; ///< When those quotes arrived
} QuoteBlob;
_Static_assert(sizeof(QuoteBlob) <= PERSIST_DATA_MAX_LENGTH, "a strip of quotes must fit one persist key");

/** @brief One store's quotes and everything it needs to keep them fresh. Zeroed is a store not started. */
typedef struct
{
    const QuoteKind *kind;          ///< How it talks to the phone, set by quote_store_init
    QuoteBlob        blob;          ///< The quotes, laid out as the blob that gets saved
    void (*cb)(void);               ///< Called whenever the quotes change, so the face can redraw
    StoreFetch       fetch;         ///< The interval, the catch-up fetch, and when the next poll is due
    uint32_t         persist_key;   ///< The persist slot the face handed the store
    uint32_t         saved_sum;     ///< Sum of the quotes last written, so a reply that changes nothing is not written again
    AppTimer        *release_timer; ///< The release after a launch not live, while it waits
} QuoteStore;

/**
 * @brief Start a store with its rules, from a seed or from the quotes saved last time.
 *
 * The store wires its own channel and link listener, since those take no context. This does the
 * rest, so call it after the wiring.
 *
 * @param store The store's state.
 * @param kind How it talks to the phone.
 * @param poll_min Minutes between polls. 0 or less means no polling.
 * @param live True polls the phone and saves what it sends. False keeps the seed for screenshots.
 * @param persist_key Where the face keeps the saved quotes.
 * @param seeded True to start from @p seed rather than the saved quotes.
 * @param seed The quotes to show, or NULL for none. Read only when @p seeded is true.
 */
void quote_store_init(QuoteStore *store, const QuoteKind *kind, int poll_min, bool live, uint32_t persist_key,
                      bool seeded, const StockStrip *seed);

/**
 * @brief Re-apply the rules, as stock_store_reconfigure describes. A store with a release sends it when
 * this switches the store off, and asks again when it switches it back on. One that stays live keeps an
 * ask still waiting from its launch, even with polling off, since the phone subscribes on that ask.
 *
 * @param store The store's state.
 * @param poll_min Minutes between polls. 0 or less means no polling.
 * @param live True to keep polling. A store init started not live stays not live.
 */
void quote_store_reconfigure(QuoteStore *store, int poll_min, bool live);

/**
 * @brief Takes a strip off the channel and keeps it. A strip that does not read clean leaves the last
 * good quotes where they are, so a bad one can never blank the list.
 *
 * @param store The store's state.
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 */
void quote_store_take(QuoteStore *store, const uint8_t *buf, uint16_t len);

/**
 * @brief The store's turn on the face's cadence. Polls when the deadline has come round.
 *
 * @param store The store's state.
 */
void quote_store_turn(QuoteStore *store);

/**
 * @brief The phone link dropped or came back. A return catches the quotes up if they went stale, or
 * for a live store with a release, asks again whatever their age.
 *
 * @param store The store's state.
 */
void quote_store_on_link(QuoteStore *store);

/**
 * @brief One slot by index, or NULL when the index is past what is filled.
 *
 * @param store The store's state.
 * @param index Which slot to read (0 based).
 * @return The slot, or NULL.
 */
const StockSlot *quote_store_slot(const QuoteStore *store, uint8_t index);

/**
 * @brief How many seconds since the quotes last turned up.
 *
 * @param store The store's state.
 * @return The age in seconds, or -1 if none have.
 */
int quote_store_age_s(const QuoteStore *store);

/** @} */
