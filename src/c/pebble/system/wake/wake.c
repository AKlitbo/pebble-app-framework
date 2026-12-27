/**
 * @file wake.c
 * @brief Wakes a face on a flick of the wrist or a raise to look, and calls it back.
 *
 * @ingroup lib_system
 */
#include "system/wake/wake.h"

#include "io/stores/health_store.h"
#include "io/stores/system_store.h"

#include "motion/raise_look.h"

bool wake_resting(bool rest_on_low_battery)
{
    // the SDK asks faces to hold back from anything disturbing while Quiet Time is on
    if (quiet_time_is_active())
    {
        return true;
    }

    return rest_on_low_battery && system_store_battery() <= WAKE_LOW_BATTERY && !system_store_charging();
}

#if defined(DEV_MODE) && DEV_MODE

// the dev walk steps on the tap and shoots still frames, so a dev build watches for nothing

void wake_start(const WakeConfig *config)
{
    (void)config;
}

void wake_stop(void)
{
}

void wake_focus(bool in_view)
{
    (void)in_view;
}

#else

static WakeConfig s_config;    ///< how the face wants waking, while s_started
static bool s_started;         ///< watching for s_config.trigger
static bool s_in_view = true;  ///< the face is the one on screen, rather than covered by a notification
static bool s_listening;       ///< sampling the accelerometer
static RaiseLook s_look;       ///< where a raise stands
static AppTimer *s_resume;     ///< looks again after Quiet Time or a low battery paused the sampling
#if HEALTH_HRV_BUILT
static bool s_heard;           ///< a batch came since the last check
static AppTimer *s_check;      ///< the next check that the batches still come
#endif

static void listen(bool on);

/** @brief Whether the face's own rest rules say to leave it still now. */
static bool resting(void)
{
    return wake_resting(s_config.rest_on_low_battery);
}

/** @brief Whether an HRV burst holds the accelerometer right now. */
static bool hrv_holding(void)
{
#if HEALTH_HRV_BUILT
    return health_store_hrv_measuring();
#else
    return false;
#endif
}

/** @brief Call the face back, if it gave a callback. */
static void wake_face(void)
{
    if (s_config.woke)
    {
        s_config.woke();
    }
}

/**
 * @brief Quiet Time or a low battery paused the sampling. Look again a minute later.
 *
 * @param data Unused.
 */
static void on_resume(void *data)
{
    (void)data;
    s_resume = NULL;

    if (!s_started || s_config.trigger != WAKE_RAISE || !s_in_view)
    {
        return;
    }

    if (resting())
    {
        s_resume = app_timer_register(WAKE_PAUSE_MS, on_resume, NULL);
        return;
    }

    listen(true);
}

/**
 * @brief Accelerometer batch: a raise of the wrist into the viewing window wakes the face.
 *
 * Quiet Time and a low battery keep the face still anyway, so they also stop the sampling and its two
 * wakes a second. on_resume looks again once a minute, which costs far less.
 *
 * @param data The batch.
 * @param count How many samples are in it.
 */
static void on_accel(AccelData *data, uint32_t count)
{
    // a batch already on its way when the sampling stopped is dropped
    if (!s_listening)
    {
        return;
    }

#if HEALTH_HRV_BUILT
    s_heard = true;
#endif

    if (resting())
    {
        listen(false);

        if (!s_resume)
        {
            s_resume = app_timer_register(WAKE_PAUSE_MS, on_resume, NULL);
        }

        return;
    }

    for (uint32_t i = 0; i < count; i++)
    {
        if (raise_look_take(&s_look, data[i].x, data[i].y, data[i].z, data[i].did_vibrate) && s_in_view)
        {
            wake_face();
        }
    }
}

/**
 * @brief Ask the watch for accelerometer batches, unless an HRV burst has them.
 *
 * The watch gives an app one batch subscription, and the health store takes it for each HRV burst, up
 * to 90 seconds every few minutes. A raise during a burst wakes nothing. Taking the batches back would
 * lose the burst its movement score, and a reading taken while moving would then count as a still one.
 */
static void subscribe(void)
{
    raise_look_reset(&s_look);

    if (!hrv_holding())
    {
        accel_data_service_subscribe(WAKE_SAMPLES, on_accel);
        accel_service_set_sampling_rate(ACCEL_SAMPLING_10HZ);
    }
}

#if HEALTH_HRV_BUILT
/**
 * @brief Subscribe again once an HRV burst is over.
 *
 * The health store says nothing when a burst ends, so this looks for batches having stopped. That also
 * covers a burst that came and went between two checks.
 *
 * @param data Unused.
 */
static void on_check(void *data)
{
    (void)data;

    if (!s_heard)
    {
        subscribe();
    }

    s_heard = false;
    s_check = app_timer_register(WAKE_CHECK_MS, on_check, NULL);
}
#endif

/**
 * @brief Start or stop sampling the accelerometer for the wrist raise.
 *
 * @param on True to sample.
 */
static void listen(bool on)
{
    if (on == s_listening)
    {
        return;
    }

    s_listening = on;

    if (on)
    {
        subscribe();
    }
    else if (!hrv_holding())
    {
        // a burst being measured owns the subscription, and drops it when it is done
        accel_data_service_unsubscribe();
    }

#if HEALTH_HRV_BUILT
    if (s_check)
    {
        app_timer_cancel(s_check);
        s_check = NULL;
    }

    if (on)
    {
        s_heard = false;
        s_check = app_timer_register(WAKE_CHECK_MS, on_check, NULL);
    }
#endif
}

/**
 * @brief Accelerometer tap: a flick of the wrist wakes the face while it is on screen.
 *
 * The tap service costs almost nothing, so it stays subscribed through Quiet Time and a low battery,
 * and a flick then wakes nothing.
 *
 * @param axis Unused.
 * @param direction Unused.
 */
static void on_flick(AccelAxisType axis, int32_t direction)
{
    (void)axis;
    (void)direction;

    if (s_in_view && !resting())
    {
        wake_face();
    }
}

/** @brief Start raise sampling now, or book a look a minute later when the face should rest. */
static void begin_raise(void)
{
    listen(!resting());

    if (!s_listening)
    {
        s_resume = app_timer_register(WAKE_PAUSE_MS, on_resume, NULL);
    }
}

void wake_stop(void)
{
    if (!s_started)
    {
        return;
    }

    if (s_config.trigger == WAKE_FLICK)
    {
        accel_tap_service_unsubscribe();
    }

    listen(false);

    if (s_resume)
    {
        app_timer_cancel(s_resume);
        s_resume = NULL;
    }

    s_started = false;
}

void wake_start(const WakeConfig *config)
{
    raise_look_set_delay(&s_look, config->raise_delay);

    // the same trigger only takes the new delay, flag, and callback, so a save leaves a raise in
    // progress and the pause timers as they are
    if (s_started && config->trigger == s_config.trigger)
    {
        s_config = *config;
        return;
    }

    wake_stop();

    s_config = *config;
    s_started = true;

    if (config->trigger == WAKE_FLICK)
    {
        accel_tap_service_subscribe(on_flick);
    }
    else if (config->trigger == WAKE_RAISE && s_in_view)
    {
        // a start that lands while a notification covers the face leaves the sampling for the face
        // coming back into view
        begin_raise();
    }
}

void wake_focus(bool in_view)
{
    s_in_view = in_view;

    if (!s_started || s_config.trigger != WAKE_RAISE)
    {
        return;
    }

    if (!in_view)
    {
        // nothing a raise does while the face is covered can wake it, so the sampling rests too
        listen(false);
        return;
    }

    if (!s_resume && !s_listening)
    {
        begin_raise();
    }
}

#endif
