/**
 * Specs for reading a face's own keys in every form the phone keeps them.
 *
 * The Clay page keeps a select as text, the watch's echo can seed a number, and an older save can still be
 * wrapped as `{ value }`. A form read wrong opens the page on a look the watch is not wearing, and the first
 * save then writes it over the wearer's choice. The watch's own rule is the one worth pinning, since the page
 * has to open on what the watch holds.
 */

import { describe, expect, test } from 'vitest';
import { readChoice, readText } from './values';

describe('readChoice', () => {
  /** A select saved as text, one seeded as a number, and one still wrapped are the same choice. */
  test.each([['3', 3], [3, 3], [{ value: '3' }, 3]])('reads %j as %d', (saved, expected) => {
    const values = { THEME: saved };

    const result = readChoice(values, 'THEME', 15, 0);

    expect(result).toBe(expected);
  });

  /** The watch stores its default for a choice it cannot take, so the page has to show that default too. */
  test.each([['15'], ['-1'], [' 3 '], ['abc'], [''], [2.5], [-1]])('reads %j as the default', (saved) => {
    const values = { THEME: saved };

    const result = readChoice(values, 'THEME', 15, 0);

    expect(result).toBe(0);
  });

  /** A switch kept under a choice's key goes out as 1 or 0, so the page reads the choice the watch got. */
  test('reads a switch under the key as 1 or 0', () => {
    const values = { ON: true, OFF: false };

    const result = [readChoice(values, 'ON', 3, 2), readChoice(values, 'OFF', 3, 2)];

    expect(result).toEqual([1, 0]);
  });

  /** The words reach the watch as text, which it reads as no number, so the page showed a choice the watch never wore. */
  test.each([['true'], ['false'], [{ value: 'true' }]])('reads the word %j as the default', (saved) => {
    const values = { THEME: saved };

    const result = readChoice(values, 'THEME', 15, 2);

    expect(result).toBe(2);
  });

  /** The first choice is 0, so a 0 must read as itself rather than as missing. */
  test('reads a 0 as a real choice', () => {
    const values = { SLOT: '0' };

    const result = readChoice(values, 'SLOT', 108, 1);

    expect(result).toBe(0);
  });
});

describe('readText', () => {
  /** An emptied list is the wearer's own, so it stays empty rather than taking the default back. */
  test('keeps an empty text as it is', () => {
    const values = { LIST: '' };

    const result = readText(values, 'LIST', '23,20,0');

    expect(result).toBe('');
  });

  /** A key never saved, or one holding something that is no setting, reads as the fallback. */
  test.each([[undefined], [{ other: 1 }], [null]])('reads %j as the fallback', (saved) => {
    const values = { LIST: saved };

    const result = readText(values, 'LIST', 'none');

    expect(result).toBe('none');
  });
});
