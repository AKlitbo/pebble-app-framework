/**
 * The phone side of the plugin readings: it follows the wearer's complication picks and Plugin panels,
 * subscribes to the plugins behind them, and sends the watch the strip and the icons its readings
 * store holds.
 *
 * A face without Plugin panels keeps one slot for each of the Pebble app's five complications, in
 * order. A face with them, `readings.with({ pluginPanels: true })`, keeps `READINGS_SLOTS_MAX` slots and
 * reads where each reading sits from `READINGS_PANELS`: a panel that follows a complication reads that
 * complication's pick into its slot, and a panel of plugin fields reads each field from the one plugin
 * it names, found in the library or the kept text the page saved.
 *
 * The picks are the built-in Preferences plugin's `preferences/complications` source, one instance a
 * filled slot with the slot's position, `"0"` to `"4"`, as its id. Each names a category, an item, which
 * instance of it, and which of its properties to show. The empty slots are left out.
 *
 * The watch says which slots it shows with `READINGS_REQUEST`, as a mask, bit 0 for the first, beside
 * the size it draws an icon at. The phone sends icons at that size, held to the largest the face's
 * phone code says it draws, so one face built for two watches gets each its own size. A fresh ask,
 * such as the first after a launch, has the phone send everything again. Any other ask comes from the
 * watch's layout changing, and the phone sends only what changed, since the watch keeps the readings
 * and icons of the slots still in the mask. Picks outside the mask are never subscribed to, so the
 * wearer is never asked for a permission a panel the face does not show would need. A phone that has
 * never heard a mask, as after an install, subscribes to nothing until the watch asks: dashes on a
 * first launch can be put right, and a permission prompt cannot be taken back.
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
import { byteLength, charSet, fitReadingText, readingOf } from './reading-text';
import { fieldGauge } from './field-gauge';
import type { FieldGauge } from '../readings/panel-records';
import kindsComponent from './kinds-component';
import noteComponent from './note-component';
import { pluginSourcePage } from './page';
import type { PluginSourceTexts } from './page';
import { PICKS_STANDARD } from './standard';
import { createSourceSubscription, NO_PLUGIN } from './subscription';
import type { ImageSize, PluginSummary, ReadingsPlugins, SourceEnvelope, SourceSubscription } from './types';
import { readWantedMask, saveWantedMask, wantedKey } from './wanted';
import { copiedInstances, saveCopy } from './plugin-copy';
import type { CopiedInstance } from './plugin-copy';
import { getConfig } from '../pkjs/settings-store';
import { readKeptPanels, readLibrary } from '../readings/panel-records';
import { PANEL_CATALOGUE_TYPE, PANEL_LIMITS, permissionNames } from '../readings/plugin-panels';
import type { PanelCatalogue } from '../readings/plugin-panels';
import panelCatalogueComponent from './panel-catalogue-component';
import { loadCopy } from './plugin-copy';
import type { PluginCopy } from './plugin-copy';
import { pageJson } from './escape';
import type { ClayConfigItem } from '../clay/types';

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
   * @param slots The slots, as many as the face keeps or up to the last one the watch shows.
   * @param resend Has the driver build and send everything again a little later, once.
   */
  sendStrip(slots: PackableReading[], resend: () => void): void;
  /** Sends a slot's icon, or the clear for none, through that slot's art sender. */
  sendIcon(slot: number, icon: ReadingIcon | null): void;
  /** Forgets the icon the watch held for a slot, since the watch dropped it itself. */
  dropIcon(slot: number): void;
  /** Forgets the strip the watch holds, so the next one goes even when it matches. */
  forgetStrip(): void;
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
  /** The character a number's digits are grouped by, or empty for none. */
  digitGroup?: string;
  /** Whether the face lets the wearer build Plugin panels, which gives it every slot the strip carries. */
  pluginPanels?: boolean;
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
  /** The plugin it reads from, or undefined for a complication's source, which the Pebble app routes. */
  plugin?: string;
  category: string;
  item: string;
  properties: string[];
  limit: number;
}

/**
 * What one slot reads: one of the five complications, by its place from 0, or one field of a Plugin
 * panel. `gauge` is the field's gauge choice, or undefined for the plugin's own bar with no word.
 */
export type SlotPlan =
  | { kind: 'complication'; which: number; ownName: string | null; named?: boolean; gauge?: FieldGauge }
  | { kind: 'field'; plugin: string; category: string; item: string; instance: string; property: string; ownName: string | null; gauge?: FieldGauge };

/** How long the editor's read of one plugin waits for its sources to answer, in milliseconds. */
export const READ_PLUGIN_MS = 3000;

/**
 * Where the phone keeps the last picks it read. The picks' subscription only runs while a shown panel
 * follows a complication, so the settings page reads this to name the wearer's picks before one does.
 */
export const PICKS_KEY = 'readings:picks';

/** The picks the phone last read, or five empty ones when none are saved or the saved value does not read. */
function loadPicks(): (ComplicationPick | null)[] {
  const picks: (ComplicationPick | null)[] = new Array(WIRE_CAPS.READINGS_COMPLICATIONS).fill(null);

  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PICKS_KEY) || 'null');

    if (Array.isArray(saved)) {
      saved.slice(0, picks.length).forEach((pick: Partial<ComplicationPick> | null, slot) => {
        if (pick && typeof pick.category === 'string' && typeof pick.item === 'string' && typeof pick.property === 'string' && Number.isInteger(pick.index)) {
          picks[slot] = { category: pick.category, item: pick.item, index: pick.index as number, property: pick.property };
        }
      });
    }
  } catch (error) {
    console.log('Readings: the saved picks do not read, so the settings page waits for the phone to read them');
  }

  return picks;
}

/** Keeps the picks for the next page, or logs when the phone's storage turns the write away. */
function savePicks(picks: (ComplicationPick | null)[]): void {
  try {
    localStorage.setItem(PICKS_KEY, JSON.stringify(picks));
  } catch (error) {
    console.log('Readings: the picks could not be kept, so the settings page names them only while the phone reads them');
  }
}

/** A word or phrase with each word starting in capitals, `battery level` as `Battery Level`. */
function titled(text: string): string {
  return text.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

/**
 * A pick as the settings page names it: what it is rather than what it reads now, its source's category
 * and its property made readable, such as Weather: Temperature.
 *
 * @param pick The pick.
 * @return Its name.
 */
export function pickName(pick: ComplicationPick): string {
  return `${titled(readable(pick.category))}: ${titled(readable(pick.property))}`;
}

/** One running subscription, shared by every masked pick from its source. */
interface Group {
  /** The plugin it reads from, or undefined for a complication's source. */
  plugin?: string;
  /** Its source, as `category/item`. */
  source: string;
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
  const picks: (ComplicationPick | null)[] = new Array(WIRE_CAPS.READINGS_COMPLICATIONS).fill(null);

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

/** The key a group goes by: the plugin and the source, or the source alone for a complication's. */
function groupKey(plugin: string | undefined, category: string, item: string): string {
  return plugin ? `${plugin}|${category}/${item}` : `${category}/${item}`;
}

/**
 * Works out what each slot reads on a face with Plugin panels, from the settings the page saved.
 *
 * `READINGS_PANELS` gives each placed panel its slots. A panel's fields come from the library entry
 * holding its watch number, or from the kept text when the library has none, such as after a restore.
 * A slot no placed panel reads stays empty.
 *
 * @param config The saved settings, by name.
 * @param count How many slots the face keeps.
 * @return What each slot reads, or null for none.
 */
export function slotPlans(config: Record<string, unknown>, count: number): (SlotPlan | null)[] {
  const plans: (SlotPlan | null)[] = new Array(count).fill(null);
  const places = wire.readReadingsPanels(config.READINGS_PANELS);
  const library = readLibrary(config.READINGS_PANEL_LIBRARY);
  const kept = readKeptPanels(config.READINGS_PANELS_KEPT);

  places.forEach((place, index) => {
    if (!place) {
      return;
    }

    const number = index + 1;
    const def = library.find((panel) => panel.number === number);
    const keptPanel = kept.find((panel) => panel.number === number);
    // a damaged library entry's own text is read only when it is text, so the panel shows an empty
    // header rather than every build throwing
    const savedText: unknown = def ? def.ownText : keptPanel ? keptPanel.ownText : '';
    const ownText = typeof savedText === 'string' ? savedText : '';
    const ownName = place.header === 'own' ? ownText : null;
    // a damaged library entry's gauges are read only when they are a list, so it draws the plugin's bar
    // rather than throwing
    const saved = def ? def.gauges : keptPanel ? keptPanel.gauges : undefined;
    const gauges: unknown[] = Array.isArray(saved) ? saved : [];
    const gaugeAt = (field: number): FieldGauge | undefined => {
      const gauge = gauges[field];

      return gauge && typeof gauge === 'object' ? (gauge as FieldGauge) : undefined;
    };

    if (place.complication > 0) {
      if (place.firstSlot < count) {
        plans[place.firstSlot] = { kind: 'complication', which: place.complication - 1, ownName, named: place.header === 'name', gauge: gaugeAt(0) };
      }

      return;
    }

    const from = def ? def.from : keptPanel ? keptPanel.from : undefined;
    const [category, item] = from ? from.source.split('/') : [];

    if (!from || !category || !item) {
      return;
    }

    for (let field = 0; field < place.fields && field < from.fields.length; field++) {
      const slot = place.firstSlot + field;

      if (slot < count) {
        // the header text sits in the first field's name, which the panel draws its header from
        plans[slot] = { kind: 'field', plugin: from.plugin.uuid.toLowerCase(), category, item, instance: from.instance.id, property: from.fields[field], ownName: field === 0 ? ownName : null, gauge: gaugeAt(field) };
      }
    }
  });

  return plans;
}

/** The most instances of one source the catalogue carries into the page. */
export const CATALOGUE_INSTANCES_MAX = 20;

/** The most bytes the copy takes in the catalogue, which rides the page's data address. */
export const CATALOGUE_COPY_BYTES_MAX = 64 * 1024;

/** The most bytes the plugins' declarations take in the catalogue, for the same reason. */
export const CATALOGUE_DECLARATIONS_BYTES_MAX = 32 * 1024;

/**
 * Cuts the copy to what the page can carry: a few instances of each source, and a total past which
 * whole sources are left out. The editor reads a plugin again when the wearer opens it, so anything
 * left out here comes back then. A Clay page past about 1 MB fails to open on the phone.
 *
 * @param copy The phone's copy.
 * @return The copy the catalogue carries.
 */
export function cappedCopy(copy: PluginCopy): PluginCopy {
  const capped: PluginCopy = {};
  let bytes = 0;

  for (const [uuid, plugin] of Object.entries(copy)) {
    if (!plugin || typeof plugin !== 'object') {
      continue;
    }

    const name = cutText(typeof plugin.name === 'string' ? plugin.name : '', PANEL_LIMITS.pluginName);
    const sources: PluginCopy[string]['sources'] = {};
    const saved = plugin.sources && typeof plugin.sources === 'object' ? plugin.sources : {};

    bytes += pageBytes(uuid) + pageBytes(name);

    for (const [source, instances] of Object.entries(saved)) {
      const kept = (Array.isArray(instances) ? instances : []).slice(0, CATALOGUE_INSTANCES_MAX);
      // measured as the page carries it, escaped, so text full of escaped characters or ones past
      // ASCII still keeps inside the cap
      const size = pageBytes(source) + pageBytes(kept);

      if (bytes + size > CATALOGUE_COPY_BYTES_MAX) {
        continue;
      }

      bytes += size;
      sources[source] = kept;
    }

    capped[uuid] = { name, sources };
  }

  return capped;
}

/** The bytes a value takes once escaped for the page, as UTF-8. */
function pageBytes(value: unknown): number {
  const text = pageJson(value);

  try {
    return byteLength(text);
  } catch (error) {
    // a lone surrogate a plugin sent cannot be measured exactly, so it counts at the most it can take
    return text.length * 3;
  }
}

/** A text cut to a number of UTF-8 bytes, on a character's edge. */
function cutText(text: string, max: number): string {
  let kept = '';
  let bytes = 0;

  for (const char of Array.from(text)) {
    let size: number;

    try {
      size = byteLength(char);
    } catch (error) {
      // a lone surrogate cannot be measured, so it counts as the three bytes it is written as
      size = 3;
    }

    if (bytes + size > max) {
      break;
    }

    kept += char;
    bytes += size;
  }

  return kept;
}

/** Finds an instance by its `instanceId`, or by its position for `#n`. */
function findInstance(envelope: SourceEnvelope | null, id: string): unknown {
  const instances = instancesOf(envelope);
  const position = /^#(\d+)$/.exec(id);

  if (position) {
    return instances[Number(position[1])];
  }

  return instances.find((instance) => instance.instanceId === id);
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
  const panels = controls.pluginPanels === true;
  const slotCount = panels ? WIRE_CAPS.READINGS_SLOTS_MAX : WIRE_CAPS.READINGS_COMPLICATIONS;

  // the face's sets are compiled here once, and a set that does not compile is named in the log
  const warnBad = (pattern: string) => console.warn(`Readings: the character set ${pattern} does not compile as a pattern, so printable ASCII stands in for it`);
  const labelChars = charSet(controls.labelChars, warnBad);
  const valueChars = charSet(controls.valueChars, warnBad);
  const digitGroup = controls.digitGroup || '';

  // the whole ask is kept, so a restart of the phone code knows the icon size as well as the slots
  const kept = wire.readReadingsAsk(readWantedMask(maskKey));
  let mask = kept ? kept.mask : 0;
  let asked: ImageSize | null = kept ? askedSize(kept) : null;
  let picks: (ComplicationPick | null)[] = picksOf(null);
  // the last picks read, kept past a stop and across a restart, which the settings page names
  let known: (ComplicationPick | null)[] = loadPicks();
  // page reads waiting on the picks' subscription's first answer
  let pickWaiters: (() => void)[] = [];

  /** Lets every page read waiting on the picks go on, once the picks' subscription has answered. */
  function releasePickWaiters(): void {
    const waiting = pickWaiters;

    pickWaiters = [];
    waiting.forEach((go) => go());
  }

  const groups = new Map<string, Group>();

  /** What each slot reads, from the saved settings on a face with Plugin panels. */
  function plansFrom(config: Record<string, unknown>): (SlotPlan | null)[] {
    if (!panels) {
      return Array.from({ length: slotCount }, (_unused, which) => ({ kind: 'complication', which, ownName: null }));
    }

    return slotPlans(config, slotCount);
  }

  let plans: (SlotPlan | null)[] = plansFrom(panels ? getConfig() : {});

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

  // the slots a save gave another reading, which go out blank at once until their source answers
  let changed = new Set<number>();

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
      // only the five complications come from the picks, written into the slots that follow them, so
      // an update never touches a slot a plugin field reads
      picks = picksOf(envelope);
      known = picks;
      savePicks(known);
      releasePickWaiters();
      follow();
      build();
    },
    onError() {
      // nothing serving the picks stops every complication's source, since none of them can be placed
      picksAnswered = true;
      releasePickWaiters();
      follow();
      build();
    },
  });

  /** Whether the watch shows a slot. */
  function shows(slot: number): boolean {
    return (mask & (1 << slot)) !== 0;
  }

  /** Whether some slot the watch shows follows a complication, which is all the picks are read for. */
  function needsPicks(): boolean {
    return plans.some((plan, slot) => plan !== null && plan.kind === 'complication' && shows(slot));
  }

  /** Starts the picks' subscription afresh, with the strip waiting on its first answer. */
  function startPicks(): void {
    picksAnswered = false;
    picksSubscription.start();
    startHold();
  }

  /** Starts the picks when a shown slot follows a complication, and stops them when none does. */
  function followPicks(): void {
    if (mask !== 0 && needsPicks()) {
      if (!picksSubscription.live()) {
        startPicks();
      }

      return;
    }

    stopPicks();
  }

  /**
   * Stops the picks' subscription, and the picks go with it, so a complication panel shown again waits
   * for the picks as they are then rather than subscribing to one the wearer may have changed since.
   */
  function stopPicks(): void {
    picksSubscription.stop();
    picksAnswered = false;
    picks = picksOf(null);
  }

  /** Whether nothing on the phone serves the picks, which is what a disabled Preferences plugin looks like. */
  function picksUnserved(): boolean {
    return NOTHING_SERVES.includes(picksSubscription.state().lastError || '');
  }

  /** The pick a complication slot reads, or null for an empty complication. */
  function pickOf(plan: SlotPlan): ComplicationPick | null {
    return plan.kind === 'complication' ? picks[plan.which] || null : null;
  }

  /** The group a slot reads from, by its key, or undefined for one with nothing to read. */
  function keyOf(plan: SlotPlan): string | undefined {
    if (plan.kind === 'field') {
      return groupKey(plan.plugin, plan.category, plan.item);
    }

    const pick = pickOf(plan);

    return pick ? groupKey(undefined, pick.category, pick.item) : undefined;
  }

  /** The groups the shown slots call for, by key, each with what it asks for. */
  function wantedGroups(): Map<string, GroupRequest> {
    const wanted = new Map<string, GroupRequest>();

    if (mask === 0) {
      return wanted;
    }

    const unserved = picksUnserved();

    plans.forEach((plan, slot) => {
      if (!plan || !shows(slot)) {
        return;
      }

      // with nothing serving the picks no complication can be read, but a plugin field still is
      if (plan.kind === 'complication' && unserved) {
        return;
      }

      const pick = pickOf(plan);
      const key = keyOf(plan);
      const source = plan.kind === 'field' ? plan : pick;

      if (!key || !source) {
        return;
      }

      // the instance's name is always asked for, for the name line, since a plugin may honour the list
      const group = wanted.get(key) || { plugin: plan.kind === 'field' ? plan.plugin : undefined, category: source.category, item: source.item, properties: ['name'], limit: 1 };
      const property = plan.kind === 'field' ? plan.property : (pick as ComplicationPick).property;

      if (!group.properties.includes(property)) {
        group.properties.push(property);
      }

      // a panel names its instance by id, so it asks for as many as the editor listed it from
      group.limit = plan.kind === 'field' ? SOURCE_LIMIT_MAX : Math.min(SOURCE_LIMIT_MAX, Math.max(group.limit, (pick as ComplicationPick).index + 1));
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
   * Brings the subscriptions in line with the shown slots. A source no slot needs stops, a new one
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

  /** Keeps a plugin field group's latest instances in the copy the Plugin panel editor lists from. */
  function keepCopy(group: Group): void {
    if (!group.plugin) {
      return;
    }

    saveCopy(group.plugin, '', group.source, copiedInstances(group.subscription.latest()));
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
        plugin: request.plugin,
        source: `${request.category}/${request.item}`,
        request: requestKey(request),
        answered: false,
        fallback: fallbacks.get(key) || null,
        subscription: createSourceSubscription({
          category: request.category,
          item: request.item,
          properties: request.properties,
          limit: request.limit,
          plugin: request.plugin,
          iconPixelSize: iconSize(),
          saveState: false,
          onUpdate() {
            group.answered = true;
            group.fallback = null;
            keepCopy(group);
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

  /** The instance a slot reads, from its group's latest update or the one it took over from. */
  function instanceFor(plan: SlotPlan, group: Group): unknown {
    const envelope = group.subscription.latest() || group.fallback;

    if (plan.kind === 'field') {
      return findInstance(envelope, plan.instance);
    }

    const pick = pickOf(plan);

    return pick ? instancesOf(envelope)[pick.index] : undefined;
  }

  /**
   * The header text and field name a slot carries: the wearer's own text, the field's name for a
   * complication not named by its instance, or the instance's name, which only comes with a reading.
   */
  function slotWords(plan: SlotPlan, property: string, instanceName: string): Pick<PackableReading, 'name' | 'label'> {
    // a complication is named by its field unless its panel asks for the instance's name, since a
    // weather complication's instance is a place, and BUCKEYE over a pressure says nothing about it
    const name = plan.ownName !== null ? plan.ownName : plan.kind === 'complication' && !plan.named ? readable(property) : instanceName;

    return {
      name: fitReadingText(name, labelChars, WIRE_CAPS.READINGS_NAME_MAX, controls.uppercase),
      label: property ? fitReadingText(readable(property), labelChars, WIRE_CAPS.READINGS_LABEL_MAX, controls.uppercase) : '',
    };
  }

  /**
   * A slot with a plan and no reading yet. It keeps its header text and its field's name, so a panel
   * still waiting on its plugin, or on a permission, draws its own header and row names over its dashes.
   */
  function blankFor(plan: SlotPlan, kind?: number): PackableReading {
    const property = plan.kind === 'field' ? plan.property : pickOf(plan)?.property || '';

    return { ...emptySlot(kind), ...slotWords(plan, property, '') };
  }

  /** What a shown slot with a plan shows. */
  function slotFor(plan: SlotPlan): PackableReading {
    const key = keyOf(plan);
    const group = key ? groups.get(key) : undefined;
    const pick = pickOf(plan);

    if (!group || (plan.kind === 'complication' && !pick)) {
      return blankFor(plan);
    }

    const lastError = group.subscription.state().lastError || '';

    // a permission taken away while it ran leaves its last update behind, so the error comes first
    if (lastError === 'PERMISSION_DENIED') {
      return blankFor(plan, WIRE_CAPS.READINGS_KIND_WAITING);
    }

    if (NOTHING_SERVES.includes(lastError) || (pick && pick.index >= SOURCE_LIMIT_MAX)) {
      return blankFor(plan, WIRE_CAPS.READINGS_KIND_UNAVAILABLE);
    }

    const properties = propertiesOf(instanceFor(plan, group));

    if (!properties) {
      return blankFor(plan);
    }

    const property = plan.kind === 'field' ? plan.property : (pick as ComplicationPick).property;
    const full = readingOf(properties[property], { valueChars, uppercase: controls.uppercase, digitGroup });
    const { gauge, note } = fieldGauge(full, plan.gauge, { uppercase: controls.uppercase, digitGroup });

    // the plugin's number only feeds the gauge, so it stays off the slot the strip packs
    return {
      kind: full.kind,
      value: full.value,
      unit: full.unit,
      epoch: full.epoch,
      gauge,
      note,
      ...slotWords(plan, property, textShape(properties.name, 'shortText') || ''),
    };
  }

  /**
   * A slot's icon at the icon size, the glyph to tint before the colour image, or null for none. A
   * source still on the update kept from before a resize carries its icons at the old size, so one too
   * big for the new size answers undefined, and the watch keeps the icon it holds until the source
   * answers at the new size.
   */
  function iconFor(plan: SlotPlan, size: ImageSize): ReadingIcon | null | undefined {
    const key = keyOf(plan);
    const group = key ? groups.get(key) : undefined;
    const latest = group ? group.subscription.latest() : null;
    const instance = group ? instanceFor(plan, group) : undefined;
    const property = propertiesOf(instance)?.[plan.kind === 'field' ? plan.property : pickOf(plan)?.property || ''];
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

  /** How many slots the strip carries: all five on a face without panels, else up to the last one shown. */
  function stripLength(): number {
    if (!panels) {
      return slotCount;
    }

    let last = 0;

    for (let slot = 0; slot < slotCount; slot++) {
      if (shows(slot)) {
        last = slot + 1;
      }
    }

    return last;
  }

  /**
   * Sends the strip, then each shown slot's icon. It waits while a source that just started has not
   * answered, until the wait runs out, unless a save gave a slot another reading, which goes out blank
   * at once so the watch never shows the reading the slot held before.
   */
  function build(): void {
    if (mask === 0 || following) {
      return;
    }

    const waiting = (needsPicks() && !picksAnswered) || [...groups.values()].some((group) => !group.answered);

    if (waiting && !holdOver && changed.size === 0) {
      return;
    }

    // with nothing serving the picks, every shown complication slot says so, picked or not, since none
    // can be read
    const unserved = picksUnserved();
    const slots = plans.slice(0, stripLength()).map((plan, slot) => {
      if (!shows(slot) || !plan) {
        return emptySlot();
      }

      if (plan.kind === 'complication' && unserved) {
        return blankFor(plan, WIRE_CAPS.READINGS_KIND_NO_PLUGIN);
      }

      const key = keyOf(plan);
      const group = key ? groups.get(key) : undefined;

      if (changed.has(slot) && (!group || !group.answered)) {
        return blankFor(plan);
      }

      return slotFor(plan);
    });

    if (!waiting || holdOver) {
      changed = new Set();
    }

    // a strip that is itself the send again gets no further one, so a watch out of reach is left be
    controls.sendStrip(slots, resending ? () => {} : resendOnce);

    const size = iconSize();

    if (!size) {
      return;
    }

    slots.forEach((reading, slot) => {
      const plan = plans[slot];

      // the watch keeps no icon beside a dash, and drops the one it had, so the phone forgets it too
      if (!shows(slot) || !plan || !hasReading(reading)) {
        controls.dropIcon(slot);
        return;
      }

      const slotIcon = iconFor(plan, size);

      if (slotIcon !== undefined) {
        controls.sendIcon(slot, slotIcon);
      }
    });
  }

  /** Stops every subscription, the picks' own included. */
  function stopAll(): void {
    stopPicks();
    groups.forEach((group) => group.subscription.stop());
    groups.clear();
  }

  /**
   * Reads where each slot's reading comes from out of the settings. A shown slot that now reads
   * something else is marked, so the next strip sends it blank at once rather than leave the old
   * reading there.
   */
  function readPlans(config: Record<string, unknown>): void {
    if (!panels) {
      return;
    }

    const next = plansFrom(config);

    next.forEach((plan, slot) => {
      if (JSON.stringify(plan) !== JSON.stringify(plans[slot]) && shows(slot)) {
        changed.add(slot);
      }
    });

    plans = next;
  }

  /** Takes the panels a save or a restore brings, and follows them, since an unchanged mask brings no ask from the watch. */
  function takePlans(config: Record<string, unknown>): void {
    if (!panels) {
      return;
    }

    readPlans(config);

    if (mask === 0) {
      return;
    }

    followPicks();
    follow();
    build();
  }

  /**
   * Reads one plugin for the Plugin panel editor: each of its sources that asks for no permission or
   * has one already granted, until each answers or READ_PLUGIN_MS pass. A source behind a permission
   * the face has not been given is left out, since reading it would have the Pebble app ask the
   * wearer, and a Deny sticks.
   *
   * @param uuid The plugin's uuid.
   * @return Its sources' instances, by `category/item`, once read.
   */
  async function readPlugin(uuid: string): Promise<{ plugin: string; name: string; sources: Record<string, CopiedInstance[]> }> {
    const wanted = uuid.toLowerCase();
    const list: PluginSummary[] = picksSubscription.plugins() || [];
    const plugin = list.find((entry) => typeof entry?.uuid === 'string' && entry.uuid.toLowerCase() === wanted);
    const reply = { plugin: wanted, name: plugin?.name || '', sources: {} as Record<string, CopiedInstance[]> };

    if (!plugin || !Array.isArray(plugin.sources)) {
      return reply;
    }

    // null is a list holding a permission with no name, which can never be asked about, so it reads as not granted
    const allowed = async (permissions: string[] | null): Promise<boolean> => {
      const query = typeof Pebble !== 'undefined' ? Pebble.permissions?.query : undefined;

      if (permissions === null) {
        return false;
      }

      if (permissions.length === 0) {
        return true;
      }

      if (!query) {
        return false;
      }

      try {
        const answers = await Promise.all(permissions.map((permission) => query.call(Pebble.permissions, permission)));

        return answers.every((answer) => answer === 'granted');
      } catch (error) {
        return false;
      }
    };

    // every source's reply lands here as it comes, and one with nothing to give leaves the copy alone,
    // since a slow or erroring plugin would otherwise wipe what the editor already lists for it
    const keep = (source: string, envelope: SourceEnvelope | null): void => {
      if (!envelope) {
        return;
      }

      const instances = copiedInstances(envelope);

      reply.sources[source] = instances;
      saveCopy(wanted, reply.name, source, instances);
    };
    const finishers: (() => void)[] = [];
    let closed = false;

    const read = async (): Promise<void> => {
      // the permission answers are asked all at once, inside the same wait as the reads
      const declarations = (plugin.sources || []).filter((declaration): declaration is typeof declaration & { category: string; items: string[] } =>
        typeof declaration?.category === 'string' && Array.isArray(declaration.items));
      const grants = await Promise.all(declarations.map((declaration) => allowed(permissionNames(declaration.callerPermissions))));
      const reads: Promise<void>[] = [];

      // answers that come after the page has been answered start nothing, so no subscription outlives it
      if (closed) {
        return;
      }

      declarations.forEach((declaration, index) => {
        if (!grants[index]) {
          return;
        }

        const category = declaration.category;

        for (const item of declaration.items) {
          const source = `${category}/${item}`;
          const running = groups.get(groupKey(wanted, category, item));

          // a placed panel already reads this source, so the read answers from the panel's latest update
          // and spares the plugin a second read. the Pebble app ends each subscription by its own id,
          // so a second one would not end the panel's, but it would wake the plugin for nothing
          if (running) {
            keep(source, running.subscription.latest() || running.fallback);
            continue;
          }

          reads.push(new Promise<void>((done) => {
            let finished = false;
            const subscription = createSourceSubscription({
              category,
              item,
              plugin: wanted,
              limit: SOURCE_LIMIT_MAX,
              saveState: false,
              quickRetry: false,
              onUpdate(envelope) {
                finish(envelope);
              },
              onError() {
                finish(null);
              },
            });
            const timer = setTimeout(() => finish(subscription.latest()), READ_PLUGIN_MS);

            function finish(envelope: SourceEnvelope | null): void {
              if (finished) {
                return;
              }

              finished = true;
              clearTimeout(timer);
              subscription.stop();
              keep(source, envelope);
              done();
            }

            finishers.push(() => finish(subscription.latest()));
            subscription.start();
          }));
        }
      });

      await Promise.all(reads);
    };

    // the whole read is held to READ_PLUGIN_MS, so a permission answer that never comes still lets the
    // phone answer the page inside its wait, and every read still running is ended with what it has
    await new Promise<void>((settled) => {
      const cap = setTimeout(() => {
        closed = true;
        finishers.forEach((finish) => finish());
        settled();
      }, READ_PLUGIN_MS);

      read().then(
        () => {
          clearTimeout(cap);
          settled();
        },
        () => {
          clearTimeout(cap);
          settled();
        }
      );
    });

    return reply;
  }

  /** What the editor lists from: the plugins' declarations, the copy, and what each complication shows now. */
  function catalogue(): PanelCatalogue {
    let declared = 0;
    const plugins = (picksSubscription.plugins() || []).filter((plugin) => typeof plugin?.uuid === 'string').map((plugin) => {
      const sources = Array.isArray(plugin.sources) ? plugin.sources : [];
      const size = pageBytes(sources);
      // the declarations ride the page too, so a plugin whose sources would pass their cap is listed by
      // name alone, and the editor reads it in full when the wearer opens it. a smaller one after it
      // still fits in what is left
      const fits = declared + size <= CATALOGUE_DECLARATIONS_BYTES_MAX;

      if (fits) {
        declared += size;
      } else {
        console.log(`Readings: ${plugin.name || plugin.uuid}'s sources are left off the page to keep it small enough to open`);
      }

      return {
        uuid: (plugin.uuid as string).toLowerCase(),
        name: cutText(typeof plugin.name === 'string' ? plugin.name : '', PANEL_LIMITS.pluginName),
        sources: fits ? sources : [],
      };
    });

    return { plugins, copy: cappedCopy(loadCopy()), complications: complicationEntries() };
  }

  /** Each complication as the settings page lists it: what it is, and the pick behind it, or empty for none. */
  function complicationEntries(): PanelCatalogue['complications'] {
    return known.map((pick, which) => {
      // what it reads now, only while a panel follows it and its source has answered, under the name a
      // panel set to show its instance's name draws
      const shown = pick && picks[which] ? slotFor({ kind: 'complication', which, ownName: null, named: true }) : emptySlot();
      const reading = [shown.value, shown.unit].filter((part) => part !== '').join(' ');

      return {
        number: which + 1,
        label: `Complication ${which + 1}`,
        value: pick ? pickName(pick) : '',
        ...(pick ? { pick: { ...pick } } : {}),
        ...(reading ? { reading } : {}),
        ...(hasReading(shown) && shown.name ? { name: shown.name } : {}),
      };
    });
  }

  /**
   * Reads the wearer's picks for the settings page. While a shown panel follows a complication the picks'
   * own subscription already holds them, so they come from it. Otherwise a short subscription of its own
   * reads them once and stops, inside READ_PLUGIN_MS, so it never outlives the page's wait.
   *
   * @return Each complication as the page lists it.
   */
  async function readPicks(): Promise<{ complications: PanelCatalogue['complications'] }> {
    if (picksSubscription.live()) {
      // the picks' own subscription is running, so the read waits on its first answer rather than
      // opening a second subscription to the same source
      if (!picksAnswered) {
        await new Promise<void>((done) => {
          const timer = setTimeout(done, READ_PLUGIN_MS);

          pickWaiters.push(() => {
            clearTimeout(timer);
            done();
          });
        });
      }

      return { complications: complicationEntries() };
    }

    await new Promise<void>((done) => {
      let finished = false;
      const subscription = createSourceSubscription({
        category: PICKS_CATEGORY,
        item: PICKS_ITEM,
        properties: PICK_PROPERTIES,
        saveState: false,
        quickRetry: false,
        onUpdate(envelope) {
          known = picksOf(envelope);
          savePicks(known);
          finish();
        },
        onError() {
          finish();
        },
      });
      const timer = setTimeout(finish, READ_PLUGIN_MS);

      function finish(): void {
        if (finished) {
          return;
        }

        finished = true;
        clearTimeout(timer);
        subscription.stop();
        done();
      }

      subscription.start();
    });

    return { complications: complicationEntries() };
  }

  /** Writes the catalogue into its row wherever the page holds one, escaped, since plugins wrote its text. */
  function fillCatalogue(items: ClayConfigItem[]): void {
    for (const item of items) {
      if (item.type === PANEL_CATALOGUE_TYPE) {
        item.defaultValue = pageJson(catalogue());
      }

      if (Array.isArray(item.items)) {
        fillCatalogue(item.items);
      }
    }
  }

  return {
    requests: ['READINGS_REQUEST'],

    ready() {
      controls.forget();

      // a subscription lasts the phone code's session, so each ready starts afresh. the complication
      // sources start again from the picks' first update
      if (mask !== 0) {
        groups.forEach((group) => group.subscription.stop());
        groups.clear();
        stopPicks();
        followPicks();
        follow();
      }
    },

    message(payload) {
      const ask = wire.readReadingsAsk(payload[messageKeys.READINGS_REQUEST]);

      if (!ask) {
        return;
      }

      const size = askedSize(ask);
      const left = mask & ~ask.mask;

      if (ask.mask !== mask || JSON.stringify(size) !== JSON.stringify(asked)) {
        mask = ask.mask;
        asked = size;
        saveWantedMask(maskKey, wire.packReadingsAsk({ ...ask, fresh: false }));
      }

      // a preview from the settings page is saved on the phone before the watch asks, and its commit
      // comes seconds later, so the plans are read again here. otherwise a panel the preview adds
      // stays a dash until the commit, and one it moves shows the field it had before
      readPlans(getConfig());

      if (ask.fresh) {
        // the watch may be missing anything sent before, so everything goes again, and a slot that
        // reads something else needs no blank strip first
        controls.forget();
        changed = new Set();
      } else if (left !== 0) {
        // the watch lets a slot that leaves the mask go. the strip goes again too, since one the phone
        // holds back as unchanged can still carry a reading the watch has since let go
        controls.forgetStrip();

        for (let slot = 0; slot < slotCount; slot++) {
          if ((left & (1 << slot)) !== 0) {
            controls.dropIcon(slot);
          }
        }
      }

      if (mask === 0) {
        stopAll();
        return;
      }

      followPicks();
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

    configSaved() {
      takePlans(getConfig());
    },

    seeded(config, echoed) {
      // the restored settings are saved after this runs, so the panels are read from what it is given.
      // the seed copies only what the page has a row for, so a panel key it left out is taken from what
      // the watch sent back, and set so it is saved too
      for (const name of ['READINGS_PANELS', 'READINGS_PANELS_KEPT']) {
        const raw = echoed(name);

        if (config[name] === undefined && typeof raw === 'string') {
          config[name] = raw;
        }
      }

      takePlans(config);
    },

    settingsOut(dict) {
      // the library is the page's own, and at 48 panels it would not fit the watch's inbox
      const key = messageKeys.READINGS_PANEL_LIBRARY;

      if (key !== undefined) {
        delete dict[key];
      }
    },

    configMessage(message) {
      const request = message && typeof message === 'object' ? (message as { readPlugin?: unknown; readPicks?: unknown }) : {};

      if (!panels) {
        return undefined;
      }

      if (request.readPicks === true) {
        return readPicks();
      }

      return typeof request.readPlugin === 'string' ? readPlugin(request.readPlugin) : undefined;
    },

    // the notes say where the picks come from and what to do when nothing serves them. there is no
    // supported plugins panel, since its words send the wearer to Preferred Sources, which does not
    // decide complications
    page: (config) => {
      const page = pluginSourcePage(config, {
        category: PICKS_CATEGORY,
        item: PICKS_ITEM,
        rowKind: 'readings',
        plugins: picksSubscription.plugins(),
        messageKeys,
        state: picksSubscription.state(),
        standard: PICKS_STANDARD,
        texts: READINGS_TEXTS,
      });

      // the editor's list rides the page once, in the catalogue's row, which only a face with Plugin
      // panels puts on its page
      if (panels) {
        fillCatalogue(page);
      }

      return page;
    },

    components: [noteComponent, kindsComponent, panelCatalogueComponent],
  };
}

/**
 * Everything the readings feature reads the picks and their plugins with, which plugin-sources/index
 * hands it on a face built with `PLUGIN_READINGS`.
 */
export const readingsPlugins: ReadingsPlugins = {
  driver: createReadingsDriver,
};

export default { createReadingsDriver, picksOf, pickName, slotPlans, cappedCopy, HOLD_MS, RESEND_MS, READ_PLUGIN_MS, PICKS_CATEGORY, PICKS_ITEM, PICKS_KEY };
