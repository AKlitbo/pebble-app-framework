/**
 * Specs for the picker's rows.
 *
 * A row already on the layout wears the On badge rather than greying, and a face whose own readouts can show
 * twice on one layout marks such a row placed while it still goes on. What is worth pinning is that both kinds
 * wear the badge and a row held back for another reason does not.
 */

import { describe, expect, test } from 'vitest';
import { ON_LAYOUT, isOnLayoutRow } from './pick-sheet.ts';
import type { PickRow } from '../ports';

/** A row of the picker with a tile to place. */
function row(patch: Partial<PickRow>): PickRow {
  return { key: 'battery', title: 'Battery', line: '', size: '1x2', tile: { kind: 'battery' }, ...patch };
}

describe('isOnLayoutRow', () => {
  /** A readout a face lets show twice had no way to say it is already there, so the wearer placed a second one blind. */
  test('marks a row the face calls placed and still lets go on', () => {
    const result = isOnLayoutRow(row({ placed: true }));

    expect(result).toBe(true);
  });

  /** A row held back as on the layout has to keep its badge, or it reads as greyed for no readings left. */
  test('marks a row held back as on the layout', () => {
    const result = isOnLayoutRow(row({ tile: null, reason: ON_LAYOUT }));

    expect(result).toBe(true);
  });

  /** A face with one look holds its rows back as on the watch, and a sheet matching only the layout words dropped their badge. */
  test("marks a row held back in the face's own words, or in the layout words", () => {
    const result = [isOnLayoutRow(row({ tile: null, reason: 'on the watch' }), 'on the watch'), isOnLayoutRow(row({ tile: null, reason: ON_LAYOUT }), 'on the watch')];

    expect(result).toEqual([true, true]);
  });

  /** A row held back for a full library is greyed with its reason, and a badge on it would say it is on the layout. */
  test('leaves a row held back for another reason unmarked', () => {
    const result = isOnLayoutRow(row({ tile: null, reason: 'The library is full.' }));

    expect(result).toBe(false);
  });
});
