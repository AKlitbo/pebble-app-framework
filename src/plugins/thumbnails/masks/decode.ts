/**
 * Works a picture's mask out of its decode shots.
 *
 * Each pixel is read under every decode look, and the run of colours it shows names its formula, since the probes
 * are picked so every formula the scheme lists reads as its own run. A formula that varies by pixel is matched at
 * the pixel itself. A pixel none of them explains is tried against the scheme's mixes of what the picture shows
 * elsewhere, which is how a soft edge between two parts reads. A pixel that is neither stops the decode with the
 * picture and the pixel named, which is how a new colour in the C, or a picture that drew differently between its
 * shots, gets noticed.
 *
 * A part the wearer can turn off, such as a panel's border, has a shot of its own in the first decode look with
 * the part off. A pixel that shot changes gets the part's mark after its formula, and it has to show what the
 * part leaves there, since nothing else on the watch moves with the part.
 */
import { hexFromRgb } from './colours.ts';
import { colourKey } from './probes.ts';
import type { Mask, MaskScheme, Picture, ProbePalettes, Toggle } from './scheme.ts';

/** The shots one mask is decoded from. */
export type DecodeShots = {
  /** One shot a decode look, in the scheme's order, all the same size. */
  shots: Picture[];
  /** A part the wearer can turn off, and its shot in the first decode look with the part off. */
  toggle?: Toggle & { picture: Picture };
};

/** A scheme's formulas sorted for matching: those found by their run of colours, and those matched pixel by pixel. */
type Matcher<Formula> = { byKey: Map<number, { formula: Formula; order: number }>; perPixel: Array<{ formula: Formula; order: number }> };

/** Sorts formulas for matching. Where two paint the same run, the earlier one keeps it. */
function matcherFor<Formula, Look>(scheme: MaskScheme<Formula, Look>, formulas: Formula[], looks: Look[]): Matcher<Formula> {
  const matcher: Matcher<Formula> = { byKey: new Map(), perPixel: [] };

  formulas.forEach((formula, order) => {
    if (scheme.variesByPixel?.(formula)) {
      matcher.perPixel.push({ formula, order });
      return;
    }

    const key = colourKey(looks.map((look) => scheme.evaluate(formula, look, 0)));

    if (!matcher.byKey.has(key)) {
      matcher.byKey.set(key, { formula, order });
    }
  });

  return matcher;
}

/** The first formula that paints a pixel's run, by its place in the list, or undefined. */
function match<Formula, Look>(scheme: MaskScheme<Formula, Look>, matcher: Matcher<Formula>, key: number, looks: Look[], pixel: number): Formula | undefined {
  const keyed = matcher.byKey.get(key);

  for (const { formula, order } of matcher.perPixel) {
    if (keyed && keyed.order < order) {
      break;
    }

    if (colourKey(looks.map((look) => scheme.evaluate(formula, look, pixel))) === key) {
      return formula;
    }
  }

  return keyed?.formula;
}

/**
 * Decodes one picture's mask.
 *
 * @param scheme The face's scheme.
 * @param palettes The probe palettes the shots were taken in.
 * @param shots The picture's decode shots, and its toggle shot if it has one.
 * @param picture The picture's file name, such as `battery-1x2.png`, which the decode looks are asked for and a
 *   refusal names.
 * @return The mask, its indices in the order each formula first appears.
 */
export function decodeMask<Formula, Look>(scheme: MaskScheme<Formula, Look>, palettes: ProbePalettes, shots: DecodeShots, picture: string): Mask {
  const name = picture.replace(/\.png$/, '');
  const pictures = shots.shots;
  const toggle = shots.toggle;
  const { width, height } = pictures[0];

  if ([...pictures, ...(toggle ? [toggle.picture] : [])].some((shot) => shot.width !== width || shot.height !== height)) {
    throw new Error(`${name}: its shots are not all the same size`);
  }

  const looks = scheme.decodeLooks(palettes, picture);
  const matcher = matcherFor(scheme, scheme.formulas(), looks);
  const count = width * height;
  const keys = new Array<number>(count);
  const found = new Array<Formula | undefined>(count);
  const shown = new Map<string, Formula>();

  for (let pixel = 0; pixel < count; pixel++) {
    keys[pixel] = colourKey(pictures.map((shot) => shot.rgb[pixel]));
    found[pixel] = match(scheme, matcher, keys[pixel], looks, pixel);

    const formula = found[pixel];

    if (formula !== undefined) {
      shown.set(scheme.format(formula), formula);
    }
  }

  const mixes = found.includes(undefined) ? matcherFor(scheme, scheme.mixes([...shown.values()]), looks) : null;
  const leaves = toggle ? scheme.parse(toggle.leaves) : undefined;
  const formulas: string[] = [];
  const indices = new Uint8Array(count);

  for (let pixel = 0; pixel < count; pixel++) {
    const formula = found[pixel] ?? (mixes ? match(scheme, mixes, keys[pixel], looks, pixel) : undefined);
    const at = `${name} at ${pixel % width},${Math.floor(pixel / width)}`;

    if (formula === undefined) {
      throw new Error(`${at} shows ${pictures.map((shot) => hexFromRgb(shot.rgb[pixel])).join(' ')}, which no formula paints. A new colour in the C, or a panel that drew differently between its shots`);
    }

    // a pixel the toggle shot changes is the part's, and has to show what the part leaves with it off
    const marked = toggle !== undefined && toggle.picture.rgb[pixel] !== pictures[0].rgb[pixel];

    if (marked && toggle.picture.rgb[pixel] !== scheme.evaluate(leaves as Formula, looks[0], pixel)) {
      throw new Error(`${at} changes to ${hexFromRgb(toggle.picture.rgb[pixel])} with ${toggle.part} off rather than to ${toggle.leavesName}, so something moves with ${toggle.part}`);
    }

    const text = scheme.format(formula) + (marked ? toggle.mark : '');
    let index = formulas.indexOf(text);

    if (index === -1) {
      index = formulas.push(text) - 1;
    }

    if (index > 255) {
      throw new Error(`${name} needs more than 256 formulas, which a mask cannot hold`);
    }

    indices[pixel] = index;
  }

  return { width, height, formulas, indices };
}
