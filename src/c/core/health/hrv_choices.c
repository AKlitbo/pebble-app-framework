/**
 * @file hrv_choices.c
 * @brief The HRV settings tables, host-testable off-device.
 *
 * hrv-rows.spec.ts reads these tables as text and checks them against the page's, so each one stays a
 * plain list of numbers.
 *
 * @ingroup lib_core
 */
#include "health/hrv_choices.h"

/** @cond */
#define CHOICES_LENGTH(table) (sizeof(table) / sizeof((table)[0]))
/** @endcond */

static const int16_t s_still_mg[] = {30, 40, 50, 60, 80, 100, 150, 200};  ///< still limits in milli-g a sample
static const int16_t s_walk_steps[] = {5, 10, 15, 20, 30};  ///< steps through a burst that make a walk
// the health store holds a settle count from 1 to 20
static const int16_t s_settle_gaps[] = {3, 5, 8, 10, 12, 15, 20};  ///< beat gaps left out while the sensor settles

// each count is what HRV_SETTINGS_FIELDS holds the page to, so it has to be the table's real length
_Static_assert(CHOICES_LENGTH(s_still_mg) == HRV_STILL_CHOICES, "HRV_STILL_CHOICES is not the still table's length");
_Static_assert(CHOICES_LENGTH(s_walk_steps) == HRV_WALK_CHOICES, "HRV_WALK_CHOICES is not the walk table's length");
_Static_assert(CHOICES_LENGTH(s_settle_gaps) == HRV_SETTLE_CHOICES, "HRV_SETTLE_CHOICES is not the settle table's length");

/**
 * @brief A table's entry for a menu choice, or its first entry for a choice past the end.
 *
 * @param table The numbers, in menu order.
 * @param count How many the table holds.
 * @param index The saved choice.
 * @return The number.
 */
static int choice_at(const int16_t *table, uint8_t count, uint8_t index)
{
    return table[index < count ? index : 0];
}

int hrv_choice_still_mg(uint8_t index)
{
    return choice_at(s_still_mg, HRV_STILL_CHOICES, index);
}

int hrv_choice_walk_steps(uint8_t index)
{
    return choice_at(s_walk_steps, HRV_WALK_CHOICES, index);
}

int hrv_choice_settle_gaps(uint8_t index)
{
    return choice_at(s_settle_gaps, HRV_SETTLE_CHOICES, index);
}

HrvConfig hrv_config_from(HrvSettings picks)
{
    return (HrvConfig){
        .still_mg = (uint16_t)hrv_choice_still_mg(picks.still),
        .walk_steps = (uint16_t)hrv_choice_walk_steps(picks.walk),
        .settle_gaps = (uint16_t)hrv_choice_settle_gaps(picks.settle),
        // the health store reads a count past the last one as the default
        .count = (HrvCount)picks.count,
    };
}
