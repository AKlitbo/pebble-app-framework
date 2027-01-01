/**
 * What the placed complications and plugin panels take from the watch: the complications the looks already
 * follow, the picked ones a look lacks, and the readings budget a tile checks against.
 *
 * A look here is the list of library panel ids it places, as the face's ports hand it over, so nothing here
 * depends on how a face lays its panels out.
 */

import type { PanelCatalogue, PanelDef } from '../../../../ts/readings/plugin-panels';
import { standInPick } from '../host/browser-host';
import { READINGS_MAX } from './model';
import type { Budget } from './model';

/**
 * The complications the panels on some looks follow.
 *
 * @param library The library.
 * @param layouts The looks to look at, each the library panels it places.
 * @return The complication numbers.
 */
export function followedOn(library: readonly PanelDef[], layouts: readonly (readonly string[])[]): Set<number> {
  const followed = new Set<number>();

  layouts.forEach((layout) =>
    layout.forEach((id) => {
      const panel = library.find((each) => each.id === id);

      if (panel && panel.complication !== undefined) {
        followed.add(panel.complication);
      }
    })
  );

  return followed;
}

/**
 * The complications picked in the Pebble app that no panel on a look follows yet, at any size. A
 * complication left unassigned is left out, since nothing places it. So is a browser's numbered stand in,
 * which the wearer never picked, so the settings site asks for none.
 *
 * @param catalogue The catalogue naming what each complication is.
 * @param library The library.
 * @param layout The look, as the library panels it places.
 * @param hasPanels Whether the face places Plugin panels at all.
 * @return The complication numbers, the first first.
 */
export function unplacedPicks(catalogue: PanelCatalogue, library: readonly PanelDef[], layout: readonly string[], hasPanels: boolean): number[] {
  if (!hasPanels) {
    return [];
  }

  const followed = followedOn(library, [layout]);
  const picked = (entry: { number: number; value?: string }) => Boolean(entry.value) && entry.value !== standInPick(entry.number);

  return catalogue.complications.filter((entry) => picked(entry) && !followed.has(entry.number)).map((entry) => entry.number);
}

/**
 * The Plugin panels the saved looks place. Each holds a watch number of its own.
 *
 * @param layouts Every look, as the library panels it places.
 * @return The panel ids.
 */
export function placedPanels(layouts: readonly (readonly string[])[]): Set<string> {
  const placed = new Set<string>();

  layouts.forEach((layout) => layout.forEach((id) => placed.add(id)));

  return placed;
}

/**
 * The readings budget a tile checks against: how many are used, the placed panels, and the complications
 * already placed, which another panel shares for free.
 *
 * @param library The library.
 * @param layouts Every look, as the library panels it places.
 * @param used How many readings the last write took.
 * @param max How many readings the face shows at most, from readingsMax, or `READINGS_MAX` unless given.
 * @return The budget for tileReason.
 */
export function budgetOf(library: readonly PanelDef[], layouts: readonly (readonly string[])[], used: number, max: number = READINGS_MAX): Budget {
  return { used, placed: placedPanels(layouts), placedComplications: followedOn(library, layouts), max };
}
