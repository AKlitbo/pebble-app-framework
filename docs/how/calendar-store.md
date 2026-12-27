# The Calendar Store

The calendar store puts the wearer's next six events on the watch, each with its start, its end, whether it runs all day, a title, and a place. The events come from a Pebble app plugin serving `calendar/event`, such as the Pebble app's own calendar, which reads the calendars on the phone, or Calendar Enhanced + iCal for an iCal feed. The watch keeps the agenda, saves it to flash, and asks for it again on a schedule. A face starts the store, hands it a redraw function, and reads the events back.

The watch side lives in [`calendar_store.h`](../../src/c/pebble/io/stores/calendar_store.h) and [`calendar_store.c`](../../src/c/pebble/io/stores/calendar_store.c), and the strip is unpacked by [`calendar_wire.c`](../../src/c/core/wire/calendar_wire.c). The phone side is [`feature.ts`](../../src/ts/calendar/feature.ts) under `src/ts/calendar/`, with the plugin mapping in [`calendar.ts`](../../src/ts/plugin-sources/calendar.ts) and its driver in [`calendar-driver.ts`](../../src/ts/plugin-sources/calendar-driver.ts), both under `src/ts/plugin-sources/`. The polling deadlines, the tag byte on the saved copy, and the save that skips an unchanged agenda are shared with the other stores and covered in [How the Stores Work](stores.md).

## Setting It Up

On the watch, the face starts the store and subscribes its redraw:

```c
calendar_store_init((CalendarConfig){.live = true, .poll_min = 30, .persist_key = CALENDAR_KEY}, NULL);
calendar_store_subscribe(redraw);
```

`live`, `poll_min`, and `persist_key` mean the same as for every store, as [How the Stores Work](stores.md#the-shape-every-store-takes) covers, and a `CalendarSeed` pins a fixed agenda for screenshots. A store started with `live` false keeps that agenda, even one the face started live before.

On the phone, the face sets `PLUGIN_CALENDAR` in its appinfo's defines and lists `calendar` in the `features` it passes to `startPebbleApp` (see [The Phone Side](phone-side.md#features)). The define brings the `CALENDAR_STRIP` and `CALENDAR_REQUEST` message keys, and the build refuses either one without it, as [Pebble App Plugins](plugin-sources.md) covers. Listed without the define, the feature logs why and does nothing. The plugin needs the `Calendar` permission, which the manifest lists for a face with the define. A face marks the row the calendar's notes go under with `pluginSourceRows: 'calendar'`, as [The Settings Page](settings-page.md) covers.

## From the Plugin

The phone subscribes to `calendar/event` whenever its code runs.

**The Same Week.** A calendar plugin serves one instance per event. The phone reads its title and place, preferring the long text, and its start, end, and all-day flag. It also keeps the `description` an update carries, cleaned as `plainDescription` cleans a feed's, though the subscription asks for `CALENDAR_PROPERTIES`, which leaves it out, so the built-in sends none to a face. An event with no start is left off. A timed event with no end, or one that ends at or before its start, gets an hour, as an iCal event does. The events then go through the same window and sort as an iCal feed's, in [`window.ts`](../../src/ts/calendar/window.ts), so the agenda reads the same from either source.

**All-Day Events.** The watch reads an all-day time as the phone's local midnight, as the iCal reader sends it. The Pebble app's plugin sends UTC midnight instead, and Android and iOS disagree on the end. So the phone rounds every all-day start and end to the nearest local midnight, which puts each event on the day it means for a phone from UTC-12 to UTC+12. An all-day event whose end is missing, or rounds to its start, gets one day. Further east, as in New Zealand's summer, an all-day event reads a day late, since nothing in the plugin's data tells the two days apart.

**Updates and Asks.** The plugin sends on every change, and the phone sends each update as it comes, cut to the soonest six. An update with no events sends an empty agenda, since that is how the watch hears every event was deleted, and the settings page then shows a note saying the Pebble app may need permission to read the phone's calendars, or that those calendars may be switched off in its calendar settings. An error sends nothing, since the watch has no status line for the calendar, so the watch keeps its agenda and the settings page explains. A watch ask resends the last update as of now, so an event that ended since is left off. The Pebble app gives the next 10 events unless asked for more, so the subscription asks for 18, three times the agenda, as `CALENDAR_PLUGIN_LIMIT`. That keeps the agenda full when several short events end before the plugin's next update.

## Which Events Make the Strip

The phone puts plugin events through the same window and sort an iCal feed's go through, so the agenda reads the same whichever plugin serves it. A plugin app that reads an iCal feed itself, such as Calendar Enhanced + iCal, does so with `parseIcal` in `ts/calendar/ical.ts`, where [ical.js](https://github.com/kewisch/ical.js) reads the feed and handles the iCal rules. The rules below that name a feed are that reader's.

**The Window.** An event makes the list when it has not finished yet and it starts before the end of the sixth day after today, on the phone's clock. That is today and the next six days, so a two-letter weekday code never appears twice in the list. The last day runs to its midnight rather than to six days from the moment of the fetch, so an evening event on it is not dropped while a morning one is kept. A meeting already under way still counts, since it is judged by its end. `horizonFor` in `ts/calendar/window.ts` gives the window's last second. A plugin that lets the wearer pick how far ahead to look passes `{ days }`, today counted, so `{ days: 1 }` is today alone. `parseIcal(text, now, days)` takes the same count, so a rule's walk stops at the same day and a weekly event past the week still shows. A value that is not a whole number from 1 up gives the week, a count past 366 holds 366, and the face's own agenda always reads the week.

**Soonest First.** The phone sorts the events by start and sends the first six to the watch. An all-day event starts at midnight, so it leads its day.

**Lengths the Feed Leaves Out.** The phone gives a timed event with no end and no duration an hour, so a free and busy panel has a block to shade. An all-day event ends at the midnight after its last day, counted in calendar days rather than 24 hour steps, so it still ends at midnight on a day the clocks change.

**Cancelled Events.** Outlook keeps a cancelled meeting in the feed and marks it cancelled rather than taking it out. The phone leaves those off, and a single cancelled occurrence of a series leaves a gap on that day.

**Repeating Events.** The phone walks each repeating event from its first occurrence and keeps the ones inside the window. Days the feed excludes are skipped. An occurrence the feed moved or renamed is read from its own entry, with its own time and title, and it is judged by where it landed, so a meeting moved into this week from next month still shows. Moved occurrences are matched to their series by its ID. Left to itself, ical.js applies every moved occurrence in the calendar to every series, so one moved meeting would replace an occurrence in every other series that met at the same time. A moved occurrence whose series is not in the feed shows as a plain event.

**A Cap on the Walk.** Starting the walk near the window would be quicker, but ical.js loses the occurrence count on the way, so a rule that ran its three times last January would come back with three more this week. So the walk starts where the rule does and stops after 10,000 steps. A daily rule set up as long as 27 years ago still reaches this week. An hourly one set up more than about 14 months ago does not, and it is left off with a line in the phone's log rather than vanishing without a word.

**One Bad Event Costs Only Itself.** ical.js throws on a rule it cannot walk and on an event with no start. That event is skipped, and the rest of the calendar still shows.

**Time Zones.** A feed states a timed event in a named zone and defines that name in the feed itself, and ical.js matches the two. So Outlook's `Eastern Standard Time`, which is not a name the phone knows, needs no table. A zone the feed names but never defines has no answer, and its times are read on the phone's own clock.

## Notes and Marks

`parseIcal(text, now, days, options)` reads more than the agenda needs when asked, for a plugin that serves a feed's events on. The watch never sees any of it. With no options the events carry only what the agenda reads.

**Notes.** With `{ descriptions: true }` each event carries its `DESCRIPTION` as `description`, which `plainDescription` in `ts/calendar/description.ts` cleans close to the way the Pebble app's built-in Calendar plugin cleans a phone calendar's. It takes each HTML tag out with nothing in its place, so a `<br>` joins the lines either side of it, and keeps the line breaks the text already has. It cuts a text longer than 300 characters to 299 with `…` on the end. Unlike the built-in, it trims the ends. It takes out only tags that start with a letter, a `<` then a letter or a `/` and a letter, up to the next `>`, so a note such as `budget < 5k, target > 10k` keeps its words, and an HTML comment or a `<!DOCTYPE>` stays as written. And it counts and cuts by whole characters, so an emoji is never cut in half.

**More Events.** The reader keeps the soonest 64, more than any watchface shows. A plugin serving a longer list passes `{ maxEvents }`, a whole number from 1 up, and a count past `SOURCE_LIMIT_MAX`, 200, the most a plugin can be asked for, keeps 200. With a count given, the walk of each repeating event gathers up to 200 occurrences before the soonest are kept, so an occurrence moved later in the week never takes the place of a sooner one. A count that is not a whole number from 1 up keeps 64.

**Free, Tentative, and Declined.** With `{ marks: true }` an event marked `TRANSP:TRANSPARENT` carries `free`, and one marked `STATUS:TENTATIVE` carries `tentative`. Pass the wearer's own email addresses as `wearerAddresses` too, and an event that lists one of them as an `ATTENDEE` with `PARTSTAT=DECLINED` carries `declined`, and one with `PARTSTAT=TENTATIVE`, the wearer's Maybe, carries `tentative`. The addresses match whatever their case and the spaces at their ends, with or without `mailto:`. A feed can list the wearer under more than one of them. A `PARTSTAT=ACCEPTED` under any of them wins, so the event carries neither mark, and otherwise a decline wins over a Maybe. Each mark is set only when true, so an ordinary event carries none of them. An occurrence the feed moved or changed reads its own entry, so a series the wearer accepted can still have one declined occurrence. A moved occurrence whose own `ATTENDEE` lines leave the wearer out, or that has none, says nothing about the wearer's answer, so it keeps the wearer's answer to the series, a decline or a Maybe. Only an answer the wearer gave on the occurrence itself overrides the series. The series' own `STATUS:TENTATIVE` is not an answer, so it does not carry across.

## What Reaches the Watch

**Absolute Times.** Each event's start and end go as seconds since the epoch, so the watch works out "in 20 minutes" against its own clock between polls rather than showing a countdown frozen at the moment of the fetch. An end past 2038 is pinned to the largest the field holds, as [The Message Formats](message-formats.md#the-agenda) covers.

**Plain ASCII Text.** The phone flattens each title and place to the characters the watch fonts carry, as [The Message Formats](message-formats.md#text-on-the-way-over) covers. The title is cut to 24 characters and the place to 16. An event with no title goes over as `(no title)`.

**A Bad Strip Changes Nothing.** A count above six is pinned to six, and a message that runs short is refused whole, so the store keeps the agenda it had rather than half of a new one.

**When the Phone Sends.** Each plugin update and each watch ask sends an agenda, as [From the Plugin](#from-the-plugin) covers. The phone's slow refresh only brings back a subscription the phone ended, as [The Phone Side](phone-side.md#the-background-refresh) covers.

## On the Watch

**Reading It Back.** `calendar_store_strip` gives the whole agenda, and `calendar_store_event` gives one event or `NULL` past the filled count. The store keeps the agenda exactly as the phone sent it. An event that finishes between polls stays in the list until the next one arrives, so a panel that shows what is next skips anything already over:

```c
static const CalendarEvent *next_event(time_t now)
{
    const CalendarStrip *strip = calendar_store_strip();

    for (uint8_t index = 0; index < strip->count; index++)
    {
        if (strip->event[index].end > now)
        {
            return &strip->event[index];
        }
    }

    return NULL;
}
```

**Saved to Flash.** Six events do not fit in a single persist key, which holds 256 bytes, so the store saves the first four and the time they arrived. A relaunch shows those four straight away, and the first ask brings the full six back. A change that only touches the fifth or sixth event leaves the saved four the same, so it writes nothing. The restore gives every title and place a closing zero, so a damaged copy cannot send a panel past the end of the text. A failed write waits for the next agenda that differs, for the reason in [How the Stores Work](stores.md#skipping-unchanged-writes).

**After a Lost Connection.** When the phone comes back, a live store asks again only for an agenda at least its own interval old, or when it holds none, as [How the Stores Work](stores.md#polling-on-wall-clock-deadlines) covers. A drop keeps the agenda on show.

**How Old It Is.** `calendar_store_age_s` gives the seconds since the last agenda arrived, or -1 for none.
