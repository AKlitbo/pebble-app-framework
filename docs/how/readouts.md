# Readouts

A readout is a ready-made line of text: the time, the date, the heart rate, the steps, the temperature, and so on. Each one reads its store, follows the setting the wearer picked for it, and writes the text into a buffer, with `--` or nothing at all when there is no reading yet. A face drops one into a slot and gets the formatting, the settings, and the no-data case without writing any of it, and every face that uses the same readout shows the same reading the same way.

They live in [`readouts.h`](../../src/c/pebble/ui/readouts.h) and [`readouts.c`](../../src/c/pebble/ui/readouts.c) under `src/c/pebble/ui/`.

## Using One

Most readouts have the shape `void readout_x(char *out, size_t n)`, the same as a text slot's function in [The Engine](engine.md), so a slot binds straight to one:

```c
out[i++] = (EngineSlot){.zone = &s_zones[ZONE_TIME], .text = readout_time};
out[i++] = (EngineSlot){.zone = &s_zones[ZONE_DATE], .text = readout_date};
out[i++] = (EngineSlot){.zone = &s_zones[ZONE_HR],   .text = readout_hr};
```

A readout whose text can run wide takes a `tight` flag after the buffer, and `readout_distance` takes its unit as well. A face calls those from a text function of its own, as `readout_weather_wind(out, n, true)`. `readout_reading` takes the slot it reads.

They are plain functions, so a face can call one from its own drawing code too. A face that draws a heart beside the heart rate calls `readout_hr` into its own buffer and measures that string to place the icon, so the icon sits against exactly the text the slot shows.

A readout holds no state and keeps no copy. It reads the store each time it is called, so it is always as fresh as the store, and the engine's check for an unchanged string keeps that cheap.

| Readout | Reads | Follows | With No Reading |
| :-- | :-- | :-- | :-- |
| `readout_time` | the time store | Time Format | always has a time |
| `readout_meridiem` | the time store | Time Format | empty on a 24 hour or .beats clock |
| `readout_date` | the time store | Date Format | always has a date |
| `readout_hr` | the health store | nothing | `--` |
| `readout_steps` | the health store | Steps Mode | `--` |
| `readout_distance` | the health store | the unit it is given | `--` |
| `readout_sleep`, `readout_active` | the health store | nothing | `--` |
| `readout_calories` | the health store | nothing | `--` |
| `readout_weather_temp` | the weather store | Temperature Unit | `--` |
| `readout_weather_feels_like`, `readout_weather_dew_point` | the weather store | Temperature Unit | `--` |
| `readout_weather_high_low` | the weather store | nothing | `--` |
| `readout_weather_cond` | the weather store | nothing | `--` |
| `readout_weather_humidity`, `readout_weather_rain_chance` | the weather store | nothing | `--` |
| `readout_weather_wind` | the weather store | Wind Unit | `--` |
| `readout_weather_uv`, `readout_weather_pressure` | the weather store | nothing | `--` |
| `readout_weather_sunrise`, `readout_weather_sunset` | the weather store | nothing | `--` |
| `readout_next_alarm` | the alarm service | nothing | `--` |
| `readout_week`, `readout_day_of_year` | the time store | nothing | always has a number |
| `readout_lat`, `readout_lon` | the location store | nothing | `--` |
| `readout_phone_battery` | the phone store | nothing | `--` |

## The Clock

`readout_time` follows the Time Format setting.

**System.** The watch's own 12 or 24 hour setting decides. The readout asks the watch each time it runs, so changing it in the watch's menu shows on the next repaint without a settings save.

**12 Hour and 24 Hour.** Both go through `clock_format_hm` in core, so the 12 hour clock reads `06:30` with its leading zero, and midnight and noon read `12`.

**12 Hour without the Leading Zero.** This reads `6:30`. `clock_format_hm` writes the hour without its zero, so it never needs the C library's `%l`, which the SDK's library is not guaranteed to carry.

**.beats.** The clock becomes a Swatch Internet Time reading such as `@672`, always three digits after the `@`. [.beats](beats.md) covers the math and the timer that redraws on each beat.

`readout_meridiem` writes `AM` or `PM` on either 12 hour choice, and on System when the watch is in 12 hour mode. On a 24 hour or .beats clock it writes an empty string, so a face can leave its AM/PM slot in place on every layout and the slot shows nothing when there is nothing to show.

**The Style for Other Times.** `readout_clock_style` turns the Time Format setting into a `ClockStyle` for `clock_format_hm`, so a panel writing another time, such as an alarm, matches the clock. System and .beats both follow the watch's own 12 or 24 hour setting, since a time other than now written as beats would read as an odd number.

## The Date

`readout_date` runs the Date Format setting through `strftime`, which turns a pattern such as `%a %d %b` into `Thu 18 Jun`, then upper-cases the result to `THU 18 JUN`. [Fonts](fonts.md) covers why capitals matter.

**A .beats Reading in the Date.** A format can carry the `{B}` token, which the readout fills with the current beat, as [.beats](beats.md#the-b-token) covers.

**Too Long for the Buffer.** When the date does not fit the buffer, `strftime` leaves whatever it managed with no ending, and the readout returns an empty string rather than reading past the end looking for one. In an engine slot that means a date longer than 23 characters shows as blank rather than cut short. The date formats on the framework's settings page are all well inside that.

## A Reading

`readout_reading` writes one of the Pebble app's complication readings from [the readings store](readings-store.md), by its slot, 0 for the first. It takes the slot as an argument, so it is not a slot readout.

- A time is written as short as it reads against now, and it returns `AM` or `PM` beside a 12 hour time.
  - Under 24 hours away, before or after, it is a clock time in the Time Format setting's style. A time of 6:40 tomorrow seen tonight reads `6:40`, not the weekday.
  - Further off and up to six days away, it is the weekday, `THU`.
  - A week or more away, it is the day and month, `24 DEC`. It follows the Date Format's order, so a format with the month first gives `DEC 24`.
  - An epoch of 0 or less is no time at all and writes `--`.
- Text, a number, and a yes or no write what the phone sent, and it returns the unit beside a number, such as `%`, or `NULL` when there is none.
- An empty slot, one waiting on a permission, one no plugin on the phone can read, an unavailable one, and a slot the face does not show write `--` and return `NULL`. A panel that says why reads the slot's kind from the store.

The weekday and month names come from `strftime`, like the date line, so the two are always in the same language. The date has no year, so a stamp from more than a year ago reads like this year's. [Dates and Durations](dates-and-durations.md#how-far-off-a-moment-is) covers how it picks.

## Health

**Heart Rate.** `readout_hr` writes the beats per minute, or `--`. It prints only a rate above 0, so a reading of 0 shows `--` as well.

**Steps.** `readout_steps` follows the Steps Mode setting. In steps mode it writes the count. In miles or kilometres mode it writes the distance walked to one decimal place with its unit, such as `2.4 KM` or `1.5 MI`. The conversion stays in whole numbers by counting tenths of a unit, so no floating point code is linked into the face.

A step count of -1 means there is no reading, and the readout writes `--` in every mode, since the distance alone reads 0 with no data (see [The Health Store](health-store.md#what-each-read-costs)).

**Distance.** `readout_distance` writes the same distance, such as `2.4 KM`, in the unit it is given rather than the one Steps Mode picks, so a face can offer miles and kilometres as two choices of its own. The step count decides the dashes here too.

**Sleep and Active Time.** `readout_sleep` writes last night's sleep and `readout_active` today's active minutes, as `7h 11m`, or `45m` under an hour. `duration_reading` in core writes both, and a reading of 0 writes `0m`, not the dashes.

**Calories.** `readout_calories` writes today's active calories as a bare number, such as `1834`.

## Weather

**Temperature.** `readout_weather_temp` writes the temperature with its unit letter, such as `23C` or `73F`. The weather store already holds it in the wearer's unit, so the readout only adds the letter. When the store has no temperature yet it writes `--`.

**A Face with No Unit Setting.** A face built with `PLUGIN_WEATHER` and no `WEATHER_TEMPERATURE_UNIT` key gets the number alone, such as `73`. The phone sends that face's plugin weather in the plugin's own unit, and a fetch, or a plugin with fixed units such as the built-in, in the unit the wearer picked in the Pebble app, as [Fetching the Weather](fetching-the-weather.md#units-and-values) covers. The watch never hears which unit that is. Every other face keeps its letter.

**Condition.** `readout_weather_cond` writes the condition's short label, such as `RAIN` or `PCLDY`. After dark the phone sends a night form such as `CLEAR_NIGHT`, which picks the night icon (see [Icons](icons.md)). The readout trims the `_NIGHT` off, so the text reads `CLEAR` by day or night. With no condition yet it writes `--`.

**Feels Like and Dew Point.** `readout_weather_feels_like` and `readout_weather_dew_point` write their temperatures the way `readout_weather_temp` does, letter and all, and the number alone on a face with no unit setting. `weather_temp_text` in [`weather_text.h`](../../src/c/core/weather/weather_text.h) writes all three.

**High and Low.** `readout_weather_high_low` writes today's pair as `23/12` with no unit letter, so a pair below zero such as `-3/-11` still fits a narrow slot. When either half is missing it writes `--`, rather than half a pair.

**Humidity, UV, and Rain Chance.** `readout_weather_humidity` writes `87%`, `readout_weather_uv` the bare index such as `7`, and `readout_weather_rain_chance` today's chance as `40%`. The UV index and the rain chance belong to today, so once the day they came with is over the store gives no reading and they write `--`.

**Wind.** `readout_weather_wind` writes the speed in the Wind Unit setting's unit, such as `12 km/h`, `8 mph`, `7 kts`, or `3 m/s`. A face with no wind unit row reads in km/h. `wind_format` in [`wind.h`](../../src/c/core/units/wind.h) does the converting and the writing.

**Pressure.** `readout_weather_pressure` writes the sea level pressure as `1013 hPa`.

**Sunrise and Sunset.** `readout_weather_sunrise` and `readout_weather_sunset` write the time as `06:42`. They are always 24 hour, whatever the Time Format, since `AM` or `PM` would not fit beside them in a narrow slot. `clock_format_minutes` in core writes them, and midnight reads `00:00` rather than the dashes.

**The UV Risk Band.** There is no UV readout, since faces put the band in different places, but every face gets the band from the same place. `uv_band` in [`uv_band.h`](../../src/c/core/weather/uv_band.h) turns the weather store's UV index into its WHO risk band: 0 to 2 low, 3 to 5 moderate, 6 and 7 high, 8 to 10 very high, and 11 or more extreme. `uv_band_short_name` gives its name in at most six letters, such as `V.HIGH` or `EXTRM`, for a slot with the number in front of it. With no reading the store gives -1, the band is `UV_BAND_NONE`, and the name is empty, so a face that writes the name after its dashes adds nothing:

```c
int uv = weather_store_uv();
if (uv < 0)
{
    snprintf(out, n, "--");
}
else
{
    snprintf(out, n, "%d %s", uv, uv_band_short_name(uv_band(uv)));
}
```

The band is an enum, so a face can also colour the reading by it. The font has to carry the space and the full stop the names use.

## Location

`readout_lat` and `readout_lon` write the latitude and longitude as the phone formatted them, or `--` when the watch has no location yet. The location store keeps them as text, so the readout copies them as they are.

## The Alarm and the Calendar

`readout_next_alarm` writes when the wearer's next alarm goes off, such as `07:30`, or `--` with none set or on a watch without the alarm API. Like the sunrise it is always 24 hour, so it fits five characters.

`readout_week` writes today's ISO week, which is `53` on the 1st of January 2027, and `readout_day_of_year` the day of the year from `1`. [Dates and Durations](dates-and-durations.md) covers the edges.

## A Narrow Slot

The readouts that can run past five characters take a `tight` flag. Set, it leaves the spaces out, and the pressure leaves its unit out, so each fits a slot about five characters wide in ordinary use.

| Readout | Full | Tight |
| :-- | :-- | :-- |
| `readout_weather_wind` | `12 km/h` | `12kmh` |
| `readout_weather_pressure` | `1013 hPa` | `1013` |
| `readout_sleep` | `7h 11m` | `7h11m` |
| `readout_active` | `1h 5m` | `1h5m` |
| `readout_distance` | `2.4 KM` | `2.4KM` |

A few still run to six: a high and low with two numbers below zero, such as `-3/-11`, a distance of 10 or more, such as `12.4KM`, a wind of 100 km/h or more, and a sleep of 10 hours or more. A face with less room cuts the text itself.

## The Phone's Battery

`readout_phone_battery` writes the phone's battery as a percent, such as `84%`, or `--` when the watch has no reading. It has none with the phone away, with no plugin on it serving the battery, and on a face built without the phone battery keys (see [The Phone and Music Stores](phone-and-music-stores.md)).
