/**
 * What one Plugin panel holds, and the two texts the phone keeps panels in: the library the settings
 * page saves, and the kept text the watch holds for a restore.
 *
 * A panel either shows up to three fields of one instance of a plugin's source, or follows one of the
 * Pebble app's complications, which gives it one field. The library is the page's own JSON, kept off
 * the watch. The kept text is the placed panels packed small enough for the watch to keep across
 * `READINGS_KEPT_MAX` bytes, one record each, so a reinstalled Pebble app gets them back.
 *
 * Nothing here imports the readings driver, so the settings page's builder can use it without pulling
 * the driver in.
 */

import { WIRE_CAPS } from '../pkjs/wire';

/** The sizes a Plugin panel comes in. */
export type PanelSize = '1x2' | '1x4' | '2x2' | '2x4';

/** How many fields each size holds. */
export const PANEL_FIELDS: Record<PanelSize, number> = { '1x2': 1, '1x4': 2, '2x2': 3, '2x4': 3 };

/** The plugin fields a panel shows: which plugin, which source, which instance, and which properties. */
export interface PanelPluginSource {
  /** The plugin, by its uuid, lowercase and dashed, and its name as last seen. */
  plugin: { uuid: string; name: string };
  /** The source, as `category/item`. */
  source: string;
  /** The instance, by its `instanceId` or `#n` for its position, and its label as last seen. */
  instance: { id: string; label: string };
  /** One to three property names, all of that instance. */
  fields: string[];
}

/** The word written after a goal caption's number. */
export type GaugeWord = 'goal' | 'limit' | 'left';

/**
 * One number field's gauge: off, the bar from the plugin's own range, or the wearer's own goal.
 *
 * `plugin` is what every field does when it has no choice saved. A word draws the OF caption under the
 * value, `goal` always has one, and `off` never does.
 */
export interface FieldGauge {
  mode: 'off' | 'plugin' | 'goal';
  /** The goal the bar fills to, at least 0.1 with one decimal place at most. Only for `goal`. */
  goal?: number;
  /** The word after the caption's number. Needed for `goal`, optional for `plugin`. */
  word?: GaugeWord;
}

/** The letter each word takes in a kept record. */
const WORD_LETTERS: Record<GaugeWord, string> = { goal: 'g', limit: 'l', left: 't' };

/** A Plugin panel's four colours, each `theme` or the hex of one of the 64 Pebble colours. */
export interface PanelColours {
  /** The header block, border, and bar. */
  accent: string;
  /** The reading. */
  value: string;
  /** The icon. */
  icon: string;
  /** The caption line. */
  sub: string;
}

/** Every colour on the theme, as a new panel starts. */
export const THEME_COLOURS: PanelColours = { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme' };

/**
 * A panel's four colours from what a library or shared file holds. A panel saved with one `colour`
 * paints its header, border, reading, and icon in it, so that colour reads as the accent, value, and
 * icon, and the caption stays on the theme. A channel that is not text reads as the theme, and the
 * page's own checks refuse a bad colour where a wearer can see why.
 *
 * @param raw The saved panel, with `colours` or an older single `colour`.
 * @return The four colours.
 */
export function panelColours(raw: unknown): PanelColours {
  const saved = raw && typeof raw === 'object' ? (raw as { colours?: unknown; colour?: unknown }) : {};
  const text = (value: unknown) => (typeof value === 'string' ? value : 'theme');

  if (saved.colours && typeof saved.colours === 'object') {
    const colours = saved.colours as Partial<Record<keyof PanelColours, unknown>>;

    return { accent: text(colours.accent), value: text(colours.value), icon: text(colours.icon), sub: text(colours.sub) };
  }

  const one = text(saved.colour);

  return { accent: one, value: one, icon: one, sub: 'theme' };
}

/** One Plugin panel, as the library keeps it. */
export interface PanelDef {
  /** The library's own id for it, which a layout's placements and the slot handout go by. Not exported. */
  id?: string;
  /** The wearer's name for it. */
  name: string;
  size: PanelSize;
  style: 'big' | 'rows';
  header: 'name' | 'field' | 'own' | 'off';
  /** The wearer's own header text, used when header is own. */
  ownText: string;
  /** Its four colours, each `theme` or the hex of one of the 64 Pebble colours, such as `#00AA55`. */
  colours: PanelColours;
  /** Whether it draws its border. Left out reads as drawn, so a shared file with no border choice keeps its borders. */
  border?: boolean;
  /** The watch number it was given once placed, 1 to `READINGS_PANELS_MAX`, or undefined while it is not placed. */
  number?: number;
  /** The complication it follows, 1 to `READINGS_COMPLICATIONS`, in place of plugin fields. */
  complication?: number;
  /** The plugin fields it shows, when it follows no complication. */
  from?: PanelPluginSource;
  /**
   * Each field's gauge, in field order. A field with no entry draws the plugin's own bar, so a panel
   * saved without gauges draws the plugin's bars.
   */
  gauges?: FieldGauge[];
}

/** What the watch keeps of one placed panel: just enough to read it again. */
export interface KeptPanel {
  /** Its watch number, 1 to `READINGS_PANELS_MAX`. */
  number: number;
  /** The complication it follows, or undefined for plugin fields. */
  complication?: number;
  /** The plugin fields, for a panel that follows no complication. The names as last seen are left empty. */
  from?: PanelPluginSource;
  /** The wearer's own header text. */
  ownText: string;
  /** Each field's gauge, or undefined when every field draws the plugin's own bar. */
  gauges?: FieldGauge[];
}

/** The characters a base64url digit can be, in order. */
const BASE64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/**
 * Whether a text is a uuid, dashed, in either case.
 *
 * @param text The value to check, which may be anything.
 * @return True for a dashed uuid.
 */
export function isUuid(text: unknown): text is string {
  return typeof text === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text);
}

/**
 * Writes a uuid as 22 base64url characters, so a kept panel spends 22 bytes on it rather than 36.
 *
 * @param uuid The uuid, dashed.
 * @return The short form, or an empty string for a text that is not a uuid.
 */
export function shortUuid(uuid: string): string {
  if (!isUuid(uuid)) {
    return '';
  }

  const hex = uuid.replace(/-/g, '');
  let bits = '';

  for (const digit of hex) {
    bits += parseInt(digit, 16).toString(2).padStart(4, '0');
  }

  // 128 bits make 21 whole digits and 2 bits over, which the last digit holds at its top
  bits += '0000';
  let text = '';

  for (let at = 0; at < bits.length; at += 6) {
    text += BASE64URL[parseInt(bits.slice(at, at + 6), 2)];
  }

  return text;
}

/**
 * Reads a short uuid back into the dashed lowercase form the Pebble app compares uuids as.
 *
 * @param text The 22 characters.
 * @return The uuid, or null for a text that is not one.
 */
export function longUuid(text: string): string | null {
  if (typeof text !== 'string' || text.length !== 22) {
    return null;
  }

  let bits = '';

  for (const char of text) {
    const value = BASE64URL.indexOf(char);

    if (value < 0) {
      return null;
    }

    bits += value.toString(2).padStart(6, '0');
  }

  let hex = '';

  for (let at = 0; at < 128; at += 4) {
    hex += parseInt(bits.slice(at, at + 4), 2).toString(16);
  }

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Writes a text into a kept record, with `\`, `|`, and a line break each escaped by a `\`. */
function escape(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, '\\n');
}

/** Splits one kept record on its unescaped bars, reading each escape back. */
function splitRecord(record: string): string[] {
  const parts: string[] = [];
  let part = '';

  for (let at = 0; at < record.length; at++) {
    const char = record[at];

    if (char === '\\' && at + 1 < record.length) {
      const next = record[at + 1];

      part += next === 'n' ? '\n' : next;
      at++;
    } else if (char === '|') {
      parts.push(part);
      part = '';
    } else {
      part += char;
    }
  }

  parts.push(part);

  return parts;
}

/**
 * The UTF-8 bytes a text takes.
 *
 * @param text The text to measure.
 * @return Its length in UTF-8 bytes.
 */
export function utf8Bytes(text: string): number {
  return new TextEncoder().encode(text).length;
}

/**
 * Writes the gauges as a kept record's trailing part: one entry a field joined by `/`, empty for the
 * plugin's bar with no word, the word's letter alone for the plugin's bar with a word, `o` for off, and
 * the goal with its letter, such as `10000g`. Trailing empty entries go, so a record ends `10000g`, and
 * a panel whose every field draws the plugin's bar with no word writes no part at all.
 *
 * @param gauges The gauges, or undefined.
 * @return The part, or empty for none.
 */
export function gaugePart(gauges: readonly FieldGauge[] | undefined): string {
  const entries = (gauges || []).map((gauge) => {
    if (!gauge || typeof gauge !== 'object') {
      return '';
    }

    const letter = gauge.word && Object.prototype.hasOwnProperty.call(WORD_LETTERS, gauge.word) ? WORD_LETTERS[gauge.word] : '';

    if (gauge.mode === 'off') {
      return 'o';
    }

    if (gauge.mode === 'goal' && typeof gauge.goal === 'number' && letter) {
      return `${gauge.goal}${letter}`;
    }

    return gauge.mode === 'plugin' ? letter : '';
  });

  while (entries.length > 0 && entries[entries.length - 1] === '') {
    entries.pop();
  }

  return entries.join('/');
}

/**
 * Reads a kept record's trailing part back into gauges. An entry that does not read is the plugin's
 * bar, so one damaged entry costs only its own bar.
 *
 * @param part The part, or undefined for a record without one.
 * @return The gauges, or undefined when every field draws the plugin's bar with no word.
 */
export function readGaugePart(part: string | undefined): FieldGauge[] | undefined {
  if (!part) {
    return undefined;
  }

  const byLetter: Record<string, GaugeWord> = { g: 'goal', l: 'limit', t: 'left' };

  return part.split('/').map((entry): FieldGauge => {
    if (entry === 'o') {
      return { mode: 'off' };
    }

    const parsed = /^(\d+(?:\.\d)?)?([glt])$/.exec(entry);

    if (!parsed) {
      return { mode: 'plugin' };
    }

    const word = byLetter[parsed[2]];

    return parsed[1] === undefined ? { mode: 'plugin', word } : { mode: 'goal', goal: Number(parsed[1]), word };
  });
}

/**
 * Writes one kept panel as its record, or null for one that cannot be written.
 *
 * A complication panel is `<number>|c<complication>|<own text>`, and a plugin panel is
 * `<number>|<uuid in 22 characters>|<category/item>|<instanceId>|<fields joined by />|<own text>`. The
 * watch number is one hex digit, 0 for the first. Either ends with `|<gauges>` when a field has a gauge
 * choice other than the plugin's bar with no word.
 */
function recordOf(panel: KeptPanel): string | null {
  const number = (panel.number - 1).toString(16).toUpperCase();

  if (!Number.isInteger(panel.number) || panel.number < 1 || panel.number > WIRE_CAPS.READINGS_PANELS_MAX) {
    return null;
  }

  const gauges = gaugePart(panel.gauges);
  const tail = gauges ? `|${gauges}` : '';

  if (panel.complication !== undefined) {
    return `${number}|c${panel.complication}|${escape(panel.ownText)}${tail}`;
  }

  const from = panel.from;
  const uuid = from ? shortUuid(from.plugin.uuid) : '';

  if (!from || !uuid || from.fields.length === 0) {
    return null;
  }

  return `${number}|${uuid}|${escape(from.source)}|${escape(from.instance.id)}|${escape(from.fields.join('/'))}|${escape(panel.ownText)}${tail}`;
}

/** What packing the kept text gave: the text, and the watch numbers it left out for want of room. */
export interface KeptPack {
  text: string;
  /** The watch numbers of the panels past the cap, which the library marks as not kept on the watch. */
  left: number[];
}

/**
 * Packs the placed panels into the kept text, one record a line, as many as fit `READINGS_KEPT_MAX`
 * bytes.
 *
 * The panels go in the order given. The caller puts the panels the watch's own layouts place first,
 * since a reinstall brings back only those layouts, so a full text never drops a panel the watch is
 * showing.
 *
 * @param panels The placed panels, in the order to keep them.
 * @return The text and the panels it had no room for.
 */
export function packKeptPanels(panels: readonly KeptPanel[]): KeptPack {
  let text = '';
  const left: number[] = [];

  for (const panel of panels) {
    const record = recordOf(panel);

    if (record === null) {
      continue;
    }

    const next = text === '' ? record : `${text}\n${record}`;

    if (utf8Bytes(next) > WIRE_CAPS.READINGS_KEPT_MAX) {
      left.push(panel.number);
      continue;
    }

    text = next;
  }

  return { text, left };
}

/**
 * Reads the kept text back into its panels. A record that does not read clean is skipped, so one
 * damaged panel costs only itself.
 *
 * @param text The kept text, or anything else for none.
 * @return The panels it holds.
 */
export function readKeptPanels(text: unknown): KeptPanel[] {
  if (typeof text !== 'string' || text === '') {
    return [];
  }

  const panels: KeptPanel[] = [];

  // a line break inside a record is written as a backslash and an n, so every bare one ends a record
  for (const record of text.split('\n')) {
    const parts = splitRecord(record);
    const number = parseInt(parts[0], 16) + 1;

    if (!/^[0-9A-Fa-f]$/.test(parts[0] || '')) {
      continue;
    }

    const complication = /^c([1-9])$/.exec(parts[1] || '');

    if (complication && (parts.length === 3 || parts.length === 4)) {
      const which = Number(complication[1]);
      const gauges = readGaugePart(parts[3]);

      if (which <= WIRE_CAPS.READINGS_COMPLICATIONS) {
        panels.push({ number, complication: which, ownText: parts[2], ...(gauges ? { gauges } : {}) });
      }

      continue;
    }

    const uuid = longUuid(parts[1] || '');
    const fields = (parts[4] || '').split('/').filter((field) => field !== '');

    if ((parts.length !== 6 && parts.length !== 7) || !uuid || (parts[2] || '').split('/').length !== 2 || fields.length === 0) {
      continue;
    }

    const gauges = readGaugePart(parts[6]);

    panels.push({
      number,
      from: { plugin: { uuid, name: '' }, source: parts[2], instance: { id: parts[3], label: '' }, fields },
      ownText: parts[5],
      ...(gauges ? { gauges } : {}),
    });
  }

  return panels;
}

/** A field a damaged save may have left out is fine, and anything else has to be text. */
function isTextOrMissing(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}

/**
 * Whether an entry has the shape the driver reads off a panel: a complication number, or plugin
 * fields with a text uuid, source, and instance id and a list of text field names. Anything else a
 * damaged save holds would throw where the driver reads it, and take the whole phone side with it.
 */
function isPanelShape(entry: unknown): entry is PanelDef {
  if (!entry || typeof entry !== 'object' || typeof (entry as PanelDef).size !== 'string') {
    return false;
  }

  const panel = entry as PanelDef;

  // a name or own text that is not text would throw where the page escapes it into the kept text
  if (!isTextOrMissing(panel.name) || !isTextOrMissing(panel.ownText)) {
    return false;
  }

  if (panel.complication !== undefined) {
    return Number.isInteger(panel.complication);
  }

  const from = panel.from as Partial<PanelPluginSource> | undefined;

  return Boolean(from) && typeof from?.plugin?.uuid === 'string' && typeof from.source === 'string' && typeof from.instance?.id === 'string' &&
    Array.isArray(from.fields) && from.fields.every((field) => typeof field === 'string');
}

/** The library as read, and whether its text read as a library at all. */
export interface LibraryState {
  /** Each entry that looks like a panel. */
  panels: PanelDef[];
  /**
   * True when the text is a library, even an empty one. False for a missing store, an empty text, or
   * one that does not read, which a builder must not take as the wearer having no panels.
   */
  parsed: boolean;
}

/**
 * Reads the library the settings page saved and says whether it read. A builder needs the difference,
 * since a page whose store is missing or damaged would otherwise read as a library with no panels and
 * empty every placement the wearer made.
 *
 * @param text The library's JSON as the page saved it, or anything else for none.
 * @return The panels, and whether the text read as a library.
 */
export function readLibraryState(text: unknown): LibraryState {
  if (typeof text !== 'string' || text === '') {
    return { panels: [], parsed: false };
  }

  try {
    const parsed: unknown = JSON.parse(text);

    if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { panels?: unknown }).panels)) {
      return { panels: [], parsed: false };
    }

    // a library saved with one colour per panel reads into the four the panels keep now
    const panels = (parsed as { panels: unknown[] }).panels.filter(isPanelShape).map((panel) => {
      const read = { ...panel, colours: panelColours(panel) } as PanelDef & { colour?: unknown };

      delete read.colour;

      return read;
    });

    return { panels, parsed: true };
  } catch (error) {
    console.log('Readings: the saved plugin panel library is not JSON, so it reads as empty');
    return { panels: [], parsed: false };
  }
}

/**
 * Reads the library the settings page saved, keeping each entry that looks like a panel. The page's
 * own checks run on import and in the editor, so this only guards the driver against a damaged save.
 *
 * @param text The library's JSON as the page saved it, or anything else for none.
 * @return The panels.
 */
export function readLibrary(text: unknown): PanelDef[] {
  return readLibraryState(text).panels;
}

export default { packKeptPanels, readKeptPanels, readLibrary, readLibraryState, panelColours, shortUuid, longUuid, isUuid, utf8Bytes, gaugePart, readGaugePart, PANEL_FIELDS };
