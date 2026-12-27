/**
 * The phone side of the Pebble app's complication readings: it follows the wearer's picks, subscribes
 * to the plugins behind them, and sends the watch the strip and the icons its readings store holds.
 *
 * The picks are the built-in Preferences plugin's `preferences/complications` source, one instance a
 * filled slot with the slot's position, `"0"` to `"4"`, as its id. Each names a category, an item, which
 * instance of it, and which of its properties to show. The empty slots are left out.
 *
 * The watch says which slots it shows with `READINGS_REQUEST`, as a mask, bit 0 for the first, beside
 * the size it draws an icon at. The phone sends icons at that size, held to the largest the face's
 * phone code says it draws, so one face built for two watches gets each its own size. Every ask has
 * the phone send everything again, since the watch holds nothing after a launch. Picks
 * outside the mask are never subscribed to, so the wearer is never asked for a permission a panel the
 * face does not show would need. A phone that has never heard a mask, as after an install, subscribes
 * to nothing until the watch asks: dashes on a first launch can be put right, and a permission prompt
 * cannot be taken back.
 *
 * Picks from one source share one subscription, which lists every property they name and asks for as
 * many instances as the furthest pick needs. Its state stays in memory, so it never writes over the
 * state a face's own weather or calendar subscription saves for its settings page.
 */

import type { FeatureContext, FeatureHooks } from '../pkjs/feature';
import type { PackableReading, ReadingsAsk } from '../pkjs/wire';
import wire, { WIRE_CAPS } from '../pkjs/wire';
import type { ImageReading } from '../plugin-shapes/shapes';
import { fitsSize, icon, image, instancesOf, numeric, propertiesOf, textShape } from '../plugin-shapes/shapes';
import { SOURCE_LIMIT_MAX } from '../plugin-app/source-limit';
import { charSet, fitReadingText, readingOf } from './reading-text';
import kindsComponent from './kinds-component';
import noteComponent from './note-component';
import { pluginSourcePage } from './page';
import type { PluginSourceTexts } from './page';
import { PICKS_STANDARD } from './standard';
import { createSourceSubscription, NO_PLUGIN } from './subscription';
import type { ImageSize, ReadingsPlugins, SourceEnvelope, SourceSubscription } from './types';
import { readWantedMask, saveWantedMask, wantedKey } from './wanted';

/** The source the wearer's picks come from. */
export const PICKS_CATEGORY = 'preferences';
/** The item inside it. */
export const PICKS_ITEM = 'complications';

/**
 * How long the strip waits for a source to answer after it starts, in milliseconds.
 *
 * Without the wait, a restart of the phone code would send a strip of dashes over good readings as the
 * picks land before their sources answer, and every panel would blink to dashes and lose its icon. A
 * permission prompt can keep a source silent for 10 seconds, so the wait is capped well short of that.
 */
export const HOLD_MS = 2000;

/**
 * How long after a strip that failed all its tries the driver sends everything again, in milliseconds.
 *
 * A pick that rarely changes, such as a place name, would otherwise sit on dashes until the watch next
 * asks. It tries once, so a phone that cannot reach the watch at all does not keep waking it.
 */
export const RESEND_MS = 10000;

// the properties each pick carries
const PICK_PROPERTIES = ['category', 'item', 'index', 'property'];

// the codes that say nothing serves a source, from the plugin list or from the phone ending it
const NOTHING_SERVES = [NO_PLUGIN, 'PLUGIN_UNAVAILABLE'];

/** One slot's icon as the feature sends it. */
export interface ReadingIcon {
  bitmap: ImageReading;
  /** True for a glyph to tint to the panel, false for a colour image drawn as it is. */
  tint: boolean;
}

/** What the readings feature hands its driver. */
export interface ReadingsControls {
  /**
   * Packs and sends the strip through the feature's deduped sender. A strip that fails all its tries
   * has to forget every icon sender too, since the watch drops an icon whose slot it never saw filled,
   * while the icon's own send may have landed and been counted as held, and then call `resend`.
   *
   * @param slots The five slots.
   * @param resend Has the driver build and send everything again a little later, once.
   */
  sendStrip(slots: PackableReading[], resend: () => void): void;
  /** Sends a slot's icon, or the clear for none, through that slot's art sender. */
  sendIcon(slot: number, icon: ReadingIcon | null): void;
  /** Forgets the icon the watch held for a slot, since the watch dropped it itself. */
  dropIcon(slot: number): void;
  /** Forgets everything the watch holds, so the strip and every icon go next time even when they match. */
  forget(): void;
  /**
   * The largest size the face draws icons at, or undefined for a face with no `READINGS_ICON`. Icons
   * go at the size the watch asks for, held to this, or at this when the watch says none.
   */
  iconSize?: ImageSize;
  /** The characters the label and name fonts hold, written like a font's `characterRegex`, or undefined for printable ASCII. */
  labelChars?: string;
  /** The characters the value and unit fonts hold, written the same way. */
  valueChars?: string;
  /** Whether text is uppercased before it is fitted. */
  uppercase: boolean;
}

/** The icon size an ask says, or null for one that names none. */
function askedSize(ask: ReadingsAsk): ImageSize | null {
  return ask.width > 0 && ask.height > 0 ? { w: ask.width, h: ask.height } : null;
}

/** One complication slot's pick: which instance of which source, and which of its properties. */
export interface ComplicationPick {
  category: string;
  item: string;
  index: number;
  property: string;
}

/** What one source's subscription asks for. */
interface GroupRequest {
  category: string;
  item: string;
  properties: string[];
  limit: number;
}

/** One running subscription, shared by every masked pick from its source. */
interface Group {
  /** What it asked for, so a change to the picks can tell whether it has to start again. */
  request: string;
  subscription: SourceSubscription;
  /** Whether it has sent an update or an error since it started. */
  answered: boolean;
  /** The update of the group it took over from, read until its own first one lands. */
  fallback: SourceEnvelope | null;
}

/** The readings page hook's notes. */
export const READINGS_TEXTS: PluginSourceTexts = {
  noPlugin: "Complications come from the Preferences plugin built into the Pebble app. Update the Pebble app, or if Preferences is disabled, open it from the plugins in the Pebble app's Apps list and tap Enable.",
  empty: 'No complications are picked in the Pebble app. Pick them under Settings, Plugins, Complications.',
  source: 'Your watch shows the readings picked under Settings, Plugins, Complications in the Pebble app.',
};

/** A slot showing nothing, which the watch draws as a dash. */
function emptySlot(kind: number = WIRE_CAPS.READINGS_KIND_EMPTY): PackableReading {
  return { kind, name: '', label: '', value: '', unit: '', gauge: null, epoch: 0 };
}

/** A property's key as a wearer reads it, `battery_level` as `battery level`. */
function readable(key: string): string {
  return key.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
}

/**
 * Whether a slot holds something to show, decided as `readings_slot_shows` decides it on the watch, so
 * an icon only goes where the watch keeps one.
 */
function hasReading(slot: PackableReading): boolean {
  if (slot.kind === WIRE_CAPS.READINGS_KIND_TIMESTAMP) {
    return slot.epoch > 0;
  }

  const shown = [WIRE_CAPS.READINGS_KIND_TEXT, WIRE_CAPS.READINGS_KIND_NUMBER, WIRE_CAPS.READINGS_KIND_BOOLEAN] as number[];

  return shown.includes(slot.kind) && slot.value !== '';
}

/**
 * Reads the picks out of an update, five of them by `instanceId`. An instance with an id outside 0 to
 * 4, or with a part missing, is an empty slot, so one bad pick costs only its own slot.
 *
 * @param envelope The picks' update.
 * @return The pick for each slot, or null for an empty one.
 */
export function picksOf(envelope: SourceEnvelope | null): (ComplicationPick | null)[] {
  const picks: (ComplicationPick | null)[] = new Array(WIRE_CAPS.READINGS_SLOTS_MAX).fill(null);

  for (const instance of instancesOf(envelope)) {
    const slot = Number(instance.instanceId);
    const properties = propertiesOf(instance);

    if (!Number.isInteger(slot) || slot < 0 || slot >= picks.length || !properties) {
      continue;
    }

    const category = textShape(properties.category, 'shortText');
    const item = textShape(properties.item, 'shortText');
    const property = textShape(properties.property, 'shortText');
    const index = numeric(properties.index)?.value;

    if (category && item && property && index !== undefined && Number.isInteger(index) && index >= 0) {
      picks[slot] = { category, item, index, property };
    }
  }

  return picks;
}

/**
 * Makes the driver for the readings feature.
 *
 * @param context What the app shares, of which the driver reads the message keys.
 * @param controls How the feature sends the strip and the icons, and the face's fonts and icon size.
 * @return The hooks the app calls.
 */
export function createReadingsDriver(context: FeatureContext, controls: ReadingsControls): FeatureHooks {
  const { messageKeys } = context;
  const maskKey = wantedKey(PICKS_CATEGORY, PICKS_ITEM);

  // the face's sets are compiled here once, and a set that does not compile is named in the log
  const warnBad = (pattern: string) => console.warn(`Readings: the character set ${pattern} does not compile as a pattern, so printable ASCII stands in for it`);
  const labelChars = charSet(controls.labelChars, warnBad);
  const valueChars = charSet(controls.valueChars, warnBad);

  // the whole ask is kept, so a restart of the phone code knows the icon size as well as the slots
  const kept = wire.readReadingsAsk(readWantedMask(maskKey));
  let mask = kept ? kept.mask : 0;
  let asked: ImageSize | null = kept ? askedSize(kept) : null;
  let picks: (ComplicationPick | null)[] = picksOf(null);
  const groups = new Map<string, Group>();

  // while the picks or a source have not answered since they started, the strip waits, up to HOLD_MS
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let holdOver = true;
  let picksAnswered = false;

  // a source that fails as it starts answers inside follow, while the groups are only partly in
  // place, so the strip waits for follow to finish rather than going out with a slot missing
  let following = false;

  // the one send again after a strip that failed, and whether the build on show is that send again
  let resendTimer: ReturnType<typeof setTimeout> | null = null;
  let resending = false;

  /** Sends everything again a little later, once for each strip that went out on its own. */
  function resendOnce(): void {
    if (resending || resendTimer) {
      return;
    }

    resendTimer = setTimeout(() => {
      resendTimer = null;
      resending = true;
      build();
      resending = false;
    }, RESEND_MS);
  }

  const picksSubscription = createSourceSubscription({
    category: PICKS_CATEGORY,
    item: PICKS_ITEM,
    properties: PICK_PROPERTIES,
    onUpdate(envelope) {
      picksAnswered = true;
      picks = picksOf(envelope);
      follow();
      build();
    },
    onError() {
      // nothing serving the picks stops every source, since none of them can be placed
      picksAnswered = true;
      follow();
      build();
    },
  });

  /** Starts the picks' subscription afresh, with the strip waiting on its first answer. */
  function startPicks(): void {
    picksAnswered = false;
    picksSubscription.start();
    startHold();
  }

  /** Whether nothing on the phone serves the picks, which is what an old Pebble app or a turned off Preferences plugin looks like. */
  function picksUnserved(): boolean {
    return NOTHING_SERVES.includes(picksSubscription.state().lastError || '');
  }

  /** Whether the watch shows a slot. */
  function shows(slot: number): boolean {
    return (mask & (1 << slot)) !== 0;
  }

  /** The groups the masked picks call for, by source, each with what it asks for. */
  function wantedGroups(): Map<string, GroupRequest> {
    const wanted = new Map<string, GroupRequest>();

    if (mask === 0 || picksUnserved()) {
      return wanted;
    }

    picks.forEach((pick, slot) => {
      if (!pick || !shows(slot)) {
        return;
      }

      const key = `${pick.category}/${pick.item}`;
      // the instance's name is always asked for, for the name line, since a plugin may honour the list
      const group = wanted.get(key) || { category: pick.category, item: pick.item, properties: ['name'], limit: 1 };

      if (!group.properties.includes(pick.property)) {
        group.properties.push(pick.property);
      }

      group.limit = Math.min(SOURCE_LIMIT_MAX, Math.max(group.limit, pick.index + 1));
      wanted.set(key, group);
    });

    return wanted;
  }

  /** The size icons go at: the watch's own where it said one, held to the largest the face draws. */
  function iconSize(): ImageSize | undefined {
    const largest = controls.iconSize;

    if (!largest || !asked) {
      return largest;
    }

    return { w: Math.min(asked.w, largest.w), h: Math.min(asked.h, largest.h) };
  }

  /** A source's request with the icon size beside it, so a new size starts the subscription again. */
  function requestKey(request: GroupRequest): string {
    return JSON.stringify({ ...request, iconSize: iconSize() || null });
  }

  /** Starts the wait for sources that just started, so the strip does not go out ahead of them. */
  function startHold(): void {
    holdOver = false;

    if (holdTimer) {
      clearTimeout(holdTimer);
    }

    holdTimer = setTimeout(() => {
      holdTimer = null;
      holdOver = true;
      build();
    }, HOLD_MS);
  }

  /**
   * Brings the subscriptions in line with the masked picks. A source no pick needs stops, a new one
   * starts, and one whose request changed starts again, reading its old update until the new one
   * answers. One that is the same keeps running and keeps its update.
   */
  function follow(): void {
    following = true;

    try {
      followGroups();
    } finally {
      following = false;
    }
  }

  /** The body of follow, run with the strip held. */
  function followGroups(): void {
    const wanted = wantedGroups();
    const fallbacks = new Map<string, SourceEnvelope | null>();
    let started = false;

    groups.forEach((group, key) => {
      const want = wanted.get(key);

      if (!want || group.request !== requestKey(want)) {
        // a group starting again with a changed request reads its old update until its new one
        // answers. it is read before the stop, which lets the update go
        if (want) {
          fallbacks.set(key, group.subscription.latest() || group.fallback);
        }

        group.subscription.stop();
        groups.delete(key);
      }
    });

    wanted.forEach((request, key) => {
      if (groups.has(key)) {
        return;
      }

      const group: Group = {
        request: requestKey(request),
        answered: false,
        fallback: fallbacks.get(key) || null,
        subscription: createSourceSubscription({
          category: request.category,
          item: request.item,
          properties: request.properties,
          limit: request.limit,
          iconPixelSize: iconSize(),
          saveState: false,
          onUpdate() {
            group.answered = true;
            group.fallback = null;
            build();
          },
          onError() {
            group.answered = true;
            build();
          },
        }),
      };

      groups.set(key, group);
      group.subscription.start();
      started = true;
    });

    if (started) {
      startHold();
    }
  }

  /** What a masked slot with a pick shows. */
  function slotFor(pick: ComplicationPick): PackableReading {
    const group = groups.get(`${pick.category}/${pick.item}`);

    if (!group) {
      return emptySlot();
    }

    const lastError = group.subscription.state().lastError || '';

    // a permission taken away while it ran leaves its last update behind, so the error comes first
    if (lastError === 'PERMISSION_DENIED') {
      return emptySlot(WIRE_CAPS.READINGS_KIND_WAITING);
    }

    if (NOTHING_SERVES.includes(lastError) || pick.index >= SOURCE_LIMIT_MAX) {
      return emptySlot(WIRE_CAPS.READINGS_KIND_UNAVAILABLE);
    }

    const instance = instancesOf(group.subscription.latest() || group.fallback)[pick.index];
    const properties = propertiesOf(instance);

    if (!properties) {
      return emptySlot();
    }

    const reading = readingOf(properties[pick.property], { valueChars, uppercase: controls.uppercase });

    return {
      ...reading,
      name: fitReadingText(textShape(properties.name, 'shortText') || '', labelChars, WIRE_CAPS.READINGS_NAME_MAX, controls.uppercase),
      label: fitReadingText(readable(pick.property), labelChars, WIRE_CAPS.READINGS_LABEL_MAX, controls.uppercase),
    };
  }

  /**
   * A slot's icon at the icon size, the glyph to tint before the colour image, or null for none. A
   * source still on the update kept from before a resize carries its icons at the old size, so one too
   * big for the new size answers undefined, and the watch keeps the icon it holds until the source
   * answers at the new size.
   */
  function iconFor(pick: ComplicationPick, size: ImageSize): ReadingIcon | null | undefined {
    const group = groups.get(`${pick.category}/${pick.item}`);
    const latest = group ? group.subscription.latest() : null;
    const instance = group ? instancesOf(latest || group.fallback)[pick.index] : undefined;
    const property = propertiesOf(instance)?.[pick.property];
    const glyph = icon(property);
    const bitmap = glyph || image(property);

    if (!bitmap) {
      return null;
    }

    if (!fitsSize(bitmap, size, WIRE_CAPS.READINGS_ICON_SIDE_MAX)) {
      return !latest && group && group.fallback ? undefined : null;
    }

    return { bitmap, tint: Boolean(glyph) };
  }

  /**
   * Sends the strip, then each masked slot's icon. It waits while a source that just started has not
   * answered, until the wait runs out.
   */
  function build(): void {
    if (mask === 0 || following) {
      return;
    }

    const waiting = !picksAnswered || [...groups.values()].some((group) => !group.answered);

    if (waiting && !holdOver) {
      return;
    }

    // with nothing serving the picks, every shown slot says so, picked or not, since none can be read
    const unserved = picksUnserved();
    const slots = picks.map((pick, slot) => {
      if (!shows(slot)) {
        return emptySlot();
      }

      if (unserved) {
        return emptySlot(WIRE_CAPS.READINGS_KIND_NO_PLUGIN);
      }

      return pick ? slotFor(pick) : emptySlot();
    });

    // a strip that is itself the send again gets no further one, so a watch out of reach is left be
    controls.sendStrip(slots, resending ? () => {} : resendOnce);

    const size = iconSize();

    if (!size) {
      return;
    }

    slots.forEach((reading, slot) => {
      const pick = picks[slot];

      // the watch keeps no icon beside a dash, and drops the one it had, so the phone forgets it too
      if (!shows(slot) || !pick || !hasReading(reading)) {
        controls.dropIcon(slot);
        return;
      }

      const slotIcon = iconFor(pick, size);

      if (slotIcon !== undefined) {
        controls.sendIcon(slot, slotIcon);
      }
    });
  }

  /** Stops every subscription, the picks' own included. */
  function stopAll(): void {
    picksSubscription.stop();
    groups.forEach((group) => group.subscription.stop());
    groups.clear();
  }

  return {
    requests: ['READINGS_REQUEST'],

    ready() {
      controls.forget();

      // a subscription lasts the phone code's session, so each ready starts the picks afresh. the
      // sources start again from the picks' first update
      if (mask !== 0) {
        groups.forEach((group) => group.subscription.stop());
        groups.clear();
        startPicks();
      }
    },

    message(payload) {
      const ask = wire.readReadingsAsk(payload[messageKeys.READINGS_REQUEST]);

      if (!ask) {
        return;
      }

      const size = askedSize(ask);

      if (ask.mask !== mask || JSON.stringify(size) !== JSON.stringify(asked)) {
        mask = ask.mask;
        asked = size;
        saveWantedMask(maskKey, ask.mask + ask.width * 0x100 + ask.height * 0x10000);
      }

      // the watch holds nothing after a launch, so every ask gets everything again
      controls.forget();

      if (mask === 0) {
        stopAll();
        return;
      }

      if (!picksSubscription.live()) {
        startPicks();
      }

      follow();
      build();
    },

    refresh(slow) {
      // a plugin sends on every change, so the slow tick only brings back a source the phone ended,
      // such as one waiting on a plugin to be turned back on
      if (slow) {
        picksSubscription.retryIfIdle();
        groups.forEach((group) => group.subscription.retryIfIdle());
      }
    },

    configOpened() {
      // a wearer opening the settings may be setting up a plugin right now
      picksSubscription.retrySoon();
      groups.forEach((group) => group.subscription.retrySoon());
    },

    // the notes say where the picks come from and what to do when nothing serves them. there is no
    // supported plugins panel, since its words send the wearer to Preferred Sources, which does not
    // decide complications
    page: (config) => pluginSourcePage(config, {
      category: PICKS_CATEGORY,
      item: PICKS_ITEM,
      rowKind: 'readings',
      plugins: picksSubscription.plugins(),
      messageKeys,
      state: picksSubscription.state(),
      standard: PICKS_STANDARD,
      texts: READINGS_TEXTS,
    }),

    components: [noteComponent, kindsComponent],
  };
}

/**
 * Everything the readings feature reads the picks and their plugins with, which plugin-sources/index
 * hands it on a face built with `PLUGIN_READINGS`.
 */
export const readingsPlugins: ReadingsPlugins = {
  driver: createReadingsDriver,
};

export default { createReadingsDriver, picksOf, HOLD_MS, RESEND_MS, PICKS_CATEGORY, PICKS_ITEM };
