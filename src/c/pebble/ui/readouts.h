/**
 * @file readouts.h
 * @brief Text formatters shared by the faces: pull a value from a store, honour the
 * relevant setting, and format it into a buffer. Each matches the engine's text-slot
 * signature, so a slot binds straight to one (e.g. `{ .zone = &s_zones[ZONE_TIME],
 * .text = readout_time }`).
 *
 * A face only binds the ones it shows, so the slots it leaves out cost it nothing on
 * screen.
 *
 * @ingroup lib_ui
 */
#pragma once
#include <pebble.h>

#include "clock/clock_format.h"

/**
 * @addtogroup lib_ui
 * @{
 */

/**
 * @brief Format the clock per the Time Format setting: 24h, 12h, system, or .beats.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_time(char *out, size_t n);

/**
 * @brief Format the AM/PM marker, or empty on a 24-hour or .beats clock.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_meridiem(char *out, size_t n);

/**
 * @brief Format the date in the chosen format, upper-cased.
 *
 * A format carrying the .beats token gets a reading written into it, so the date line can end
 * in one (`0618.672`) alongside a normal clock.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_date(char *out, size_t n);

/**
 * @brief Whether the chosen date format ends in a .beats reading.
 *
 * A face asks this when it builds its TimeConfig. A beat is 86.4 seconds, so a date line
 * carrying one needs the .beats ticker or it sits on a stale reading until the next minute.
 *
 * @return true if the date format carries the .beats token.
 */
bool readout_date_shows_beats(void);

/**
 * @brief The clock style the Time Format setting asks for.
 *
 * System and .beats both follow the watch's own 12 or 24-hour setting, since a time other than
 * now written as beats would read as an odd number.
 *
 * @return The style for clock_format_hm and moment_format.
 */
ClockStyle readout_clock_style(void);

/**
 * @brief Whether the chosen date format puts the day before the month.
 *
 * @return true when the day comes first, or the format has no day or no month.
 */
bool readout_date_day_first(void);

/**
 * @brief Writes a moment, such as a sunset or the next event, as short as it reads against now.
 *
 * Under 24 hours away, before or after, it is a clock time in the Time Format setting's style.
 * Further off and up to six days away it is the weekday, THU. A week or more away it is the day
 * and month, in the order the date format uses, 24 DEC or DEC 24. The weekday and month names come
 * from the watch's strftime, so they are in the same language as the date line. An epoch of 0 or
 * less is no time at all and writes "--".
 *
 * @param[out] out Output buffer. Seven characters hold every result in English.
 * @param n Buffer size.
 * @param at The moment, as an epoch.
 * @return "AM" or "PM" to draw beside a 12-hour clock time, otherwise NULL.
 */
const char *readout_moment(char *out, size_t n, time_t at);

/**
 * @brief Writes one complication slot's reading, and says what goes beside it.
 *
 * A timestamp goes through readout_moment(). Text, a number, and a yes or no write what the phone sent.
 * An empty slot, one waiting on a permission, one no plugin on the phone can read, an
 * unavailable one, and a slot the face does not show write "--", as readings_slot_shows() picks. A
 * panel tells those apart through readings_store_slot().
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 * @param index The slot, 0 for the first.
 * @return The unit to draw beside the value, AM or PM beside a 12-hour time, or NULL for nothing.
 */
const char *readout_reading(char *out, size_t n, uint8_t index);

/**
 * @brief Format the heart rate, or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_hr(char *out, size_t n);

/**
 * @brief Format heart rate variability in ms, or "--" with no reading.
 *
 * Where HRV is not built in, as HEALTH_HRV_BUILT in health_store.h says, it is always "--".
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_hrv(char *out, size_t n);

/**
 * @brief Format the step count, or the distance walked per the Steps Mode setting.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_steps(char *out, size_t n);

/**
 * @brief Format the temperature with its unit letter, or "--" when there is no reading.
 *
 * A face built with `PLUGIN_WEATHER` and no `WEATHER_TEMPERATURE_UNIT` key gets the number alone,
 * such as "73". Its plugin weather comes in the plugin's own unit and a fetch in the unit the wearer
 * picked in the Pebble app, and with no unit key the watch never hears which unit that is, so a letter
 * could be wrong.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_temp(char *out, size_t n);

/**
 * @brief Format the condition word, or "--" when there is none.
 *
 * The night marker is trimmed, so "CLEAR_NIGHT" reads as "CLEAR". The glyph still uses
 * the full token.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_cond(char *out, size_t n);

/**
 * @brief Format the latitude string, or "--" when there is no fix.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_lat(char *out, size_t n);

/**
 * @brief Format the longitude string, or "--" when there is no fix.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_lon(char *out, size_t n);

/**
 * @brief Format the phone's battery as a percent, such as "84%", or "--" when there is no reading.
 *
 * A face built without the phone battery keys always gets "--", and so does one whose phone reports
 * no plugin serving the battery. A face that wants to say so checks phone_store_no_plugin() and
 * writes its own words, such as "NO PLUGIN".
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_phone_battery(char *out, size_t n);

/** @} */
