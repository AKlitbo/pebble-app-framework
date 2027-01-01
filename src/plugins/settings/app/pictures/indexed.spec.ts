/**
 * Specs for indexed pictures.
 *
 * A round strip has a panel in every spot it can sit in, so a spot crops out only its own piece. The wrong
 * piece shows the panel as it looks somewhere else on the watch. Painting has to refuse an index the colour
 * table lacks rather than paint garbage.
 */

import { describe, expect, test } from 'vitest';
import { cropIndexed, paintIndexed } from './indexed';

// a 3 by 3 picture whose indices count along each line, so a crop's indices say where they came from
const TINY = { width: 3, height: 3, indices: Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7, 8]) };

describe('cropIndexed', () => {
  /** A crop that takes the wrong lines or columns shows the panel as it looks in a neighbouring spot. */
  test('takes the box\'s own pixels from inside the mask', () => {
    const result = cropIndexed(TINY, { x: 1, y: 1, width: 2, height: 2 });

    expect(result).toEqual({ width: 2, height: 2, indices: Uint8Array.from([4, 5, 7, 8]) });
  });

  /** A strip shot shorter than the spots it serves would otherwise show the panel's name where it has most of the picture. */
  test('stops a box that runs past the bottom at the mask\'s last line', () => {
    const result = cropIndexed(TINY, { x: 0, y: 2, width: 2, height: 3 });

    expect(result).toEqual({ width: 2, height: 1, indices: Uint8Array.from([6, 7]) });
  });

  /** A box that starts below the mask has nothing of the panel to show, so painting it would draw an empty spot in place of its name. */
  test('refuses a box that starts below the mask', () => {
    const result = cropIndexed(TINY, { x: 0, y: 3, width: 2, height: 1 });

    expect(result).toBeNull();
  });
});

describe('paintIndexed', () => {
  /** A pixel painted from the wrong entry, or with its bytes in the wrong order, shows a colour the watch never paints. */
  test('paints each pixel from its entry, red first', () => {
    const picture = { width: 2, height: 1, indices: Uint8Array.from([1, 0]) };

    const result = Array.from(paintIndexed(picture, [0x112233, 0xaabbcc]) as Uint8ClampedArray);

    expect(result).toEqual([0xaa, 0xbb, 0xcc, 255, 0x11, 0x22, 0x33, 255]);
  });

  /** The ring's clip is one pixel's colour in place of its entry's, so it has to land on the right pixel. */
  test('paints a pixel the face colours itself in that colour', () => {
    const picture = { width: 2, height: 1, indices: Uint8Array.from([0, 0]) };

    const result = Array.from(paintIndexed(picture, [0x000000], (x) => (x === 1 ? 0xffffff : undefined)) as Uint8ClampedArray);

    expect(result).toEqual([0, 0, 0, 255, 255, 255, 255, 255]);
  });

  /** A canvas that hands back pixels other than the file's own would paint past the table. */
  test('refuses an index the table lacks', () => {
    const picture = { width: 1, height: 1, indices: Uint8Array.from([2]) };

    const result = paintIndexed(picture, [0, 0]);

    expect(result).toBeNull();
  });
});
