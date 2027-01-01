/**
 * The full backup: every setting and everything the face edits as one piece of text the wearer copies out, and
 * an import that reads one back as one undo step.
 *
 * The file holds each key the way the save writes it, the same values the phone keeps, so it needs no codec of
 * its own. Its keys sit in groups, and a group goes in all together or not at all. The face names its own
 * groups, each with the keys it writes and the page's sections whose rows file under it, and Settings holds
 * every other row on the page.
 *
 * Left out always: the keys the face names as this phone's own. A face that draws an API key row, the rows the
 * framework's KEYED_SELECTS pairs with a provider select, has to leave it out, since a backup gets shared. It
 * also needs an Include API Keys switch, and an import that swaps the key row when it changes the provider, or
 * an imported provider would go out with this phone's key for another one.
 *
 * Nothing here draws, so the card on the Settings page is a thin view over it.
 */

import { flatOptions } from '../../../../ts/clay/rows';
import { readPlace } from '../../../../ts/pkjs/place';
import { byteLength } from '../../../../ts/pkjs/wire';
import { readLibraryState } from '../../../../ts/readings/panel-records';
import { IMPORT_BYTES_MAX, IMPORT_PANELS_MAX, LIBRARY_MAX, PANELS_FORMAT, PANELS_VERSION } from '../../../../ts/readings/plugin-panels';
import type { PanelCatalogue, SlotAssignment } from '../../../../ts/readings/plugin-panels';
import type { Noun } from '../library/role-library';
import type { Page, Row } from '../rows/page';
import { writeDoc } from '../store/doc';
import type { Doc } from '../store/doc';
import { readSettings } from '../store/values';
import type { SettingValue } from '../store/values';
import type { FaceModel } from '../app.models';
import { joinNames } from '../words';

/** What the file says it is. */
export const BACKUP_FORMAT = 'pebble-settings-backup';

/** The newest file this page reads, and the one it writes. */
export const BACKUP_VERSION = 1;

/** The group every row no face group names files under. */
export const SETTINGS_GROUP = 'settings';

/**
 * The keys the Plugin panel library, where each reading sits on this watch, and the panels kept for a reinstall are
 * saved under, the same as `numbered-panels.ts` names them. They are written out here, since the shell keeps off
 * the plugin pages.
 */
const LIBRARY_KEY = 'READINGS_PANEL_LIBRARY';
const PANELS_KEY = 'READINGS_PANELS';
const KEPT_KEY = 'READINGS_PANELS_KEPT';

/** Where a backup was made. */
export type BackupFrom = 'phone' | 'browser';

/** The face a backup belongs to. */
export interface BackupApp {
  uuid: string;
  name: string;
}

/**
 * The face a backup belongs to, from the name and uuid its `SettingsEntry` carries.
 *
 * @param name The face's name.
 * @param uuid The face's uuid.
 * @return The app a backup carries.
 */
export function backupApp(name: string, uuid: string): BackupApp {
  return { uuid, name };
}

/** The file as it is written. */
export interface BackupFile {
  format: string;
  version: number;
  app: BackupApp;
  /** The watch it was made on, such as emery or gabbro. */
  platform: string;
  /** Where it was made: on the phone, or on the settings site in a browser. Left out reads as the phone. */
  from?: BackupFrom;
  groups: Record<string, Record<string, SettingValue>>;
}

/** One of the face's own groups. */
export interface BackupGroup<F> {
  id: string;
  label: string;
  /** The keys the face writes itself that the group holds, ahead of its sections' rows. */
  keys: string[];
  /** The ids of the page's sections whose rows file under this group rather than Settings. */
  sections: string[];
  /**
   * For the group that holds the Plugin panel library: the key the face's looks are saved under, since they name
   * the library's panels by watch number. The backup then files the library under the group and turns away looks
   * that came without it or with one that cannot go in. Taking the group starts a fresh readings handout from the
   * backup's own numbers, and plugin panels pasted where a backup goes are told where they belong.
   */
  library?: { looks: string };
  /**
   * The summary's line for the group.
   *
   * @param read What the backup reads as.
   * @return What taking it changes, in a sentence or two.
   */
  line(read: F): string;
  /**
   * The face's part with this group's half taken from the backup.
   *
   * @param face The part as it stands.
   * @param read The part the backup reads as.
   * @return The part with the group taken.
   */
  take(face: F, read: F): F;
}

/** What the backup asks of a face. */
export interface BackupModel<F> {
  /** The face's groups, in order. Settings follows them. */
  groups: BackupGroup<F>[];
  /** The keys no backup carries, whatever a row says, since they belong to this phone. */
  local: string[];
  /** What a backup holds, as the card says it, such as "every layout, colour, and setting". */
  holds: string;
  /** What the face calls a look, for the line saying why Export waits and the library group's refusals. */
  noun: Noun;
  /**
   * Why one group's values cannot go in at all, which turns the whole backup away, or null when they can. The
   * library group's own checks run after it.
   *
   * @param group The group's id.
   * @param values Its values.
   * @return The refusal, or null.
   */
  refuse?(group: string, values: Record<string, SettingValue>): string | null;
  /**
   * Whether a value can go in for a key the face reads itself, such as a colour string, or undefined to leave
   * it to the key's row.
   *
   * @param key The key.
   * @param value The backup's value.
   * @return Whether it goes in, or undefined.
   */
  holdsValue?(key: string, value: SettingValue): boolean | undefined;
  /**
   * Reads values the way a fresh open reads the phone's settings, kept to what this watch can show. Left out,
   * the face's model reads them as the page opens them, and its opening line is the first group's note.
   *
   * @param values The values as the backup would leave them.
   * @param page The page as the phone folded it.
   * @param platform The watch.
   * @param catalogue The phone's plugins, or null.
   * @return The Doc, and a note for each group on what was left out.
   */
  read?(values: Record<string, unknown>, page: Page, platform: string, catalogue: PanelCatalogue | null): { doc: Doc<F>; notes: Record<string, string> };
}

/** A face's backup with the read an import runs, and the write it compares Docs by. */
export type FullBackup<F> = BackupModel<F> &
  Required<Pick<BackupModel<F>, 'read'>> & {
    /**
     * What a Doc saves, through the face's model, so an import that changes nothing pushes no undo step.
     *
     * @param doc The Doc.
     * @param last The handout the next save starts from.
     * @return The values by key.
     */
    write(doc: Doc<F>, last: SlotAssignment | null): Record<string, SettingValue>;
  };

/** What a backup's read and write fall back on: the face's own model. */
export interface BackupFace<F> {
  read(values: Record<string, unknown>, page: Page, platform: string, catalogue: PanelCatalogue | null): { face: F; toast?: { text: string } | null };
  write: FaceModel<F, never>['write'];
}

/**
 * A face's backup with the write taken from its model, and the read too when it leaves its own out. The read
 * opens the values as the page opens the phone's, with the opening line as the first group's note, and the
 * write is what a save writes.
 *
 * @param backup The face's backup.
 * @param model The face's model.
 * @return The backup with both.
 */
export function backupWith<F>(backup: BackupModel<F>, model: BackupFace<F>): FullBackup<F> {
  const read: FullBackup<F>['read'] = (values, page, platform, catalogue) => {
    const opened = model.read(values, page, platform, catalogue);
    const first = backup.groups[0];

    return { doc: { settings: readSettings(page, values), face: opened.face }, notes: first && opened.toast ? { [first.id]: opened.toast.text } : {} };
  };

  return { ...backup, read: backup.read || read, write: (doc, last) => writeDoc(model, doc, last).values };
}

/** A group as the backup files it: an id, the words the card shows, and the keys it holds on this page. */
interface Filed {
  id: string;
  label: string;
  keys: string[];
}

/** A list with each entry once, first place kept. */
function unique(keys: string[]): string[] {
  return keys.filter((key, index) => keys.indexOf(key) === index);
}

/**
 * The groups in order, the face's then Settings, with the keys each holds on this page.
 *
 * @param model The face's backup.
 * @param page The page as the phone folded it.
 * @return The groups.
 */
export function filedGroups<F>(model: Pick<BackupModel<F>, 'groups' | 'local'>, page: Page): Filed[] {
  const rowKeys = (wanted: (id: string) => boolean) =>
    page.sections
      .filter((section) => wanted(section.id))
      .flatMap((section) => section.rows.map((row) => row.key))
      .filter((key): key is string => Boolean(key) && !model.local.includes(key as string));
  const named = model.groups.flatMap((group) => group.sections);

  return [
    ...model.groups.map((group) => ({ id: group.id, label: group.label, keys: unique([...group.keys, ...(group.library ? [LIBRARY_KEY] : []), ...rowKeys((id) => group.sections.includes(id))]) })),
    { id: SETTINGS_GROUP, label: 'Settings', keys: unique(rowKeys((id) => !named.includes(id))) },
  ];
}

/** What to make a backup from. */
export interface ExportInput {
  app: BackupApp;
  page: Page;
  platform: string;
  /** Every value as the save writes it, which the store works out once per change. */
  values: Record<string, SettingValue>;
  /** Where the backup is made, the browser for a host with no phone behind it. Left out, the phone. */
  from?: BackupFrom;
}

/**
 * The library's text with each complication panel's pick stamp taken off, since a stamp names a pick on the
 * phone it was made on. A restore on another phone would read it as a pick that changed and warn about every
 * complication panel. Text that does not read as a library goes in as it is, and the import's checks say why.
 */
function libraryWithoutStamps(value: SettingValue): SettingValue {
  try {
    const parsed = JSON.parse(String(value));

    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.panels)) {
      return value;
    }

    const panels = parsed.panels.map((panel: unknown) => {
      if (!panel || typeof panel !== 'object') {
        return panel;
      }

      const copy = { ...(panel as Record<string, unknown>) };

      delete copy.madeFor;

      return copy;
    });

    return JSON.stringify({ ...parsed, panels });
  } catch {
    return value;
  }
}

/**
 * The backup as the file holds it, before it becomes text. The Plugin panel library goes in without its pick
 * stamps.
 *
 * @param model The face's backup.
 * @param input The face, the page, the watch, and the values.
 * @return The file.
 */
export function makeBackup<F>(model: Pick<BackupModel<F>, 'groups' | 'local'>, input: ExportInput): BackupFile {
  const groups: BackupFile['groups'] = {};

  filedGroups(model, input.page).forEach((group) => {
    const values: Record<string, SettingValue> = {};

    group.keys.forEach((key) => {
      const value = input.values[key];

      if (value === undefined) {
        return;
      }

      values[key] = key === LIBRARY_KEY ? libraryWithoutStamps(value) : value;
    });

    groups[group.id] = values;
  });

  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, app: input.app, platform: input.platform, from: input.from || 'phone', groups };
}

/**
 * The backup as the text the wearer copies.
 *
 * @param model The face's backup.
 * @param input The face, the page, the watch, and the values.
 * @return The text.
 */
export function exportBackup<F>(model: Pick<BackupModel<F>, 'groups' | 'local'>, input: ExportInput): string {
  return JSON.stringify(makeBackup(model, input));
}

/** A backup read, or why it was turned away. */
export type ReadResult = { file: BackupFile; error?: undefined } | { file?: undefined; error: string };

/** The words for a text that is not a backup at all. */
export const NOT_A_BACKUP = 'This text is not a settings backup. Copy the whole backup again, from the first { to the last }, and paste it here.';

/** A group's values, keeping only those a setting can hold. */
function readGroup(value: unknown): Record<string, SettingValue> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }

  const values: Record<string, SettingValue> = {};

  Object.entries(value as Record<string, unknown>).forEach(([key, each]) => {
    if (typeof each === 'string' || typeof each === 'number' || typeof each === 'boolean') {
      values[key] = each;
    }
  });

  return values;
}

/**
 * Reads a pasted backup, or turns it away whole: text past the most bytes a backup takes, text that is not a
 * backup, a newer format, another face's backup, a group the face refuses, or a library group whose Plugin
 * panel library cannot go in. Each refusal says why and what to do.
 *
 * The text is read with JSON.parse and never run. A value no setting can hold, such as a list, is dropped, and
 * planImport checks the rest against each setting's row.
 *
 * @param model The face's backup.
 * @param text What the wearer pasted.
 * @param app The face reading it.
 * @param most The most bytes a backup can run to.
 * @return The file, or why it was refused.
 */
export function readBackup<F>(model: Pick<BackupModel<F>, 'groups' | 'noun' | 'refuse'>, text: string, app: BackupApp, most: number): ReadResult {
  let parsed: Record<string, unknown>;

  if (byteLength(text) > most) {
    return { error: 'This text runs past ' + most / 1024 + ' KB, more than any backup holds, so nothing was imported. Copy the backup again and paste only that.' };
  }

  try {
    parsed = JSON.parse(text.trim());
  } catch {
    return { error: NOT_A_BACKUP };
  }

  if (parsed && typeof parsed === 'object' && parsed.format === PANELS_FORMAT && model.groups.some((group) => group.library)) {
    return { error: PANELS_NOT_A_BACKUP };
  }

  if (!parsed || typeof parsed !== 'object' || parsed.format !== BACKUP_FORMAT || typeof parsed.version !== 'number') {
    return { error: NOT_A_BACKUP };
  }

  if (parsed.version > BACKUP_VERSION) {
    return { error: 'This backup was made by a newer ' + app.name + '. Update ' + app.name + ' on your phone, then import it again.' };
  }

  const fileApp = parsed.app && typeof parsed.app === 'object' ? (parsed.app as Record<string, unknown>) : {};
  const uuid = typeof fileApp.uuid === 'string' ? fileApp.uuid.toLowerCase() : '';
  const fileName = typeof fileApp.name === 'string' && fileApp.name !== '' ? fileApp.name : 'another watchface';

  // a test build of the face goes by the same name under its own uuid, and its settings can differ from this one's
  if (uuid !== app.uuid.toLowerCase() && fileName === app.name) {
    return { error: 'This backup is from a different build of ' + app.name + ', so nothing was imported. Make a backup in this build and import that.' };
  }

  if (uuid !== app.uuid.toLowerCase()) {
    return { error: 'This backup is from ' + fileName + ', not ' + app.name + '. Import it in the settings of the watchface it came from.' };
  }

  const ids = [...model.groups.map((group) => group.id), SETTINGS_GROUP];
  const rawGroups = parsed.groups && typeof parsed.groups === 'object' ? (parsed.groups as Record<string, unknown>) : {};
  const groups: BackupFile['groups'] = {};

  ids.forEach((group) => {
    const values = readGroup(rawGroups[group]);

    if (values) {
      groups[group] = values;
    }
  });

  if (ids.every((group) => !groups[group] || Object.keys(groups[group]).length === 0)) {
    return { error: NOT_A_BACKUP };
  }

  for (const group of ids) {
    const values = groups[group];
    const own = model.groups.find((each) => each.id === group);
    const refused = values && model.refuse ? model.refuse(group, values) : null;
    // the looks name the library's panels by watch number, so looks without it would name this phone's panels
    const library = values && own && own.library ? libraryError({ name: app.name, library: values[LIBRARY_KEY], looks: { noun: model.noun, held: values[own.library.looks] !== undefined } }) : null;

    if (refused || library) {
      return { error: (refused || library) as string };
    }
  }

  return {
    file: {
      format: BACKUP_FORMAT,
      version: parsed.version,
      app: { uuid, name: fileName },
      platform: typeof parsed.platform === 'string' ? parsed.platform : '',
      from: parsed.from === 'browser' ? 'browser' : 'phone',
      groups,
    },
  };
}

/** The words for plugin panels pasted where a backup goes, on a face whose backup holds the library. */
export const PANELS_NOT_A_BACKUP = 'This is plugin panels, not a settings backup. Import them with Import Panels on the Plugins page.';

/**
 * The most bytes a backup's Plugin panel library can run to. A backup replaces the whole library, so it takes
 * the panels a library holds, at the panel import's allowance of bytes for each. That allowance is past what
 * the biggest panel the page lets a wearer make takes, so a full library of the biggest panels still fits.
 */
export const LIBRARY_BYTES_MAX = (IMPORT_BYTES_MAX / IMPORT_PANELS_MAX) * LIBRARY_MAX;

/**
 * The most bytes a pasted backup can run to, for a face whose backup holds a Plugin panel library, checked
 * before it is read. The library is the biggest part by far, and as text inside the file each of its quotes
 * takes a backslash, so it counts twice. The looks and the settings run to a few KB between them, and the
 * rest is headroom.
 */
export const BACKUP_BYTES_MAX = 2 * LIBRARY_BYTES_MAX + 32 * 1024;

/** What `libraryError` checks. */
export interface LibraryCheck {
  /** The face's name, for a library from a newer one. */
  name: string;
  /** The library's text as the backup's group holds it, or undefined when it holds none. */
  library: SettingValue | undefined;
  /**
   * For a face whose looks name their Plugin panels by watch number: what it calls a look, and whether the
   * group holds them. Looks that came without their library are turned away, since their numbers would name
   * this phone's panels. Left out for a face whose looks never name a panel.
   */
  looks?: { noun: Noun; held: boolean };
}

/**
 * Why the Plugin panel library in a backup's group cannot go in, or null when it can, which the read asks of the
 * group a face marks with `library`. A library past what one holds, one that does not read, one from a newer
 * face, and one with two panels under one id are turned away, so the whole backup is.
 *
 * @param check The face's name, the library's text, and the looks that go with it.
 * @return The refusal, or null.
 */
export function libraryError(check: LibraryCheck): string | null {
  const { name, library, looks } = check;
  const fresh = 'so nothing was imported. Export a fresh backup and paste that.';

  if (library === undefined) {
    return looks && looks.held ? 'The ' + looks.noun.many.toLowerCase() + ' in this backup came without their plugin panels, ' + fresh : null;
  }

  const text = String(library);

  if (byteLength(text) > LIBRARY_BYTES_MAX) {
    return 'The plugin panels in this backup run past ' + LIBRARY_BYTES_MAX / 1024 + ' KB, more than a library holds, so nothing was imported.';
  }

  if (!readLibraryState(text).parsed) {
    return 'The plugin panels in this backup do not read, ' + fresh;
  }

  const parsed = JSON.parse(text) as { format?: unknown; version?: unknown; panels: unknown[] };

  if (parsed.panels.length > LIBRARY_MAX) {
    return 'This backup has ' + parsed.panels.length + ' plugin panels, but the library holds up to ' + LIBRARY_MAX + ', so nothing was imported.';
  }

  if (parsed.format !== PANELS_FORMAT || typeof parsed.version !== 'number') {
    return 'The plugin panels in this backup do not read, ' + fresh;
  }

  if (parsed.version > PANELS_VERSION) {
    return 'The plugin panels in this backup come from a newer ' + name + '. Update ' + name + ' on your phone, then import it again.';
  }

  // a look finds its panel by id, so two panels under one id would be placed, edited, and deleted as one
  const ids = parsed.panels.map((panel) => (panel && typeof panel === 'object' ? (panel as { id?: unknown }).id : undefined)).filter((id) => typeof id === 'string' && id !== '');

  if (new Set(ids).size < ids.length) {
    return 'Two plugin panels in this backup share an id, ' + fresh;
  }

  return null;
}

/**
 * The summary's count of what a backup's group holds, as "The backup has 2 layouts in use and 3 plugin
 * panels." A complication's panel is not counted, since it belongs to the Pebble app's pick.
 *
 * @param noun What the face calls a look.
 * @param used How many looks the backup has in use.
 * @param library The backup's Plugin panel library, or left out for a face with none.
 * @return The line.
 */
export function backupHas(noun: Noun, used: number, library?: readonly { complication?: number }[]): string {
  const panels = library ? ' and ' + count(library.filter((panel) => panel.complication === undefined).length, 'plugin panel') : '';

  return 'The backup has ' + count(used, noun.one.toLowerCase()) + ' in use' + panels + '.';
}

/** One group as the import's summary lists it. */
export interface GroupSummary {
  group: string;
  label: string;
  /** What taking it changes, in a sentence or two. */
  line: string;
}

/** What a backup would change, worked out before anything changes. */
export interface ImportPlan<F> {
  file: BackupFile;
  /** The Doc the whole backup reads as, laid over what the page has now. */
  read: Doc<F>;
  /** The groups the backup holds, in order. */
  groups: GroupSummary[];
  /** Anything worth a word before Apply, such as a backup from the other watch shape. */
  notes: string[];
}

/** What to plan an import against. */
export interface PlanInput<F> {
  page: Page;
  platform: string;
  /** The Doc as it stands. */
  doc: Doc<F>;
  /** Every value as the save writes it now. */
  values: Record<string, SettingValue>;
  catalogue?: PanelCatalogue | null;
}

/** Whether a value is a whole number, or the text of one, from min to max. */
function wholeIn(value: SettingValue, min: number, max: number): boolean {
  const number = typeof value === 'number' ? value : typeof value === 'string' && /^-?\d+$/.test(value) ? Number(value) : NaN;

  return Number.isInteger(number) && number >= min && number <= max;
}

/** A number an input row's attributes give, such as its maxlength, or null for none. */
function attributeNumber(row: Row, name: string): number | null {
  const value = Number(row.attributes?.[name]);

  return row.attributes?.[name] !== undefined && row.attributes?.[name] !== '' && Number.isFinite(value) ? value : null;
}

/**
 * Whether a row can hold a value from a backup, by the row's own definition on the page: one of a select's
 * choices, a toggle's on or off, a colour, a place a location row reads, or text within a number input's min
 * and max. Text past an input's maxlength is not checked here, since fitted cuts it to the maxlength. A
 * select's choice is compared as text, since a select keeps its value as text and a default as a number, and its
 * option groups are opened up, so a choice inside a group counts. A row type with no rule here takes any value.
 */
function rowHolds(row: Row, value: SettingValue): boolean {
  switch (row.type) {
    case 'select': {
      const choices = flatOptions(row.options);

      return choices.length === 0 || choices.some((option) => String(option.value) === String(value));
    }

    case 'toggle':
      return [true, false, 0, 1, '0', '1', 'true', 'false'].includes(value);

    case 'color':
      return wholeIn(value, 0, 0xffffff);

    case 'locationsearch':
      return value === '' || (typeof value === 'string' && readPlace(value) !== null);

    case 'input': {
      const min = attributeNumber(row, 'min');
      const max = attributeNumber(row, 'max');
      const number = Number(value);

      if (typeof value === 'boolean') {
        return false;
      }

      return row.attributes?.type !== 'number' || value === '' || (Number.isFinite(number) && (min === null || number >= min) && (max === null || number <= max));
    }

    default:
      return true;
  }
}

/**
 * A backup's value as its row keeps it: text past an input's maxlength is cut to it, and anything else comes as
 * it is. A watch keeps a char or so past the maxlength, and a page whose box did not enforce it saved text that
 * long, so a real backup can carry one. Cutting it keeps the wearer's text, where leaving it out would lose it
 * on a new phone.
 */
function fitted(rows: Map<string, Row>, key: string, value: SettingValue): SettingValue {
  const row = rows.get(key);
  const most = row && row.type === 'input' ? attributeNumber(row, 'maxlength') : null;

  return most !== null && typeof value === 'string' && value.length > most ? value.slice(0, most) : value;
}

/** Whether a backup's value for a key can go in: what the face says for a key it reads itself, or what its row holds. */
function holds<F>(model: Pick<BackupModel<F>, 'holdsValue'>, rows: Map<string, Row>, key: string, value: SettingValue): boolean {
  const own = model.holdsValue ? model.holdsValue(key, value) : undefined;

  if (own !== undefined) {
    return own;
  }

  const row = rows.get(key);

  return !row || rowHolds(row, value);
}

/**
 * A count with its noun, as "no panels", "1 panel", or "3 panels".
 *
 * @param amount How many.
 * @param noun The noun for one.
 * @return The count in words.
 */
export function count(amount: number, noun: string): string {
  return (amount === 0 ? 'no' : amount) + ' ' + noun + (amount === 1 ? '' : 's');
}

/** The Settings group's line: how many settings change, and in which sections. */
function settingsLine<F>(page: Page, keys: string[], doc: Doc<F>, read: Doc<F>): string {
  const changed = keys.filter((key) => read.settings[key] !== undefined && String(read.settings[key]) !== String(doc.settings[key]));

  if (changed.length === 0) {
    return 'Matches the settings you have now.';
  }

  const sections = page.sections.filter((section) => section.rows.some((row) => row.key !== undefined && changed.includes(row.key))).map((section) => section.title);
  const where = sections.length > 3 ? count(sections.length, 'section') : joinNames(sections);

  return (changed.length === 1 ? '1 change' : changed.length + ' changes') + ' in ' + where + '.';
}

/** What the platforms are called in a note. */
const SHAPES: Record<string, string> = { emery: 'square', gabbro: 'round' };

/**
 * What a backup would change, group by group, before the wearer picks.
 *
 * The backup's values are laid over the values the save writes now and read the way a fresh open reads the
 * phone's settings, so a value from an older page is cleaned up the same way, and a key this page does not
 * know is dropped. A value its row cannot hold, such as a choice a select does not offer, the wrong type, or a
 * value the face's own read would take as nothing, is left out too, and a note says how many. Text past an
 * input's maxlength is cut to it. The setting keeps what it has now, and the rest of its group still goes in.
 *
 * @param model The face's backup, with its read and write.
 * @param input The page, the watch, the Doc and its values now, and the plugin catalogue.
 * @param file The backup.
 * @return The plan.
 */
export function planImport<F>(model: FullBackup<F>, input: PlanInput<F>, file: BackupFile): ImportPlan<F> {
  const { page } = input;
  const filed = filedGroups(model, page);
  const merged: Record<string, unknown> = { ...input.values };
  const rows = new Map<string, Row>();
  let left = 0;

  page.sections.forEach((section) => {
    section.rows.forEach((row) => {
      if (row.key && !rows.has(row.key)) {
        rows.set(row.key, row);
      }
    });
  });

  const has = (group: string) => Object.keys(file.groups[group] || {}).length > 0;

  filed.forEach((group) => {
    const values = file.groups[group.id] || {};

    // only the group's own keys go in, so a backup cannot set a key that belongs to this phone, a hidden store,
    // or a key the page does not draw. an API key row the page draws is not held back here. a value its row
    // cannot hold stays as it is now, and the rest of the group still goes in
    group.keys.forEach((key) => {
      if (values[key] === undefined) {
        return;
      }

      if (!holds(model, rows, key, values[key])) {
        left++;
        return;
      }

      merged[key] = fitted(rows, key, values[key]);
    });
  });

  // an imported panel id can name a different panel on this phone, so the read takes each panel's watch number
  // from the backup's own library rather than this phone's handout
  model.groups.forEach((group) => {
    if (has(group.id) && group.library) {
      Object.assign(merged, { [PANELS_KEY]: '', [KEPT_KEY]: '' });
    }
  });

  const opened = model.read(merged, page, input.platform, input.catalogue || null);
  const read = opened.doc;
  const settingsKeys = filed[filed.length - 1].keys;
  const groups = filed.filter((group) => has(group.id)).map((group) => {
    const own = model.groups.find((each) => each.id === group.id);

    return { group: group.id, label: group.label, line: own ? own.line(read.face) : settingsLine(page, settingsKeys, input.doc, read) };
  });
  const notes: string[] = [];

  if (file.platform && file.platform !== input.platform && SHAPES[file.platform] && SHAPES[input.platform]) {
    notes.push('This backup was made on a ' + SHAPES[file.platform] + ' watch, so some panels may sit differently on this ' + SHAPES[input.platform] + ' one.');
  }

  model.groups.forEach((group) => {
    if (has(group.id) && opened.notes[group.id]) {
      notes.push(opened.notes[group.id]);
    }
  });

  if (left > 0) {
    notes.push(left === 1 ? '1 value in this backup is not one this page takes, so it was left out and that setting stays as it is.' : left + ' values in this backup are not ones this page takes, so they were left out and those settings stay as they are.');
  }

  if (file.from === 'browser' && has(SETTINGS_GROUP)) {
    notes.push('This backup was made on the settings site, so Settings starts unticked and your places, units, and sources stay as they are.');
  }

  return { file, read, groups, notes };
}

/**
 * The groups the import's summary starts with ticked. A backup made in a browser leaves Settings unticked,
 * since its places, units, and sources are the site's own and not what the watch runs on, so designing on
 * a computer never resets them. The wearer can still tick it.
 *
 * @param plan The plan the summary shows.
 * @return The groups to tick.
 */
export function startTicked<F>(plan: ImportPlan<F>): string[] {
  return plan.groups.map((each) => each.group).filter((group) => plan.file.from !== 'browser' || group !== SETTINGS_GROUP);
}

/**
 * The Doc once the picked groups are taken from the backup. Only those groups change.
 *
 * A backup that would save exactly what the page saves now hands the same Doc back, so the store pushes no
 * undo step and sends no save. The two are compared by what they write rather than field by field, since a
 * read can give every part a fresh id.
 *
 * @param model The face's backup, with its read and write.
 * @param page The page as the phone folded it.
 * @param doc The Doc as it stands.
 * @param plan The plan the summary showed.
 * @param picked The groups the wearer ticked.
 * @param last The handout the next save starts from, so both sides number the plugin panels alike.
 * @return The new Doc, or the same one when nothing was picked or nothing would change.
 */
export function applyImport<F>(model: FullBackup<F>, page: Page, doc: Doc<F>, plan: ImportPlan<F>, picked: string[], last: SlotAssignment | null = null): Doc<F> {
  const taking = plan.groups.map((each) => each.group).filter((group) => picked.includes(group));

  if (taking.length === 0) {
    return doc;
  }

  const filed = filedGroups(model, page);
  const read = plan.read;
  const settings = { ...doc.settings };
  let next: Doc<F> = { ...doc, settings };

  taking.forEach((id) => {
    const group = filed.find((each) => each.id === id);
    const own = model.groups.find((each) => each.id === id);

    (group ? group.keys : []).forEach((key) => {
      if (read.settings[key] !== undefined) {
        settings[key] = read.settings[key];
      }
    });

    if (own) {
      next = { ...next, face: own.take(next.face, read.face) };
    }
  });

  return sameValues(model.write(next, last), model.write(doc, last)) ? doc : next;
}

/** Whether two saves write the same value for every key, compared as text, since a select keeps its value as text. */
function sameValues(first: Record<string, SettingValue>, second: Record<string, SettingValue>): boolean {
  const keys = unique([...Object.keys(first), ...Object.keys(second)]);

  return keys.every((key) => first[key] !== undefined && second[key] !== undefined && String(first[key]) === String(second[key]));
}

/**
 * Whether taking these groups brings the Plugin panel library, which starts a fresh readings handout.
 *
 * @param model The face's backup.
 * @param picked The groups taken.
 * @return True when one of them does.
 */
export function takesFresh<F>(model: Pick<BackupModel<F>, 'groups'>, picked: string[]): boolean {
  return model.groups.some((group) => group.library && picked.includes(group.id));
}

/**
 * The toast's line once an import has gone in.
 *
 * @param model The face's backup.
 * @param picked The groups taken, in the summary's order.
 * @return The line.
 */
export function importedNote<F>(model: Pick<BackupModel<F>, 'groups'>, picked: string[]): string {
  const labels = [...model.groups.map((group) => ({ id: group.id, label: group.label })), { id: SETTINGS_GROUP, label: 'Settings' }];

  return 'Imported ' + joinNames(labels.filter((group) => picked.includes(group.id)).map((group) => group.label));
}
