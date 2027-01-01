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
 * from settings_catalog.h, and hands the numbers to the health store's HRV rules.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdint.h>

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

/** @} */
