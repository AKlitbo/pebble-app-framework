/**
 * Specs for the complications a look still lacks.
 *
 * The picked complications a look lacks drive the count on the Plugins tab and which chip a palette opens on.
 * A count that goes wrong either nags about panels already placed, or stays quiet about ones that are not.
 */

import { describe, expect, test } from 'vitest';
import type { PanelCatalogue, PanelDef } from '../../../../ts/readings/plugin-panels';
import { standInCatalogue } from '../host/browser-host';
import { unplacedPicks } from './budget';

/** A catalogue with complications 1 and 2 picked and the rest not. */
const CATALOGUE: PanelCatalogue = {
  plugins: [],
  copy: {},
  complications: [
    { number: 1, label: 'Complication 1', value: 'Steps' },
    { number: 2, label: 'Complication 2', value: 'Battery' },
    { number: 3, label: 'Complication 3', value: '' },
  ],
};

/** A library holding one panel that follows complication 1. */
const LIBRARY = [{ id: 'c1', complication: 1 } as PanelDef];

describe('unplacedPicks', () => {
  /** An unassigned complication would count, though placing it shows only a blank panel. */
  test('counts only the picked complications', () => {
    const result = unplacedPicks(CATALOGUE, LIBRARY, []);

    expect(result).toEqual([1, 2]);
  });

  /** A placed complication still counted would keep the badge on after the wearer placed it. */
  test('leaves out a complication placed on the look', () => {
    const result = unplacedPicks(CATALOGUE, LIBRARY, ['c1']);

    expect(result).toEqual([2]);
  });

  /** The settings site showed "5 complications to place" for stand ins the wearer never picked. */
  test('leaves out the stand ins a browser has', () => {
    const result = unplacedPicks(standInCatalogue(), LIBRARY, []);

    expect(result).toEqual([]);
  });
});
