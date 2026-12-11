/**
 * @file stock_store.c
 * @brief The active stock store: owns the appmessage stock channel and hands everything else to the
 * strip of quotes in quote_store.h, which asks the phone for more whenever its turn on the face's
 * cadence finds a poll due.
 *
 * @ingroup lib_stores
 */
#include "io/stores/stock_store.h"

#include "io/appmessage/appmessage.h"
#include "io/appmessage/appmessage_features.h"
#include "io/stores/quote_store.h"
#include "io/stores/store_cadence.h"
#include "io/stores/store_persist.h"
#include "io/stores/system_store.h"

/**
 * @brief Delay before the first fetch after launch, in ms.
 *
 * It fires from the event loop so appmessage is open by then. The recurring poll then runs at the
 * configured interval.
 */
#define STOCK_FIRST_POLL_MS 700

// a face whose stocks come from a plugin alone tells the phone when it stops showing them, so the
// phone drops its subscription. a face with its own providers sends a 1 on every ask and never
// sends the release
#if defined(APPMESSAGE_STOCK_PLUGIN_ONLY)
#define STOCK_RELEASE appmessage_release_stock ///< the release, for plugin only stocks
#else
#define STOCK_RELEASE NULL ///< no release, for a face that fetches with its own providers
#endif

/** @brief How the stock store talks to the phone. The strip is in cents, so it carries no places. */
static const QuoteKind STOCK_KIND = {
    .tag = STORE_TAG_STOCK,
    .has_places = false,
    .first_ms = STOCK_FIRST_POLL_MS,
    .request = appmessage_request_stock,
    .release = STOCK_RELEASE,
};

static QuoteStore s_store; ///< The quotes and the polling, in the shape the crypto store shares

// --- the wiring, which takes plain functions, so each hands the store on ---

/**
 * @brief Stock channel. Takes the watchlist and puts it away.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 */
static void on_stock_strip(const uint8_t *buf, uint16_t len)
{
    quote_store_take(&s_store, buf, len);
}

/**
 * @brief The store's turn on the face's cadence: poll when the deadline has come round.
 */
static void cadence_poll(void)
{
    quote_store_turn(&s_store);
}

#if defined(HAS_MESSAGE_KEY_STOCK_REQUEST)
/** @brief The phone link really dropped or came back. A return catches the quotes up if it went stale. */
static void on_link(void)
{
    quote_store_on_link(&s_store);
}
#endif

// --- public API ---

void stock_store_subscribe(void (*cb)(void))
{
    s_store.cb = cb;
}

void stock_store_init(StockConfig cfg, const StockSeed *seed)
{
    // the live flag is the gate the cadence turn reads, so registering here is harmless either way
    store_cadence_register(cadence_poll);

    // only a live store takes its channel and the link, as stores.md and store_poll_start set out
    if (cfg.live)
    {
        // a face that turns polling on later through reconfigure still gets the reply to its poll
        appmessage_on_stock_strip(on_stock_strip);
#if defined(HAS_MESSAGE_KEY_STOCK_REQUEST)
        // the link list is only built for a face with a request key, and a face without this one
        // has nothing to ask the phone for anyway
        system_store_add_link_listener(on_link);
#endif
    }
    else
    {
        appmessage_on_stock_strip(NULL);
#if defined(HAS_MESSAGE_KEY_STOCK_REQUEST)
        system_store_remove_link_listener(on_link);
#endif
    }

    quote_store_init(&s_store, &STOCK_KIND, cfg.poll_min, cfg.live, cfg.persist_key, seed != NULL,
                     seed ? seed->strip : NULL);
}

void stock_store_reconfigure(StockConfig cfg)
{
    quote_store_reconfigure(&s_store, cfg.poll_min, cfg.live);
}

const StockStrip *stock_store_strip(void)
{
    return &s_store.blob.strip;
}

const StockSlot *stock_store_slot(uint8_t index)
{
    return quote_store_slot(&s_store, index);
}

int stock_store_age_s(void)
{
    return quote_store_age_s(&s_store);
}
