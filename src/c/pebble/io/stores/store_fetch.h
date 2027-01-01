/**
 * @file store_fetch.h
 * @brief The fetch timing the polling stores share: the one-shot catch-up, the cadence turn, the
 * ask when the phone comes back, and what an init does to them.
 *
 * Each store keeps one StoreFetch and points it at its own request. The interval and deadline
 * decisions stay in store_poll.h, so everything here is a guard around a timer or a request.
 *
 * @ingroup lib_stores
 */
#pragma once
#include <pebble.h>
#include "io/stores/store_poll.h"

/**
 * @addtogroup lib_stores
 * @{
 */

/** @brief One store's polling state, its catch-up timer, and how it asks the phone. */
typedef struct
{
    StorePoll poll;        ///< The interval, whether the store is live, and when it is next due
    AppTimer *timer;       ///< The one-shot fetch, or NULL when none is armed
    void (*request)(void); ///< Asks the phone for this store's data, or releases it for a store that is not live
    uint32_t first_ms;     ///< How long after launch or a catch-up call the one-shot fetch goes
} StoreFetch;

/**
 * @brief Cancel the one-shot fetch, if one is armed.
 *
 * @param fetch The store's fetch state.
 */
void store_fetch_stop(StoreFetch *fetch);

/**
 * @brief Arm the one-shot fetch after first_ms, unless one is already waiting.
 *
 * @param fetch The store's fetch state.
 */
void store_fetch_arm(StoreFetch *fetch);

/**
 * @brief The store's turn on the face's cadence. Asks the phone when the deadline has come round.
 *
 * @param fetch The store's fetch state.
 * @param now The current wall-clock time.
 */
void store_fetch_turn(StoreFetch *fetch, time_t now);

/**
 * @brief What a store's link listener does. When the phone link has just come back, asks the phone
 * if the reading is at least the store's own interval old, or never arrived. A drop does nothing,
 * so the last reading stays on show.
 *
 * The phone side may have been closed the whole time the link was down, so a reading can go stale
 * with nothing on the watch to notice. A store that is not live never asks, so a seeded store keeps
 * its fixture. The deadline is left where it was.
 *
 * @param fetch The store's fetch state.
 * @param age_s Seconds since the reading arrived, or below 0 when it never has.
 */
void store_fetch_on_link(StoreFetch *fetch, int age_s);

/**
 * @brief What a store's init does with its polling. Takes the interval, then arms one fetch shortly
 * after launch when polling is on, so the store is not blank while the first deadline is coming.
 *
 * @param fetch The store's fetch state.
 * @param poll_min Minutes between polls. 0 or less means no polling.
 * @param live True on a live face.
 * @param now The current wall-clock time.
 */
void store_fetch_start(StoreFetch *fetch, int poll_min, bool live, time_t now);

/** @} */
