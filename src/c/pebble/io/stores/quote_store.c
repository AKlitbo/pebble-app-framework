/**
 * @file quote_store.c
 * @brief The strip of quotes the stock and crypto stores share, in one copy both link against.
 *
 * @ingroup lib_stores
 */
#include "io/stores/quote_store.h"

#include <time.h>

#include "io/stores/store_persist.h"
#include "io/stores/system_store.h"

/** A strip without places is in cents, so a quote restored from one reads at 2. */
#define QUOTE_CENTS_PLACES 2

/**
 * @brief Save the quotes so a relaunch can restore them. Only a live store writes.
 *
 * @param store The store's state.
 */
static void save_quotes(QuoteStore *store)
{
    if (store->fetch.poll.live)
    {
        // a failed write is not retried. it means the watch's storage is full, which a retry on the next
        // reply would not change, and the next reply that differs writes again. a retry flag would cost
        // bytes on every face
        store_save_changed(store->persist_key, &store->blob, sizeof(store->blob),
                           STORE_READING_SIZE(store->blob, last_sync), store->kind->tag, &store->saved_sum);
    }
}

/**
 * @brief Bring back the quotes saved last time, and check what came off flash before anything reads it.
 *
 * @param store The store's state.
 */
static void restore_quotes(QuoteStore *store)
{
    if (!store_restore_reading(store->persist_key, &store->blob, sizeof(store->blob),
                               STORE_READING_SIZE(store->blob, last_sync), store->kind->tag, &store->saved_sum))
    {
        return;
    }

    // quote_store_slot bounds an index against this count, so pin it to what the slot array actually
    // holds before anything can ask for a slot past the end
    if (store->blob.strip.count > STOCK_SLOTS_MAX)
    {
        store->blob.strip.count = 0;
    }

    for (uint8_t i = 0; i < STOCK_SLOTS_MAX; i++)
    {
        StockSlot *slot = &store->blob.strip.slot[i];

        // the symbols come back off flash too, so each gets an end of its own before it is printed
        slot->symbol[STOCK_SYMBOL_LEN - 1] = '\0';

        if (!store->kind->has_places)
        {
            // a strip in cents is always at 2, and one a face saved with framework 7.3.0 or older
            // holds 0 in that byte
            slot->places = QUOTE_CENTS_PLACES;
        }
        else if (slot->places > STOCK_PLACES_MAX)
        {
            // places past the cap cannot be printed right, so the whole strip goes rather than show
            // a price that is off by a power of ten
            store->blob.strip.count = 0;
        }
    }
}

/**
 * @brief The release after a launch not live, once appmessage is open.
 *
 * @param data The store the timer was armed for.
 */
static void release_fire(void *data)
{
    QuoteStore *store = data;
    store->release_timer = NULL;
    store->kind->release();
}

/**
 * @brief Call off a release still waiting, so a store started live again is not released after it.
 *
 * @param store The store's state.
 */
static void release_stop(QuoteStore *store)
{
    if (store->release_timer)
    {
        app_timer_cancel(store->release_timer);
        store->release_timer = NULL;
    }
}

void quote_store_init(QuoteStore *store, const QuoteKind *kind, int poll_min, bool live, uint32_t persist_key,
                      bool seeded, const StockStrip *seed)
{
    store->kind = kind;
    store->fetch.poll.live = false; // only a live store goes live, see store_fetch_start below
    store->fetch.request = kind->request;
    store->fetch.first_ms = kind->first_ms;
    store->persist_key = persist_key;
    store->blob.strip.count = 0;
    store->blob.last_sync = 0;

    if (seeded)
    {
        // a face subscribes after its first init, so only a store started again redraws here
        if (seed)
        {
            store->blob.strip = *seed;

            // a strip in cents is always at 2, and a face's seed that leaves places out holds 0 there
            for (uint8_t i = 0; i < STOCK_SLOTS_MAX && !kind->has_places; i++)
            {
                store->blob.strip.slot[i].places = QUOTE_CENTS_PLACES;
            }
        }
        store->blob.last_sync = time(NULL);
        if (store->cb) store->cb();
    }
    else if (live)
    {
        // restore the last good strip so a relaunch shows it right away. the first poll then
        // refreshes it in the background
        restore_quotes(store);
    }

    // one fetch shortly after launch so the store is not blank while the first deadline is still
    // coming. poll_min 0 disables polling, matching reconfigure
    store_fetch_start(&store->fetch, poll_min, live, time(NULL));

    if (!kind->release)
    {
        return;
    }

    release_stop(store);

    if (live)
    {
        // the first poll is the ask the phone waits for before it subscribes, so it goes even with
        // polling off
        store_fetch_arm(&store->fetch);
    }
    else
    {
        // the phone keeps a subscription across its restarts, so one made for an earlier layout would
        // wake the watch on every quote. the release ends it, once appmessage is open
        store->release_timer = app_timer_register(kind->first_ms, release_fire, store);
    }
}

void quote_store_reconfigure(QuoteStore *store, int poll_min, bool live)
{
    bool was_live = store->fetch.poll.live;
    bool asking = store->fetch.timer != NULL;

    // a store that never heard from the phone catches up right away, and one holding an answer
    // waits for its deadline. an empty answer, such as a cleared list, is still an answer
    store_fetch_reconfigure(&store->fetch, poll_min, live, time(NULL), store->blob.last_sync == 0);

    if (!store->kind || !store->kind->release)
    {
        return;
    }

    // a reconfigure with polling off cancels the armed fetch, which for a store with a release is the
    // ask the phone subscribes on. a settings push in the first second of a launch would then leave the
    // phone unsubscribed until the link next drops and returns, so a live store keeps that ask armed.
    // it costs nothing more than the ask the launch was already sending, and a store with no ask
    // waiting arms none, so a settings save does not send one each time
    if (store->fetch.poll.live && (!was_live || asking))
    {
        store_fetch_arm(&store->fetch);
    }
    else if (was_live && !store->fetch.poll.live)
    {
        store->kind->release();
    }
}

void quote_store_take(QuoteStore *store, const uint8_t *buf, uint16_t len)
{
    StockStrip built;
    if (!stock_wire_decode(buf, len, store->kind->has_places, &built))
    {
        return;
    }

    store->blob.strip = built;
    store->blob.last_sync = time(NULL);
    save_quotes(store);
    if (store->cb) store->cb();
}

void quote_store_turn(QuoteStore *store)
{
    store_fetch_turn(&store->fetch, time(NULL));
}

void quote_store_on_link(QuoteStore *store)
{
    // a store with a release asks on every return while live, as the phone store does. its ask is what
    // the phone subscribes on, and with polling off a lost first ask would otherwise never go again.
    // the phone only resends the quotes it holds, so the ask costs no provider call
    if (store->kind && store->kind->release && store->fetch.poll.live)
    {
        if (system_store_bluetooth())
        {
            store->kind->request();
        }
        return;
    }

    store_fetch_on_link(&store->fetch, quote_store_age_s(store));
}

const StockSlot *quote_store_slot(const QuoteStore *store, uint8_t index)
{
    if (index >= store->blob.strip.count)
    {
        return NULL;
    }
    return &store->blob.strip.slot[index];
}

int quote_store_age_s(const QuoteStore *store)
{
    return store->blob.last_sync ? (int)(time(NULL) - store->blob.last_sync) : -1;
}
