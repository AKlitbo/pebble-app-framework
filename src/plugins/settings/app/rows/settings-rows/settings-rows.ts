/**
 * The settings rows' logic: which rows of a section show, each row's value, and the value a control
 * hands back in the form the Clay page saves it.
 */

import type { SettingValue } from '../../store/values';
import { isOn, shows } from '../page';
import type { Row, RowLink, Section } from '../page';
import { useShell } from '../../context';

/** The Custom Vibration Pattern box's key, which the watch plays as a comma list of milliseconds. */
const VIBE_PATTERN_KEY = 'HEALTH_GOAL_VIBE_CUSTOM';

// the shortest and longest step the watch plays, GOAL_VIBE_PATTERN_MIN_MS and GOAL_VIBE_PATTERN_MAX_MS in the
// framework's health/goal_vibe_pattern.h. the box's maxlength already keeps a list inside the 40 steps it plays
const VIBE_STEP_MIN = 10;
const VIBE_STEP_MAX = 10000;

/**
 * The line under an input row whose text the watch would not play as written, or null when it reads fine.
 *
 * Only the Custom Vibration Pattern box has a rule. The watch reads any char but a digit as a gap between
 * steps and holds each step to what it plays, so a typo still buzzes something, just not what the wearer
 * wrote. The text is saved either way, and this says what form it takes.
 *
 * @param row The row.
 * @param value The text it holds.
 * @return The line, or null.
 */
export function inputWarning(row: Row, value: SettingValue | undefined): string | null {
  const text = value === undefined ? '' : String(value);

  if (row.key !== VIBE_PATTERN_KEY || text === '') {
    return null;
  }

  const steps = text.split(',').map(Number);
  const plays = /^\d+( *, *\d+)*$/.test(text) && steps.every((step) => step >= VIBE_STEP_MIN && step <= VIBE_STEP_MAX);

  return plays ? null : 'Write whole milliseconds from ' + VIBE_STEP_MIN + ' to ' + VIBE_STEP_MAX + ', separated by commas, such as 100,80,300.';
}

/**
 * The place a location row holds, as its label.
 *
 * @param value The kept value, the place as JSON.
 * @return The label, or empty for none.
 */
export function placeLabel(value: SettingValue | undefined): string {
  if (typeof value !== 'string' || value === '') {
    return '';
  }

  try {
    const place = JSON.parse(value);

    return place && typeof place.label === 'string' ? place.label : '';
  } catch {
    // a time zone row kept as "offset,label"
    return value.includes(',') ? value.slice(value.indexOf(',') + 1) : value;
  }
}

/** A place the phone found for a search, with the value a location row saves for it. */
export interface Place {
  label: string;
  value: string;
}

/** Where a location row's search stands: nothing asked, waiting on the phone, the places found, or a failed ask. */
export type SearchState = { kind: 'idle' } | { kind: 'searching' } | { kind: 'found'; places: Place[] } | { kind: 'failed' };

/**
 * A location row's search, which keeps only the latest ask's reply. A wearer who searches again before the
 * first reply lands would otherwise see the older places come in last and cover the ones they asked for.
 *
 * @param search Asks the phone for the places matching the text.
 * @param show Takes each new state of the search.
 * @return find to search for a text, and clear to drop the results and forget any ask still out.
 */
export function placeSearch(search: (text: string) => Promise<Place[]>, show: (state: SearchState) => void) {
  let latest = 0;

  return {
    find: (text: string) => {
      const ask = ++latest;

      show({ kind: 'searching' });
      search(text).then(
        (places) => {
          if (ask === latest) {
            show({ kind: 'found', places });
          }
        },
        () => {
          if (ask === latest) {
            show({ kind: 'failed' });
          }
        }
      );
    },
    clear: () => {
      latest++;
      show({ kind: 'idle' });
    },
  };
}

/**
 * Whether a switch shows on, for its saved value. A row marked `inverted` shows on while its value is off.
 *
 * @param row The switch's row.
 * @param value Its saved value, in any form a switch is kept in.
 * @return True to show it on.
 */
export function switchShown(row: Row, value: SettingValue | undefined): boolean {
  return row.inverted ? !isOn(value) : isOn(value);
}

/**
 * The value a switch saves when the wearer turns it on or off. A row marked `inverted` saves the opposite, so its
 * key keeps the meaning a released watch reads.
 *
 * @param row The switch's row.
 * @param on Whether the wearer turned it on.
 * @return The value to save.
 */
export function switchSaved(row: Row, on: boolean): boolean {
  return row.inverted ? !on : on;
}

/**
 * What a screen reader says for a store link: its label without the trailing arrow, and that it opens the
 * plugin's store page, since the arrow alone does not say the settings page is being left.
 *
 * @param link The link a row carries.
 * @return The accessible name.
 */
export function linkName(link: RowLink): string {
  return link.label.replace(/\s*›\s*$/, '') + ", opens the plugin's store page";
}

/**
 * A store link's tap: the phone opens the page outside the settings page. The link's own navigation is
 * stopped, since on a phone it would load the store into the settings page and lose the page.
 *
 * @param open Opens a web page outside the settings page, the host's openLink.
 * @param link The link a row carries.
 * @return The click handler.
 */
export function followLink(open: (url: string) => void, link: RowLink) {
  return (event: { preventDefault: () => void }) => {
    event.preventDefault();
    open(link.url);
  };
}

/**
 * A section's rows that show for the settings as they stand. A row hidden by visibleWhen, or by a plugin
 * choice, does not apply and is left out. The Settings page draws no card for a section left with none,
 * such as Weather Location while the weather comes from a plugin.
 *
 * @param section The section.
 * @param values Every value the next save writes, by key, the face's own laid over the settings.
 * @return The rows that show.
 */
export function rowsShown(section: Section, values: Record<string, SettingValue>): Row[] {
  return section.rows.filter((row) => shows(row, values));
}

/**
 * The rows a change would bring out, such as Night Starts and Night Ends once Swap Day & Night leaves Never.
 * The section scrolls them into view, since they open below the control that was changed and can land below
 * the fold. Only rows with a key count. A row with none, such as a heading, is matched by its place in the
 * section, and that place moves as the rows above it come and go.
 *
 * @param section The section.
 * @param values Every value the next save writes, by key, as they stand before the change.
 * @param key The setting the change sets.
 * @param value What it sets it to.
 * @return The keys of the rows that show after the change and not before, in page order.
 */
export function rowsRevealed(section: Section, values: Record<string, SettingValue>, key: string, value: SettingValue): string[] {
  const before = new Set(rowsShown(section, values).map((row) => row.key));

  return rowsShown(section, { ...values, [key]: value })
    .map((row) => row.key)
    .filter((shown): shown is string => shown !== undefined && !before.has(shown));
}

/**
 * How far a scroller moves to show rows a change brought out: just far enough to bring the last one up, but
 * never so far that the first one leaves the top. Rows taller than the view start at the top, so the wearer
 * reads them from their first.
 *
 * @param view The scroller's visible top and bottom, on the screen.
 * @param first The top of the first row the change brought out, on the screen.
 * @param last The bottom of the last row it brought out, on the screen.
 * @return How far to scroll down, or 0 when the rows already show.
 */
export function revealShift(view: { top: number; bottom: number }, first: number, last: number): number {
  return Math.max(0, Math.min(last - view.bottom, first - view.top));
}

/**
 * Whether a sheet is open over the rows, such as a colour picker a row opened. A change made in the sheet can
 * bring out rows on the page under it, and scrolling them would move the page behind the sheet, out of sight.
 * A sheet holding the rows, such as the Setups sheet's, is the one the wearer is in, so it does not count.
 *
 * @param box The rows' own element.
 * @param root Where the sheets are drawn, normally the document.
 * @return True when an open sheet does not hold the rows.
 */
export function behindSheet(box: Element, root: ParentNode): boolean {
  return [...root.querySelectorAll('.sheet')].some((sheet) => !sheet.contains(box));
}

/**
 * The shown rows as the section draws them. A plain note holds the help the phone's plugin fold moved out
 * of the select above it, so the note goes back under that control as its help. The control's store link
 * then follows the help, as it does on any other row. A plain note with no control above it, or under one
 * that has help of its own, stays a row of its own.
 *
 * @param rows The rows that show, in page order.
 * @return The rows to draw.
 */
export function withPlainHelp(rows: Row[]): Row[] {
  const drawn: Row[] = [];

  rows.forEach((row) => {
    const above = drawn[drawn.length - 1];

    if (row.type === 'pluginNote' && row.tone === 'plain' && above && above.key && !above.help) {
      drawn[drawn.length - 1] = { ...above, help: String(row.value || '') };
      return;
    }

    drawn.push(row);
  });

  return drawn;
}

/**
 * One section's rows as they show now, with what each row reads and the changes it sends.
 *
 * A row shows by the values the next save writes, the face's own laid over the settings, so a row whose
 * visibleWhen names a key the face writes, such as which entry holds a job, shows and hides as the wearer
 * edits the face's part.
 *
 * @param section The section.
 * @return The rows and the actions the view calls.
 */
export function useSettingsRows(section: Section) {
  const { settings: values, written, page, host, change } = useShell<unknown, never, unknown, never>();

  return {
    rows: withPlainHelp(rowsShown(section, written.values)),
    value: (row: Row) => (row.key ? values[row.key] : undefined),
    set: (key: string, value: SettingValue) => change({ type: 'setting', key, value }),
    revealed: (key: string, value: SettingValue) => rowsRevealed(section, written.values, key, value),
    reset: (keys: string[], label: string) => {
      const reset: Record<string, SettingValue> = {};

      keys.forEach((key) => {
        if (key in page.defaults) {
          reset[key] = page.defaults[key];
        }
      });

      change({ type: 'reset', values: reset, note: 'Reset ' + label.replace(/^Reset /, '').toLowerCase() });
    },
    search: (text: string, timeZone: boolean) => host.searchPlaces(text, timeZone),
    openLink: (url: string) => host.openLink(url),
  };
}
