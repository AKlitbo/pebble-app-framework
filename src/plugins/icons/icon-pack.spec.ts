/**
 * Specs for packing a set of icons into one resource.
 *
 * The watch reads the pack with its own copy of the layout, so the bytes are pinned by hand here and in
 * icon_pack.spec.c. A slip on either side draws the wrong icon, or a sheared one. The size reading is
 * what paf check goes by, so a pack left behind by an icons.json edit has to show up in it.
 */
import { describe, expect, test } from 'vitest';
import { packIcons, packSizes } from './icon-pack';
import type { IconPixels } from './icon-pack';

/** An icon from how solid each pixel is, all white. */
function icon(name: string, width: number, solid: number[]): IconPixels {
  return { name, width, height: solid.length / width, rgba: Uint8Array.from(solid.flatMap((alpha) => [255, 255, 255, alpha])) };
}

describe('packIcons', () => {
  /** The watch finds an icon by these bytes alone, so a moved one draws another icon's pixels. */
  test('writes the count, each size and start, and then the pixels', () => {
    const result = packIcons('marks', [icon('dot', 1, [255]), icon('bar', 4, [0, 85, 170, 255])]);

    expect([...result]).toEqual([2, 1, 1, 9, 0, 4, 1, 10, 0, 0b11000000, 0b00011011]);
  });

  /** Five pixels spill into a second byte, and the next row must not start in what is left of it. */
  test('starts every row on a new byte', () => {
    const result = packIcons('marks', [icon('wide', 5, [255, 0, 0, 0, 255, 0, 0, 0, 0, 255])]);

    expect([...result.subarray(5)]).toEqual([0b11000000, 0b11000000, 0, 0b11000000]);
  });

  /** A soft edge rounded down rather than to the nearest level comes out thinner than the same icon unpacked. */
  test.each([[42, 0], [43, 1], [127, 1], [128, 2], [213, 3]])('rounds %i to level %i', (alpha, level) => {
    const result = packIcons('marks', [icon('dot', 1, [alpha])]);

    expect(result[5] >> 6).toBe(level);
  });

  /** A coloured glyph would come out as a flat white shape with nothing to say its colour was dropped. */
  test('stops on an icon with a colour of its own', () => {
    const red: IconPixels = { name: 'alert', width: 1, height: 1, rgba: Uint8Array.from([255, 0, 0, 255]) };

    const result = (): unknown => packIcons('marks', [red]);

    expect(result).toThrow(/alert has a colour of its own/);
  });
});

describe('packSizes', () => {
  /** paf check compares these with icons.json, so they have to be what was packed, in order. */
  test('reads back the size of each icon', () => {
    const pack = packIcons('marks', [icon('dot', 1, [255]), icon('bar', 4, [0, 85, 170, 255])]);

    const result = packSizes(pack);

    expect(result).toEqual([[1, 1], [4, 1]]);
  });

  /** A pack cut short builds, and the watch then draws its last icons as nothing. */
  test.each([[0], [6], [10]])('gives null for a pack cut to %i bytes', (length) => {
    const pack = packIcons('marks', [icon('dot', 1, [255]), icon('bar', 4, [0, 85, 170, 255])]);

    const result = packSizes(pack.subarray(0, length));

    expect(result).toBeNull();
  });
});
