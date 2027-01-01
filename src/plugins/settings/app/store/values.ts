/**
 * Reads the settings the phone keeps in the forms the Clay page left them, for the settings half of the Doc.
 *
 * Clay keeps some values wrapped as `{ value }`, and a key the phone has nothing for reads as the page's
 * default, so a wearer moving from the Clay page finds their settings as they left them.
 */

import type { Page } from '../rows/page';

/** A setting as the phone keeps it. */
export type SettingValue = string | number | boolean;

/** The settings by key. */
export type Settings = Record<string, SettingValue>;

/**
 * A kept value unwrapped from Clay's `{ value }` form.
 *
 * @param raw The value as the host hands it over.
 * @return The setting, or undefined for one that is not a setting.
 */
export function unwrap(raw: unknown): SettingValue | undefined {
  const value = raw && typeof raw === 'object' && 'value' in raw ? (raw as { value: unknown }).value : raw;

  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? value : undefined;
}

/**
 * A setting as the phone keeps it, or the page's default for a key the phone has nothing for.
 *
 * @param page The page as the phone folded it, for its defaults.
 * @param kept The settings by key, as the host hands them over.
 * @param key The key.
 * @return The value, or undefined for none.
 */
export function keptValue(page: Page, kept: Record<string, unknown>, key: string): SettingValue | undefined {
  const value = unwrap(kept[key]);

  return value !== undefined ? value : page.defaults[key];
}

/**
 * A setting as the phone keeps it, or the page's default, as text.
 *
 * @param page The page as the phone folded it, for its defaults.
 * @param kept The settings by key, as the host hands them over.
 * @param key The key.
 * @return The value as text, or empty for none.
 */
export function keptText(page: Page, kept: Record<string, unknown>, key: string): string {
  const found = keptValue(page, kept, key);

  return found === undefined ? '' : String(found);
}

/**
 * The rows a Doc holds empty while the phone keeps nothing for them and the page has no default, which is what
 * Clay writes for an empty box. The save writes only keys the Doc holds and the hosts lay them over what they
 * keep, so a box left out of the opening Doc would keep a pattern or a place typed later, even once an undo
 * goes back to that Doc. A toggle or a select with no default is left out, since the watch can read a missing
 * one as something other than off or empty.
 */
const EMPTY_TEXT_ROWS = ['input', 'locationsearch'];

/**
 * The settings for every row of the page with a key, as the phone keeps them or at the page's defaults.
 *
 * @param page The page as the phone folded it.
 * @param kept The settings by key, as the host hands them over.
 * @return The settings by key.
 */
export function readSettings(page: Page, kept: Record<string, unknown>): Settings {
  const settings: Settings = {};

  page.sections.forEach((section) => {
    section.rows.forEach((row) => {
      const value = row.key ? keptValue(page, kept, row.key) : undefined;

      if (row.key && value !== undefined) {
        settings[row.key] = value;
      } else if (row.key && EMPTY_TEXT_ROWS.includes(row.type)) {
        settings[row.key] = '';
      }
    });
  });

  return settings;
}
