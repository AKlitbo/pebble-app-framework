/**
 * The parts a layout builder builds Plugin panels with: the grouped list a panel picks from, the
 * checks a panel has to pass, import and export as JSON, the slot handout, and the texts the watch
 * keeps.
 *
 * The builder owns its palette, its editor, and its placements, and calls these. Nothing here imports
 * the readings driver, since a shared settings page would otherwise pull the driver into a face
 * without `PLUGIN_READINGS`. The list comes from the catalogue the driver's page hook writes into the
 * page, and a read of one plugin goes over the config page bridge to the phone code.
 */

import type { ClayConfigItem } from '../clay/types';
import type { PanelColourBytes, PanelPlace } from '../pkjs/wire';
import { byteLength, cutToBytes, PANEL_COLOUR_CHANNELS, packReadingsPanels, WIRE_CAPS } from '../pkjs/wire';
import type { CopiedInstance, NumberKind, PluginCopy } from '../plugin-sources/plugin-copy';
import type { SourceDeclaration } from '../plugin-sources/types';
import { BUILT_IN_PREFERENCES } from '../plugin-app/preferences';
import { isUuid, packKeptPanels, PANEL_FIELDS, panelColours } from './panel-records';
import type { FieldGauge, GaugeWord, KeptPanel, PanelColours, PanelDef, PanelSize } from './panel-records';

export type { PanelColours, PanelDef, PanelSize, KeptPanel, FieldGauge, GaugeWord, LibraryState } from './panel-records';
export { packKeptPanels, readKeptPanels, readLibrary, readLibraryState, panelColours, PANEL_FIELDS, THEME_COLOURS } from './panel-records';

/** The row type that carries the catalogue, which the driver's page hook fills. */
export const PANEL_CATALOGUE_TYPE = 'pluginPanelCatalogue';

/** The most panels the library holds. */
export const LIBRARY_MAX = 48;

/** The most panels one import takes. */
export const IMPORT_PANELS_MAX = 32;

/** The most bytes an import's text can run to. */
export const IMPORT_BYTES_MAX = 32 * 1024;

/** The export and import format's name, and the version this build writes and reads. */
export const PANELS_FORMAT = 'pebble-plugin-panels';
export const PANELS_VERSION = 1;

/** The most UTF-8 bytes each text part of a panel holds. */
export const PANEL_LIMITS = { name: 32, pluginName: 32, sourcePart: 24, instanceId: 64, instanceLabel: 32, field: 32, ownText: WIRE_CAPS.READINGS_NAME_MAX } as const;

/** The shapes a slot can show as one value. A property offered only in the others is left out of the list. */
const SHOWN_SHAPES = ['shortText', 'longText', 'numericValue', 'timestamp', 'boolean'];

/** What the driver's page hook writes into the page for the editor to list from. */
export interface PanelCatalogue {
  /** Each installed plugin, with its declarations, as `enumeratePlugins` lists it. */
  plugins: { uuid: string; name: string; sources: SourceDeclaration[] }[];
  /** The phone's copy of each plugin's last instances, names, and values. */
  copy: PluginCopy;
  /**
   * Each complication, the first first, with what it is as the page names it (empty for one the Pebble
   * app has nothing in), the pick behind it, and what it reads now while a panel follows it, with the
   * name its instance gives that reading, such as a weather place, fitted as a header takes it.
   */
  complications: { number: number; label: string; value: string; pick?: { category: string; item: string; index: number; property: string }; reading?: string; name?: string }[];
}

/**
 * What kind of number a field the editor offers is: a range, a bare percentage, a plain number,
 * `unknown` for one the phone has not read that declares a number, or null for one that is not a
 * number and offers no gauge.
 */
export type PickNumber = NumberKind | 'unknown' | null;

/** One field the editor offers. */
export interface PickField {
  property: string;
  /** The property's name made readable. */
  label: string;
  /** Its last value as text, or empty when the phone has not read it. */
  value: string;
  /** What kind of number it is, which decides the gauge choices it offers. */
  number: PickNumber;
}

/** The gauge modes the editor offers for each kind of number: the plugin's bar only where there is a range to draw. */
const GAUGE_MODES: Record<NumberKind | 'unknown', FieldGauge['mode'][]> = {
  range: ['off', 'plugin', 'goal'],
  percent: ['off', 'plugin', 'goal'],
  unknown: ['off', 'plugin', 'goal'],
  number: ['off', 'goal'],
};

/**
 * The gauge modes a field offers, empty for one that is not a number.
 *
 * @param number The field's kind of number.
 * @return The modes, in the order the editor lists them.
 */
export function gaugeModes(number: PickNumber): FieldGauge['mode'][] {
  return number ? GAUGE_MODES[number] : [];
}

/**
 * The gauge a new field starts on: the plugin's bar where it can draw one or the phone has not read
 * it yet, off for a plain number, and none for a field that is not a number.
 *
 * @param number The field's kind of number.
 * @return The gauge, or undefined for none.
 */
export function defaultGauge(number: PickNumber): FieldGauge | undefined {
  if (!number) {
    return undefined;
  }

  return number === 'number' ? { mode: 'off' } : { mode: 'plugin' };
}

/**
 * Writes one panel's gauge choice to every panel in the library following the same complication,
 * since they share one slot and the watch draws one bar for it.
 *
 * @param library The library.
 * @param complication The complication, 1 to `READINGS_COMPLICATIONS`.
 * @param gauge The choice, or undefined for the plugin's bar with no word.
 * @return The library with those panels changed, the rest as they were.
 */
export function shareComplicationGauge(library: readonly PanelDef[], complication: number, gauge: FieldGauge | undefined): PanelDef[] {
  return library.map((panel) => {
    if (panel.complication !== complication) {
      return panel;
    }

    const changed: PanelDef = { ...panel };

    if (gauge) {
      changed.gauges = [{ ...gauge }];
    } else {
      delete changed.gauges;
    }

    return changed;
  });
}

/** One instance the editor offers. */
export interface PickInstance {
  /** Its `instanceId`, or `#n` for its position. */
  id: string;
  /** What the editor lists it as, its name with a note after it when its source needs a permission. */
  label: string;
  /** Its name alone, without the permission note, which a new panel can take as its own name. */
  name?: string;
  /** The fields it offers, each with its value. */
  fields: PickField[];
}

/** One source the editor offers. */
export interface PickSource {
  /** `category/item`. */
  source: string;
  label: string;
  /**
   * The names of the permissions the face needs to read it, empty for none. A permission the plugin list
   * gives no name for is left out here, and the instance's label still says the source needs one.
   */
  needs: string[];
  instances: PickInstance[];
}

/** One plugin the editor offers. */
export interface PickPlugin {
  uuid: string;
  name: string;
  sources: PickSource[];
}

/** The editor's whole list: the complications first, then every plugin. */
export interface PickList {
  complications: PanelCatalogue['complications'];
  plugins: PickPlugin[];
}

/**
 * A field's words as the copy can show them: its text, or for a moment its time on the phone's clock as
 * `14:59`, or empty for a field the copy has nothing for. A property named like something every object
 * carries, such as constructor, or a copy with no values at all, reads as empty rather than handing the
 * editor a function or throwing.
 *
 * @param instance The copied instance.
 * @param property The property.
 * @return The words, or empty.
 */
export function copiedText(instance: CopiedInstance, property: string): string {
  const own = (record: unknown) => Boolean(record) && typeof record === 'object' && Object.prototype.hasOwnProperty.call(record, property);
  const value = own(instance.values) ? instance.values[property] : undefined;

  if (typeof value === 'string' && value !== '') {
    return value;
  }

  const epoch = own(instance.epochs) ? (instance.epochs as Record<string, unknown>)[property] : undefined;

  if (typeof epoch !== 'number' || !(epoch > 0)) {
    return '';
  }

  const at = new Date(epoch * 1000);

  return String(at.getHours()).padStart(2, '0') + ':' + String(at.getMinutes()).padStart(2, '0');
}

/** Whether a copied instance has the shape the list reads, an id that is text at the least. */
function isCopiedInstance(entry: unknown): entry is CopiedInstance {
  return Boolean(entry) && typeof entry === 'object' && typeof (entry as CopiedInstance).id === 'string';
}

/**
 * What kind of number a field is, from the copy when the phone has read it with its kinds, and from the
 * declaration otherwise. A field that declares a number but has no saved kind, or was never read,
 * reads as unknown, which offers every choice.
 */
function pickNumber(instance: CopiedInstance, property: string, shapes: readonly string[]): PickNumber {
  const declared = shapes.includes('numericValue');
  const kinds = instance.kinds && typeof instance.kinds === 'object' ? instance.kinds : undefined;

  if (kinds && Object.prototype.hasOwnProperty.call(kinds, property)) {
    const kind = kinds[property];

    return kind === 'range' || kind === 'percent' || kind === 'number' ? kind : declared ? 'unknown' : null;
  }

  // read with its kinds and not marked a number, so it answered something else, such as text
  if (kinds && Object.prototype.hasOwnProperty.call(instance.values || {}, property)) {
    return null;
  }

  return declared ? 'unknown' : null;
}

/**
 * A plugin's key as a wearer reads it, `battery_level` as `battery level`, or as `Battery Level` with
 * capitals.
 *
 * @param key The key, in snake, kebab, or camel case.
 * @param capitals Whether each word starts with a capital.
 * @return The key as words.
 */
export function readableKey(key: string, capitals: boolean = false): string {
  const words = key.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');

  return capitals ? words.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()) : words;
}

/**
 * The names of the permissions a source asks its callers for. A manifest writes each one as its name
 * or as an object with a `name`, and the Pebble app lists them as objects, so both are read.
 *
 * An entry with no name as text gives null for the whole list rather than being left out. A source that
 * asks for something the page cannot name still asks for it, so it counts as one the face may not read.
 *
 * @param permissions The source's `callerPermissions`, as the plugin list gives them.
 * @return The names, such as `Calendar`, empty for none, or null when an entry has no name.
 */
export function permissionNames(permissions: unknown): string[] | null {
  if (!Array.isArray(permissions)) {
    return [];
  }

  const names: string[] = [];

  for (const permission of permissions) {
    const name: unknown = typeof permission === 'string' ? permission : permission && typeof permission === 'object' ? (permission as { name?: unknown }).name : undefined;

    if (typeof name !== 'string' || name === '') {
      return null;
    }

    names.push(name);
  }

  return names;
}

/** Whether a name fits its byte limit and holds no `/`, which the source form splits on. */
function fitsName(name: unknown, limit: number): name is string {
  return typeof name === 'string' && name !== '' && !name.includes('/') && byteLength(name) <= limit;
}

/**
 * The plugins the editor's list leaves out, by uuid. The Pebble app's built-in Preferences plugin serves
 * the wearer's units, weather places, and complication picks. The units and places are settings the face
 * and the Pebble app already show, and the complications head the list on their own, so a panel built
 * from it only repeats them.
 */
const UNLISTED_PLUGINS: readonly string[] = [BUILT_IN_PREFERENCES];

/**
 * Whether the phone has a plugin, whether or not the editor's list offers it. A panel saved on a plugin
 * the list leaves out still fills on the watch, so the editor treats it as on the phone rather than
 * missing.
 *
 * @param catalogue What the page hook wrote into the page.
 * @param uuid The plugin's uuid, in any case.
 * @return True when the catalogue holds the plugin.
 */
export function catalogueHas(catalogue: PanelCatalogue, uuid: string): boolean {
  const wanted = uuid.toLowerCase();

  return (catalogue.plugins || []).some((plugin) => isUuid(plugin.uuid) && plugin.uuid.toLowerCase() === wanted);
}

/**
 * Builds the editor's grouped list: the complications first, then each plugin, its sources, their
 * instances, and each instance's fields with their values.
 *
 * Every property a source declares is offered, in every category, unless a slot cannot show it: one
 * offered only as an icon, an image, or a series. A name holding `/` or past its byte limit is left out
 * too, and the log names it. A source the phone has not read offers its first instance alone, and one
 * behind a permission says so in its label. The built-in Preferences plugin is not listed.
 *
 * @param catalogue What the page hook wrote into the page.
 * @return The list.
 */
export function pickOptions(catalogue: PanelCatalogue): PickList {
  const plugins: PickPlugin[] = [];

  for (const plugin of catalogue.plugins || []) {
    if (!isUuid(plugin.uuid) || UNLISTED_PLUGINS.includes(plugin.uuid.toLowerCase())) {
      continue;
    }

    const uuid = plugin.uuid.toLowerCase();
    const copied = (catalogue.copy || {})[uuid];
    const sources: PickSource[] = [];

    for (const declaration of plugin.sources || []) {
      const category = declaration?.category;
      const properties = Object.keys(declaration?.properties || {}).filter((property) => {
        const shapes = (declaration.properties || {})[property] || [];

        return shapes.some((shape) => SHOWN_SHAPES.includes(shape));
      });

      for (const item of declaration?.items || []) {
        if (!fitsName(category, PANEL_LIMITS.sourcePart) || !fitsName(item, PANEL_LIMITS.sourcePart)) {
          console.log(`Readings: left out ${plugin.name}'s ${category}/${item}, whose name holds a slash or runs long`);
          continue;
        }

        const offered = properties.filter((property) => {
          const fits = fitsName(property, PANEL_LIMITS.field);

          if (!fits) {
            console.log(`Readings: left out ${plugin.name}'s ${property}, whose name holds a slash or runs long`);
          }

          return fits;
        });
        const names = permissionNames(declaration.callerPermissions);
        const needs = names || [];
        // a permission with no name is still one the face may not have, so the label says so without naming it
        const needWords = names === null ? 'a permission' : names.map((name) => readableKey(name, true)).join(', ');
        // the copy and a reply folded in come from plugins, so an instance that is not one is passed over
        const saved: unknown = copied?.sources?.[`${category}/${item}`];
        const read = (Array.isArray(saved) ? saved : []).filter(isCopiedInstance);
        const instances = (read.length > 0 ? read : [{ id: '#0', name: '', values: {} }])
          .filter((instance) => byteLength(instance.id) <= PANEL_LIMITS.instanceId)
          .map((instance, position) => {
            const name = (typeof instance.name === 'string' && instance.name) || `${readableKey(item, true)} ${position + 1}`;

            return {
              id: instance.id,
              label: name + (read.length === 0 && needWords !== '' ? ` (Needs ${needWords})` : ''),
              name,
              fields: offered.map((property) => ({
                property,
                label: readableKey(property, true),
                value: copiedText(instance, property),
                number: pickNumber(instance, property, (declaration.properties || {})[property] || []),
              })),
            };
          });

        sources.push({ source: `${category}/${item}`, label: `${readableKey(category, true)}: ${readableKey(item, true)}`, needs, instances });
      }
    }

    plugins.push({ uuid, name: plugin.name || copied?.name || uuid, sources });
  }

  return { complications: catalogue.complications || [], plugins };
}

/**
 * The plugin fields a panel keeps for a pick from the editor's list. The list shows the plugin's name
 * and the instance's label whole, and the panel keeps the plugin's name and the instance's own name,
 * without the label's permission note, each cut to the bytes `checkPanel` holds it to, so a long place
 * or plugin name can still be picked. Neither name reaches the watch, so the cut only shortens what the
 * editor shows for the panel.
 *
 * @param plugin The plugin picked from.
 * @param source Its source.
 * @param instance Its instance.
 * @param fields The property names the panel shows.
 * @return The fields to put on the panel as its `from`.
 */
export function pickedFrom(plugin: PickPlugin, source: PickSource, instance: PickInstance, fields: string[]): NonNullable<PanelDef['from']> {
  return {
    plugin: { uuid: plugin.uuid, name: cutToBytes(plugin.name, PANEL_LIMITS.pluginName) },
    source: source.source,
    instance: { id: instance.id, label: cutToBytes(instance.name || instance.label, PANEL_LIMITS.instanceLabel) },
    fields,
  };
}

/** How long the editor waits on the phone's read of a plugin, a little past the phone's own 3 seconds. */
export const READ_PLUGIN_WAIT_MS = 4000;

/** The bridge the config page has on a Pebble app from 2.0.0, or undefined where it is missing. */
function pageBridge(): { sendMessage?(target: string, message: unknown): Promise<unknown> } | undefined {
  return (globalThis as unknown as { Pebble?: { sendMessage?(target: string, message: unknown): Promise<unknown> } }).Pebble;
}

/**
 * Reads one plugin for the editor over the config page bridge, and folds the reply into the catalogue.
 *
 * Where the bridge is missing, as on an Android web view before 83, the emulator, and clay-preview, the
 * catalogue stays as the page opened with it, so the editor works from the embedded copy alone.
 *
 * @param uuid The plugin's uuid.
 * @param catalogue The catalogue, which the reply is folded into.
 * @return The list built from the catalogue once the reply is in.
 */
export async function readPlugin(uuid: string, catalogue: PanelCatalogue): Promise<PickList> {
  const bridge = pageBridge();

  if (bridge && typeof bridge.sendMessage === 'function') {
    try {
      // the phone answers within its own read's wait, so one that never answers, such as phone code
      // that restarted, leaves the editor on the list it had rather than waiting for good
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), READ_PLUGIN_WAIT_MS);
      });
      const reply = (await Promise.race([bridge.sendMessage('pkjs', { readPlugin: uuid }), timeout])) as { plugin?: string; name?: string; sources?: Record<string, CopiedInstance[]> } | null;

      clearTimeout(timer);

      if (reply && typeof reply.plugin === 'string' && reply.sources) {
        const copy = catalogue.copy || {};
        const plugin = copy[reply.plugin] || { name: reply.name || '', sources: {} };

        catalogue.copy = { ...copy, [reply.plugin]: { name: reply.name || plugin.name, sources: { ...plugin.sources, ...reply.sources } } };
      }
    } catch (error) {
      console.log('Readings: the phone did not answer the plugin read, so the list stays as it was');
    }
  }

  return pickOptions(catalogue);
}

/** Whether a reply's complication entry has the shape the page lists, so a damaged one is left out. */
function isComplicationEntry(entry: unknown): entry is PanelCatalogue['complications'][number] {
  if (!entry || typeof entry !== 'object') {
    return false;
  }

  const { number, label, value, pick, reading } = entry as Record<string, unknown>;
  const pickOk =
    pick === undefined ||
    (Boolean(pick) &&
      typeof pick === 'object' &&
      typeof (pick as Record<string, unknown>).category === 'string' &&
      typeof (pick as Record<string, unknown>).item === 'string' &&
      typeof (pick as Record<string, unknown>).property === 'string' &&
      Number.isInteger((pick as Record<string, unknown>).index));

  return Number.isInteger(number) && typeof label === 'string' && typeof value === 'string' && pickOk && (reading === undefined || typeof reading === 'string');
}

/**
 * Asks the phone over the config page bridge for the wearer's complication picks, since the page opens
 * with only the picks the phone last read and those may be none. A page with no bridge, a phone that
 * does not answer inside READ_PLUGIN_WAIT_MS, or a reply that does not read leaves the list as it was.
 *
 * @param catalogue The catalogue, whose complications take the answer.
 * @return Whether the picks came back.
 */
export async function readPicks(catalogue: PanelCatalogue): Promise<boolean> {
  const bridge = pageBridge();

  if (!bridge || typeof bridge.sendMessage !== 'function') {
    return false;
  }

  try {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), READ_PLUGIN_WAIT_MS);
    });
    const reply = (await Promise.race([bridge.sendMessage('pkjs', { readPicks: true }), timeout])) as { complications?: unknown } | null;

    clearTimeout(timer);

    if (!reply || !Array.isArray(reply.complications)) {
      return false;
    }

    catalogue.complications = reply.complications.filter(isComplicationEntry);

    return true;
  } catch (error) {
    console.log('Readings: the phone did not answer the picks read, so the complications stay as they were');

    return false;
  }
}

/** The 64 colours a Pebble shows, as hex: each of red, green, and blue at 00, 55, AA, or FF. */
function isPebbleColour(colour: unknown): boolean {
  return typeof colour === 'string' && /^#(00|55|AA|FF){3}$/i.test(colour);
}

/**
 * A panel's colour as the byte `READINGS_PANELS` carries, a GColor8's argb, or 0 for the theme.
 *
 * @param colour `theme` or a Pebble colour's hex.
 * @return The byte.
 */
export function colourByte(colour: string): number {
  if (!isPebbleColour(colour)) {
    return 0;
  }

  const level = (at: number) => Math.round(parseInt(colour.slice(at, at + 2), 16) / 85);

  return 0xc0 | (level(1) << 4) | (level(3) << 2) | level(5);
}

/** A panel's five colours as the bytes `READINGS_PANELS` carries. */
function colourBytes(colours: PanelColours): PanelColourBytes {
  return {
    accent: colourByte(colours.accent),
    value: colourByte(colours.value),
    icon: colourByte(colours.icon),
    sub: colourByte(colours.sub),
    background: colourByte(colours.background),
  };
}

/** The words a gauge can end its caption with. */
const GAUGE_WORDS: readonly GaugeWord[] = ['goal', 'limit', 'left'];

/** The largest goal a caption can write, which still leaves room for its word. */
const GOAL_MAX = 999999999;

/**
 * Checks a panel's gauges, and gives each reason they cannot be kept.
 *
 * @param gauges The gauges, or undefined for none.
 * @param fields How many fields the panel has.
 * @return The reasons, empty when they pass.
 */
function checkGauges(gauges: unknown, fields: number): string[] {
  if (gauges === undefined) {
    return [];
  }

  if (!Array.isArray(gauges)) {
    return ['The gauges are a list, one for each field.'];
  }

  const reasons: string[] = [];

  gauges.forEach((gauge: Partial<FieldGauge> | null, index) => {
    const which = `Field ${index + 1}'s gauge`;
    const mode = gauge && typeof gauge === 'object' ? gauge.mode : undefined;

    if (mode !== 'off' && mode !== 'plugin' && mode !== 'goal') {
      reasons.push(`${which} is off, plugin, or goal.`);
      return;
    }

    const goal = (gauge as Partial<FieldGauge>).goal;
    const word = (gauge as Partial<FieldGauge>).word;

    if (mode === 'goal') {
      if (typeof goal !== 'number' || !Number.isFinite(goal) || Math.round(goal * 10) / 10 !== goal) {
        reasons.push(`${which} has a goal with one decimal place at most.`);
      } else if (goal < 0.1 || goal > GOAL_MAX) {
        reasons.push(`${which} has a goal from 0.1 to ${GOAL_MAX}.`);
      }
    }

    if (word !== undefined && !GAUGE_WORDS.includes(word as GaugeWord)) {
      reasons.push(`${which}'s word is goal, limit, or left.`);
    } else if (mode === 'goal' && word === undefined) {
      reasons.push(`${which} needs a word: goal, limit, or left.`);
    } else if (mode === 'off' && word !== undefined) {
      reasons.push(`${which} is off, so it takes no word.`);
    }
  });

  if (gauges.length > fields) {
    reasons.push(`The panel has ${gauges.length} gauges for ${fields} field${fields === 1 ? '' : 's'}.`);
  }

  return reasons;
}

/**
 * Checks one panel, and gives each reason it cannot be kept. A placed panel's size is fixed, so a
 * change to it is refused there.
 *
 * @param panel The panel, as the editor built it or an import read it.
 * @param before The panel as it stood, for an edit of a placed one, or undefined.
 * @return The reasons, empty for a panel that passes.
 */
export function checkPanel(panel: PanelDef, before?: PanelDef & { placed?: boolean }): string[] {
  const reasons: string[] = [];
  // an own key only, since `in` would also find what every object inherits, such as constructor
  const size = typeof panel.size === 'string' && Object.prototype.hasOwnProperty.call(PANEL_FIELDS, panel.size) ? panel.size : null;

  if (!size) {
    reasons.push(`A panel comes in ${Object.keys(PANEL_FIELDS).join(', ')}, not ${String(panel.size)}.`);
  }

  if (before?.placed && before.size !== panel.size) {
    reasons.push('A placed panel keeps its size. Duplicate it to make one at another size.');
  }

  if (panel.style !== 'big' && panel.style !== 'rows') {
    reasons.push('The style is big or rows.');
  }

  if (!['name', 'field', 'own', 'off'].includes(panel.header)) {
    reasons.push('The header is name, field, own, or off.');
  }

  if (typeof panel.name !== 'string' || byteLength(panel.name) > PANEL_LIMITS.name) {
    reasons.push(`The name runs past ${PANEL_LIMITS.name} bytes.`);
  }

  if (typeof panel.ownText !== 'string' || byteLength(panel.ownText) > PANEL_LIMITS.ownText) {
    reasons.push(`The own header text runs past ${PANEL_LIMITS.ownText} bytes.`);
  }

  const colours = panel.colours && typeof panel.colours === 'object' ? panel.colours : null;
  // a panel saved with four colours has no background, which reads as the theme everywhere else
  const colourOf = (channel: keyof PanelColours) => (channel === 'background' && colours?.background === undefined ? 'theme' : colours?.[channel]);

  if (!colours || !PANEL_COLOUR_CHANNELS.every((channel) => colourOf(channel) === 'theme' || isPebbleColour(colourOf(channel)))) {
    reasons.push('Each colour is theme or one of the 64 Pebble colours.');
  }

  if (panel.border !== undefined && typeof panel.border !== 'boolean') {
    reasons.push('The border is true or false.');
  }

  // the gauges come before a complication panel returns, so its one field's gauge is checked too
  const fieldCount = panel.complication !== undefined ? 1 : Array.isArray(panel.from?.fields) ? panel.from.fields.length : 0;

  reasons.push(...checkGauges(panel.gauges, fieldCount));

  if (panel.complication !== undefined) {
    if (!Number.isInteger(panel.complication) || panel.complication < 1 || panel.complication > WIRE_CAPS.READINGS_COMPLICATIONS) {
      reasons.push(`A panel follows complication 1 to ${WIRE_CAPS.READINGS_COMPLICATIONS}.`);
    }

    return reasons;
  }

  const from = panel.from;

  if (!from) {
    return [...reasons, 'A panel needs a plugin field or a complication.'];
  }

  if (!isUuid(from.plugin?.uuid)) {
    reasons.push('The plugin is not a uuid.');
  }

  if (typeof from.plugin?.name !== 'string' || byteLength(from.plugin.name) > PANEL_LIMITS.pluginName) {
    reasons.push(`The plugin's name runs past ${PANEL_LIMITS.pluginName} bytes.`);
  }

  const parts = typeof from.source === 'string' ? from.source.split('/') : [];

  if (parts.length !== 2 || !parts.every((part) => fitsName(part, PANEL_LIMITS.sourcePart))) {
    reasons.push(`The source is one category and one item, each up to ${PANEL_LIMITS.sourcePart} bytes, joined by a slash.`);
  }

  const label: unknown = from.instance?.label;

  if (label !== undefined && typeof label !== 'string') {
    reasons.push("The instance's label is text.");
  }

  if (typeof from.instance?.id !== 'string' || byteLength(from.instance.id) > PANEL_LIMITS.instanceId || (typeof label === 'string' && byteLength(label) > PANEL_LIMITS.instanceLabel)) {
    reasons.push(`The instance's id runs past ${PANEL_LIMITS.instanceId} bytes or its label past ${PANEL_LIMITS.instanceLabel}.`);
  }

  if (!Array.isArray(from.fields) || from.fields.length === 0) {
    reasons.push('A panel shows at least one field.');
  } else {
    if (size && from.fields.length > PANEL_FIELDS[size]) {
      reasons.push(`A ${size} panel holds ${PANEL_FIELDS[size]} field${PANEL_FIELDS[size] === 1 ? '' : 's'}. Remove a field first.`);
    }

    if (!from.fields.every((field) => fitsName(field, PANEL_LIMITS.field))) {
      reasons.push(`A field's name holds a slash or runs past ${PANEL_LIMITS.field} bytes.`);
    }
  }

  return reasons;
}

/**
 * Writes panels as the JSON people share, without the library's own ids or watch numbers.
 *
 * @param panels The panels to export.
 * @return The text.
 */
export function exportPanels(panels: readonly PanelDef[]): string {
  // the library's own id and the watch number mean nothing on another phone, so neither goes out
  const shared = panels.map((panel) => {
    const rest: PanelDef = { ...panel };

    delete rest.id;
    delete rest.number;

    return rest;
  });

  return JSON.stringify({ format: PANELS_FORMAT, version: PANELS_VERSION, panels: shared }, null, 2);
}

/**
 * Keeps only the fields a panel has, from what an import read, so a shared file cannot carry other
 * keys into the library, such as a placed flag or a long blob. A panel following a complication
 * keeps no plugin fields.
 */
function sharedPanel(raw: PanelDef): PanelDef {
  // a file shared with one colour per panel reads into the five, the accent, value, and icon taking it.
  // one shared with four reads with the background on the theme
  const panel: PanelDef = { name: raw.name, size: raw.size, style: raw.style, header: raw.header, ownText: raw.ownText, colours: panelColours(raw) };

  if (raw.border !== undefined) {
    panel.border = raw.border;
  }

  // each gauge is rebuilt from its own three keys, so a shared file carries nothing else in one
  if (raw.gauges !== undefined) {
    panel.gauges = Array.isArray(raw.gauges) ? raw.gauges.map((gauge) => {
      const entry = gauge && typeof gauge === 'object' ? gauge : ({} as Partial<FieldGauge>);
      const kept = { mode: entry.mode } as FieldGauge;

      // a goal only means something to a goal, so one riding on another mode is not carried in
      if (entry.mode === 'goal' && entry.goal !== undefined) {
        kept.goal = entry.goal;
      }

      if (entry.word !== undefined) {
        kept.word = entry.word;
      }

      return kept;
    }) : raw.gauges;
  }

  if (raw.complication !== undefined) {
    return { ...panel, complication: raw.complication };
  }

  const from = raw.from && typeof raw.from === 'object' ? raw.from : undefined;

  if (from) {
    panel.from = {
      plugin: { uuid: typeof from.plugin?.uuid === 'string' ? from.plugin.uuid.toLowerCase() : from.plugin?.uuid, name: from.plugin?.name },
      source: from.source,
      instance: { id: from.instance?.id, label: typeof from.instance?.label === 'string' ? from.instance.label : '' },
      fields: from.fields,
    } as PanelDef['from'];
  }

  return panel;
}

/** What an import took and refused. */
export interface ImportResult {
  /** The library with the panels it took added, unplaced. */
  library: PanelDef[];
  /** The names of the panels it took, as added. */
  taken: string[];
  /** Each panel it refused, by name or place, with why. */
  refused: { name: string; reason: string }[];
  /** Why the whole text was refused, or null when it was read. */
  error: string | null;
}

/**
 * Reads panels someone shared into the library.
 *
 * The text is read with JSON.parse and never run. Each panel is checked on its own, so a bad one costs
 * only itself. A newer version is refused whole, the uuid is lowercased, a panel whose plugin is not
 * installed is kept, and a name the library already holds gets " (2)" or the next free number.
 *
 * @param text What the wearer pasted.
 * @param library The library as it stands.
 * @param newId Makes an id for each panel taken.
 * @return What it took and refused.
 */
export function importPanels(text: string, library: readonly PanelDef[], newId: () => string): ImportResult {
  const result: ImportResult = { library: library.slice(), taken: [], refused: [], error: null };

  if (byteLength(text) > IMPORT_BYTES_MAX) {
    return { ...result, error: `The text runs past ${IMPORT_BYTES_MAX / 1024} KB.` };
  }

  let parsed: { format?: unknown; version?: unknown; panels?: unknown };

  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { ...result, error: 'The text is not panels exported from a face.' };
  }

  if (!parsed || typeof parsed !== 'object' || parsed.format !== PANELS_FORMAT || !Array.isArray(parsed.panels)) {
    return { ...result, error: 'The text is not panels exported from a face.' };
  }

  if (typeof parsed.version !== 'number' || parsed.version > PANELS_VERSION) {
    return { ...result, error: 'This was exported by a newer version of the face.' };
  }

  if (parsed.panels.length > IMPORT_PANELS_MAX) {
    return { ...result, error: `An import takes up to ${IMPORT_PANELS_MAX} panels.` };
  }

  parsed.panels.forEach((entry: unknown, index: number) => {
    const raw = (entry && typeof entry === 'object' ? entry : {}) as PanelDef;
    const label = typeof raw.name === 'string' && raw.name !== '' ? raw.name : `Panel ${index + 1}`;
    const panel = sharedPanel(raw);

    const reasons = checkPanel(panel);

    if (reasons.length > 0) {
      result.refused.push({ name: label, reason: reasons.join(' ') });
      return;
    }

    if (result.library.length >= LIBRARY_MAX) {
      result.refused.push({ name: label, reason: `The library holds up to ${LIBRARY_MAX} panels.` });
      return;
    }

    let name = panel.name;

    // the base is cut short of the suffix, so the name a repeat is saved under still fits its limit
    for (let copy = 2; result.library.some((held) => held.name === name); copy++) {
      name = `${cutToBytes(panel.name, PANEL_LIMITS.name - byteLength(` (${copy})`))} (${copy})`;
    }

    // panels following one complication share its slot, so one brought in takes the gauge of a panel
    // already following it, and the bar a placed panel draws never changes under the wearer
    const sharing = panel.complication !== undefined ? result.library.find((held) => held.complication === panel.complication) : undefined;
    const taken: PanelDef = { ...panel, name, id: newId() };

    if (sharing) {
      if (Array.isArray(sharing.gauges)) {
        taken.gauges = sharing.gauges.map((gauge) => ({ ...gauge }));
      } else {
        delete taken.gauges;
      }
    }

    result.library.push(taken);
    result.taken.push(name);
  });

  return result;
}

/** Where every placed reading sits, as the slot handout keeps it from one save to the next. */
export interface SlotAssignment {
  /** Each placed panel's watch number, 1 to `READINGS_PANELS_MAX`, by panel id. */
  numbers: Record<string, number>;
  /** Each placed reading's first slot, by reading: a panel id, or `complication:n` for one shared by every panel following complication n. */
  slots: Record<string, number>;
  /** How many slots each placed reading takes, by reading, so the next handout knows the run each one held. */
  sizes: Record<string, number>;
  /** How many readings the placed panels take. */
  used: number;
  /** True when the placed panels need more readings than the `READINGS_SLOTS_MAX` slots, or more than `READINGS_PANELS_MAX` numbers, so the save has to be refused. */
  over: boolean;
  /** True when no free run fitted a reading and every reading was handed out afresh from slot 0. */
  repacked: boolean;
}

/**
 * The reading a panel takes: its own, with one slot for each field up to 3, or the one slot every panel
 * following its complication shares.
 *
 * @param id The panel's id.
 * @param panel The panel.
 * @return The reading's key, the panel id or `complication:n`, and how many slots it takes.
 */
export function panelReading(id: string, panel: PanelDef): { key: string; size: number } {
  if (panel.complication !== undefined) {
    return { key: `complication:${panel.complication}`, size: 1 };
  }

  return { key: id, size: Math.max(1, Math.min(panel.from ? panel.from.fields.length : 1, 3)) };
}

/**
 * Hands out the watch numbers and slots for every panel the saved layouts place.
 *
 * Every saved layout counts, the spare ones too, since a layout can only name a panel by its watch
 * number. A panel keeps the number and the run of slots it had while any layout places it, so an
 * edit to one panel never moves another's reading. A new reading takes the lowest run of free slots it
 * needs, and one that grew takes the slots after its own when they are free. When no run fits but the
 * count does, every reading is handed out afresh from slot 0, in watch number order. Panels following
 * the same complication share one slot.
 *
 * @param layouts Each saved layout's placed panel ids.
 * @param panels The library, by panel id.
 * @param before The assignment the last save kept, or null for none.
 * @return The new assignment.
 */
export function assignSlots(layouts: readonly (readonly string[])[], panels: Readonly<Record<string, PanelDef>>, before: SlotAssignment | null): SlotAssignment {
  const count = WIRE_CAPS.READINGS_SLOTS_MAX;
  // a loop rather than flat, which an Android web view before 73 does not have
  const every: string[] = [];

  layouts.forEach((layout) => every.push(...layout));

  const placed = [...new Set(every)].filter((id) => panels[id]);
  const numbers: Record<string, number> = {};
  const taken = new Set<number>();
  let over = false;

  // numbers kept first, then the lowest free one for each panel new to the layouts
  for (const id of placed) {
    const kept = before?.numbers[id];

    if (kept !== undefined && !taken.has(kept)) {
      numbers[id] = kept;
      taken.add(kept);
    }
  }

  for (const id of placed) {
    if (numbers[id] !== undefined) {
      continue;
    }

    let number = 1;

    while (taken.has(number)) {
      number++;
    }

    if (number > WIRE_CAPS.READINGS_PANELS_MAX) {
      over = true;
      continue;
    }

    numbers[id] = number;
    taken.add(number);
  }

  // one entry for each reading, in watch number order
  const readings = new Map<string, number>();

  placed.filter((id) => numbers[id] !== undefined).sort((a, b) => numbers[a] - numbers[b]).forEach((id) => {
    const reading = panelReading(id, panels[id]);

    readings.set(reading.key, Math.max(readings.get(reading.key) || 0, reading.size));
  });

  const used = [...readings.values()].reduce((sum, size) => sum + size, 0);

  if (used > count) {
    over = true;
  }

  const slots: Record<string, number> = {};
  const busy = new Array(count).fill(false);
  const free = (first: number, size: number) => first >= 0 && first + size <= busy.length && busy.slice(first, first + size).every((slot) => !slot);
  const hold = (first: number, size: number, value: boolean) => busy.fill(value, first, first + size);
  let repacked = false;

  // every reading holds the run it had first, cut to its new size when it shrank, so one that grew
  // can never take a slot another reading still holds
  readings.forEach((size, key) => {
    const kept = before?.slots[key];
    const had = Math.min(before?.sizes?.[key] ?? size, size);

    if (kept !== undefined && free(kept, had)) {
      slots[key] = kept;
      hold(kept, had, true);
    }
  });

  // then a reading that grew takes the slots after its run when they are free, and moves otherwise
  readings.forEach((size, key) => {
    const kept = slots[key];
    const had = Math.min(before?.sizes?.[key] ?? size, size);

    if (kept === undefined || had === size) {
      return;
    }

    if (free(kept + had, size - had)) {
      hold(kept + had, size - had, true);
      return;
    }

    hold(kept, had, false);
    delete slots[key];
  });

  const unplaced = [...readings.entries()].filter(([key]) => slots[key] === undefined);

  for (const [key, size] of unplaced) {
    const first = busy.findIndex((_slot, at) => free(at, size));

    if (first < 0) {
      repacked = true;
      break;
    }

    slots[key] = first;
    hold(first, size, true);
  }

  if (repacked && !over) {
    let next = 0;

    readings.forEach((size, key) => {
      slots[key] = next;
      next += size;
    });
  }

  // a loop rather than Object.fromEntries, which an Android web view before 73 does not have
  const sizes: Record<string, number> = {};

  readings.forEach((size, key) => {
    sizes[key] = size;
  });

  return { numbers, slots, sizes, used, over, repacked: repacked && !over };
}

/**
 * Builds the records `packReadingsPanels` writes into `READINGS_PANELS`, one for each watch number.
 *
 * @param assignment The slot handout.
 * @param panels The library, by panel id.
 * @return One record for each watch number, MOD_PLUGIN_1 first, null for a free one.
 */
export function panelPlaces(assignment: SlotAssignment, panels: Readonly<Record<string, PanelDef>>): (PanelPlace | null)[] {
  const places: (PanelPlace | null)[] = new Array(WIRE_CAPS.READINGS_PANELS_MAX).fill(null);

  for (const [id, number] of Object.entries(assignment.numbers)) {
    const panel = panels[id];
    const reading = panel ? panelReading(id, panel) : null;
    const first = reading ? assignment.slots[reading.key] : undefined;

    if (!panel || !reading || first === undefined) {
      continue;
    }

    places[number - 1] = {
      fields: reading.size,
      complication: panel.complication || 0,
      firstSlot: first,
      style: reading.size === 1 ? 'big' : panel.style,
      header: panel.header,
      colours: colourBytes(panel.colours),
      border: panel.border !== false,
    };
  }

  return places;
}

/**
 * The placed panels the watch keeps, in the order the kept text takes them: the panels the watch's own
 * layouts place first, by watch number, then the ones only spare layouts place. A reinstall brings
 * back only the watch's own layouts, so a full text never drops a panel the watch is showing.
 *
 * @param assignment The slot handout.
 * @param panels The library, by panel id.
 * @param watchLayouts The placed panel ids of the layouts the watch shows: day, night, and Quiet Time.
 * @return The panels, in order.
 */
export function keptPanels(assignment: SlotAssignment, panels: Readonly<Record<string, PanelDef>>, watchLayouts: readonly (readonly string[])[]): KeptPanel[] {
  const shown = new Set<string>();

  watchLayouts.forEach((layout) => layout.forEach((id) => shown.add(id)));
  const ids = Object.keys(assignment.numbers).sort((a, b) => Number(shown.has(b)) - Number(shown.has(a)) || assignment.numbers[a] - assignment.numbers[b]);

  return ids.map((id) => {
    const panel = panels[id];

    return {
      number: assignment.numbers[id],
      complication: panel.complication,
      from: panel.complication === undefined ? panel.from : undefined,
      ownText: panel.ownText,
      gauges: Array.isArray(panel.gauges) ? panel.gauges : undefined,
    };
  });
}

/**
 * Rebuilds the assignment the last save kept, from each panel's watch number and the slot its
 * `READINGS_PANELS` record reads, so a builder opening the page hands out slots from where the watch
 * already reads them rather than from nothing.
 *
 * A panel whose record is free, or says it follows a complication when the panel does not, or the
 * other way round, is left out, since the record no longer belongs to it.
 *
 * @param library The library.
 * @param places The `READINGS_PANELS` records, one for each watch number, as `readReadingsPanels` gives them.
 * @return The assignment, never over and never repacked.
 */
export function assignmentFrom(library: readonly PanelDef[], places: readonly (PanelPlace | null)[]): SlotAssignment {
  const numbers: Record<string, number> = {};
  const slots: Record<string, number> = {};
  const sizes: Record<string, number> = {};

  for (const panel of library) {
    const place = panel.number !== undefined ? places[panel.number - 1] : null;

    if (!panel.id || !place || (place.complication || 0) !== (panel.complication || 0)) {
      continue;
    }

    const reading = panelReading(panel.id, panel);

    numbers[panel.id] = panel.number as number;
    slots[reading.key] = place.firstSlot;
    sizes[reading.key] = place.fields;
  }

  const used = Object.keys(sizes).reduce((sum, key) => sum + sizes[key], 0);

  return { numbers, slots, sizes, used, over: false, repacked: false };
}

/** A colour byte from a record back as the hex a panel keeps, or `theme` for 0. */
function colourHex(byte: number): string {
  if (!byte) {
    return 'theme';
  }

  const level = (shift: number) => ['00', '55', 'AA', 'FF'][(byte >> shift) & 3];

  return `#${level(4)}${level(2)}${level(0)}`;
}

/** A record's five colour bytes back as the hexes a panel keeps, all theme for none. */
function colourHexes(bytes: PanelColourBytes | null): PanelColours {
  const hex = (channel: keyof PanelColourBytes) => colourHex(bytes ? bytes[channel] : 0);

  return { accent: hex('accent'), value: hex('value'), icon: hex('icon'), sub: hex('sub'), background: hex('background') };
}

/**
 * Rebuilds library entries from the kept text, for a page opened after the Pebble app was
 * reinstalled, when the library is empty and the watch handed the placed panels back.
 *
 * Each panel's look comes from its `READINGS_PANELS` record and its size from the layouts that place
 * it, since the kept text holds neither. Its name is the catalogue's label for its instance when the
 * phone has read it, "Complication N" for one following a complication, and "Panel N" otherwise, N
 * being its watch number. A panel no layout places has no size to take, so it is left out and logged.
 *
 * @param kept The kept panels, as `readKeptPanels` gives them.
 * @param places The `READINGS_PANELS` records, one for each watch number.
 * @param sizes Each placed panel's size, by watch number, as the builder reads it off the layouts.
 * @param catalogue The catalogue the page holds, for plugin names and instance labels, or null for none.
 * @param newId Makes the library's own id for each panel.
 * @return The rebuilt panels, each with its watch number.
 */
export function panelsFromKept(kept: readonly KeptPanel[], places: readonly (PanelPlace | null)[], sizes: Readonly<Record<number, PanelSize>>, catalogue: PanelCatalogue | null, newId: () => string): PanelDef[] {
  const panels: PanelDef[] = [];

  for (const panel of kept) {
    const size = sizes[panel.number];

    if (!size) {
      console.log(`Readings: kept panel ${panel.number} is on no layout, so it was not rebuilt`);
      continue;
    }

    const place = places[panel.number - 1];
    const look = {
      size,
      style: place ? place.style : 'big' as const,
      header: place ? place.header : 'name' as const,
      ownText: panel.ownText,
      colours: colourHexes(place ? place.colours : null),
      border: place ? place.border !== false : true,
      number: panel.number,
      ...(panel.gauges ? { gauges: panel.gauges } : {}),
    };

    if (panel.complication !== undefined) {
      panels.push({ id: newId(), name: `Complication ${panel.complication}`, complication: panel.complication, ...look });
      continue;
    }

    if (!panel.from) {
      continue;
    }

    const uuid = panel.from.plugin.uuid;
    const listed = (catalogue?.plugins || []).find((plugin) => typeof plugin.uuid === 'string' && plugin.uuid.toLowerCase() === uuid);
    const copied = catalogue?.copy?.[uuid];
    const instance = (copied?.sources?.[panel.from.source] || []).find((each) => each.id === panel.from?.instance.id);
    // each name is cut to the limit checkPanel holds it to, or a rebuilt panel could never be saved again
    const label = cutToBytes(instance?.name || '', PANEL_LIMITS.instanceLabel);
    const from = {
      ...panel.from,
      plugin: { uuid, name: cutToBytes(listed?.name || copied?.name || '', PANEL_LIMITS.pluginName) },
      instance: { id: panel.from.instance.id, label },
    };

    panels.push({ id: newId(), name: label ? cutToBytes(label, PANEL_LIMITS.name) : `Panel ${panel.number}`, from, ...look });
  }

  return panels;
}

/** What one save writes for Plugin panels. */
export interface PanelSettings {
  /** The slot handout the save used. */
  assignment: SlotAssignment;
  /** The `READINGS_PANELS` text. */
  readingsPanels: string;
  /** The kept text the watch keeps for a restore. */
  kept: string;
  /** The watch numbers of the placed panels the kept text had no room for. */
  notKept: number[];
  /** The library's JSON, with each placed panel's watch number set and every other panel's cleared. */
  libraryText: string;
}

/**
 * Works out everything one save writes for Plugin panels, in one call, so a builder writes the three
 * stores from one handout and they can never disagree.
 *
 * @param layoutIds Each saved layout's placed panel ids, every saved layout, the spare ones too.
 * @param watchLayoutIds The placed panel ids of the layouts the watch shows: day, night, and Quiet Time.
 * @param library The library, each panel with its id.
 * @param before The assignment to keep numbers and slots from, or null for none.
 * @return The handout and the three texts.
 */
export function panelSettings(layoutIds: readonly (readonly string[])[], watchLayoutIds: readonly (readonly string[])[], library: readonly PanelDef[], before: SlotAssignment | null): PanelSettings {
  const byId: Record<string, PanelDef> = {};

  library.forEach((panel) => {
    if (panel.id) {
      byId[panel.id] = panel;
    }
  });

  const assignment = assignSlots(layoutIds, byId, before);
  const pack = packKeptPanels(keptPanels(assignment, byId, watchLayoutIds));
  const panels = library.map((panel) => {
    const rest: PanelDef = { ...panel };
    const number = panel.id ? assignment.numbers[panel.id] : undefined;

    delete rest.number;

    return number !== undefined ? { ...rest, number } : rest;
  });

  return {
    assignment,
    readingsPanels: packReadingsPanels(panelPlaces(assignment, byId)),
    kept: pack.text,
    notKept: pack.left,
    libraryText: JSON.stringify({ format: PANELS_FORMAT, version: PANELS_VERSION, panels }),
  };
}

/**
 * Empties the Plugin panel records out of a layout string, for a layout brought in from another face
 * or phone, where a watch number names a panel this library may not hold.
 *
 * @param layout The layout string, records as `module,row,col,w,h;`.
 * @param firstId The id of MOD_PLUGIN_1 on this face. The other numbers follow it.
 * @param keep The watch numbers to keep, empty to empty every one.
 * @return The layout without those records, and how many it emptied.
 */
export function emptyPluginRecords(layout: string, firstId: number, keep: readonly number[] = []): { layout: string; emptied: number } {
  let emptied = 0;
  const records = layout.split(';').filter((record) => record !== '').filter((record) => {
    const id = parseInt(record.split(',')[0], 10);
    const number = id - firstId + 1;
    const plugin = number >= 1 && number <= WIRE_CAPS.READINGS_PANELS_MAX;

    if (plugin && !keep.includes(number)) {
      emptied++;
      return false;
    }

    return true;
  });

  return { layout: records.map((record) => `${record};`).join(''), emptied };
}

/**
 * The hidden rows a face's page needs for Plugin panels: where each reading sits, the placed panels
 * the watch keeps, the library, and the catalogue the editor lists from. A face puts them on its page
 * beside its layout builder.
 *
 * @return The rows.
 */
export function pluginPanelRows(): ClayConfigItem[] {
  return [
    { type: 'hiddenStore', messageKey: 'READINGS_PANELS', defaultValue: '' } as ClayConfigItem,
    { type: 'hiddenStore', messageKey: 'READINGS_PANELS_KEPT', defaultValue: '' } as ClayConfigItem,
    { type: 'hiddenStore', messageKey: 'READINGS_PANEL_LIBRARY', defaultValue: JSON.stringify({ format: PANELS_FORMAT, version: PANELS_VERSION, panels: [] }) } as ClayConfigItem,
    { type: PANEL_CATALOGUE_TYPE, defaultValue: '' },
  ];
}

export default { pickOptions, catalogueHas, pickedFrom, permissionNames, readPlugin, readPicks, checkPanel, exportPanels, importPanels, panelReading, assignSlots, assignmentFrom, panelsFromKept, panelSettings, panelPlaces, keptPanels, emptyPluginRecords, pluginPanelRows, colourByte, gaugeModes, defaultGauge, shareComplicationGauge };
