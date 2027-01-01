/**
 * Reads the settings the phone keeps in the forms the Clay page left them, for the settings half of the Doc.
 *
 * Clay keeps some values wrapped as `{ value }`, and a key the phone has nothing for reads as the page's
 * default, so a wearer moving from the Clay page finds their settings as they left them.
 */

import { readChoice as choiceOf, readText as textOf } from '../../../../ts/pkjs/settings-store';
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
 * A choice key as the watch stores it: a whole number from 0 up to the count, or the fallback, for a face's
 * `read` of its own keys.
 *
 * It reads by the phone's own rule, so the page opens on what the watch holds. A select kept as its text, such
 * as "2", and one kept as a number are the same choice. A switch saved under the key reads as 1 or 0, the way
 * it goes out. The watch reads text as digits alone, and stores its default for a number past its list, so
 * any other text, the words "true" and "false" among it, and a choice past the count read as the fallback.
 *
 * @param values The settings by key, as the host hands them over.
 * @param key The key.
 * @param count How many choices the watch takes, so the highest is one less.
 * @param fallback The watch's default for the key.
 * @return The choice.
 */
export function readChoice(values: Record<string, unknown>, key: string, count: number, fallback: number): number {
  const value = unwrap(values[key]);

  // the phone's reader takes the words "true" and "false" as 1 and 0, and the watch takes them as no number
  if (typeof value === 'string' && !/^\d+$/.test(value)) {
    return fallback;
  }

  const choice = choiceOf(value, fallback);

  return choice < count ? choice : fallback;
}

/**
 * A text key as the phone keeps it, or the fallback for one it has nothing for, for a face's `read` of its own
 * keys. An empty text is the wearer's own and stays empty.
 *
 * @param values The settings by key, as the host hands them over.
 * @param key The key.
 * @param fallback What a key never saved reads as.
 * @return The text.
 */
export function readText(values: Record<string, unknown>, key: string, fallback: string): string {
  return textOf(unwrap(values[key]), fallback);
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
