/**
 * Specs for the colour helpers every mask scheme shares.
 *
 * The blend is PebbleOS's two bit alpha blend, and every soft edge a mask names is painted with it, so the two
 * steps and the rounding of each channel are worth pinning. The answers are worked by hand, never with the same
 * sums. The hex reading is pinned for refusing a colour the watch does not have, since a probe file with one
 * would be shot as its nearest and every mask would decode wrong.
 */
import { describe, expect, test } from 'vitest';
import { blend, hexFromRgb, rgbFromHex } from './colours.ts';

const BLACK = 0;
const WHITE = 63;

describe('blend', () => {
  /** A third of white over black is dark grey, the faint edge of a white icon. */
  test('lays a third on at step 1', () => {
    const result = blend(WHITE, BLACK, 1);

    expect(result).toBe(0b010101);
  });

  /** Two thirds of white over black is light grey, the strong edge of a white icon. */
  test('lays two thirds on at step 2', () => {
    const result = blend(WHITE, BLACK, 2);

    expect(result).toBe(0b101010);
  });

  /** A third of black over white is light grey. Swapped weights would paint it dark grey. */
  test('weighs the top colour, not the bottom, at step 1', () => {
    const result = blend(BLACK, WHITE, 1);

    expect(result).toBe(0b101010);
  });

  /** Each channel rounds on its own, so red over blue mixes to a purple leaning the right way at each step. */
  test.each([
    [1, 0b010010],
    [2, 0b100001],
  ] as const)('mixes each channel on its own at step %i', (step, expected) => {
    const result = blend(0b110000, 0b000011, step);

    expect(result).toBe(expected);
  });

  /** A channel at 1 a third over 0 rounds down to 0, and that is the edge the probes have to find. */
  test('rounds a faint dark grey away to black', () => {
    const result = blend(0b010101, BLACK, 1);

    expect(result).toBe(BLACK);
  });
});

describe('hex', () => {
  /** A hand edit to a colour the watch does not have would be shot as its nearest, and every mask would decode wrong. */
  test('refuses a colour outside the Pebble 64', () => {
    const call = () => rgbFromHex('#ff5400');

    expect(call).toThrow('"#ff5400" is not a Pebble 64 colour');
  });

  /** The probe file keeps lowercase hex, so a colour written in capitals has to read back as the same colour. */
  test('reads either case back to the colour it writes', () => {
    const result = hexFromRgb(rgbFromHex('#FF55AA'));

    expect(result).toBe('#ff55aa');
  });
});
