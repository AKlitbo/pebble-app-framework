/**
 * Specs for growing a spot's button to a finger's size.
 *
 * A round watch pinned on a narrow phone draws its middle row about 31 px tall, so an open spot there was a hard
 * tap to hit. What is worth pinning is that a small spot grows about its middle, so it still sits on the cell it
 * stands for, and that a big one keeps its own box.
 */

import { describe, expect, test } from 'vitest';
import { spotTarget } from './target';

describe('spotTarget', () => {
  /** A spot already bigger than a finger keeps its own box, so its mark lines up with the cell. */
  test('keeps a spot that is big enough as it is', () => {
    const result = spotTarget({ left: 6, top: 12, width: 141, height: 60 }, 1);

    expect(result).toEqual({ left: 6, top: 12, width: 141, height: 60 });
  });

  /** A row 42 px tall drawn at 0.75 is 31.5 px, too small to hit, so it grows 12.5 px split over and under it. */
  test('grows a spot smaller than a finger to 44 px about its middle', () => {
    const result = spotTarget({ left: 4, top: 100, width: 120, height: 42 }, 0.75);

    expect(result).toEqual({ left: 3, top: 68.75, width: 90, height: 44 });
  });

  /** A spot narrow and short both ways grows both ways, so a small square cell is hit as easily as a wide one. */
  test('grows a spot short of a finger in both directions', () => {
    const result = spotTarget({ left: 40, top: 40, width: 40, height: 40 }, 0.5);

    expect(result).toEqual({ left: 8, top: 8, width: 44, height: 44 });
  });
});
