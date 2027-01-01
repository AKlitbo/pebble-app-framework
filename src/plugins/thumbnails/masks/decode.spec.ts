/**
 * Specs for the decoder's handling of a formula that varies by pixel.
 *
 * A scheme whose formulas paint the same colour at every pixel never reaches this path. A scheme whose picture
 * sits over a layer another renderer draws, such as a watch frame, names that layer with one formula
 * whose colour is the layer's own pixel. What is worth pinning is that such a formula is matched at the pixel
 * itself, that the scheme's list order still decides between it and a formula found by its run of colours, and
 * that a mix over the layer is matched pixel by pixel too. A slip there paints the frame where a panel's colour
 * goes, or the other way round. The scheme here is a small made-up one.
 */
import { describe, expect, test } from 'vitest';
import { blend } from './colours.ts';
import { decodeMask } from './decode.ts';
import { paintMask } from './paint.ts';
import type { MaskScheme, Picture } from './scheme.ts';

type Plain = { kind: 'frame' } | { kind: 'role' };
type Formula = Plain | { kind: 'blend'; over: Plain; under: Plain };
type Look = { role: number; frame: number[] };

const FRAME: Plain = { kind: 'frame' };
const ROLE: Plain = { kind: 'role' };

/** Two probes, each giving the role a colour and the frame layer its own colour at each of three pixels. */
const LOOKS: Look[] = [
  { role: 48, frame: [5, 48, 12] },
  { role: 3, frame: [7, 3, 40] },
];

/** A made-up scheme whose formulas are the frame layer, one role, and the role a third over the frame. */
function schemeListing(formulas: Plain[]): MaskScheme<Formula, Look> {
  const evaluate = (formula: Formula, look: Look, pixel: number): number => {
    if (formula.kind === 'blend') {
      return blend(evaluate(formula.over, look, pixel), evaluate(formula.under, look, pixel), 1);
    }

    return formula.kind === 'frame' ? look.frame[pixel] : look.role;
  };
  const format = (formula: Formula): string => (formula.kind === 'blend' ? format(formula.over) + '/' + format(formula.under) + '@1' : formula.kind === 'frame' ? 'F' : 'r');

  return {
    evaluate,
    format,
    parse: (text) => (text === 'F' ? FRAME : text === 'r' ? ROLE : { kind: 'blend', over: ROLE, under: FRAME }),
    variesByPixel: (formula) => formula.kind !== 'role',
    formulas: () => formulas,
    mixes: () => [{ kind: 'blend', over: ROLE, under: FRAME }],
    decodeLooks: () => LOOKS,
    probes: { count: 2, groups: [1], ground: () => [] },
    palettes: () => [[48], [3]],
    sets: {},
    references: {},
    referenceLooks: () => ({}),
  };
}

/** One shot a look of a row of pixels, each given its colour under each look. */
function shotsOf(colours: number[][]): Picture[] {
  return LOOKS.map((_look, at) => ({ width: colours.length, height: 1, rgb: Uint8Array.from(colours.map((pixel) => pixel[at])) }));
}

describe('decodeMask with a formula that varies by pixel', () => {
  /** Pixel 0 shows the frame layer's own colours and pixel 2 the role's, so each names its own formula. */
  test('names the frame layer at the pixel and the role by its colours', () => {
    const shots = shotsOf([
      [5, 7],
      [48, 3],
      [48, 3],
    ]);

    const result = decodeMask(schemeListing([FRAME, ROLE]), [], { shots }, 'empty');

    expect(result.formulas).toEqual(['F', 'r']);
  });

  /** Pixel 1's frame layer happens to be the role's colours, so whichever formula the scheme lists first has to win. */
  test.each([
    [[FRAME, ROLE], ['F', 'F', 'r']],
    [[ROLE, FRAME], ['F', 'r', 'r']],
  ])('lets the earlier formula in the list keep a pixel both paint', (formulas, expected) => {
    const shots = shotsOf([
      [5, 7],
      [48, 3],
      [48, 3],
    ]);

    const mask = decodeMask(schemeListing(formulas), [], { shots }, 'empty');
    const result = Array.from(mask.indices, (index) => mask.formulas[index]);

    expect(result).toEqual(expected);
  });

  /** A soft edge over the frame mixes with a different frame colour at each pixel, so it can only be matched in place. */
  test('reads a mix over the frame layer at the pixel', () => {
    const shots = shotsOf([
      [5, 7],
      [48, 3],
      [blend(48, 12, 1), blend(3, 40, 1)],
    ]);

    const mask = decodeMask(schemeListing([ROLE, FRAME]), [], { shots }, 'edge');
    const result = mask.formulas[mask.indices[2]];

    expect(result).toBe('r/F@1');
  });
});

describe('paintMask with a formula that varies by pixel', () => {
  /** A painter that worked each index out once would paint the whole frame in its first pixel's colour. */
  test('paints the frame layer pixel by pixel', () => {
    const mask = { width: 3, height: 1, formulas: ['F'], indices: Uint8Array.from([0, 0, 0]) };

    const result = paintMask(schemeListing([FRAME]), mask, LOOKS[1]);

    expect(Array.from(result.rgb)).toEqual([7, 3, 40]);
  });
});
