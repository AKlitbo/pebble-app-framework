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
 * @return The style for clock_format_hm and clock_meridiem.
 */
ClockStyle readout_clock_style(void);

/**
 * @brief Writes one complication slot's reading, and says what goes beside it.
 *
 * A timestamp is written as short as it reads against now. Under 24 hours away, before or after, it
 * is a clock time in the Time Format setting's style, with "AM" or "PM" returned beside a 12-hour
 * time. Up to six days away it is the weekday, THU, and past that the day and month in the order the
 * date format uses, 24 DEC or DEC 24. Text, a number, and a yes or no write what the phone sent.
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
 * @brief Format the step count, or the distance walked per the Steps Mode setting.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_steps(char *out, size_t n);

/**
 * @brief Format the distance walked today, such as "2.4 KM", or "--" when there is no reading.
 *
 * It takes its unit as an argument rather than following Steps Mode, so a face can offer miles
 * and kilometres as two picks. The step count tells no reading from none walked, since the
 * distance alone reads 0 for both.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 * @param miles Miles if true, otherwise kilometres.
 * @param tight Leave out the space, as "2.4KM".
 */
void readout_distance(char *out, size_t n, bool miles, bool tight);

/**
 * @brief Format last night's sleep, such as "7h 11m", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 * @param tight Leave out the space, so it fits five characters as "7h11m".
 */
void readout_sleep(char *out, size_t n, bool tight);

/**
 * @brief Format the active calories so far today, such as "1834", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_calories(char *out, size_t n);

/**
 * @brief Format the active minutes so far today, such as "45m" or "1h 5m", or "--" when there is no
 * reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 * @param tight Leave out the space, as "1h5m".
 */
void readout_active(char *out, size_t n, bool tight);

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
 * @brief Format the day's high and low, such as "23/12", or "--" when either is missing.
 *
 * There is no unit letter, so a pair below zero still fits a narrow slot.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_high_low(char *out, size_t n);

/**
 * @brief Format how warm it feels, with its unit letter as readout_weather_temp writes it, or "--".
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_feels_like(char *out, size_t n);

/**
 * @brief Format the dew point, with its unit letter as readout_weather_temp writes it, or "--".
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_dew_point(char *out, size_t n);

/**
 * @brief Format the humidity as a percent, such as "87%", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_humidity(char *out, size_t n);

/**
 * @brief Format the wind speed in the Wind Unit setting's unit, such as "12 km/h", or "--".
 *
 * A face with no wind unit row reads in km/h.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 * @param tight Leave out the space and the slash, so it fits five characters as "12kmh".
 */
void readout_weather_wind(char *out, size_t n, bool tight);

/**
 * @brief Format today's UV index, such as "7", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_uv(char *out, size_t n);

/**
 * @brief Format today's chance of rain as a percent, such as "40%", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_rain_chance(char *out, size_t n);

/**
 * @brief Format the sea level pressure, such as "1013 hPa", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 * @param tight Leave out the unit, as "1013".
 */
void readout_weather_pressure(char *out, size_t n, bool tight);

/**
 * @brief Format today's sunrise as a 24-hour time, such as "06:42", or "--" when there is no reading.
 *
 * Always 24-hour, whatever the Time Format, since AM or PM would not fit beside it in a narrow slot.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_sunrise(char *out, size_t n);

/**
 * @brief Format today's sunset as a 24-hour time, such as "20:15", or "--" when there is no reading.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_weather_sunset(char *out, size_t n);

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

/**
 * @brief Format when the wearer's next alarm goes off as a 24-hour time, such as "07:30", or "--"
 * with none set.
 *
 * Always 24-hour, whatever the Time Format, so it fits five characters.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_next_alarm(char *out, size_t n);

/**
 * @brief Format today's ISO week number, such as "53" on the 1st of January 2027.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_week(char *out, size_t n);

/**
 * @brief Format today's day of the year, from "1" on the 1st of January.
 *
 * @param[out] out Output buffer.
 * @param n Buffer size.
 */
void readout_day_of_year(char *out, size_t n);

/** @} */
