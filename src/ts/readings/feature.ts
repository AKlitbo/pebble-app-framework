/**
 * The wearer's complication readings, as a feature a face opts into.
 *
 * The wearer picks up to five readings under Settings, Plugins, Complications in the Pebble app, from
 * any plugin there. The feature follows those picks, subscribes to the plugins behind them, and sends
 * the watch `READINGS_STRIP`, the five slots with their text, and each slot's icon as `READINGS_ICON`.
 * The watch asks with `READINGS_REQUEST`, holding the mask of the slots it shows and whether it may be
 * missing what the phone sent, which has everything go again.
 *
 * A face turns it on with `PLUGIN_READINGS` in its appinfo's defines and lists the feature in
 * startPebbleApp. The plain feature draws text only. `readings.with(options)` takes the icon size the
 * face draws at, which adds `READINGS_ICON`, and the characters its fonts hold. `pluginPanels: true`
 * lets the wearer build Plugin panels, each showing fields of any installed plugin or following one of
 * the complications, which gives the face READINGS_SLOTS_MAX slots and adds the panels' keys. All of the plugin code
 * lives behind plugin-sources/index, so a face built without the define reads null there and carries
 * none of it. Listed without the define, the feature logs why and does nothing.
 */
import { artSizeFrom, createArtSender } from '../pkjs/art-sender';
import type { ArtSender } from '../pkjs/art-sender';
import { warnBuiltWithout } from '../pkjs/feature';
import type { Feature, FeatureContext, FeatureHooks } from '../pkjs/feature';
import { createDedupedSender } from '../pkjs/send-queue';
import wire, { WIRE_CAPS } from '../pkjs/wire';
import { readingsPlugins } from '../plugin-sources/index';
import type { ReadingIcon } from '../plugin-sources/readings';
import type { ImageSize } from '../plugin-sources/types';

/** How a face's fonts and icons shape its readings. */
export interface ReadingsOptions {
  /**
   * The largest size the face draws an icon at, in pixels, such as `{ w: 14, h: 14 }`. Left out, the
   * face gets no icons. Icons go at the size the watch asks for, held to this.
   */
  iconSize?: ImageSize;
  /** The characters the label and name fonts hold, written like a font's `characterRegex`. Left out, printable ASCII. */
  labelChars?: string;
  /** The characters the value and unit fonts hold, written the same way. Left out, printable ASCII. */
  valueChars?: string;
  /** Whether text is uppercased before it is fitted to the fonts. On unless set to false. */
  uppercase?: boolean;
  /**
   * The character a number's digits are grouped by, in threes from four digits on, such as `'` for
   * 8'423 over OF 10'000. One character that is not a digit, a point, a comma, a sign, a %, or `|`. Left
   * out, no grouping.
   */
  digitGroup?: string;
  /**
   * Whether the wearer can build Plugin panels in the face's layout builder. The face then keeps
   * every slot the strip carries, shared by its panels' fields, and its page needs `pluginPanelRows()`.
   * Left out, the face shows the five complications in order.
   */
  pluginPanels?: boolean;
}

/** The readings feature, plus the form of it that takes the face's fonts and icon size. */
export interface ReadingsFeature extends Feature {
  /**
   * The readings feature for a face that draws icons, or whose fonts hold other than printable ASCII.
   *
   * An icon comes at the size given or smaller, each side held from 1 to 32 pixels. Its message holds
   * `5 + colours + ceil(w / 2) * h` bytes, 16 colours at most, so a 14 square takes 119 bytes and the 32
   * square cap 533. The watch's inbox has to hold that and about 8 bytes more for the message around it.
   *
   * @param options The icon size, the character sets, and whether to uppercase.
   * @return A feature to pass to startPebbleApp in place of the plain one.
   */
  with(options: ReadingsOptions): Feature;
}

/** The message key icons ride, which the icon form of the feature carries so paf build adds it. */
export const READINGS_ICON_KEYS = ['READINGS_ICON'];

/**
 * The keys Plugin panels ride: where each reading sits, the placed panels the watch keeps, and the
 * library the page saves. The panels only come back to the phone in the settings reply, so the
 * settings pair comes with them.
 */
export const READINGS_PANEL_KEYS = ['READINGS_PANELS', 'READINGS_PANELS_KEPT', 'READINGS_PANEL_LIBRARY', 'SETTINGS_REQUEST', 'SETTINGS_FRESH'];

/** Whether two icons draw the same, since a slot's icon is read afresh on every update. */
function sameIcon(a: ReadingIcon, b: ReadingIcon): boolean {
  return a.tint === b.tint && a.bitmap.width === b.bitmap.width && a.bitmap.height === b.bitmap.height &&
    a.bitmap.palette.join() === b.bitmap.palette.join() && a.bitmap.pixels.join() === b.bitmap.pixels.join();
}

/**
 * Starts the readings feature for a face.
 *
 * @param context What the app shares: the face's message keys and the send queue.
 * @param options The face's icon size, character sets, and uppercasing.
 * @return The hooks, or none for a face built without `PLUGIN_READINGS`.
 */
function startReadings(context: FeatureContext, options: ReadingsOptions): FeatureHooks {
  const { messageKeys, queueSend } = context;

  if (!readingsPlugins) {
    warnBuiltWithout('Readings', 'readings', 'PLUGIN_READINGS', 'reads no complications');
    return {};
  }

  const iconKey = options.iconSize ? messageKeys.READINGS_ICON : undefined;

  if (options.iconSize && iconKey === undefined) {
    console.warn('Readings: this face asks for icons but declares no READINGS_ICON message key, so it gets none');
  }

  // one sender a slot, so a slot whose icon is unchanged sends no bitmap while another's changes
  // a face with Plugin panels shares every slot the strip carries, so it needs a sender for each
  const slotCount = options.pluginPanels ? WIRE_CAPS.READINGS_SLOTS_MAX : WIRE_CAPS.READINGS_COMPLICATIONS;
  const iconSenders: ArtSender<ReadingIcon>[] = iconKey === undefined ? [] : Array.from({ length: slotCount }, (_unused, slot) =>
    createArtSender<ReadingIcon>(queueSend, iconKey, {
      pack: (icon) => wire.packReadingIcon(slot, icon ? icon.bitmap : null, icon ? icon.tint : false),
      label: `Readings icon ${slot + 1}`,
      same: sameIcon,
    }));

  const forgetIcons = () => iconSenders.forEach((sender) => sender.forget());

  // the driver's way to send everything again, from the strip last handed over
  let resend: () => void = () => {};

  // a strip that never lands leaves the watch dropping any icon whose slot it never saw filled, while
  // that icon's own send may have landed, so a failed strip has every icon go again, and has the driver
  // send the strip again rather than wait for the next update, which a reading that rarely changes
  // would not bring for hours
  const stripSender = createDedupedSender(queueSend, 'Readings', () => {
    forgetIcons();
    resend();
  });

  return readingsPlugins.driver(context, {
    sendStrip: (slots, resendAll) => {
      const bytes = wire.packReadingsStrip(slots);

      resend = resendAll;

      if (bytes) {
        stripSender.push({ [messageKeys.READINGS_STRIP]: bytes });
      }
    },
    sendIcon: (slot, icon) => iconSenders[slot]?.push(icon),
    dropIcon: (slot) => iconSenders[slot]?.forget(),
    forgetStrip: () => stripSender.forget(),
    forget: () => {
      stripSender.forget();
      forgetIcons();
    },
    iconSize: iconSenders.length > 0 ? options.iconSize : undefined,
    labelChars: options.labelChars,
    valueChars: options.valueChars,
    uppercase: options.uppercase !== false,
    digitGroup: options.digitGroup || '',
    pluginPanels: options.pluginPanels === true,
  });
}

/**
 * Whether a grouping character can group a number: one character, and none a number or its caption
 * already uses. A grouped 1.234 or 1,234 would read as another number, a sign or a % inside one would
 * read as arithmetic, and the caption's break character would split OF 10'000 GOAL in the wrong place.
 *
 * @param group The character, as the face gave it.
 * @return True for a character that groups.
 */
export function isDigitGroup(group: unknown): group is string {
  return typeof group === 'string' && [...group].length === 1 && !/[\d.,+%\-\u2212]/.test(group) &&
    group !== String.fromCharCode(WIRE_CAPS.READINGS_NOTE_BREAK);
}

/**
 * Starts the readings feature for a face, with text only.
 *
 * @param context What the app shares: the face's message keys and the send queue.
 * @return The hooks the app calls on ready, on a watch message, on each refresh tick, and around the
 *   settings page, or none for a face built without `PLUGIN_READINGS`.
 */
const readings = ((context) => startReadings(context, {})) as ReadingsFeature;

readings.with = (options) => {
  const given = options && typeof options === 'object' ? options : {};
  const iconSize = given.iconSize === undefined ? undefined : artSizeFrom(given.iconSize, WIRE_CAPS.READINGS_ICON_SIDE_MAX);

  // a size the face got wrong asks for no icons at all, rather than a picture a pixel across
  if (given.iconSize !== undefined && !iconSize) {
    console.warn(`Readings: with takes the icon size as { w, h }, each a number of pixels from 1 up, such as { w: 14, h: 14 }, and was given ${JSON.stringify(given.iconSize)}, so the face gets no icons`);
  }

  const digitGroup = given.digitGroup === undefined || given.digitGroup === '' || isDigitGroup(given.digitGroup) ? given.digitGroup : undefined;

  if (given.digitGroup !== digitGroup) {
    console.warn(`Readings: with takes digitGroup as one character that is not a digit, a point, or a comma, such as "'", and was given ${JSON.stringify(given.digitGroup)}, so numbers go ungrouped`);
  }

  const feature: Feature = (context) => startReadings(context, { ...given, iconSize: iconSize || undefined, digitGroup });
  const keys = [...(iconSize ? READINGS_ICON_KEYS : []), ...(given.pluginPanels === true ? READINGS_PANEL_KEYS : [])];

  if (keys.length > 0) {
    feature.messageKeys = keys;
  }

  return feature;
};

export default readings;
