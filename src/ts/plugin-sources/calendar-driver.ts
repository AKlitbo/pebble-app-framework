/**
 * The calendar feature's driver, which plugin-sources/index hands the feature on a face built with
 * `PLUGIN_CALENDAR`.
 *
 * The events come only from a Pebble app plugin serving `calendar/event`, so the driver subscribes
 * whenever the phone code runs. Each update goes out through the feature's own sender, and a watch ask
 * resends the last one as of now. The page hook lists the calendar plugins in the supported plugins
 * panel and adds the notes for a plugin that cannot serve the events.
 *
 * The calendar store on the watch only ever asks, and never says it stopped showing the agenda, so
 * this driver keeps its own small set of hooks rather than the reading driver's ask and release. It
 * lives here rather than in the feature so a face built without the define carries none of it.
 */

import { followPluginChoice } from './driver';
import { pluginSourcePage } from './page';
import type { PluginSourceTexts } from './page';
import { CALENDAR_STANDARD } from './standard';
import noteComponent from './note-component';
import panelComponent from './panel-component';
import kindsComponent from './kinds-component';
import type { CalendarPlugins, SourceEnvelope } from './types';
import { WIRE_CAPS } from '../pkjs/wire';
import type { FeatureHooks } from '../pkjs/feature';
import type { CalendarEvent } from '../calendar/ical';

/**
 * How many events the subscription asks the calendar plugin for, three agendas' worth.
 *
 * The Pebble app gives the next 10 events unless asked for more. The driver drops each event that has
 * ended by the time it sends, and a watch ask resends the last update as of then, so a run of short
 * meetings ending before the plugin's next update can leave fewer than the agenda holds. Three times
 * the agenda keeps it full through a busy morning without asking for every event in the week.
 */
export const CALENDAR_PLUGIN_LIMIT = WIRE_CAPS.CALENDAR_SLOTS_MAX * 3;

/** What the calendar mapping hands its driver. */
export interface CalendarMapping {
  /** Turns one update into the events the agenda shows, as of the moment given in epoch seconds. */
  fromUpdate(envelope: SourceEnvelope | null | undefined, nowSeconds: number): CalendarEvent[];
  /** The properties the subscription asks for. */
  properties: string[];
  /** The page hook's wording. */
  texts: PluginSourceTexts;
}

/**
 * Makes the calendar's driver from its mapping.
 *
 * @param mapping The update reader, the properties, and the wording.
 * @return The driver plugin-sources/index hands the feature.
 */
export function createCalendarDriver(mapping: CalendarMapping): CalendarPlugins['driver'] {
  return ({ messageKeys }, controls): FeatureHooks => {
    /** Turns an update into the events the agenda shows as of now, so an event that ended since is left off. */
    function eventsFrom(envelope: SourceEnvelope): CalendarEvent[] {
      return mapping.fromUpdate(envelope, Math.floor(Date.now() / 1000));
    }

    // the kind has no other source, so the plugin is always the choice and there is no fetch to shut out
    const choice = followPluginChoice({
      category: 'calendar',
      item: 'event',
      properties: mapping.properties,
      limit: CALENDAR_PLUGIN_LIMIT,
      only: true,
      pickedIn: () => true,
      shutOut: () => {},
      // an empty list still goes, since that is how the watch hears every event was deleted
      onUpdate: (envelope) => controls.send(eventsFrom(envelope)),
      // an error sends nothing. the watch has no status line for the calendar, so it keeps its agenda
      // and the events age out by their own end times, and the settings page shows the saved error
    });

    const { subscription } = choice;

    return {
      requests: ['CALENDAR_REQUEST'],

      ready() {
        controls.forget();

        // a subscription costs nothing on the network and lasts the JS session, so it starts afresh on
        // every ready. starting ends the one before, so one stays running
        choice.follow({ restart: true });
      },

      message(payload) {
        if (!payload[messageKeys.CALENDAR_REQUEST]) {
          return;
        }

        controls.forget();
        choice.follow();

        // the plugin sends on every change, so an ask only resends the kept events as of now. before
        // the first update there is nothing to send
        const latest = subscription.latest();

        if (latest) {
          controls.send(eventsFrom(latest));
        }
      },

      refresh(slow) {
        // the plugin sends on every change, so the slow tick only brings back a subscription the phone
        // ended, such as one waiting on a plugin to be turned back on
        if (slow) {
          choice.follow({ retry: true });
        }
      },

      configOpened() {
        choice.opened();

        // a wearer opening the settings may be setting up a plugin right now, so the quick retry gets
        // its whole window again while the plugin waits on one
        subscription.retrySoon();
      },

      configSaved() {
        // a save starts a subscription the phone ended again, and the wearer may be setting up a
        // plugin right now, so the quick retry gets its whole window
        choice.follow({ retry: true });
        subscription.retrySoon();
      },

      // the note, the supported plugins panel, and the plugin kinds row the page hook's rows are drawn
      // with, which the app registers only for a page holding them
      components: [noteComponent, panelComponent, kindsComponent],

      page: (config) => pluginSourcePage(config, {
        category: 'calendar',
        item: 'event',
        plugins: subscription.plugins(),
        messageKeys,
        state: subscription.state(),
        standard: CALENDAR_STANDARD,
        texts: mapping.texts,
        panel: true,
      }),
    };
  };
}

export default { createCalendarDriver, CALENDAR_PLUGIN_LIMIT };
