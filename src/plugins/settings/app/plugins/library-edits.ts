/**
 * The changes to the Plugin panel library a face makes from its own model: saving a panel, saving and placing
 * one as one step, the panel a tile places with a complication's variation made when it needs one, and copying
 * and deleting a panel.
 *
 * Each is a plain function of the library and the library ids each look places, so it runs the same over any
 * face's looks. The face keeps what only it knows: where a panel lands, whether it fits there, and how a look
 * holds a placed panel.
 */

import { LIBRARY_MAX, shareComplicationGauge } from '../../../../ts/readings/plugin-panels';
import type { PanelDef, PanelSize } from '../../../../ts/readings/plugin-panels';
import type { FaceOutcome } from '../app.models';
import { LIBRARY_FULL, complicationPanel, copyName, newComplicationPanel, newPanelId } from './model';
import type { LibraryPanel, PanelTile } from './plugin-view';

/** What a library change did: the library after it, or null when it was turned away, and the toast's line. */
export interface LibraryEdit {
  library: LibraryPanel[] | null;
  note?: string;
}

/**
 * The size a tile places at: a complication tile's own, or its library panel's.
 *
 * @param library The library.
 * @param tile The tile.
 * @return The size, or null for a plugin tile whose panel the library lacks.
 */
export function tileSize(library: readonly LibraryPanel[], tile: PanelTile): PanelSize | null {
  if (tile.kind === 'plugin') {
    const panel = library.find((each) => each.id === tile.panel);

    return panel ? panel.size : null;
  }

  return tile.size;
}

/**
 * The complication a tile's panel follows: its own for a complication tile, and for a plugin tile, the one its
 * library panel follows.
 *
 * @param library The library.
 * @param tile The tile.
 * @return The complication, or undefined for a tile that follows none.
 */
export function tileComplication(library: readonly LibraryPanel[], tile: PanelTile): number | undefined {
  if (tile.kind === 'complication') {
    return tile.complication;
  }

  const panel = library.find((each) => each.id === tile.panel);

  return panel ? panel.complication : undefined;
}

/**
 * Whether a complication already shows on a look, in any of its variations. Every variation reads the one slot,
 * so a second copy would only show the same reading twice.
 *
 * @param library The library.
 * @param ids The library ids the look places.
 * @param complication The complication, 1 to 5.
 * @return Whether a panel on the look follows it.
 */
export function showsComplication(library: readonly LibraryPanel[], ids: readonly string[], complication: number): boolean {
  return ids.some((id) => library.some((panel) => panel.id === id && panel.complication === complication));
}

/**
 * Whether a tile would put a second copy on a look, which a look takes once: the same library panel, or another
 * variation of the same complication. A copy reads the same slots, so it only shows the same readings twice.
 *
 * @param library The library.
 * @param ids The library ids the look places. A swap leaves out the panel going off, so it can trade one
 * variation for another.
 * @param tile The tile.
 * @return `panel` for the same panel, `complication` for another variation, or null when the tile can go on.
 */
export function secondCopy(library: readonly LibraryPanel[], ids: readonly string[], tile: PanelTile): 'panel' | 'complication' | null {
  if (tile.kind === 'plugin' && ids.includes(tile.panel)) {
    return 'panel';
  }

  const complication = tileComplication(library, tile);

  return complication !== undefined && showsComplication(library, ids, complication) ? 'complication' : null;
}

/**
 * The library panel a tile places, and the library once it does. A plugin tile places its own panel. A
 * complication tile places the library's variation at its size, placed or not, so a second look reuses one panel
 * and one watch number, and makes one when the library has none.
 *
 * @param library The library.
 * @param tile The tile.
 * @return The panel's id with the library, or the reason it cannot go on, which is none for a plugin tile whose
 * panel the library lacks.
 */
export function tilePanel(library: LibraryPanel[], tile: PanelTile): { panel: string; library: LibraryPanel[] } | { note?: string } {
  const size = tileSize(library, tile);

  if (!size) {
    return {};
  }

  if (tile.kind === 'plugin') {
    return { panel: tile.panel, library };
  }

  const found = complicationPanel(library, tile.complication, size);

  if (found && found.id) {
    return { panel: found.id, library };
  }

  // a complication with no panel at this size makes one, which a full library has no room for
  if (library.length >= LIBRARY_MAX) {
    return { note: LIBRARY_FULL };
  }

  const made: LibraryPanel = newComplicationPanel(library, tile.complication, size, newPanelId(library));

  if (tile.madeFor) {
    made.madeFor = tile.madeFor;
  }

  return { panel: made.id as string, library: library.concat([made]) };
}

/**
 * Saves a panel into the library, as a new one or over the one with its id. A placed panel keeps its size, since
 * the looks placing it are laid out at that size. Every panel following one complication shares its slot, so
 * a complication's save hands its gauge to the rest of them and they draw one bar.
 *
 * @param library The library.
 * @param layouts The library ids each look places.
 * @param panel The panel, which has to have an id.
 * @param sizeNote Why a placed panel keeps its size, as the face says it, for a save that changes it.
 * @return The library after it, or why it was turned away.
 */
export function savePanel(library: LibraryPanel[], layouts: readonly (readonly string[])[], panel: LibraryPanel, sizeNote: (panel: LibraryPanel) => string): LibraryEdit {
  if (!panel.id) {
    return { library: null };
  }

  const before = library.find((each) => each.id === panel.id);

  if (before && before.size !== panel.size && layouts.some((ids) => ids.includes(panel.id as string))) {
    return { library: null, note: sizeNote(panel) };
  }

  if (!before && library.length >= LIBRARY_MAX) {
    return { library: null, note: LIBRARY_FULL };
  }

  const saved = before ? library.map((each) => (each.id === panel.id ? panel : each)) : library.concat([panel]);

  if (panel.complication === undefined) {
    return { library: saved };
  }

  return { library: shareComplicationGauge(saved, panel.complication, (panel.gauges || [])[0]) };
}

/**
 * Saves a new panel and places it as one step. It goes in whole or not at all, so its one Undo never leaves a
 * saved panel the wearer did not place.
 *
 * @param face The face's part.
 * @param save Saves the panel, handing back the same part when it was turned away.
 * @param place Places the saved panel at its spot, handing back the same part when it does not go on.
 * @param line The toast's line once it is placed, such as `Placed Garage on Day`.
 * @return The part after both, or the part as it was with the reason.
 */
export function savePlace<F>(face: F, save: (face: F) => FaceOutcome<F>, place: (saved: F) => FaceOutcome<F>, line: string): FaceOutcome<F> {
  const saved = save(face);

  if (saved.face === face) {
    return saved;
  }

  const placed = place(saved.face);

  if (placed.face === saved.face) {
    return { face, note: placed.note };
  }

  return { face: placed.face, placed: placed.placed, note: line };
}

/**
 * Copies a library panel under a copy's name. The copy takes a watch number of its own at the next save. A
 * complication has one variation at each size, so a copy of one is turned away.
 *
 * @param library The library.
 * @param id The panel's id.
 * @return The library with the copy, or why it was turned away.
 */
export function duplicatePanel(library: LibraryPanel[], id: string): LibraryEdit {
  const panel = library.find((each) => each.id === id);

  if (!panel || panel.complication !== undefined) {
    return { library: null };
  }

  if (library.length >= LIBRARY_MAX) {
    return { library: null, note: LIBRARY_FULL };
  }

  const copy: PanelDef = { ...panel, id: newPanelId(library), name: copyName(panel.name, library) };

  delete copy.number;

  return { library: library.concat([copy]), note: 'Made ' + copy.name };
}

/**
 * Deletes a panel from the library. The face takes it off every look it sits on in the same change, so no look
 * names a panel the library lost.
 *
 * @param library The library.
 * @param id The panel's id.
 * @return The library without it, or null for a panel the library lacks.
 */
export function deletePanel(library: LibraryPanel[], id: string): LibraryEdit {
  const gone = library.find((each) => each.id === id);

  if (!gone) {
    return { library: null };
  }

  return { library: library.filter((each) => each.id !== id), note: 'Deleted ' + gone.name };
}
