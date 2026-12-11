/**
 * @file crypto_store.c
 * @brief The active crypto store: owns the appmessage crypto channel and hands everything else to the
 * strip of quotes in quote_store.h, which it shares with the stock store.
 *
 * @ingroup lib_stores
 */
#include "io/stores/crypto_store.h"

#include "io/appmessage/appmessage.h"
#include "io/appmessage/appmessage_features.h"
#include "io/stores/quote_store.h"
#include "io/stores/store_cadence.h"
#include "io/stores/store_persist.h"
#include "io/stores/system_store.h"

/**
 * @brief Delay before the first ask after launch, or the release, in ms.
 *
 * It fires from the event loop so appmessage is open by then, and lands after the stock store's first
 * fetch so the two are not fighting over the outbox at boot.
 */
#define CRYPTO_FIRST_ASK_MS 900

/**
 * @brief How the crypto store talks to the phone. Each quote carries its places, and only a plugin
 * serves crypto, so the store tells the phone when the face stops showing it.
 */
static const QuoteKind CRYPTO_KIND = {
    .tag = STORE_TAG_CRYPTO,
    .has_places = true,
    .first_ms = CRYPTO_FIRST_ASK_MS,
    .request = appmessage_request_crypto,
    .release = appmessage_release_crypto,
};

static QuoteStore s_store; ///< The quotes and the polling, in the shape the stock store shares

// --- the wiring, which takes plain functions, so each hands the store on ---

/**
 * @brief Crypto channel. Takes the strip and puts it away.
 *
 * @param buf The raw wire bytes.
 * @param len How many bytes there are.
 */
static void on_crypto_strip(const uint8_t *buf, uint16_t len)
{
    quote_store_take(&s_store, buf, len);
}

/**
 * @brief The store's turn on the face's cadence: ask when the deadline has come round.
 */
static void cadence_poll(void)
{
    quote_store_turn(&s_store);
}

#if defined(APPMESSAGE_HAS_CRYPTO)
/** @brief The phone link really dropped or came back. A return catches the quotes up if they went stale. */
static void on_link(void)
{
    quote_store_on_link(&s_store);
}
#endif

// --- public API ---

void crypto_store_subscribe(void (*cb)(void))
{
    s_store.cb = cb;
}

void crypto_store_init(CryptoConfig cfg, const CryptoSeed *seed)
{
    // the live flag is the gate the cadence turn reads, so registering here is harmless either way
    store_cadence_register(cadence_poll);

    // only a live store takes its channel and the link, as stores.md and store_poll_start set out
    if (cfg.live)
    {
        appmessage_on_crypto_strip(on_crypto_strip);
#if defined(APPMESSAGE_HAS_CRYPTO)
        // the link list only counts this store for a face with the crypto keys
        system_store_add_link_listener(on_link);
#endif
    }
    else
    {
        appmessage_on_crypto_strip(NULL);
#if defined(APPMESSAGE_HAS_CRYPTO)
        system_store_remove_link_listener(on_link);
#endif
    }

    quote_store_init(&s_store, &CRYPTO_KIND, cfg.poll_min, cfg.live, cfg.persist_key, seed != NULL,
                     seed ? seed->strip : NULL);
}

void crypto_store_reconfigure(CryptoConfig cfg)
{
    quote_store_reconfigure(&s_store, cfg.poll_min, cfg.live);
}

const StockStrip *crypto_store_strip(void)
{
    return &s_store.blob.strip;
}

const StockSlot *crypto_store_slot(uint8_t index)
{
    return quote_store_slot(&s_store, index);
}

int crypto_store_age_s(void)
{
    return quote_store_age_s(&s_store);
}
