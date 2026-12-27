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
import type { CalendarEvent } from './ical';
import wire from '../pkjs/wire';
import { createDedupedSender } from '../pkjs/send-queue';
import { warnBuiltWithout } from '../pkjs/feature';
import type { Feature } from '../pkjs/feature';
import { calendarPlugins } from '../plugin-sources/index';

/**
 * Starts the calendar feature for a face.
 *
 * @param context What the app shares: the face's message keys and the send queue.
 * @return The hooks the app calls on ready, on a watch message, on each refresh tick, and around the
 *   settings page, or none for a face built without `PLUGIN_CALENDAR`.
 */
const calendar: Feature = (context) => {
  const { messageKeys, queueSend } = context;

  if (!calendarPlugins) {
    warnBuiltWithout('Calendar', 'calendar', 'PLUGIN_CALENDAR', 'reads no events');
    return {};
  }

  // the strip the watch holds, so an update that moved nothing the watch shows wakes nothing. forgotten
  // on ready and on a watch ask, so the watch always gets a fresh answer
  const sender = createDedupedSender(queueSend, 'Calendar');

  return calendarPlugins.driver(context, {
    send: (events: CalendarEvent[]) => {
      const bytes = wire.packCalendarStrip(events);

      if (bytes) {
        sender.push({ [messageKeys.CALENDAR_STRIP]: bytes });
      }
    },
    forget: () => sender.forget(),
  });
};

export default calendar;
