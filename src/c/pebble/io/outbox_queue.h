/**
 * @file outbox_queue.h
 * @brief The outbox's work queue, its failed set, and the slot holding whatever is in flight.
 *
 * One AppMessage goes out at a time, so everything the watch wants to send queues here first. A
 * job the phone nacks is held in the failed set and moved back for a later pass, because its pkjs
 * was usually asleep or busy and that first send is often what wakes it. Holding it means a whole
 * poll, or the one settings reply a launch gets, is not lost to one nack.
 *
 * None of that needs the SDK. The transport owns one of these, does the sending and the timers, and
 * asks here what to send next, which keeps the deciding testable on the host.
 *
 * @ingroup lib_io
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

#include "io/appmessage/appmessage_features.h"

/**
 * @addtogroup lib_io
 * @{
 */

// a kind is held once at most, so the queue and the failed set never need more slots than there are
// kinds. the weather, stock, calendar, settings, and fresh reply kinds fit in the 6 every face has,
// with one to spare. phone battery, now playing, crypto, and readings each add a slot, only on a face
// that compiles them in, so a face with every kind can have all of them fail at once and keep each one
// for the retry. sizing to the kinds a face has means no face pays for a slot it never fills
#if defined(APPMESSAGE_HAS_PHONE)
#define OUTBOX_PHONE_SLOTS 1 ///< the phone battery request has a slot
#else
#define OUTBOX_PHONE_SLOTS 0 ///< no phone battery request on this face
#endif
#if defined(APPMESSAGE_HAS_MUSIC)
#define OUTBOX_MUSIC_SLOTS 1 ///< the now playing request has a slot
#else
#define OUTBOX_MUSIC_SLOTS 0 ///< no now playing request on this face
#endif
#if defined(APPMESSAGE_HAS_CRYPTO)
#define OUTBOX_CRYPTO_SLOTS 1 ///< the crypto request has a slot
#else
#define OUTBOX_CRYPTO_SLOTS 0 ///< no crypto request on this face
#endif

#if defined(APPMESSAGE_HAS_READINGS)
#define OUTBOX_READINGS_SLOTS 1 ///< the readings request has a slot
#else
#define OUTBOX_READINGS_SLOTS 0 ///< no readings request on this face
#endif

/// Most jobs the work queue or the failed set holds at once
#define OUTBOX_QUEUE_MAX (6 + OUTBOX_PHONE_SLOTS + OUTBOX_MUSIC_SLOTS + OUTBOX_CRYPTO_SLOTS + OUTBOX_READINGS_SLOTS)

/**
 * @brief What an outbox job sends.
 */
typedef enum
{
    OUTBOX_NONE,     ///< The zero value, so a default-initialized job slot reads as nothing rather than a real request
    OUTBOX_WEATHER,  ///< A weather request
    OUTBOX_SETTINGS, ///< The settings reply
    OUTBOX_FRESH,    ///< The short settings reply, only whether the watch booted with nothing saved
    OUTBOX_STOCK,    ///< A stock request
    OUTBOX_CALENDAR, ///< A calendar request
    OUTBOX_PHONE,    ///< A phone battery request
    OUTBOX_MUSIC,    ///< A now playing request
    OUTBOX_CRYPTO,   ///< A crypto request
    OUTBOX_READINGS  ///< A readings request, carrying the mask of the slots the face shows
} OutboxKind;

/**
 * @brief One job waiting to go out, or already in flight.
 */
typedef struct
{
    OutboxKind kind;         ///< What this job sends
    uint8_t    retries_left; ///< Retry passes left after a failed send
} OutboxJob;

/**
 * @brief Everything the outbox is holding: what is waiting, what nacked, and what is out.
 *
 * Zero-initialized is the empty state, since `OUTBOX_NONE` is the enum's zero.
 */
typedef struct
{
    OutboxJob queue[OUTBOX_QUEUE_MAX];  ///< This pass's work queue, oldest first
    int       queue_len;                ///< How many jobs are in the queue
    OutboxJob failed[OUTBOX_QUEUE_MAX]; ///< Requests that nacked this pass, held for the next
    int       failed_len;               ///< How many jobs are in the failed set
    OutboxJob inflight;                 ///< The job in flight, OUTBOX_NONE when nothing is out
} OutboxQueue;

/**
 * @brief Whether anything is in flight, which is what says the outbox is busy.
 *
 * @param outbox The outbox to read.
 * @return True while a send is waiting on its sent or failed callback.
 */
static inline bool outbox_busy(const OutboxQueue *outbox)
{
    return outbox->inflight.kind != OUTBOX_NONE;
}

/**
 * @brief Whether a run of jobs has one of this kind in it.
 *
 * @param jobs The first job to look at, the queue's or the failed set's.
 * @param count How many jobs are in the run.
 * @param kind The job kind to look for.
 * @return True when one of them is that kind.
 */
static inline bool outbox_holds(const OutboxJob *jobs, int count, OutboxKind kind)
{
    for (int i = 0; i < count; i++)
    {
        if (jobs[i].kind == kind)
        {
            return true;
        }
    }

    return false;
}

/**
 * @brief Add a job to the back of the work queue, if there is room for it.
 *
 * @param outbox The outbox to add to.
 * @param kind The job kind to send.
 * @param retries Retry passes left if the first send nacks.
 * @return True when the job was added, false when the queue is full.
 */
static inline bool outbox_append(OutboxQueue *outbox, OutboxKind kind, int retries)
{
    if (outbox->queue_len >= OUTBOX_QUEUE_MAX)
    {
        return false;
    }

    outbox->queue[outbox->queue_len++] = (OutboxJob){.kind = kind, .retries_left = (uint8_t)retries};
    return true;
}

/**
 * @brief Whether this kind is already somewhere in the outbox.
 *
 * Covers all three places a job can be, so a poll that repeats while an earlier one is still
 * working its way out does not queue a second copy of the same request.
 *
 * @param outbox The outbox to read.
 * @param kind The job kind to look for.
 * @return True when that kind is in flight, queued, or held after a nack.
 */
static inline bool outbox_pending(const OutboxQueue *outbox, OutboxKind kind)
{
    // the empty flight slot reads as OUTBOX_NONE, so without the first check an idle outbox would
    // answer that nothing is already pending
    return kind != OUTBOX_NONE &&
           (outbox->inflight.kind == kind || outbox_holds(outbox->queue, outbox->queue_len, kind) ||
            outbox_holds(outbox->failed, outbox->failed_len, kind));
}

/**
 * @brief Add a job to the work queue unless its kind is already pending.
 *
 * @param outbox The outbox to add to.
 * @param kind The job kind to send.
 * @param retries Retry passes left if the first send nacks.
 * @return True when the job was added, false when it was already pending or the queue is full.
 */
static inline bool outbox_push(OutboxQueue *outbox, OutboxKind kind, int retries)
{
    return !outbox_pending(outbox, kind) && outbox_append(outbox, kind, retries);
}

/**
 * @brief Whether this kind is waiting in the work queue, leaving the flight slot and the failed set out.
 *
 * @param outbox The outbox to read.
 * @param kind The job kind to look for.
 * @return True when that kind is queued.
 */
static inline bool outbox_queued(const OutboxQueue *outbox, OutboxKind kind)
{
    return outbox_holds(outbox->queue, outbox->queue_len, kind);
}

/**
 * @brief Whether a job of this kind is still to be written, queued or held after a nack. The one in
 * flight is already written, so it is left out.
 *
 * @param outbox The outbox to read.
 * @param kind The job kind to look for.
 * @return True when a send of that kind will still write its message when it goes.
 */
static inline bool outbox_unwritten(const OutboxQueue *outbox, OutboxKind kind)
{
    return outbox_queued(outbox, kind) || outbox_holds(outbox->failed, outbox->failed_len, kind);
}

/**
 * @brief Add a job for a request whose message has changed since it was last written, such as an
 * ask that turned into a release.
 *
 * outbox_push turns a kind away while one is in flight, and the one in flight was written before the
 * change, so the phone would never hear it. This queues one more send behind the flight, which writes
 * the latest when it goes. A kind already queued or held after a nack is left alone, since it is
 * written when it goes and already carries the change.
 *
 * @param outbox The outbox to add to.
 * @param kind The job kind to send.
 * @param retries Retry passes left if the first send nacks.
 * @return True when the job was added, false when one still to be written was already there or the
 *   queue is full.
 */
static inline bool outbox_push_changed(OutboxQueue *outbox, OutboxKind kind, int retries)
{
    return !outbox_unwritten(outbox, kind) && outbox_append(outbox, kind, retries);
}

/**
 * @brief Drop the front job off the work queue, shifting the rest forward.
 *
 * @param outbox The outbox to drop from.
 */
static inline void outbox_pop_front(OutboxQueue *outbox)
{
    for (int i = 1; i < outbox->queue_len; i++)
    {
        outbox->queue[i - 1] = outbox->queue[i];
    }

    if (outbox->queue_len > 0)
    {
        outbox->queue_len--;
    }
}

/**
 * @brief Take the head of the queue as the job now in flight.
 *
 * The caller sends it first and only takes it once the send was accepted, so a refused send leaves
 * the head where it was.
 *
 * @param outbox The outbox to take from.
 */
static inline void outbox_take_head(OutboxQueue *outbox)
{
    if (outbox->queue_len == 0)
    {
        return;  // outbox_clear leaves the array behind, so an empty queue still has one to read
    }

    outbox->inflight = outbox->queue[0];
    outbox_pop_front(outbox);
}

/**
 * @brief Mark whatever was in flight as settled, whichever way it went.
 *
 * @param outbox The outbox to clear.
 * @return The job that was in flight, so a nacked one can be handed to outbox_hold_failed.
 */
static inline OutboxJob outbox_release(OutboxQueue *outbox)
{
    OutboxJob settled = outbox->inflight;
    outbox->inflight.kind = OUTBOX_NONE;
    return settled;
}

/**
 * @brief Hold a nacked job for the next pass, if it still has retries.
 *
 * @param outbox The outbox to hold it in.
 * @param job The job that just nacked.
 */
static inline void outbox_hold_failed(OutboxQueue *outbox, OutboxJob job)
{
    // a failure reported once the slot is already free comes with no job, and holding it would
    // queue a send for nothing ahead of the real requests
    if (job.kind == OUTBOX_NONE || job.retries_left == 0)
    {
        return;
    }

    // a send queued behind this one by outbox_push_changed writes the latest when it goes, so holding
    // this older one as well would only send it twice
    if (outbox_queued(outbox, job.kind))
    {
        return;
    }

    if (outbox->failed_len < OUTBOX_QUEUE_MAX)
    {
        job.retries_left--;
        outbox->failed[outbox->failed_len++] = job;
    }
}

/**
 * @brief Move the whole failed set back into the work queue for another pass.
 *
 * @param outbox The outbox to move within.
 * @return How many jobs were moved back.
 */
static inline int outbox_retry_pass(OutboxQueue *outbox)
{
    int moved = 0;

    while (outbox->failed_len > 0 && outbox->queue_len < OUTBOX_QUEUE_MAX)
    {
        outbox->queue[outbox->queue_len++] = outbox->failed[0];
        for (int i = 1; i < outbox->failed_len; i++)
        {
            outbox->failed[i - 1] = outbox->failed[i];
        }
        outbox->failed_len--;
        moved++;
    }

    return moved;
}

/**
 * @brief Forget everything waiting, for a phone that is no longer there.
 *
 * Nothing reaches a phone that is not connected, so a store's next poll asks again once it is back
 * rather than a stale queue draining into it.
 *
 * @param outbox The outbox to empty.
 */
static inline void outbox_clear(OutboxQueue *outbox)
{
    outbox->queue_len = 0;
    outbox->failed_len = 0;
}

/** @} */
