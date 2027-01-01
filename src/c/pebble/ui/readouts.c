/**
 * @file readouts.c
 * @brief Text formatters shared by the faces, bound to the engine's text-slots.
 *
 * @ingroup lib_ui
 */
#include "ui/readouts.h"

#include <stdio.h>

#include "clock/beats.h"
#include "clock/clock_format.h"
#include "clock/date.h"
#include "clock/duration.h"
#include "clock/moment.h"
#include "io/stores/time_store.h"
#include "io/stores/health_store.h"
#include "io/stores/weather_store.h"
#include "io/stores/location_store.h"
#include "io/stores/phone_store.h"
#include "io/stores/readings_store.h"
#include "io/stores/system_store.h"
#include "system/settings/settings.h"
#include "system/settings/setting_values.h"
#include "system/units/units.h"
#include "text/cstring_fit.h"
#include "text/number_format.h"
#include "text/text_case.h"
#include "units/wind.h"
#include "weather/weather_text.h"
#include "weather/wx_label.h"

ClockStyle readout_clock_style(void)
{
    switch (settings_u8(SETTING_TIME_FORMAT))
    {
        case TIME_FORMAT_24H:
            return CLOCK_STYLE_24H;

        case TIME_FORMAT_12H:
            return CLOCK_STYLE_12H;

        case TIME_FORMAT_12H_NO_LEAD:
            return CLOCK_STYLE_12H_NO_LEAD;

        default:
            return clock_is_24h_style() ? CLOCK_STYLE_24H : CLOCK_STYLE_12H;
    }
}

/**
 * @brief Writes a moment as short as it reads against now, as readout_reading describes.
 *
 * The weekday and month names come from the watch's strftime, so they are in the same language as
 * the date line. An epoch of 0 or less is no time at all and writes "--".
 *
 * @param[out] out Output buffer. Seven characters hold every result in English.
 * @param n Buffer size.
 * @param at The moment, as an epoch.
 * @return "AM" or "PM" to draw beside a 12-hour clock time, otherwise NULL.
 */
static const char *moment_text(char *out, size_t n, time_t at)
{
    // the wire sends 0 for a reading with no time, which would otherwise read as 1 JAN 1970
    if (at <= 0)
    {
        snprintf(out, n, "--");
        return NULL;
    }

    // a copy, since localtime hands back a buffer it reuses
    struct tm when = *localtime(&at);
    const struct tm *now = time_store_tm();

    MomentParts at_parts = {.year = when.tm_year + 1900, .yday = when.tm_yday,
                            .hour = when.tm_hour, .minute = when.tm_min};
    MomentParts now_parts = {.year = now->tm_year + 1900, .yday = now->tm_yday,
                             .hour = now->tm_hour, .minute = now->tm_min};

    MomentKind kind = moment_kind(at_parts, now_parts);
    if (kind == MOMENT_CLOCK)
    {
        return clock_format_hm(out, n, when.tm_hour, when.tm_min, readout_clock_style());
    }

    // the names come from strftime, so they follow the date line's language
    const char *format = kind == MOMENT_WEEKDAY ? "%a" : date_format_day_first(settings_str(SETTING_DATE_FORMAT)) ? "%d %b" : "%b %d";
    if (strftime(out, n, format, &when) == 0)
    {
        // a result too long for the buffer leaves no terminator behind it
        out[0] = '\0';
        return NULL;
    }

    text_to_upper(out);
    return NULL;
}

const char *readout_reading(char *out, size_t n, uint8_t index)
{
    const ReadingSlot *slot = readings_store_slot(index);
    bool with_unit = false;

    switch (readings_slot_shows(slot, &with_unit))
    {
        case READING_SHOWS_MOMENT:
            return moment_text(out, n, (time_t)slot->epoch);

        case READING_SHOWS_VALUE:
            // a reading can hold a degree sign or an accented letter, so a short buffer is cut
            // between characters rather than inside one
            cstring_fit_whole(out, slot->value, n);
            return with_unit ? slot->unit : NULL;

        default:
            snprintf(out, n, "--");
            return NULL;
    }
}

void readout_time(char *out, size_t n)
{
    // swatch .beats replaces the clock
    if (settings_u8(SETTING_TIME_FORMAT) == TIME_FORMAT_BEATS)
    {
        snprintf(out, n, "@%03d", units_swatch_beats());
        return;
    }

    const struct tm *now = time_store_tm();
    clock_format_hm(out, n, now->tm_hour, now->tm_min, readout_clock_style());
}

void readout_meridiem(char *out, size_t n)
{
    // empty on a 24-hour clock and on .beats, so it never shows beside either
    const char *meridiem = NULL;
    if (settings_u8(SETTING_TIME_FORMAT) != TIME_FORMAT_BEATS)
    {
        meridiem = clock_meridiem(time_store_tm()->tm_hour, readout_clock_style());
    }

    snprintf(out, n, "%s", meridiem ? meridiem : "");
}

void readout_date(char *out, size_t n)
{
    const char *format = settings_str(SETTING_DATE_FORMAT);

    // strftime first, which copies the .beats token through untouched because it owns no braces.
    // filling the reading in afterwards keeps the token out of a format string strftime parses
    if (strftime(out, n, format, time_store_tm()) == 0)
    {
        // a date too long for the buffer leaves whatever strftime managed behind it with no
        // terminator, and the two passes below would read and write past the end looking for one
        out[0] = '\0';
        return;
    }

    // reading the beat means breaking the clock apart, so only a format with a token to fill
    // pays for it. this runs on every repaint and two of the date formats carry a token
    if (beats_has_token(format))
    {
        beats_expand_token(out, units_swatch_beats());
    }

    text_to_upper(out);
}

bool readout_date_shows_beats(void)
{
    return beats_has_token(settings_str(SETTING_DATE_FORMAT));
}

void readout_hr(char *out, size_t n)
{
    int hr = health_store_hr();
    if (hr > 0)
    {
        snprintf(out, n, "%d", hr);
    }
    else
    {
        snprintf(out, n, "--");
    }
}

void readout_steps(char *out, size_t n)
{
    // no reading yet, or Health is off. the distance falls back to 0 rather than -1, so the steps
    // count is what tells a quiet day from no data in either mode
    uint8_t mode = settings_u8(SETTING_STEPS_MODE);
    if (health_store_steps() < 0)
    {
        snprintf(out, n, "--");
    }
    else if (mode == STEPS_MODE_MILES || mode == STEPS_MODE_KM)
    {
        units_format_distance(out, n, health_store_distance_m(), mode == STEPS_MODE_MILES);
    }
    else
    {
        snprintf(out, n, "%d", health_store_steps());
    }
}

void readout_distance(char *out, size_t n, bool miles, bool tight)
{
    // the distance falls back to 0 with no data, so the steps count is what says there is none
    if (health_store_steps() < 0)
    {
        snprintf(out, n, "--");
        return;
    }

    char value[12];
    units_format_distance_value(value, sizeof(value), health_store_distance_m(), miles);
    snprintf(out, n, tight ? "%s%s" : "%s %s", value, units_distance_unit(miles));
}

void readout_sleep(char *out, size_t n, bool tight)
{
    duration_reading(out, n, health_store_sleep_min(), tight);
}

void readout_calories(char *out, size_t n)
{
    fmt_int_or_dash(out, n, health_store_calories(), "%d");
}

void readout_active(char *out, size_t n, bool tight)
{
    duration_reading(out, n, health_store_active_min(), tight);
}

/** @brief The letter that goes after a temperature, or '\0' on a face that cannot know its unit. */
static char temp_unit_letter(void)
{
#if defined(PLUGIN_WEATHER) && PLUGIN_WEATHER && !defined(HAS_MESSAGE_KEY_WEATHER_TEMPERATURE_UNIT)
    // a face with no unit key gets plugin weather in the plugin's unit and a fetch in the Pebble app's
    // the watch never hears which one, so the number goes out bare rather than with a letter that can be wrong
    return '\0';
#else
    return settings_u8(SETTING_TEMPERATURE_UNIT) ? 'F' : 'C';
#endif
}

void readout_weather_temp(char *out, size_t n)
{
    // the store hands back a whole number already in the user's unit
    // the unit letter goes on the end so it reads like "23C" or "73F"
    weather_temp_text(out, n, weather_store_temp(), temp_unit_letter());
}

void readout_weather_cond(char *out, size_t n)
{
    const char *cond = weather_store_cond();
    if (cond[0] == '\0')
    {
        snprintf(out, n, "--");
        return;
    }

    // the token is the word already, less its night suffix
    wx_label_short(out, n, cond);
}

void readout_weather_high_low(char *out, size_t n)
{
    weather_high_low_text(out, n, weather_store_temp_max(), weather_store_temp_min());
}

void readout_weather_feels_like(char *out, size_t n)
{
    weather_temp_text(out, n, weather_store_feels_like(), temp_unit_letter());
}

void readout_weather_dew_point(char *out, size_t n)
{
    weather_temp_text(out, n, weather_store_dew_point(), temp_unit_letter());
}

void readout_weather_humidity(char *out, size_t n)
{
    fmt_int_or_dash(out, n, weather_store_humidity(), "%d%%");
}

void readout_weather_wind(char *out, size_t n, bool tight)
{
    // a face with no wind unit row reads 0 here, which is km/h
    wind_format(out, n, weather_store_wind_kmh(), (WindUnit)settings_u8(SETTING_WIND_UNIT), tight);
}

void readout_weather_uv(char *out, size_t n)
{
    fmt_int_or_dash(out, n, weather_store_uv(), "%d");
}

void readout_weather_rain_chance(char *out, size_t n)
{
    fmt_int_or_dash(out, n, weather_store_precip_chance(), "%d%%");
}

void readout_weather_pressure(char *out, size_t n, bool tight)
{
    fmt_int_or_dash(out, n, weather_store_pressure(), tight ? "%d" : "%d hPa");
}

void readout_weather_sunrise(char *out, size_t n)
{
    clock_format_minutes(out, n, weather_store_sunrise());
}

void readout_weather_sunset(char *out, size_t n)
{
    clock_format_minutes(out, n, weather_store_sunset());
}

void readout_lat(char *out, size_t n)
{
    const char *lat = location_store_lat();
    snprintf(out, n, "%s", lat[0] ? lat : "--");
}

void readout_lon(char *out, size_t n)
{
    const char *lon = location_store_lon();
    snprintf(out, n, "%s", lon[0] ? lon : "--");
}

void readout_phone_battery(char *out, size_t n)
{
    int level = phone_store_battery();
    if (level >= 0)
    {
        snprintf(out, n, "%d%%", level);
    }
    else
    {
        snprintf(out, n, "--");
    }
}

void readout_next_alarm(char *out, size_t n)
{
    time_t alarm = 0;
    int minutes = -1;
    if (system_store_next_alarm(&alarm))
    {
        struct tm *at = localtime(&alarm);
        minutes = at->tm_hour * 60 + at->tm_min;
    }

    clock_format_minutes(out, n, minutes);
}

void readout_week(char *out, size_t n)
{
    const struct tm *now = time_store_tm();
    fmt_int_or_dash(out, n, date_iso_week(now->tm_year + 1900, now->tm_yday, now->tm_wday), "%d");
}

void readout_day_of_year(char *out, size_t n)
{
    fmt_int_or_dash(out, n, date_day_of_year(time_store_tm()->tm_yday), "%d");
}
