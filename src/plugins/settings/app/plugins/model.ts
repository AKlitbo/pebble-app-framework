/**
 * The Plugin panel logic, with no page in it: how a size is named and how many cells it covers, the panel a
 * complication's tile drags in, a panel at another size, copy names and new ids, whether a tile can be placed,
 * and what a panel's line says.
 */

import { WIRE_CAPS } from '../../../../ts/pkjs/wire';
import { LIBRARY_MAX, PANEL_FIELDS, PANEL_LIMITS, THEME_COLOURS, panelReading } from '../../../../ts/readings/plugin-panels';
import { byteLength, cutToBytes } from '../../../../ts/pkjs/wire';
import type { PanelDef, PanelSize } from '../../../../ts/readings/plugin-panels';
import { joinNames } from '../words';

/**
 * How many columns and rows a size covers.
 *
 * @param size The size key, such as `2x4`.
 * @return Its width in columns and height in rows.
 */
export function spanOf(size: PanelSize): { w: number; h: number } {
  const [rows, cols] = size.split('x').map((part) => parseInt(part, 10));

  return { w: cols, h: rows };
}

/**
 * Writes every size in a line the way the page shows sizes, `1×2` with the times sign, whether it came in
 * as a size key or in the capitals a Clay summary uses. Only a digit, an x, and a digit change, so a word
 * with an x in it stays as it is.
 *
 * @param text The line, such as `Time (1x2)` or `1X2 · 1 field`.
 * @return The line with each size written `1×2`.
 */
export function sizeText(text: string): string {
  return text.replace(/(\d)[xX](\d)/g, '$1×$2');
}

/**
 * The name a face gives a size, such as Small, or the key itself for a size the face does not list.
 *
 * @param owner The face or its ports, for its sizes.
 * @param key The size key.
 * @return The name.
 */
export function sizeLabel(owner: { sizes: readonly { key: string; label: string }[] }, key: string): string {
  return (owner.sizes.find((size) => size.key === key) || { label: key }).label;
}

/**
 * The grid a face writes for a size: its own `span` where it gives one, or the key's grid, such as `1×2`, for a
 * size with none or a size the face does not list.
 *
 * @param owner The face or its ports, for its sizes.
 * @param key The size key.
 * @return The grid.
 */
export function sizeSpan(owner: { sizes: readonly { key: string; span?: string }[] }, key: string): string {
  const size = owner.sizes.find((each) => each.key === key);

  return size && size.span !== undefined ? size.span : sizeText(key);
}

/**
 * Whether a face's panels come in one size, so the page has no size to tell apart or pick.
 *
 * @param owner The face or its ports, for its sizes.
 * @return True for a face with one size.
 */
export function oneSize(owner: { sizes: readonly unknown[] }): boolean {
  return owner.sizes.length === 1;
}

/**
 * The words a line writes for a size, its grid as `sizeSpan` writes it, such as `1×2`. A face with one size has
 * none for that size, so its lines leave it out, and a size it does not list, as an import can bring, still reads
 * as its key's grid.
 *
 * @param owner The face or its ports, for its sizes.
 * @param key The size key.
 * @return The words, or empty.
 */
export function sizeWords(owner: { sizes: readonly { key: string; span?: string }[] }, key: string): string {
  return oneSize(owner) && owner.sizes[0].key === key ? '' : sizeSpan(owner, key);
}

/**
 * A size's full name: the face's name for it with its grid, such as Small 1×2, its name alone for a face with
 * one size, or its grid alone for a size the face does not list.
 *
 * @param owner The face or its ports, for its sizes.
 * @param key The size key.
 * @return The name.
 */
export function sizeTitle(owner: { sizes: readonly { key: string; label: string; span?: string }[] }, key: string): string {
  const words = sizeWords(owner, key);

  if (!owner.sizes.some((size) => size.key === key)) {
    return words;
  }

  return sizeLabel(owner, key) + (words ? ' ' + words : '');
}

/** How many watch numbers a face has for Plugin panels, one for each placed panel. */
export const PANEL_NUMBERS = WIRE_CAPS.READINGS_PANELS_MAX;

/** How many readings a face shows in all, complications and plugin fields together. */
export const READINGS_MAX = WIRE_CAPS.READINGS_SLOTS_MAX;

/**
 * How many readings a face shows at most: its own budget, from 1 up to `READINGS_MAX`, or `READINGS_MAX` when it
 * sets none.
 *
 * @param owner The face's ports, for its budget.
 * @return The budget.
 */
export function readingsMax(owner: { readings?: number }): number {
  const readings = owner.readings;

  return typeof readings === 'number' && Number.isInteger(readings) && readings >= 1 ? Math.min(readings, READINGS_MAX) : READINGS_MAX;
}

/**
 * The panel a complication's tile drags in at a size: any panel already following it at that size,
 * placed or not, so dragging it onto a second layout reuses one panel and one watch number.
 *
 * @param library The library.
 * @param complication The complication, 1 to 5.
 * @param size The size tab showing.
 * @return The panel, or undefined when none follows it at that size.
 */
export function complicationPanel(library: readonly PanelDef[], complication: number, size: PanelSize): PanelDef | undefined {
  for (let index = 0; index < library.length; index++) {
    if (library[index].complication === complication && library[index].size === size) {
      return library[index];
    }
  }

  return undefined;
}

/**
 * A new panel following a complication, for a size none follows it at yet. It takes the gauge of a
 * panel already following that complication, since they share one slot and draw one bar.
 *
 * @param library The library.
 * @param complication The complication, 1 to 5.
 * @param size The size tab showing.
 * @param id Its id.
 * @return The panel.
 */
export function newComplicationPanel(library: readonly PanelDef[], complication: number, size: PanelSize, id: string): PanelDef {
  // a complication's instance is often a place, such as a weather location, so its header names the field
  const panel: PanelDef = { id: id, name: 'Complication ' + complication, size: size, style: 'big', header: 'field', ownText: '', colours: Object.assign({}, THEME_COLOURS), border: true, complication: complication };

  for (let index = 0; index < library.length; index++) {
    const sharing = library[index];

    if (sharing.complication === complication && Array.isArray(sharing.gauges)) {
      panel.gauges = sharing.gauges.map(function (gauge) { return { mode: gauge.mode, goal: gauge.goal, word: gauge.word }; });
      break;
    }
  }

  return panel;
}

/**
 * A panel at another size, its fields and their gauges cut to what the size holds, and Rows turned to Big
 * on a size one row tall, since Rows needs two.
 *
 * @param panel The panel or the editor's draft.
 * @param size The new size.
 * @return The panel at that size.
 */
export function resized<T extends PanelDef>(panel: T, size: PanelSize): T {
  const limit = PANEL_FIELDS[size];
  const next: T = { ...panel, size };

  if (panel.from) {
    next.from = { ...panel.from, fields: panel.from.fields.slice(0, limit) };
  }

  if (panel.gauges) {
    next.gauges = panel.gauges.slice(0, limit);
  }

  if (size === '1x2' || size === '1x4') {
    next.style = 'big';
  }

  return next;
}

/**
 * A copy's name: the panel's own with " copy", or " copy 2" and on for one the library already holds,
 * cut so the whole name fits the bytes a name holds.
 *
 * @param name The panel's name.
 * @param library The library, whose names the copy's must differ from.
 * @return The name.
 */
export function copyName(name: string, library: readonly PanelDef[]): string {
  for (let count = 1; ; count++) {
    const suffix = count === 1 ? ' copy' : ' copy ' + count;
    const candidate = cutToBytes(name, PANEL_LIMITS.name - byteLength(suffix)).trim() + suffix;

    if (!library.some(function (panel) { return panel.name === candidate; })) {
      return candidate;
    }
  }
}

/**
 * An id the library does not hold yet.
 *
 * @param library The library.
 * @return The id.
 */
export function newPanelId(library: readonly PanelDef[]): string {
  let highest = 0;

  library.forEach(function (panel) {
    const match = /^p(\d+)$/.exec(panel.id || '');

    if (match) {
      highest = Math.max(highest, Number(match[1]));
    }
  });

  return 'p' + (highest + 1);
}

/** Where the readings and numbers stand, which decides the greyed tiles. */
export interface Budget {
  /** How many readings the placed panels take. */
  used: number;
  /** The panels the saved layouts place, each holding a watch number. */
  placed: Set<string>;
  /** The readings the placed complications take, by complication. */
  placedComplications: Set<number>;
  /** How many readings the face shows at most, `READINGS_MAX` unless given. */
  max?: number;
}

/** The reason a tile that would pass the readings cannot be placed. */
export const READINGS_FULL = 'Remove a reading to add another.';

/** The reason a tile that would need a seventeenth watch number cannot be placed. */
export const NUMBERS_FULL = 'Every plugin panel number is in use. Remove a plugin panel to add another.';

/** The reason a save was refused, when the layouts need more than the watch has. */
export const SAVE_REFUSED = 'Too many readings to save. Remove a reading or a plugin panel.';

/** The reason the library has no room for another panel. */
export const LIBRARY_FULL = 'The library holds up to ' + LIBRARY_MAX + ' panels.';

/**
 * Why a library panel's tile cannot be placed now, or undefined when it can. A panel already holding
 * a number adds nothing, so its tile stays live.
 *
 * @param panel The panel the tile drags in.
 * @param budget Where the readings and numbers stand.
 * @return The reason, or undefined.
 */
export function tileReason(panel: PanelDef, budget: Budget): string | undefined {
  if (panel.id && budget.placed.has(panel.id)) {
    return undefined;
  }

  if (budget.placed.size >= PANEL_NUMBERS) {
    return NUMBERS_FULL;
  }

  const adds = panel.complication !== undefined && budget.placedComplications.has(panel.complication) ? 0 : panelReading(panel.id || '', panel).size;

  return budget.used + adds > (budget.max ?? READINGS_MAX) ? READINGS_FULL : undefined;
}

/**
 * Why a complication's tile at a size cannot be placed now, or undefined when it can. With no panel following
 * it at the size yet, a tap makes one, so a full library stops it, and the readings are checked against the
 * panel a tap would make.
 *
 * @param library The library.
 * @param complication The complication, 1 to 5.
 * @param size The size it would go on at.
 * @param budget Where the readings and numbers stand.
 * @return The reason, or undefined.
 */
export function complicationReason(library: readonly PanelDef[], complication: number, size: PanelSize, budget: Budget): string | undefined {
  const panel = complicationPanel(library, complication, size);

  if (!panel && library.length >= LIBRARY_MAX) {
    return LIBRARY_FULL;
  }

  return tileReason(panel || newComplicationPanel(library, complication, size, ''), budget);
}

/**
 * A panel's line under its name: its size, style, fields, and where it is placed.
 *
 * @param panel The panel.
 * @param where Where it is placed, such as "on Day and Night", or "not placed". Empty leaves it out.
 * @param size The words for its size, its key in capitals unless given. Empty leaves it out.
 * @return The line.
 */
export function panelSummary(panel: PanelDef, where: string, size: string = panel.size.toUpperCase()): string {
  const fields = panelReading(panel.id || '', panel).size;
  const parts = size ? [size] : [];

  if (fields > 1) {
    parts.push(panel.style === 'rows' ? 'Rows' : 'Big Value');
  }

  parts.push(fields + (fields === 1 ? ' field' : ' fields'));

  if (where) {
    parts.push(where);
  }

  return parts.join(' · ');
}

/**
 * Where a panel is placed, in words.
 *
 * @param roles Each job's name and whether its layout places the panel.
 * @return Such as "on Day and Night", or "not placed".
 */
export function placedWords(roles: { name: string; places: boolean }[]): string {
  const names = roles.filter(function (role) { return role.places; }).map(function (role) { return role.name; });

  if (names.length === 0) {
    return 'not placed';
  }

  return 'on ' + joinNames(names);
}

/**
 * The toast's line for a panel placed away from the watch, where the wearer cannot see it land.
 *
 * @param name What the panel is called, such as `Complication 2`.
 * @param layout What the look it went on is called.
 * @return The line, such as `Placed Complication 2 on Day`.
 */
export function placedLine(name: string, layout: string): string {
  return 'Placed ' + name + ' on ' + layout;
}
