/**
 * @file hrv_shown.h
 * @brief The heart rate variability reading a face's main panel shows, and the words beside it.
 *
 * The current reading goes stale a few minutes after its burst, and a panel that blanked then would be
 * empty most of the day. So a panel falls back to the newest reading that counts under the wearer's HRV
 * Readings setting, with its age beside it, and then to the newest of any kind, with what the wearer was
 * doing beside it. The caller passes the log, the current reading, and the clock, so nothing here reads
 * the watch.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stddef.h>
#include <stdint.h>

#include "health/hrv_log.h"

/**
 * @addtogroup lib_core
 * @{
 */

/**
 * @brief Writes how long ago a reading was taken, such as "NOW", "8M", or "2H", short enough for a
 * caption beside a value.
 *
 * Under a minute is NOW, under an hour is whole minutes, and anything older is whole hours. A reading
 * from after now, such as one taken before the clock was set back, reads as NOW.
 *
 * @param out Where the text goes.
 * @param n The room in out.
 * @param at_min When the reading was taken, in minutes.
 * @param now_min Now, in minutes counted the same way.
 */
void hrv_age_text(char *out, size_t n, uint32_t at_min, uint32_t now_min);

/**
 * @brief The reading a face's main HRV panel shows, and what goes after it.
 *
 * The current reading when there is one, with "MS" after it. Otherwise the newest reading that counts,
 * with its age after it, from the latest of each kind the log keeps, which outlasts its history. Otherwise
 * the newest reading of any kind, with "WLK" or "BSY" after it for one the setting leaves out. With no
 * reading at all it returns -1 with "MS" after it.
 *
 * @param log The log to read.
 * @param current_ms The current reading in ms, or -1 when there is none.
 * @param count Which bursts count, the wearer's HRV Readings setting.
 * @param now_min Now, in minutes counted the way the log's readings are.
 * @param[out] after Where the words after the value go.
 * @param n The room in after.
 * @return The reading in ms, or -1 with none at all.
 */
int hrv_shown(const HrvLog *log, int current_ms, HrvCount count, uint32_t now_min, char *after, size_t n);

/** @} */
