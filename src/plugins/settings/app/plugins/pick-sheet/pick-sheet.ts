/**
 * The picker's logic: what fits in one spot on the watch, one size at a time, and the change a tap sends. An
 * open spot places a panel there, and a placed panel's Swap puts another in its place. The face lists its own
 * panels and works out each spot, and the rows for the complications and the library's plugin panels are built
 * here, so every face holds them back for the same reasons.
 */

import { useMemo, useState } from 'preact/hooks';
import { LIBRARY_MAX, pickOptions } from '../../../../../ts/readings/plugin-panels';
import type { PanelCatalogue, PanelDef, PanelSize } from '../../../../../ts/readings/plugin-panels';
import { LIBRARY_FULL, complicationPanel, complicationReason, newComplicationPanel, sizeLabel, tileReason } from '../model';
import type { Budget } from '../model';
import { complicationIs, isAssigned, stampedTile } from '../plugin-view';
import type { LibraryPanel, PanelTile } from '../plugin-view';
import { newEditId } from '../editor/plugin-editor.ts';
import { usePlugins } from '../ports';
import type { PickRow, PluginPorts } from '../ports';

/** The line a held back row shows when the layout already has that panel, for a face whose looks are Layouts. onThisLook gives a face's own words. */
export const ON_LAYOUT = 'on this layout';

/** The line a swap's row shows for the panel already in the spot. */
export const IN_SPOT = 'in this slot now';

/** The picker's section for the five complications, which comes first. */
export const COMPLICATIONS_SECTION = 'Complications';

/** The picker's section for the library's own plugin panels, where New Plugin Panel Here sits last. */
export const PLUGINS_SECTION = 'Plugins';

/**
 * Whether a row is on the layout already, which the row shows with the On badge on its picture rather than
 * greyed like a row held back for another reason. A row held back as on the layout counts, and so does one the
 * face marks placed and still lets go on.
 *
 * @param row The row.
 * @param onLook The words a row held back as on the look says, from onThisLook. A row saying `on this layout`
 *   counts as well, so a list built without the face's words still wears the badge.
 * @return True when the layout already has the panel.
 */
export function isOnLayoutRow(row: PickRow, onLook: string = ON_LAYOUT): boolean {
  return row.reason === onLook || row.reason === ON_LAYOUT || row.placed === true;
}

/** A complication's or a plugin panel's row, at the spot the face worked out for it, with the picture it draws. */
export type PanelPickRow<S, D> = PickRow &
  S & {
    /** Draws its picture, which only the rows of the size showing need. */
    draw: () => D;
    tile: PanelTile | null;
  };

/** What the rows for the complications and the plugin panels are built from, as the face sees the spot. */
export interface PanelRowsInput<S, D> {
  library: readonly LibraryPanel[];
  catalogue: PanelCatalogue;
  /** The readings and watch numbers the look would use, with a swapped panel already gone. */
  budget: Budget;
  /** The face's sizes, in the order its tabs show them. */
  sizes: PanelSize[];
  /** Where a size goes for the spot, or null when it does not fit there. */
  spotFor: (size: PanelSize) => S | null;
  /** The panel a swap trades away, with the library panel it shows, or undefined for an open spot. */
  swapped: { plugin?: string } | undefined;
  /** Whether the look, with a swapped panel gone, already shows a complication at some size. */
  showsComplication: (complication: number) => boolean;
  /** Whether the look, with a swapped panel gone, already places a library panel. */
  places: (panel: string) => boolean;
  /** Draws a panel at a spot and a size. */
  draw: (panel: PanelDef, spot: S, size: PanelSize) => D;
  /** The words a row held back as on the look says, from onThisLook, `on this layout` unless given. */
  onLook?: string;
}

/**
 * The picker's rows for the complications and the library's plugin panels, each at each size that fits the
 * spot. A row that fits but cannot go on says why, so the picker never places what the palette would grey. An
 * unassigned complication would only place an empty panel, so it is left out. For a swap the panel in the spot
 * is held back, since swapping it for itself changes nothing.
 *
 * @param input The library, the readings, and the spot as the face sees it.
 * @return The rows for each section.
 */
export function panelPickRows<S extends object, D>(input: PanelRowsInput<S, D>): { complications: PanelPickRow<S, D>[]; plugins: PanelPickRow<S, D>[] } {
  const { library, catalogue, budget, swapped } = input;
  const onLook = input.onLook || ON_LAYOUT;
  const complications: PanelPickRow<S, D>[] = [];
  const plugins: PanelPickRow<S, D>[] = [];

  for (const number of [1, 2, 3, 4, 5].filter((each) => isAssigned(catalogue, each))) {
    for (const size of input.sizes) {
      const spot = input.spotFor(size);

      if (spot === null) {
        continue;
      }

      const panel = complicationPanel(library, number, size);
      const stand = panel || newComplicationPanel(library, number, size, '');
      // a layout takes each complication once, though a swap can trade the variation in the spot for another
      const reason = panel && swapped && swapped.plugin === panel.id ? IN_SPOT : input.showsComplication(number) ? onLook : complicationReason(library, number, size, budget);

      complications.push({ key: 'c' + number + '-' + size, title: 'Complication ' + number, line: complicationIs(catalogue, number), size, ...spot, draw: () => input.draw(stand, spot, size), tile: reason ? null : stampedTile(catalogue, number, size), reason });
    }
  }

  library
    .filter((panel) => panel.complication === undefined && panel.id)
    .forEach((panel) => {
      const spot = input.spotFor(panel.size);

      if (spot === null) {
        return;
      }

      // a layout takes each plugin panel once, as it takes a built-in panel once
      const reason = swapped && swapped.plugin === panel.id ? IN_SPOT : input.places(panel.id as string) ? onLook : tileReason(panel, budget);

      plugins.push({ key: 'p' + panel.id, title: panel.name, line: 'Plugin panel', size: panel.size, ...spot, draw: () => input.draw(panel, spot, panel.size), tile: reason ? null : { kind: 'plugin', panel: panel.id as string }, reason });
    });

  return { complications, plugins };
}

/**
 * What the picker's New Plugin Panel Here starts from: the tapped spot, which the new panel's Save & Place
 * fills, and why it is held back when the library is full. It needs a face with plugin panels, a phone with a
 * plugin to read from, and a size that fits the spot, and a swap never offers it.
 *
 * @param ports The face's answers.
 * @param face The face's part of the Doc.
 * @param layout The open look.
 * @param at Where the picker was opened.
 * @param size The size tab showing, or null when nothing fits.
 * @param catalogue The phone's plugins.
 * @return The spot and the reason, or null when it is not offered.
 */
export function newHereOf<F, C, S, P>(ports: PluginPorts<F, C, S, P>, face: F, layout: number, at: P, size: PanelSize | null, catalogue: PanelCatalogue): { at: S; reason?: string } | null {
  if (!size || !ports.hasPanels || pickOptions(catalogue).plugins.length === 0) {
    return null;
  }

  const spot = ports.pickSpot(face, layout, at, size);

  if (spot === null) {
    return null;
  }

  return { at: spot, reason: ports.library(face).length >= LIBRARY_MAX ? LIBRARY_FULL : undefined };
}

/**
 * The picker for the open spot or the panel being swapped: the rows that fit there and the action a tap
 * sends.
 *
 * @return The picker's rows and actions.
 */
export function usePickSheet() {
  const { ports, face, page, dispatch, change, catalogue, written } = usePlugins();
  const at = page.pickAt;
  // every panel at every size is checked against the spot, so the list is only worked out again when what it reads changes
  const list = useMemo(() => ports.pickList(face, page.open, at, catalogue, written), [ports, face, catalogue, written, page.open, at]);
  const [picked, setPicked] = useState<PanelSize | null>(null);
  const size = picked && list.sizes.includes(picked) ? picked : ports.pickSize(face, page.open, at, list.sizes);
  const close = () => dispatch({ type: 'pick', at: null });
  const newHere = newHereOf(ports, face, page.open, at, size, catalogue);
  const sections = list.sections.map((section) => ({ ...section, rows: section.rows.filter((row) => row.size === size) })).filter((section) => section.rows.length > 0);

  // New Plugin Panel Here sits in the Plugins section, so one with no panel at this size still shows, after Complications
  if (newHere && !sections.some((section) => section.name === PLUGINS_SECTION)) {
    sections.splice(sections[0] && sections[0].name === COMPLICATIONS_SECTION ? 1 : 0, 0, { name: PLUGINS_SECTION, rows: [] });
  }

  return {
    swap: ports.isSwap(at),
    size,
    sizes: list.sizes.map((key) => ({ key, label: sizeLabel(ports, key) })),
    sections,
    pickSize: setPicked,
    // the sheet's close, Escape, and the phone's back take a swap back to the panel's sheet
    back: () => dispatch({ type: 'pick', at: null, back: true }),
    newHere,
    // the editor opens over the builder for a new panel at this size, and its Save & Place fills the tapped spot
    startNew: () => {
      if (!newHere || newHere.reason || !size) {
        return;
      }

      close();
      dispatch({ type: 'edit', id: newEditId(size), at: newHere.at });
    },
    pick: (row: PickRow) => {
      const made = ports.pickChange(at, page.open, row);

      if (!made) {
        return;
      }

      close();
      change(made);
    },
  };
}
