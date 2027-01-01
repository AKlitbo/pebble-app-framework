/**
 * @file dev_config.c
 * @brief The part of the dev harness the unit's paf.dev.config.json lays out: the settings applied at
 * launch, the clock, date, and readings each screen shows in place of the fixture, and the walks the
 * config lists. It reads them out of the header paf build --dev writes, so with dev mode off it
 * compiles to nothing.
 *
 * @ingroup lib_dev
 */
#include "dev/dev_config.h"

#if DEV_MODE

#include <string.h>
#include <time.h>

#include "io/stores/weather_store.h"
#include "io/stores/health_store.h"
#include "io/stores/system_store.h"
#include "io/stores/location_store.h"
#include "io/stores/stock_store.h"
#include "io/stores/crypto_store.h"
#include "io/stores/calendar_store.h"
#include "io/stores/phone_store.h"
#include "io/stores/music_store.h"
#include "io/stores/readings_store.h"
#include "io/stores/time_store.h"
#include "io/appmessage/appmessage_features.h"
#include "health/hr_day.h"
#include "weather/weather_reading.h"
#include "system/settings/settings.h"

// the face's share of paf.dev.config.json, which paf build --dev writes beside settings_page.h
#include "dev_harness.h"

/// Which set of readings the screen on show takes, by its place in s_dev_readings. The launch's is first
static uint8_t s_readings;

/** @brief The clock, date, and seeds the screen on show takes. */
static const DevReadings *shown(void)
{
    return &s_dev_readings[s_readings];
}

/**
 * @brief Writes one setting into a dictionary on its message key.
 *
 * @param writer The dictionary.
 * @param setting The setting.
 */
static void write_setting(DictionaryIterator *writer, const DevSetting *setting)
{
    if (setting->type == DEV_VALUE_TEXT)
    {
        dict_write_cstring(writer, *setting->key, setting->text);
    }
    else
    {
        dict_write_int32(writer, *setting->key, setting->number);
    }
}

/**
 * @brief Applies settings through the settings catalogue, the way a save from the phone lands.
 *
 * The settings go into a dictionary and through settings_apply_inbox, which is what the phone's save
 * runs through, so a face's own field takes its value with no face code. A dev build never saves
 * settings, so the wearer's own settings on the emulator stay on flash as they were.
 *
 * @param settings The settings.
 * @param count How many.
 * @param extra One more to apply with them, such as the value a walk's each is on, or NULL for none.
 * @return What the settings changed.
 */
static SettingsInbound apply_settings(const DevSetting *settings, uint16_t count, const DevSetting *extra)
{
    if (count == 0 && !extra)
    {
        return (SettingsInbound){0};
    }

    // the build works the size out from the settings, so every write below fits
    static uint8_t s_buffer[DEV_CONFIG_DICT_SIZE];
    DictionaryIterator writer;
    dict_write_begin(&writer, s_buffer, sizeof(s_buffer));

    for (uint16_t index = 0; index < count; index++)
    {
        write_setting(&writer, &settings[index]);
    }

    if (extra)
    {
        write_setting(&writer, extra);
    }

    uint32_t size = dict_write_end(&writer);
    DictionaryIterator reader;
    dict_read_begin_from_buffer(&reader, s_buffer, (uint16_t)size);
    return settings_apply_inbox(&reader);
}

#if defined(DEV_CONFIG_SEEDS_WEATHER)
static bool s_written_fahrenheit; ///< The unit the config's temperatures are written in, which the launch settings set
#endif

void dev_config_apply_settings(void)
{
    (void)apply_settings(s_dev_settings, DEV_CONFIG_SETTING_COUNT, NULL);

#if defined(DEV_CONFIG_SEEDS_WEATHER)
    // taken from the launch settings, since a walk's first step can switch the unit before the weather
    // is first seeded, and the config's numbers would then read as written in the step's unit
    s_written_fahrenheit = settings_u8(SETTING_TEMPERATURE_UNIT) != 0;
#endif
}

/** @brief Whether a table of the config's settings has one on a message key. */
static bool names(const DevSetting *settings, uint16_t count, uint32_t key)
{
    for (uint16_t index = 0; index < count; index++)
    {
        if (settings[index].key && *settings[index].key == key)
        {
            return true;
        }
    }

    return false;
}

bool dev_config_holds(uint32_t key)
{
    if (names(s_dev_settings, DEV_CONFIG_SETTING_COUNT, key))
    {
        return true;
    }

#if defined(DEV_CONFIG_WALK_STEPS)
    // the build gives every step every setting the walk touches, so the walk's first step names them all
    if (names(&s_dev_step_settings[s_dev_steps[0].first], s_dev_steps[0].count, key))
    {
        return true;
    }
#endif
#if defined(DEV_CONFIG_EACH_COUNT)
    if (*s_dev_each[0].key == key)
    {
        return true;
    }
#endif
#if defined(DEV_CONFIG_WALK_VARIANTS)
    // every variant carries every setting the variants touch, so the first names them all
    if (names(&s_dev_variant_settings[s_dev_variants[0].first], s_dev_variants[0].count, key))
    {
        return true;
    }
#endif

    return false;
}

uint8_t dev_config_pick(DevStore store)
{
    return shown()->store[store];
}

uint8_t dev_config_date_pick(void)
{
#if defined(DEV_CONFIG_HAS_DATE)
    return shown()->date;
#else
    return DEV_NONE;
#endif
}

void dev_config_pin(struct tm *when)
{
    const DevReadings *now = shown();

    when->tm_hour = now->minute / 60;
    when->tm_min = now->minute % 60;
    when->tm_sec = 0;

#if defined(DEV_CONFIG_HAS_DATE)
    // the build works the weekday and the day of the year out from the date, so a date panel reads
    // the same day on every run and no calendar maths runs on the watch
    if (now->date != DEV_NONE)
    {
        const DevDate *date = &s_dev_dates[now->date];

        when->tm_year = date->year;
        when->tm_mon = date->month;
        when->tm_mday = date->day;
        when->tm_wday = date->weekday;
        when->tm_yday = date->year_day;
    }
#endif
}

#if defined(DEV_CONFIG_SEEDS_WEATHER)
/**
 * @brief Seeds the weather store from one of the config's seeds, in the unit the settings hold now.
 *
 * The config's temperatures are written in the unit the launch settings hold, so a walk step that
 * switches the unit converts them the way the store converts a reading in
 * hand when the wearer switches, rather than showing Celsius numbers beside an F.
 *
 * @param which The seed, by its place in the config's weather seeds.
 */
static void seed_weather(uint8_t which)
{
    static WeatherHourly s_hourly;    ///< The hourly strip, converted when the unit moved
    static WeatherDaily s_daily;      ///< The daily strip, converted when the unit moved

    // spread the empty seed so a reading the config leaves out reads as -- rather than 0, from a named
    // constant the linker drops with this function in a release build
    static const WeatherSeed s_empty = WEATHER_SEED_EMPTY;
    WeatherSeed seed = s_empty;
    dev_config_weather(which, &seed);

    bool fahrenheit = settings_u8(SETTING_TEMPERATURE_UNIT) != 0;

    if (fahrenheit != s_written_fahrenheit)
    {
        seed.temp = (int16_t)weather_reading_convert_temp(seed.temp, fahrenheit);
        seed.temp_max = weather_reading_convert_temp(seed.temp_max, fahrenheit);
        seed.temp_min = weather_reading_convert_temp(seed.temp_min, fahrenheit);
        seed.feels_like = weather_reading_convert_temp(seed.feels_like, fahrenheit);
        seed.dew_point = weather_reading_convert_temp(seed.dew_point, fahrenheit);

        if (seed.forecast_hourly)
        {
            s_hourly = *seed.forecast_hourly;
            for (uint8_t index = 0; index < s_hourly.count && index < WEATHER_FORECAST_COLS; index++)
            {
                s_hourly.col[index].temp = (int16_t)weather_reading_convert_temp(s_hourly.col[index].temp, fahrenheit);
            }
            seed.forecast_hourly = &s_hourly;
        }

        if (seed.forecast_daily)
        {
            s_daily = *seed.forecast_daily;
            for (uint8_t index = 0; index < s_daily.count && index < WEATHER_FORECAST_COLS; index++)
            {
                s_daily.col[index].temp_max = (int16_t)weather_reading_convert_temp(s_daily.col[index].temp_max, fahrenheit);
                s_daily.col[index].temp_min = (int16_t)weather_reading_convert_temp(s_daily.col[index].temp_min, fahrenheit);
            }
            seed.forecast_daily = &s_daily;
        }
    }

    weather_store_init((WeatherConfig){.live = false, .poll_min = 0}, &seed);
}
#endif

#if defined(DEV_CONFIG_SEEDS_HEALTH)
#if defined(DEV_CONFIG_HAS_HR_DAY)
static HrDay s_hr_day; ///< The day's heart rate, built from the config's readings
#endif
#if defined(DEV_CONFIG_HAS_HRV)
static HrvLog s_hrv_log; ///< The HRV log, built from the config's readings
#endif

/**
 * @brief Seeds the health store from one of the config's seeds, naming each part the seed has
 * readings for so the store takes them.
 *
 * The HRV readings are dated back from the watch's real clock by how far each sits before the pinned
 * clock, since the HRV panels work a reading's age out from the real clock. A shot taken in the minute
 * the stores were seeded in shows the ages the config means.
 *
 * @param which The seed, by its place in the config's health seeds.
 */
static void seed_health(uint8_t which)
{
    const DevHealth *health = &s_dev_health[which];
    HealthSeed seed = health->seed;

#if defined(DEV_CONFIG_HAS_HR_DAY)
    if (health->hr_day)
    {
        hr_day_clear(&s_hr_day);
        for (uint16_t index = 0; index < health->hr_day_count; index++)
        {
            hr_day_add(&s_hr_day, health->hr_day[index].hour, health->hr_day[index].bpm);
        }
        seed.hr_day = &s_hr_day;
    }
#endif

#if defined(DEV_CONFIG_HAS_HRV)
    if (health->hrv_log)
    {
        uint32_t now_min = (uint32_t)(time(NULL) / 60);
        uint32_t clock_min = shown()->minute;

        hrv_log_reset(&s_hrv_log);
        for (uint16_t index = 0; index < health->hrv_count; index++)
        {
            const DevHrvReading *reading = &health->hrv_log[index];
            uint32_t at_min = now_min - (clock_min - reading->minute);
            hrv_log_add(&s_hrv_log, reading->ms, at_min, 1, reading->minute, reading->state, reading->asleep);
        }
        seed.hrv_log = &s_hrv_log;
    }
#endif

    // a seeded store only takes a part's seed when the config names the part, so a part is named
    // exactly when the seed has readings for it
    health_store_init((HealthConfig){
        .live = false,
        .hr_history = seed.hr_history ? HEALTH_HR_HISTORY : NULL,
        .step_history = seed.step_hourly ? HEALTH_STEP_HISTORY : NULL,
        .hr_day = seed.hr_day ? HEALTH_HR_DAY : NULL,
        .sleep = true, .active = true, .calories = true, .distance = true,
    }, &seed);
}
#endif

#if defined(DEV_CONFIG_SEEDS_CALENDAR)
/**
 * @brief Seeds the agenda from one of the config's seeds, each event placed against the watch's real
 * clock.
 *
 * The calendar panels count down against the real clock, so an event an hour out reads an hour out
 * whenever the shot is taken, though the start time it prints moves with it.
 *
 * @param which The seed, by its place in the config's agendas.
 */
static void seed_calendar(uint8_t which)
{
    static CalendarStrip s_strip;
    const DevRun *agenda = &s_dev_calendar[which];
    time_t now = time(NULL);
    time_t today = time_start_of_today();

    memset(&s_strip, 0, sizeof(s_strip));
    s_strip.count = (uint8_t)agenda->count;

    for (uint16_t index = 0; index < agenda->count; index++)
    {
        const DevEvent *event = &s_dev_events[agenda->first + index];
        CalendarEvent *slot = &s_strip.event[index];

        if (event->all_day)
        {
            slot->start = today + event->in_days * SECONDS_PER_DAY;
            slot->end = slot->start + SECONDS_PER_DAY;
            slot->all_day = true;
        }
        else
        {
            slot->start = now + event->in_minutes * SECONDS_PER_MINUTE;
            slot->end = slot->start + event->minutes * SECONDS_PER_MINUTE;
        }

        strncpy(slot->title, event->title, sizeof(slot->title) - 1);
        strncpy(slot->location, event->location, sizeof(slot->location) - 1);
    }

    calendar_store_init((CalendarConfig){.live = false, .poll_min = 0}, &(CalendarSeed){.strip = &s_strip});
}
#endif

#if defined(DEV_CONFIG_SEEDS_READINGS)
/**
 * @brief Seeds the complication readings from one of the config's seeds, each time slot placed against
 * the pinned clock.
 *
 * A reading's time is written against the time store, which a dev build pins, so a slot placed on the
 * pinned day reads the same on every run. The table is const, so the strip is copied before its times
 * go in. The mask takes every slot the face keeps, since a seeded store ignores the face's reconfigure
 * and a panel reads only its own slot.
 *
 * @param which The seed, by its place in the config's readings seeds.
 */
static void seed_readings(uint8_t which)
{
    static ReadingSlot s_slots[READINGS_FACE_SLOTS];
    const DevReadingStrip *seed = &s_dev_reading_strips[which];
    uint8_t count = seed->count < READINGS_FACE_SLOTS ? seed->count : READINGS_FACE_SLOTS;
    ReadingsSeed readings = {.slots = s_slots, .count = count, .icon_tint = seed->tint, .notes = seed->note};

    memcpy(s_slots, seed->slot, sizeof(s_slots));

    for (uint8_t index = 0; index < count; index++)
    {
        int minute = seed->at_minute[index];

        if (minute >= 0)
        {
            // whole days are counted from the pinned day's noon, which lands on the right date whatever
            // the clocks did in between, then the time is set on that date's wall clock. adding days of
            // seconds to the time itself would put it an hour out across a change of the clocks
            time_t noon = time_store_day_at(time_store_tm(), 12, 0) + seed->in_days[index] * SECONDS_PER_DAY;
            struct tm day = *localtime(&noon);
            s_slots[index].epoch = (int32_t)time_store_day_at(&day, minute / 60, minute % 60);
        }

        readings.icon_resource[index] = seed->icon[index];
    }

    readings_store_init((ReadingsConfig){.live = false, .mask = (uint16_t)((1u << READINGS_FACE_SLOTS) - 1u)}, &readings);
}
#endif

bool dev_config_seed(DevStore store)
{
    uint8_t which = shown()->store[store];

    if (which == DEV_NONE)
    {
        return false;
    }

    switch (store)
    {
#if defined(DEV_CONFIG_SEEDS_WEATHER)
        case DEV_STORE_WEATHER:
            seed_weather(which);
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_HEALTH)
        case DEV_STORE_HEALTH:
            seed_health(which);
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_SYSTEM)
        case DEV_STORE_SYSTEM:
        {
            const DevSystem *system = &s_dev_system[which];
            SystemSeed seed = system->seed;
            // the alarm is counted from the pinned clock the time store holds, so its time reads the same
            // on every run. a countdown a face works out from the real clock moves with the run instead
            const struct tm *pinned = time_store_tm();
            time_t pinned_at = time_store_day_at(pinned, pinned->tm_hour, pinned->tm_min);
            seed.next_alarm = system->alarm_in_min > 0 ? pinned_at + system->alarm_in_min * SECONDS_PER_MINUTE : 0;
            system_store_init((SystemConfig){.live = false, .vibe = NULL}, &seed);
            return true;
        }
#endif
#if defined(DEV_CONFIG_SEEDS_PHONE)
        case DEV_STORE_PHONE:
            phone_store_init((PhoneConfig){.live = false}, &s_dev_phone[which]);
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_MUSIC)
        case DEV_STORE_MUSIC:
            music_store_init((MusicConfig){.live = false}, &s_dev_music[which]);
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_STOCKS)
        case DEV_STORE_STOCKS:
            stock_store_init((StockConfig){.live = false, .poll_min = 0}, &(StockSeed){.strip = &s_dev_stocks[which]});
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_CRYPTO)
        case DEV_STORE_CRYPTO:
            crypto_store_init((CryptoConfig){.live = false, .poll_min = 0}, &(CryptoSeed){.strip = &s_dev_crypto[which]});
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_CALENDAR)
        case DEV_STORE_CALENDAR:
            seed_calendar(which);
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_READINGS)
        case DEV_STORE_READINGS:
            seed_readings(which);
            return true;
#endif
#if defined(DEV_CONFIG_SEEDS_LOCATION)
        case DEV_STORE_LOCATION:
            location_store_init((LocationConfig){.live = false}, &s_dev_location[which]);
            return true;
#endif
        default:
            return false;
    }
}

#if defined(DEV_CONFIG_WALK_VARIANTS)
/**
 * @brief Finds a panel walk's screen among its panels and their variants, or counts the screens.
 *
 * A watch that leaves panels out builds a shorter table, so the screens are counted from the table on
 * the watch rather than by the build. Each tap walks the table from the top, which is a few thousand
 * checks at most.
 *
 * @param screen The screen to find, or UINT16_MAX to count them all.
 * @param panel Filled in with the screen's panel when it is found, or NULL to only count.
 * @param variant Filled in with its variant the same way.
 * @return How many screens there are, when counting.
 */
static uint16_t walk_variants(uint16_t screen, const DevPanel **panel, const DevVariant **variant)
{
    uint16_t seen = 0;

    for (size_t row = 0; row < ARRAY_LENGTH(s_dev_panels); row++)
    {
        for (uint16_t index = 0; index < DEV_CONFIG_VARIANT_COUNT; index++)
        {
            if (s_dev_panels[row].skip & (1u << index))
            {
                continue;
            }

            if (seen == screen && panel)
            {
                *panel = &s_dev_panels[row];
                *variant = &s_dev_variants[index];
                return seen;
            }

            seen++;
        }
    }

    return seen;
}
#endif

uint16_t dev_config_walk_count(void)
{
#if defined(DEV_CONFIG_WALK_VARIANTS)
    return walk_variants(UINT16_MAX, NULL, NULL);
#elif defined(DEV_CONFIG_WALK_COUNT)
    return DEV_CONFIG_WALK_COUNT;
#else
    return 0;
#endif
}

void dev_config_walk_show(uint16_t step)
{
#if defined(DEV_CONFIG_WALK_VARIANTS)
    // the variants of one panel come back to back, so a panel that reads the real clock draws the same in each
    const DevPanel *panel = NULL;
    const DevVariant *variant = NULL;
    (void)walk_variants(step % dev_config_walk_count(), &panel, &variant);

    if (panel)
    {
        (void)apply_settings(&s_dev_variant_settings[variant->first], variant->count, NULL);
        dev_show_panel(panel->panel, panel->size);
#if defined(DEV_CONFIG_VARIANT_HOOK)
        if (variant->hooked)
        {
            dev_show_variant(variant->id, panel->panel, panel->size);
        }
#endif
    }
#elif defined(DEV_CONFIG_WALK_PANELS)
    const DevPanel *panel = &s_dev_panels[step % DEV_CONFIG_WALK_COUNT];
    dev_show_panel(panel->panel, panel->size);
#elif defined(DEV_CONFIG_WALK_STEPS)
    // the build gives every step every setting the walk touches and a layout once any step has one,
    // so a step draws the same screen whichever step came before it and the walk comes back round.
    // the value each is on changes fastest, so every step is shown at each value before the next step
    uint16_t screen = step % DEV_CONFIG_WALK_COUNT;
#if defined(DEV_CONFIG_EACH_COUNT)
    const DevStep *shown_step = &s_dev_steps[screen / DEV_CONFIG_EACH_COUNT];
    const DevSetting *each = &s_dev_each[screen % DEV_CONFIG_EACH_COUNT];
#else
    const DevStep *shown_step = &s_dev_steps[screen];
    const DevSetting *each = NULL;
#endif

    (void)apply_settings(&s_dev_step_settings[shown_step->first], shown_step->count, each);
    s_readings = shown_step->readings;

#if defined(DEV_CONFIG_WALK_LAYOUTS)
    if (shown_step->layout)
    {
        dev_show_layout(shown_step->layout);
    }
#endif
#else
    (void)step;
#endif
}

#endif
