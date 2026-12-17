/**
 * The calendar readers the phone can fetch through, by the name a face's providers list gives them.
 * The iCal link is the only one, since a calendar plugin's events come through plugin-sources/.
 *
 * The phone build writes its own copy of this file for a face whose appinfo lists its calendar
 * providers, the way it does for the weather's. ts/weather/providers/index.ts covers how. A face on the
 * plugin alone gets an empty table, so neither the iCal reader nor ical.js behind it reaches its bundle.
 */

import ical from '../ical';

/** A calendar reader: the one entry the feature calls on a downloaded feed. */
export interface CalendarProvider {
  parseIcal: typeof ical.parseIcal;
}

/** Each reader by its name. Empty on a face that takes its calendar from a plugin alone, which never fetches. */
export const providers: Record<string, CalendarProvider> = { ical };
