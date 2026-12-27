/**
 * The plugin mode for a kind of data only a Pebble app plugin serves, such as now playing, the
 * phone's battery, or crypto, which plugin-sources/index hands its feature on a face built with the
 * kind's define.
 *
 * Such a kind has no other source and no choice on the page. It subscribes only while the watch shows
 * it, which the watch says with its ask: 1 when a face starts the store live, and 0 when it starts it
 * not live, such as for a layout with no panel that reads the kind. The phone keeps the last answer,
 * so a restart of the phone code subscribes again unless the watch last said it shows no such
 * panel. A phone that has never heard an answer, as after an install or an upgrade, subscribes at
 * ready rather than waiting on an ask that may run out of tries while the phone code starts. A store
 * started not live sends its 0 at every launch, so a watch that shows no such panel ends that
 * subscription a moment later. A plugin
 * sends on every change, so a subscription nobody reads would wake the watch for each one. While
 * subscribed it sends each update through the feature's own deduped sender, and answers the watch's
 * ask with the last update, or before the first one with the empty reading, or with nothing for a
 * kind that has none, so the watch keeps what it holds. When no plugin serves
 * the kind, or the phone ends the subscription, or the wearer has not allowed the permission, it
 * sends the reading for no plugin, or the kind's own reading for that error when it has one, so the
 * watch clears its panel and can say why. The page hook adds the notes
 * saying what is wrong, with no select to hang them on, and lists the kind in the supported plugins
 * panel.
 *
 * It lives here rather than in the features so a face built without the defines carries none of it.
 */

import { followPluginChoice } from './driver';
import { askWants, readWanted, saveWanted, wantedKey } from './wanted';
import { pluginSourcePage } from './page';
import type { PluginSourceTexts } from './page';
import type { StandardReadings } from './standard';
import { NO_PLUGIN } from './subscription';
import noteComponent from './note-component';
import panelComponent from './panel-component';
import kindsComponent from './kinds-component';
import type { ImageSize, ReadingControls, SourceEnvelope } from './types';
import type { FeatureContext, FeatureHooks } from '../pkjs/feature';

/**
 * The error codes that leave the watch with nothing it can trust. No plugin serves the kind, the
 * phone has ended the subscription, or the wearer has not allowed the permission. Each one sends the
 * reading for no plugin, which clears the watch's panel, and the page explains it.
 */
export const CLEARING_CODES: readonly string[] = [NO_PLUGIN, 'PLUGIN_UNAVAILABLE', 'PERMISSION_DENIED'];

export { wantedKey } from './wanted';

/** What a kind's mapping hands its driver. */
export interface ReadingMapping<Reading> {
  /** The category the subscription asks for, such as `music`. */
  category: string;
  /** The item inside it, such as `track`. */
  item: string;
  /** The properties the kind reads, which the phone takes as a hint. */
  properties: string[];
  /** The properties that carry images, asked for only when the face wants them at a size, such as `artwork`. */
  imageProperties?: string[];
  /** The watch's ask for the reading, such as `MUSIC_REQUEST`, by name. */
  requestKey: string;
  /**
   * Turns one update into the reading the watch takes. It gets the image size the face asked for, or
   * undefined when it asked for none.
   */
  fromUpdate(envelope: SourceEnvelope | null | undefined, imageSize?: ImageSize): Reading;
  /**
   * The reading for nothing to show yet, which the watch clears its panel to when it asks before the
   * first update. Left out, that ask sends nothing, so the watch keeps the reading it restored, which
   * suits a kind whose last reading is worth more than a blank panel, such as crypto's pairs.
   */
  empty?: Reading;
  /**
   * The reading for no plugin serving the kind, which the watch clears its panel to as well and can
   * tell apart from `empty`. It goes for a clearing error and for a plugin list with nothing serving
   * the kind. Left out, `empty` stands in, and a kind with neither sends nothing for them.
   */
  noPlugin?: Reading;
  /**
   * The reading for one clearing error, for a kind that tells the errors apart on the watch, such as
   * crypto's NO ACCESS for a permission the wearer has not allowed. Left out, or undefined for a code,
   * `noPlugin` stands in.
   */
  errorReading?(code: string): Reading | undefined;
  /**
   * Whether a reading holds nothing, for a kind whose plugin answers with nothing while the phone is
   * offline. Pebble's Stocks drops every ticker it could not fetch, so an offline phone answers with no
   * tickers at all. Set, an update holding nothing after one that held something is not sent, and the
   * watch keeps its last reading. The cost is that a wearer who empties the plugin's own list keeps
   * the old reading on the watch until the next launch, which is rarer than a phone losing its signal
   * and puts right on its own. Left out, every update goes.
   */
  holdsNothing?(reading: Reading): boolean;
  /**
   * Whether an update kept stands over a clearing error. Set, an error clears the panel only while no
   * update is kept, and an ask resends the reading the watch was last handed, for a kind whose last
   * quotes are worth more than a status. Left out, a clearing error clears the panel whatever is kept.
   */
  keepsOverErrors?: boolean;
  /**
   * The kind as a face's `pluginSourceRows` mark, its wording, and the plugin kinds store name it,
   * which is its name in the providers list, such as `crypto`. Left out, the category.
   */
  rowKind?: string;
  /** The readings a plugin has to declare for the face to read it. */
  standard: StandardReadings;
  /** The page hook's wording. */
  texts: PluginSourceTexts;
}

/**
 * Makes the driver for a kind only a plugin serves.
 *
 * @param mapping The item, the update reader, the empty reading, the watch's ask, and the wording.
 * @return The driver plugin-sources/index hands the feature.
 */
export function createReadingDriver<Reading>(mapping: ReadingMapping<Reading>): (context: FeatureContext, controls: ReadingControls<Reading>) => FeatureHooks {
  return ({ messageKeys }, controls) => {
    const { category, item } = mapping;
    const noPlugin = mapping.noPlugin === undefined ? mapping.empty : mapping.noPlugin;
    const key = wantedKey(category, item);
    const { imageSize } = controls;
    const properties = imageSize ? [...mapping.properties, ...(mapping.imageProperties || [])] : mapping.properties;

    /** Sends a reading, or nothing for a reading the kind leaves out. */
    function sendIf(reading: Reading | undefined): void {
      if (reading !== undefined) {
        controls.send(reading);
      }
    }

    /** The reading a clearing error sends, the kind's own for the code when it has one. */
    function clearedBy(code: string): Reading | undefined {
      const reading = mapping.errorReading ? mapping.errorReading(code) : undefined;

      return reading === undefined ? noPlugin : reading;
    }

    /** Turns an update into the reading, at the image size the face asked for. */
    function readingFrom(envelope: SourceEnvelope): Reading {
      return mapping.fromUpdate(envelope, imageSize);
    }

    let wanted = readWanted(key);

    // the reading the watch was last handed, and whether an update since the panel last cleared held
    // something, for a kind that holds an update with nothing after one that did
    let shown: Reading | null = null;
    let heldSomething = false;

    /** Forgets what the watch was handed, so the next update goes even when it holds nothing. */
    function letGo(): void {
      shown = null;
      heldSomething = false;
    }

    /** Sends an update's reading, unless it holds nothing after one that held something. */
    function sendUpdate(envelope: SourceEnvelope): void {
      const reading = readingFrom(envelope);
      const empty = mapping.holdsNothing ? mapping.holdsNothing(reading) : false;

      if (empty && heldSomething) {
        console.log(`Plugin ${category}/${item}: an update with nothing after one that held something, so the watch keeps its last reading`);
        return;
      }

      heldSomething = heldSomething || !empty;
      shown = reading;
      controls.send(reading);
    }

    // the kind has no other source, so the choice is whether the watch shows it, and there is no
    // fetch to shut out
    const choice = followPluginChoice({
      category,
      item,
      properties,
      iconPixelSize: imageSize,
      only: false,
      pickedIn: () => wanted,
      shutOut: () => {},
      // a choice that leaves the plugin ends the subscription, so the next one starts afresh
      onLeft: letGo,
      onUpdate: sendUpdate,
      onError(error) {
        if (!CLEARING_CODES.includes(error.code)) {
          return;
        }

        // with an update kept the reading on the watch still stands for such a kind
        if (mapping.keepsOverErrors && choice.subscription.latest() !== null) {
          return;
        }

        letGo();
        sendIf(clearedBy(error.code));
      },
    });

    const { subscription } = choice;

    /**
     * Sends what the watch should show now. The kept update stands only while no error since it has
     * cleared the panel, or whatever the error for a kind that keeps its update over errors, so a watch
     * that rebooted after the wearer took the permission away gets the reading for no plugin rather
     * than an old song. With nothing kept, a plugin list with nothing
     * serving the kind sends the reading for no plugin too, and anything else the empty reading, since
     * an update may still be on its way. A kind with no empty reading sends nothing then, so the watch
     * keeps what it restored until the update lands.
     */
    function sendLatest(): void {
      const latest = subscription.latest();
      const lastError = subscription.state().lastError || '';
      const cleared = CLEARING_CODES.includes(lastError) && !(mapping.keepsOverErrors && latest);

      if (latest && !cleared) {
        // a kind that held an update with nothing resends the one the watch was last handed
        controls.send(mapping.holdsNothing && shown !== null ? shown : readingFrom(latest));
      } else if (cleared) {
        sendIf(clearedBy(lastError));
      } else if (!choice.couldAnswer()) {
        sendIf(noPlugin);
      } else {
        sendIf(mapping.empty);
      }
    }

    return {
      requests: [mapping.requestKey],

      ready() {
        controls.forget();

        // a subscription lasts the JS session, so a watch that shows the kind gets it afresh on every
        // ready. starting ends the one before, so one stays running
        choice.follow({ restart: true });
      },

      message(payload) {
        const wants = askWants(payload[messageKeys[mapping.requestKey]]);

        if (wants === null) {
          return;
        }

        if (wants !== wanted) {
          wanted = wants;
          saveWanted(key, wanted);
        }

        // the watch asks after a reboot or when the phone comes back, holding nothing, so it gets an
        // answer even when the sender thinks the watch already has it. a watch that no longer shows
        // the kind gets nothing, and its subscription ends
        controls.forget();
        choice.follow();

        // a watch that stops showing the kind ends its subscription, so the one it starts when it
        // shows the kind again sends its first update, even an empty one, and never an old reading
        if (!wanted) {
          letGo();
          return;
        }

        sendLatest();
      },

      refresh(slow) {
        // a plugin sends on every change, so the slow tick only brings back a subscription the phone
        // ended, such as one waiting on plugins to be turned back on
        if (slow) {
          choice.follow({ retry: true });
        }
      },

      configOpened() {
        // a wearer opening the settings may be setting up a plugin right now, so the quick retry gets
        // its whole window again while the kind waits on one
        subscription.retrySoon();
      },

      page: (config) => pluginSourcePage(config, {
        category,
        rowKind: mapping.rowKind,
        item,
        plugins: subscription.plugins(),
        messageKeys,
        state: subscription.state(),
        standard: mapping.standard,
        texts: mapping.texts,
        panel: true,
      }),

      // the note, the supported plugins panel, and the plugin kinds row the page hook's rows are drawn with, which the app
      // registers only for a page holding them
      components: [noteComponent, panelComponent, kindsComponent],
    };
  };
}

export default { createReadingDriver, CLEARING_CODES, wantedKey };
