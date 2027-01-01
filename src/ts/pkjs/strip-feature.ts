/**
 * A feature that reads one plugin kind and sends what the plugin gives to the watch as one packed strip,
 * the shape the stock, crypto, and calendar features share.
 *
 * The strip the watch holds is kept, so an update that moved nothing the watch shows wakes nothing, and
 * the driver forgets it on ready and on a watch ask, so the watch always gets a fresh answer. All of the
 * plugin code lives behind plugin-sources/index, so a face built without the kind's define reads null
 * there and carries none of it. Listed without the define, the feature logs why and does nothing.
 */
import { createDedupedSender } from './send-queue';
import { warnBuiltWithout } from './feature';
import type { Feature, FeatureContext, FeatureHooks } from './feature';
import type { ReadingControls } from '../plugin-sources/types';

/** What a strip feature needs about its kind. */
export interface StripKind<Reading> {
  /** The kind's plugin code from plugin-sources/index as the feature starts, or null for a face built without its define. */
  plugins(): { driver(context: FeatureContext, controls: ReadingControls<Reading>): FeatureHooks } | null;
  /** How the log names the kind, such as `Stocks`. */
  label: string;
  /** The feature's name as a face lists it, such as `stocks`. */
  name: string;
  /** The define that puts the plugin code in, such as `PLUGIN_STOCKS`. */
  define: string;
  /** What the face goes without, for the log, such as `reads no stocks`. */
  without: string;
  /** The message key the strip goes to the watch under. */
  key: string;
  /** Packs a reading for the watch, or null when there is nothing to send. */
  pack(reading: Reading): number[] | null;
}

/**
 * Makes a strip feature for one plugin kind.
 *
 * @param kind The kind's plugin code, its words for the log, the key its strip goes under, and its packer.
 * @return The feature a face lists in startPebbleApp.
 */
export function stripFeature<Reading>(kind: StripKind<Reading>): Feature {
  return (context) => {
    const { messageKeys, queueSend } = context;
    const plugins = kind.plugins();

    if (!plugins) {
      warnBuiltWithout(kind.label, kind.name, kind.define, kind.without);
      return {};
    }

    const sender = createDedupedSender(queueSend, kind.label);

    return plugins.driver(context, {
      send: (reading) => {
        const bytes = kind.pack(reading);

        if (bytes) {
          sender.push({ [messageKeys[kind.key]]: bytes });
        }
      },
      forget: () => sender.forget(),
    });
  };
}
