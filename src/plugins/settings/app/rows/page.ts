/**
 * Reads the settings page the phone hands over into the sections and rows the app draws.
 *
 * The phone folds the face's page each time the settings open: the plugin features add their choice to a
 * provider select, notes under it, and the supported plugins panel, and mark rows that mean nothing while
 * a plugin is picked. The app draws the page as folded, so a row a feature adds needs no app code.
 */

import type { KindState, SuggestedPlugin } from '../../../../ts/plugin-sources/warnings';
import { allItems } from '../../../../ts/clay/rows';
import type { ClayConfigItem, VisibilityCondition, VisibilityRule } from '../../../../ts/clay/types';
import type { SettingValue } from '../store/values';

/** One row the app draws, the fields of its Clay item it reads. */
export interface Row {
  type: string;
  key?: string;
  label?: string;
  help?: string;
  value?: SettingValue;
  options?: { label: string; value: string | number }[];
  visibleWhen?: VisibilityRule | VisibilityRule[];
  pluginSourceHides?: string;
  attributes?: Record<string, unknown>;
  timeZone?: boolean;
  tone?: string;
  resetKeys?: string[];
  panel?: ClayConfigItem['panel'];
  link?: RowLink;
  /** A switch shown the other way round from the value it saves. */
  inverted?: boolean;
}

/**
 * A link a page item can carry to a plugin's page in the Pebble app store, drawn as a button under the
 * row. Clay ignores the field, so the Clay page shows the row without it.
 */
export interface RowLink {
  label: string;
  url: string;
}

/** One section of the page. */
export interface Section {
  id: string;
  title: string;
  rows: Row[];
}

/**
 * Where each plugin kind stands as the page opens, and the store plugin each kind's warnings suggest, as the
 * phone writes them into the plugin kinds row. A face hands both to `pluginWarnings` from
 * `ts/plugin-sources/warnings.ts` for the warnings about panels the phone cannot fill.
 */
export interface PluginKinds {
  /** Each kind the face reads from a plugin, by its kind name, such as `{ weather: 'served' }`. */
  states: Partial<Record<string, KindState>>;
  /** The store plugin a kind's warnings suggest, by the kind's name, for each kind the face names one for. */
  suggested: Partial<Record<string, SuggestedPlugin>>;
}

/** The page as the app draws it. */
export interface Page {
  sections: Section[];
  /** The default of every key the page holds, the hidden stores and builders included. */
  defaults: Record<string, SettingValue>;
  /** The row types on the page the app has no drawing for. */
  unknown: string[];
  /**
   * The plugin kinds row, read. `readPage` always fills it, with nothing in it on a page without the row,
   * such as a face that reads no plugin or a phone that cannot list its plugins.
   */
  pluginKinds?: PluginKinds;
}

/** The rows the app draws, by Clay type. */
export const ROW_TYPES = ['text', 'heading', 'select', 'toggle', 'input', 'locationsearch', 'color', 'resetButton', 'pluginNote', 'pluginPanel'];

/**
 * Rows the page keeps for itself, so none gets a row: hidden stores, and the plugin features' own lists. A face
 * names its builders on top of these, the rows it draws in its own way.
 */
export const KEPT_BY_SHELL = ['hiddenStore', 'pluginPanelCatalogue', 'pluginKinds'];

/** The value a provider select saves when the wearer picks the Pebble app plugin. */
const PLUGIN_VALUE = 'plugin';

/** What a watch has, for Clay's capability filter. */
const PLATFORMS: Record<string, string[]> = {
  emery: ['PLATFORM_EMERY', 'RECT', 'COLOR', 'HEALTH', 'MICROPHONE', 'SPEAKER', 'TOUCH', 'RGB_BACKLIGHT'],
  gabbro: ['PLATFORM_GABBRO', 'ROUND', 'COLOR', 'HEALTH', 'MICROPHONE', 'SPEAKER', 'TOUCH', 'RGB_BACKLIGHT'],
};

/**
 * Whether Clay's capability filter keeps an item on this watch. A name takes a NOT_ prefix to invert.
 * A name not in the list for the watch reads as missing, the same as Clay.
 *
 * @param item The item.
 * @param platform The watch the page opened from.
 * @return True to keep it.
 */
export function hasCapabilities(item: { capabilities?: string[] }, platform: string): boolean {
  const has = PLATFORMS[platform] || PLATFORMS.emery;

  return (item.capabilities || []).every((name) => (name.startsWith('NOT_') ? !has.includes(name.slice(4)) : has.includes(name)));
}

/** A title as a section's id, `Calendar & Stocks` as `calendar-stocks`. */
function sectionId(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** An item's store link, kept only when it has a label and a web address to open. */
function linkOf(value: unknown): RowLink | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const { label, url } = value as Record<string, unknown>;

  return typeof label === 'string' && typeof url === 'string' && /^https:\/\//.test(url) ? { label, url } : null;
}

/** One page item as the row the app draws. */
function rowOf(item: ClayConfigItem): Row {
  const row: Row = { type: item.type };
  const extra = item as ClayConfigItem & { resetKeys?: unknown; link?: unknown };
  const value = item.defaultValue;

  if (item.messageKey) {
    row.key = item.messageKey;
  }

  if (item.label) {
    row.label = item.label;
  }

  if (item.description) {
    row.help = item.description;
  }

  if (value !== undefined) {
    row.value = value;
  }

  if (item.options) {
    row.options = item.options.map((option) => ({ label: option.label, value: option.value }));
  }

  if (item.visibleWhen) {
    row.visibleWhen = item.visibleWhen;
  }

  if (item.pluginSourceHides) {
    row.pluginSourceHides = item.pluginSourceHides;
  }

  if (item.attributes) {
    row.attributes = item.attributes;
  }

  if (item.timeZone) {
    row.timeZone = true;
  }

  if (item.tone) {
    row.tone = item.tone;
  }

  if (Array.isArray(extra.resetKeys)) {
    row.resetKeys = extra.resetKeys.map(String);
  }

  if (item.panel) {
    row.panel = item.panel;
  }

  if (item.type === 'toggle' && item.inverted) {
    row.inverted = true;
  }

  const link = linkOf(extra.link);

  if (link) {
    row.link = link;
  }

  return row;
}

/** A value of the plugin kinds row as an object, or an empty one for anything that is not JSON of an object. */
function objectOf(value: unknown): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(String(value));

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/**
 * Reads the plugin kinds row, keeping only a state the phone writes and a suggestion with a name and a web
 * address, so a broken row costs only the entries it broke.
 */
function readPluginKinds(item: ClayConfigItem | undefined): PluginKinds {
  const states: Partial<Record<string, KindState>> = {};
  const suggested: Partial<Record<string, SuggestedPlugin>> = {};

  if (!item) {
    return { states, suggested };
  }

  Object.entries(objectOf(item.defaultValue)).forEach(([kind, state]) => {
    if (state === 'off' || state === 'missing' || state === 'served') {
      states[kind] = state;
    }
  });

  Object.entries(objectOf(item.suggested)).forEach(([kind, plugin]) => {
    const { name, listing } = (plugin || {}) as Record<string, unknown>;

    if (typeof name === 'string' && typeof listing === 'string' && /^https:\/\//.test(listing)) {
      suggested[kind] = { name, listing };
    }
  });

  return { states, suggested };
}

/**
 * Whether a text row has nothing to show, such as the bare mark a face leaves for the plugin notes the phone
 * puts after it. Clay draws such a row as nothing, so it gets no row here either. One with a store link still
 * draws its button.
 */
function blankText(item: ClayConfigItem): boolean {
  return item.type === 'text' && (item.defaultValue === undefined || String(item.defaultValue).trim() === '') && linkOf((item as ClayConfigItem & { link?: unknown }).link) === null;
}

/**
 * Reads the folded page.
 *
 * @param page The page items, as the phone folded them.
 * @param platform The watch the page opened from.
 * @param kept The row types the face draws or keeps itself, such as its builders, which get no row.
 * @return The sections, the defaults, any row type the app cannot draw, and the plugin kinds row.
 */
export function readPage(page: ClayConfigItem[], platform: string, kept: string[] = []): Page {
  const unknown = new Set<string>();
  const defaults: Record<string, SettingValue> = {};

  allItems(page).forEach((item) => {
    const value = item.defaultValue;

    if (item.messageKey && (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean')) {
      defaults[item.messageKey] = value;
    }
  });

  const rowsOf = (items: ClayConfigItem[], title: ClayConfigItem | undefined): Row[] =>
    items.flatMap((item) => {
      if (item === title || !hasCapabilities(item, platform)) {
        return [];
      }

      if (item.items) {
        return rowsOf(item.items, undefined);
      }

      if (KEPT_BY_SHELL.includes(item.type) || kept.includes(item.type) || blankText(item)) {
        return [];
      }

      if (!ROW_TYPES.includes(item.type)) {
        unknown.add(item.type);
      }

      return [rowOf(item)];
    });

  const sections = page
    .filter((item) => item.type === 'section' && hasCapabilities(item, platform))
    .map((section) => {
      const items = section.items || [];
      const heading = items.find((item) => item.type === 'heading');
      const title = heading ? String(heading.defaultValue) : 'Settings';

      return { id: sectionId(title), title, rows: rowsOf(items, heading) };
    });

  const pluginKinds = readPluginKinds(allItems(page).find((item) => item.type === 'pluginKinds'));

  return { sections, defaults, unknown: [...unknown], pluginKinds };
}

/**
 * A toggle's value as a true or false, whichever form it was kept in.
 *
 * @param value The kept value.
 * @return True for on.
 */
export function isOn(value: SettingValue | undefined): boolean {
  return value === true || value === 'true' || value === 1 || value === '1';
}

/** Whether a toggle's value is off in any form it is kept in, so a value that is neither stays neither. */
function isOff(value: SettingValue | undefined): boolean {
  return value === false || value === 'false' || value === 0 || value === '0';
}

/**
 * A setting's value against one a condition names. Clay hands a select back as text, so a value is compared as
 * text. A condition naming true or false is on a toggle, and a toggle can be kept as 1 or "1" after a backup
 * import, so it is read the way the switch draws it.
 */
function same(wanted: string | number | boolean, value: SettingValue | undefined): boolean {
  if (typeof wanted === 'boolean') {
    return wanted ? isOn(value) : isOff(value);
  }

  return value !== undefined && String(wanted) === String(value);
}

/** Whether one condition holds. A condition on a key the page has no value for never holds, as on the Clay page. */
function holds(condition: VisibilityCondition, values: Record<string, SettingValue>): boolean {
  const value = values[condition.key];

  if ('notIn' in condition) {
    return value !== undefined && !condition.notIn.some((wanted) => same(wanted, value));
  }

  return condition.in.some((wanted) => same(wanted, value));
}

/**
 * Whether a row shows, by the same rules the Clay page reads: every visibleWhen entry has to hold,
 * an anyOf entry holds when one of its conditions does, and a row marked with pluginSourceHides hides
 * while its select is on the plugin.
 *
 * @param row The row.
 * @param values Every setting's value, by key.
 * @return True to show it.
 */
export function shows(row: Row, values: Record<string, SettingValue>): boolean {
  if (row.pluginSourceHides && same(PLUGIN_VALUE, values[row.pluginSourceHides])) {
    return false;
  }

  const rules = Array.isArray(row.visibleWhen) ? row.visibleWhen : row.visibleWhen ? [row.visibleWhen] : [];

  return rules.every((rule) => ('anyOf' in rule ? rule.anyOf.some((condition) => holds(condition, values)) : holds(rule, values)));
}
