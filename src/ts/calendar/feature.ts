/**
 * The calendar agenda, as a feature a face opts into.
 *
 * It reads the events from a Pebble app plugin serving `calendar/event`, such as the Pebble app's own
 * calendar or Calendar Enhanced + iCal for a feed, and sends the packed agenda to the watch as
 * `CALENDAR_STRIP`. An update with no events sends an empty agenda, so the watch clears what it had,
 * and a watch ask with `CALENDAR_REQUEST` resends the last update as of now. A face turns it on with
 * `PLUGIN_CALENDAR` in its appinfo's defines and lists the feature in startPebbleApp. All of the plugin
 * code lives behind plugin-sources/index, so a face built without the define reads null there and
 * carries none of it. Listed without the define, the feature logs why and does nothing.
 */
import wire from '../pkjs/wire';
import { stripFeature } from '../pkjs/strip-feature';
import { calendarPlugins } from '../plugin-sources/index';

/** The calendar feature, or one that does nothing for a face built without `PLUGIN_CALENDAR`. */
const calendar = stripFeature({
  plugins: () => calendarPlugins,
  label: 'Calendar',
  name: 'calendar',
  define: 'PLUGIN_CALENDAR',
  without: 'reads no events',
  key: 'CALENDAR_STRIP',
  pack: (events) => wire.packCalendarStrip(events),
});

export default calendar;
