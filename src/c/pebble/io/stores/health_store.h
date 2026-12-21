/**
 * @file health_store.h
 * @brief Active health store. It subscribes to the watch's health service itself and holds
 * the readings, so a face just hands it the rules, optionally seeds it, then reads the numbers
 * back.
 *
 * @ingroup lib_stores
 */
#pragma once
#include <pebble.h>
#include "health/hrv_motion.h"
#include "health/hrv_log.h"
#include "health/hr_day.h"

/**
 * @addtogroup lib_stores
 * @{
 */

/**
 * @brief 1 on a platform where a watch model carries a heart rate sensor, 0 everywhere else.
 *
 * The platform is the only thing that tells. The health service never checks for the sensor
 * itself, so `health_service_metric_accessible` for the heart rate gives a watch built without one
 * the same answers as a watch with one. In PebbleOS, `fw/applib/health_service.c` returns
 * NotSupported only for a time range or aggregation it cannot answer, and NoPermission only for
 * the wearer's heart rate setting. The emulator's setting is always on (`fw/shell/sdk/prefs.c`), so
 * it reports a heart rate as there on gabbro. The boards that build the sensor in, with
 * `CONFIG_HRM` in their `defconfig`, are obelix, the Pebble Time 2 on emery, and qemu_emery.
 * Asterix on flint and getafix on gabbro have none.
 *
 * Diorite is in because the Pebble 2 HR has a sensor. The Pebble 2 SE on the same platform has
 * none, and the health service cannot tell the two apart, so its heart rate slot shows dashes.
 *
 * A new platform with a sensor joins the list here.
 */
#if defined(PBL_HEALTH) && (defined(PBL_PLATFORM_EMERY) || defined(PBL_PLATFORM_DIORITE))
#define HEALTH_HR_SENSOR 1
#else
#define HEALTH_HR_SENSOR 0
#endif

/**
 * @brief 1 when heart rate variability is built in, 0 when it is left out.
 *
 * It is built in for a face that sets HEALTH_HRV in its appinfo's defines, on a watch with a heart
 * rate sensor. The define is set for every watch a face builds for, so this is what leaves HRV out
 * on gabbro. With it off nothing calls into health_hrv.c, so the linker leaves that out of the face.
 * The HRV fields and seeds are then ignored, and the HRV getters answer none.
 */
#if defined(HEALTH_HRV) && HEALTH_HRV && HEALTH_HR_SENSOR
#define HEALTH_HRV_BUILT 1
#else
#define HEALTH_HRV_BUILT 0
#endif

struct HealthConfig;
struct HealthSeed;

/**
 * @brief An optional part of the store, such as the heart rate graph.
 *
 * A face turns a part on by naming it in its HealthConfig, as HEALTH_HR_HISTORY,
 * HEALTH_STEP_HISTORY, or HEALTH_HR_DAY. The store only calls a part through the pointer the face
 * hands it, so a face that never names one leaves nothing pointing at its code or its data, and the
 * linker drops the lot. A setting the store checked while running could not do that, since the
 * linker cannot see which way it goes. The store skips any hook a part leaves NULL.
 */
typedef struct HealthPart
{
    /** Empties the part, then takes its seed, or restores and queues its launch read for a live store. */
    void (*start)(const struct HealthConfig *cfg, const struct HealthSeed *seed);
    /** The heart rate was read, -1 for none. from_event is true when a heart rate event brought it rather than a peek. */
    void (*heart_rate)(int hr, bool from_event);
    /** The day's step count was read again, at most once a minute, -1 for none. */
    void (*steps)(int steps);
    /** The face's cadence turn, on a live store only. */
    void (*poll)(void);
    /** The part's state summed, so the store redraws the face only when it moved. */
    uint32_t (*sum)(void);
} HealthPart;

extern const HealthPart health_part_hr_history;   ///< The last hour of heart rate. Name it as HEALTH_HR_HISTORY
extern const HealthPart health_part_step_history; ///< Today's steps by the hour. Name it as HEALTH_STEP_HISTORY
extern const HealthPart health_part_hr_day;       ///< Today's heart rate by the hour. Name it as HEALTH_HR_DAY

#define HEALTH_HR_HISTORY (&health_part_hr_history)     ///< Keeps the last hour of heart rate, a reading a minute, and saves it under persist_key
#define HEALTH_STEP_HISTORY (&health_part_step_history) ///< Keeps today's steps by the hour
#define HEALTH_HR_DAY (&health_part_hr_day)             ///< Keeps today's heart rate by the hour with its low, average, and high

/**
 * @brief The rules a face hands the store.
 */
typedef struct HealthConfig
{
    bool     live;         ///< True subscribes the health service and false just keeps the fake data for screenshots
    // the three parts each cost real work, so a face names only the ones it shows. one left NULL
    // is never run, its getter answers empty, and its seed is not taken
    const HealthPart *hr_history;   ///< HEALTH_HR_HISTORY for a face that graphs the last hour of heart rate, or NULL
    const HealthPart *step_history; ///< HEALTH_STEP_HISTORY for a face that graphs today's steps by the hour, or NULL
    const HealthPart *hr_day;       ///< HEALTH_HR_DAY for a face that charts today's heart rate by the hour, or NULL
    // the heart rate and steps are read for every face, since the watch keeps both to hand. these
    // four are not, so each is only read for a face that shows it. the getter for one left off
    // keeps returning its no reading value, -1 for the first three and 0 for the distance
    bool     sleep;        ///< Read the sleep total
    bool     active;       ///< Read the active minutes total
    bool     calories;     ///< Read the active calories total
    bool     distance;     ///< Read the walked distance, including for a steps readout that can show it instead
    // heart rate variability only runs where HEALTH_HRV_BUILT is 1, which takes HEALTH_HRV in the
    // appinfo's defines and a watch with a heart rate sensor. these are ignored anywhere else
    uint16_t hrv_period_sec;    ///< How often the watch takes a burst of beat gaps, in seconds, or 0 for no HRV
    uint16_t hrv_still_mg;      ///< The most the wrist may move for a burst to be still, in milli-g a sample, or 0 for HRV_MOTION_STILL_DEFAULT
    uint16_t hrv_walk_steps;    ///< The steps through a burst that make it a walk, or 0 for HRV_WALK_STEPS_DEFAULT
    uint16_t hrv_settle_gaps;   ///< Gaps left out at the start of each burst while the sensor settles, or 0 for HRV_SETTLE_GAPS. Held to 1 to HRV_SETTLE_GAPS_MAX
    HrvCount hrv_count;         ///< Which bursts count for the main reading. The default leaves out walking ones
    bool     hrv_keep_all;      ///< Measure a burst that cannot count rather than drop it, for a panel that shows walking readings
    bool     hrv_live_redraw;   ///< Redraw once a second while a burst is held, for a panel that shows the burst as it happens
    uint32_t hrv_persist_key;   ///< Slot for the saved HRV readings, or 0 to keep them in memory only
    uint32_t persist_key;  ///< Slot for the saved heart rate graph, so the face owns the key instead of the store
} HealthConfig;

/**
 * @brief Optional prefill, or pinned readings when live = false. A part's seed is only taken when the
 * face named the part in its HealthConfig.
 */
typedef struct HealthSeed
{
    int hr;         ///< Heart rate in beats per minute
    int steps;      ///< Steps so far today
    int calories;   ///< Active calories so far today
    int sleep_min;  ///< Minutes of sleep
    int active_min; ///< Active minutes so far today
    int distance_m; ///< Walked distance in meters
    const uint8_t *hr_history;   ///< Optional 60 slot minute by minute heart rate curve (0 means no reading), or NULL
    const uint16_t *step_hourly; ///< Optional 24 slot hour by hour step curve, or NULL
    int step_hours;              ///< How many of those hourly buckets are real (0 to 24)
    int hrv_ms;                  ///< Heart rate variability as RMSSD in ms, or 0 for none
    const HrvLog *hrv_log;       ///< Optional HRV readings for the panels that show the log, or NULL
    const HrDay *hr_day;         ///< Optional heart rate by the hour for today, or NULL
} HealthSeed;

/**
 * @brief Start the store with its rules. Pass seed = NULL for normal use.
 *
 * @param cfg The rules (live).
 * @param seed Optional prefill, or NULL.
 */
void health_store_init(HealthConfig cfg, const HealthSeed *seed);

/**
 * @brief Hand it the function to call when the numbers change (the screen redraw).
 *
 * @param cb The function to call, or NULL for none.
 */
void health_store_subscribe(void (*cb)(void));

/**
 * @brief The readings a face can say it shows, for health_store_set_shown. Add them together.
 */
typedef enum
{
    HEALTH_SHOWS_HEART_RATE = 1 << 0,   ///< The heart rate now
    HEALTH_SHOWS_HR_HISTORY = 1 << 1,   ///< The last hour of heart rate
    HEALTH_SHOWS_STEP_HISTORY = 1 << 2, ///< Today's steps by the hour
    HEALTH_SHOWS_HR_DAY = 1 << 3,       ///< Today's heart rate by the hour
    HEALTH_SHOWS_ALL = 0xFF,            ///< Everything, which is what a store starts with
} HealthShown;

/**
 * @brief Says which readings are on the screen, so a change to one that is not never redraws the face.
 *
 * The store keeps every reading up to date either way, so one that comes back into view is current.
 * The totals, such as the steps and the sleep, always count. A face with panels the wearer picks calls
 * this at launch and on each settings save. One that never calls it is redrawn for any change.
 *
 * @param shown The HealthShown readings on the screen, added together.
 */
void health_store_set_shown(uint8_t shown);

/**
 * @brief Stops what the store asked of the watch. Call from the face's deinit.
 *
 * The watch keeps an app's request for heart rate variability going for an hour after the app
 * closes, so a face with HRV that leaves this out has the sensor sampling for that hour whenever
 * the wearer opens an app from it. Without HRV it does nothing.
 */
void health_store_deinit(void);

/**
 * @brief Changes how often the watch takes a burst of beat gaps, such as when the wearer changes a
 * setting or places a panel. A period of 0 stops the sampling and puts the reading back to none.
 *
 * @param period_sec How often in seconds, or 0 for no HRV.
 */
void health_store_set_hrv_period(uint16_t period_sec);

/**
 * @brief Changes which HRV bursts count and how they are measured, such as when the wearer changes
 * a setting or places a panel.
 *
 * @param still_mg The most the wrist may move for a burst to be still, or 0 for HRV_MOTION_STILL_DEFAULT.
 * @param walk_steps The steps through a burst that make it a walk, or 0 for HRV_WALK_STEPS_DEFAULT.
 * @param settle_gaps Gaps left out at the start of each burst while the sensor settles, or 0 for
 * HRV_SETTLE_GAPS. It is held to 1 to HRV_SETTLE_GAPS_MAX, and a burst already settling keeps the
 * count it started with, so a new count applies from the next burst.
 * @param count Which bursts count for the main reading.
 * @param keep_all Measure a burst that cannot count rather than drop it. Holds the sensor on for up to 90 seconds more each.
 * @param live_redraw Redraw once a second while a burst is held.
 */
void health_store_set_hrv_rules(uint16_t still_mg, uint16_t walk_steps, uint16_t settle_gaps, HrvCount count,
                                bool keep_all, bool live_redraw);

// the store takes its own turn on the face's cadence (see store_cadence.h), registered at init,
// so nothing here needs calling once a minute by hand

/**
 * @brief The last hour of heart rate readings, one per minute (a 60 slot buffer), for a face that
 * named HEALTH_HR_HISTORY. The little charts read it back out. Empty for a face that did not.
 */
const uint8_t *health_store_hr_history(void);

/**
 * @brief Today's heart rate by the hour, for a face that named HEALTH_HR_DAY. Read each hour and
 * the day's low, average, and high from it with the hr_day.h getters. Empty for a face that did not.
 *
 * @return The day, midnight first.
 */
const HrDay *health_store_hr_day(void);

/**
 * @brief Today's steps split into per-hour buckets, one slot per hour from midnight (24 slots), for
 * a face that named HEALTH_STEP_HISTORY. The bar chart reads it back out. Empty for a face that did not.
 */
const uint16_t *health_store_step_hourly(void);

/**
 * @brief How many of the hourly step buckets hold a real value (0 to 24). Steps count 0 as a
 * real reading (a quiet hour), so a chart needs the count rather than a no-data marker.
 */
int health_store_step_hours(void);

/** @brief The heart rate in beats per minute, or -1 if we have not got one yet. */
int health_store_hr(void);

/**
 * @brief Whether this watch can give a heart rate at all, for a face that leaves its heart rate
 * slot out rather than showing dashes forever.
 *
 * It answers HEALTH_HR_SENSOR, which goes by the platform, since the health service cannot say
 * whether a sensor is there (see HEALTH_HR_SENSOR). A watch off the wrist, one that has not taken
 * its first reading yet, and one with heart rate turned off in Health all answer true, since the
 * sensor is there and the slot fills once it reads.
 *
 * The answer never changes on a given watch, so a face can ask once, such as when it lays out its
 * screen. It works before the store is started and in a seeded build alike.
 *
 * @return true when the watch has a heart rate sensor.
 */
bool health_store_has_hr(void);

/** @brief The steps taken so far today, or -1 if we have not got one yet. */
int health_store_steps(void);

/** @brief The active calories so far today, or -1 if we have not got one yet. */
int health_store_calories(void);

/** @brief The minutes of sleep, or -1 if we have not got one yet. */
int health_store_sleep_min(void);

/** @brief The active minutes so far today, or -1 if we have not got one yet. */
int health_store_active_min(void);

/** @brief Today's walked distance in meters, or 0 if we cannot read it. */
int health_store_distance_m(void);

/**
 * @brief Heart rate variability as RMSSD in ms, or -1 if we have not got one, it went stale, or it
 * is not built in.
 *
 * Only a watch whose sensor reports beat gaps gives readings, which today is the Pebble Time 2.
 */
int health_store_hrv_ms(void);

/**
 * @brief Whether the watch took the last request for beat gaps.
 *
 * False on a watch without the sensor, with heart rate turned off in the watch's Health settings,
 * with a period of 0, or where HRV is not built in.
 *
 * @return True while the watch is sampling for HRV.
 */
bool health_store_hrv_sampling(void);

/**
 * @brief Whether a burst of beat gaps is being measured right now, with the sensor held on.
 *
 * @return True for the 40 to 90 seconds a burst is held, false otherwise and where HRV is not built in.
 */
bool health_store_hrv_measuring(void);

/**
 * @brief The HRV readings kept for the panels: the latest few with what the wearer was doing,
 * today by the hour, last night's average, and the latest of each kind.
 *
 * Read it with the hrv_log functions in health/hrv_log.h. Where HRV is not built in the log is
 * empty, so a panel that reads it still draws.
 *
 * @return The log. Never NULL.
 */
const HrvLog *health_store_hrv_log(void);

/**
 * @brief One of the latest HRV bursts, for a readout that shows each burst, dropped ones included, newest
 * first. Kept in memory only, so a face starts each launch with none.
 *
 * @param back 0 for the newest.
 * @param[out] out The burst.
 * @return False when there is none that far back, or where HRV is not built in.
 */
bool health_store_hrv_recent(int back, HrvBurst *out);

/**
 * @brief The HRV burst being held right now, for a panel that shows it as it happens.
 *
 * @param[out] score Its movement score so far, or -1 before there is one.
 * @param[out] steps Its steps so far, or -1 when not known.
 * @param[out] held_sec How long it has been held.
 * @return False when no burst is being held, or where HRV is not built in.
 */
bool health_store_hrv_live(int *score, int *steps, int *held_sec);

/**
 * @brief The still limit in use, in milli-g a sample, so a panel shows the same number as the setting.
 *
 * @return The limit.
 */
uint16_t health_store_hrv_still_mg(void);

/**
 * @brief The steps through a burst that make it a walk, so a panel shows the same number as the setting.
 *
 * @return The step count.
 */
uint16_t health_store_hrv_walk_steps(void);

/**
 * @brief The gaps left out at the start of each burst, after the hold to HRV_SETTLE_GAPS_MAX, so a
 * panel shows the count in use rather than the one asked for.
 *
 * @return The gap count.
 */
uint16_t health_store_hrv_settle_gaps(void);

/** @} */
