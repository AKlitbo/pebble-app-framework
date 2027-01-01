/**
 * @file hrv_choices.h
 * @brief The heart rate variability settings a wearer picks on the settings page, turned from a menu
 * choice into the number the health store measures by.
 *
 * The page sends the index of the choice rather than the number, and these tables hold the numbers in
 * the same order as the page's menus. The page's rows live in `ts/pkjs/hrv-rows.ts`, and a spec checks
 * the two sides hold the same values in the same order. An index past the end of a table reads as its
 * first entry, so a damaged setting still gives a real limit.
 *
 * A face keeps the four picks as an HrvSettings in its own settings struct, with HRV_SETTINGS_FIELDS
 * from settings_catalog.h, and turns them into the health store's HRV rules with hrv_config_from.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

#include "health/hrv_log.h"

/**
 * @addtogroup lib_core
 * @{
 */

#define HRV_STILL_CHOICES  8  ///< How many still limits the page offers, from 30 to 200 milli-g
#define HRV_WALK_CHOICES   5  ///< How many walking step counts the page offers, from 5 to 30 steps
#define HRV_SETTLE_CHOICES 7  ///< How many settle counts the page offers, from 3 to 20 beat gaps

/**
 * @brief The four HRV picks as a face saves them, a menu choice each. Four bytes in this order, so it sits
 * in a face's settings struct in place of four bytes laid out the same way without the blob changing size.
 */
typedef struct
{
    uint8_t count;   ///< which bursts count for the main reading, an HrvCount
    uint8_t still;   ///< the still limit, an index for hrv_choice_still_mg
    uint8_t walk;    ///< the steps that make a walk, an index for hrv_choice_walk_steps
    uint8_t settle;  ///< the beat gaps each burst leaves out, an index for hrv_choice_settle_gaps
} HrvSettings;

_Static_assert(sizeof(HrvSettings) == 4, "an HrvSettings is four bytes, so a face's blob keeps its size");

/**
 * @brief How the health store measures heart rate variability, the `hrv` part of a HealthConfig.
 *
 * A zero for a limit takes the store's default, so a config with only `period_sec` set measures by
 * the defaults.
 */
typedef struct
{
    uint16_t period_sec;   ///< How often the watch takes a burst of beat gaps, in seconds, or 0 for no HRV
    uint16_t still_mg;     ///< The most the wrist may move for a burst to be still, in milli-g a sample, or 0 for HRV_MOTION_STILL_DEFAULT
    uint16_t walk_steps;   ///< The steps through a burst that make it a walk, or 0 for HRV_WALK_STEPS_DEFAULT
    uint16_t settle_gaps;  ///< Gaps left out at the start of each burst while the sensor settles, or 0 for HRV_SETTLE_GAPS. Held to 1 to HRV_SETTLE_GAPS_MAX
    HrvCount count;        ///< Which bursts count for the main reading. The default leaves out walking ones
    bool     keep_all;     ///< Measure a burst that cannot count rather than drop it, for a panel that shows walking readings
    bool     live_redraw;  ///< Redraw once a second while a burst is held, for a panel that shows the burst as it happens
    uint32_t persist_key;  ///< Slot for the saved HRV readings, or 0 to keep them in memory only
} HrvConfig;

/**
 * @brief The most the wrist may move through a burst for it to be still, for a menu choice.
 *
 * @param index The saved choice, 0 for the first option.
 * @return The limit in milli-g a sample.
 */
int hrv_choice_still_mg(uint8_t index);

/**
 * @brief The steps through a burst that make it a walk, for a menu choice.
 *
 * @param index The saved choice, 0 for the first option.
 * @return The steps.
 */
int hrv_choice_walk_steps(uint8_t index);

/**
 * @brief The beat gaps a burst leaves out at its start while the sensor settles, for a menu choice.
 *
 * @param index The saved choice, 0 for the first option.
 * @return The gaps.
 */
int hrv_choice_settle_gaps(uint8_t index);

/**
 * @brief The HRV rules the wearer's four picks give, ready for a HealthConfig.
 *
 * Only the limits and which bursts count come from the picks. The period, whether to keep every
 * burst, the live redraw, and the persist key depend on the panels a face places, so they come back
 * as 0 and false for the face to fill in.
 *
 * @param picks The wearer's picks, as the face saved them.
 * @return The rules, with the limits and the count filled in.
 */
HrvConfig hrv_config_from(HrvSettings picks);

/** @} */
