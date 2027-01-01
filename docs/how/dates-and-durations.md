# Dates and Durations

On the 1st of January 2027, a week readout totalled against the calendar year says `53/52`. The day is in ISO week 53 of 2026, and 2027 itself has only 52 weeks. Small calendar readouts are full of edges like that, which only show on a few days a year, and the framework gets them right once so a face does not find them on someone's wrist in January. It covers the week number, the day of the year, the days left in it, a month grid, how far through the hour, day, week, or year it is, two-letter weekday labels, and a length of time such as a night's sleep or the wait until sunset.

The code lives in [`date.h`](../../src/c/core/clock/date.h) and [`date.c`](../../src/c/core/clock/date.c), [`duration.h`](../../src/c/core/clock/duration.h) and [`duration.c`](../../src/c/core/clock/duration.c), [`progress.h`](../../src/c/core/clock/progress.h) and [`progress.c`](../../src/c/core/clock/progress.c), [`clock_format.h`](../../src/c/core/clock/clock_format.h) and [`clock_format.c`](../../src/c/core/clock/clock_format.c), [`moment.h`](../../src/c/core/clock/moment.h) and [`moment.c`](../../src/c/core/clock/moment.c), and [`weekday.h`](../../src/c/core/clock/weekday.h) and [`weekday.c`](../../src/c/core/clock/weekday.c), all under `src/c/core/clock/`. The date functions take the fields of a `struct tm` one at a time, with the year written out in full, so a face passes `tm_year + 1900`, `tm_yday`, and `tm_wday` straight from its clock.

## Week Numbers

The week number is the ISO 8601 one. Weeks start on Monday, and week 1 is the week that holds the year's first Thursday. So the last few days of December can be in next year's week 1, and the first few days of January in last year's final week:

| Date | Weekday | ISO Week |
| :-- | :-- | :-- |
| 28 December 2026 | Monday | 53 of 2026 |
| 31 December 2026 | Thursday | 53 of 2026 |
| 1 January 2027 | Friday | 53 of 2026 |
| 4 January 2027 | Monday | 1 of 2027 |

**The Week and Its Total.** A readout such as `41/53` has to take its total from the year the week belongs to, which is not always the calendar year. `date_iso_week_year` gives that year, so the number and its total always agree:

```c
int year = t->tm_year + 1900;
int week = date_iso_week(year, t->tm_yday, t->tm_wday);
int total = date_iso_weeks_in_year(date_iso_week_year(year, t->tm_yday, t->tm_wday));

snprintf(out, n, "%d/%d", week, total);   // "53/53" on the 1st of January 2027
```

**Finding the Week.** `date_iso_week` moves to the Thursday of the same week, since that day decides which year the week belongs to, and counts sevens. An answer below 1 means the day belongs to last year's final week, and one past this year's total means it is already next year's week 1.

**52 or 53 Weeks.** A year has 53 ISO weeks when it ends on a Thursday or starts on one. The weekday of the 31st of December is one sum, counting the years and the leap days from a year 0 that ended on a Sunday:

```c
return (year + year / 4 - year / 100 + year / 400) % 7;   // 0 Sunday to 6 Saturday
```

2020, 2026, and 2032 have 53 weeks.

## Counting Days

`date_day_of_year` counts the 1st of January as day 1, one more than `tm_yday`, and `date_days_left_in_year` counts what is left after today, so the 31st of December reads 0. `date_weeks_left_in_year` is those days in whole weeks, rounded down, so the last seven days of December, the 25th to the 31st, read 0 as well. Leap years follow the full rule, so 1900 was not one and 2000 was.

**A Month Grid.** `date_days_in_month` gives a month's length, with February's leap day, and 0 for a month number that does not exist rather than reading past the end of its table. `date_first_wday` gives the weekday of the 1st by walking back from today's weekday, so a face needs nothing more than its clock to lay out the month:

```c
int days = date_days_in_month(t->tm_year + 1900, t->tm_mon);
int first = date_first_wday(t->tm_wday, t->tm_mday);   // 0 Sunday to 6 Saturday

// a grid with Monday in its first column leaves this many empty cells before the 1st
int lead = (first - 1 + 7) % 7;
```

## How Far Through

`progress_hour_pct`, `progress_day_pct`, `progress_week_pct`, and `progress_year_pct` give how far through its period the wall clock is, as a whole percent for a bar. Each takes the seconds too, so a bar on a face that ticks every second moves with it. Each rounds down and stops at 99, so the last second of the year reads 99 and a bar never reads full with time still to go. It reads 0 again once the next period starts.

```c
int pct = progress_year_pct(t->tm_year + 1900, t->tm_yday, t->tm_hour, t->tm_min, t->tm_sec);
```

**The Year.** February gets its leap day by the same rule as the day counts, so noon on the 2nd of July is 50% through 2026, and noon on the 1st of July, the same day of the year once the leap day is in, is 49% through 2024.

**The Day.** A day is 24 hours of wall clock, even on the day the clocks change. On the night they go forward an hour the bar jumps about 4% at once, and on the night they go back it drops about 4% and runs that hour again.

**The Week.** The week counts from whichever day the face says it starts on, 0 Sunday to 6 Saturday, so a face passes the wearer's choice. A day outside that wraps round, so 8 starts the week on Monday. `progress_week_day` gives the day of that week, counting its first day as day 1, so a Sunday in a week starting Monday is day 7:

```c
int first = 1;   // weeks start on Monday
int pct = progress_week_pct(t->tm_wday, first, t->tm_hour, t->tm_min, t->tm_sec);

snprintf(out, n, "%d%% DAY %d/7", pct, progress_week_day(t->tm_wday, first));   // "85% DAY 7/7" at midnight on Sunday
```

## Durations

Both formats take a count of minutes. A negative count reads as zero, so a countdown that has just passed never shows a stray minus sign. Both write with `snprintf`, so a buffer too small for the text gets it cut short rather than overrun.

**`duration_hm`.** A clock-style `H:MM`, for a total such as a night's sleep. The minutes always have two digits, so 425 minutes reads `7:05` rather than `7:5`. The hours are not capped, so 1500 minutes reads `25:00`.

**`duration_hm_compact`.** `Xh Ym`, for a countdown, and just the minutes once it is under an hour. 65 minutes reads `1h 5m` and 45 reads `45m`.

**`duration_reading`.** The same text as `duration_hm_compact` for a reading such as a night's sleep, where a negative count is the store's marker for no reading and writes `--` rather than `0m`. Its `tight` flag leaves the space out, so 431 minutes reads `7h11m` and fits five characters.

## Clock Times

`clock_format_hm` writes an hour and minute in a `ClockStyle`: `14:30` for 24 hour, `02:30` for 12 hour, and `2:30` for 12 hour without the leading zero. Midnight and noon both read `12` on a 12 hour clock. It returns `AM` or `PM` for the caller to draw beside the time, and `NULL` on a 24 hour clock. An hour or minute out of range is pulled back to 0, so the text never outgrows five characters. `clock_meridiem` gives the marker alone. The caller picks the style from its own settings, which on the watch is `readout_clock_style`.

`clock_format_minutes` writes minutes past midnight, such as a sunrise, as a 24 hour time, so 402 reads `06:42`. A negative count is a store's marker for no reading and writes `--`, and midnight reads `00:00`.

## How Far Off a Moment Is

`moment_kind` picks how a moment reads against now: `MOMENT_CLOCK` when it is under 24 hours away, before or after, `MOMENT_WEEKDAY` up to six calendar days away, and `MOMENT_DATE` past that. Breaking an epoch apart takes `localtime`, which the SDK owns on the watch, so the caller breaks both times apart into `MomentParts` and writes the text itself. On the watch that is `readout_reading` for a reading's time, as [Readouts](readouts.md#a-reading) covers.

The gap is measured on the wall clock, so across a night the clocks change it is out by an hour. That only moves where the clock time gives way to the weekday.

`date_days_between` counts the days from one date to another, each as a year and a day of the year, so a gap across New Year comes out right. `date_format_day_first` reads a strftime date format and says whether its day (`%d` or `%e`) comes before its month (`%b`, `%B`, `%h`, or `%m`).

## Weekday Names

`weekday_short` gives the two-letter name for a weekday, `SU` through `SA`, numbered from 0 for Sunday like `tm_wday`. The daily forecast from the phone numbers its days the same way, so a forecast strip and a calendar share one table. A number outside 0 to 6 gives an empty string rather than reading past the table. The names are English only.
