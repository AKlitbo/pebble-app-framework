/**
 * The check a decoded mask has to pass before it is kept: painted in each reference look, it has to match that
 * look's shot on every pixel. A mask that paints a reference wrong would paint a wearer's colours wrong too.
 */
import { paintMask } from './paint.ts';
import type { Mask, MaskFormulas, MaskSet, Picture } from './scheme.ts';

/**
 * How many pixels two pictures differ in.
 *
 * @param first One picture.
 * @param second The other.
 * @return The count, or every pixel of the first when the sizes differ.
 */
export function differing(first: Picture, second: Picture): number {
  if (first.width !== second.width || first.height !== second.height) {
    return first.rgb.length;
  }

  return first.rgb.reduce((count, colour, pixel) => count + (colour === second.rgb[pixel] ? 0 : 1), 0);
}

/**
 * Paints a mask the way its set's reference shots were taken, with every part the wearer can turn off showing.
 *
 * @param formulas How the face's formulas read and paint.
 * @param mask The mask.
 * @param set The set the mask belongs to.
 * @param look The reference look.
 * @return The painted picture.
 */
export function paintReference<Formula, Look>(formulas: MaskFormulas<Formula, Look>, mask: Mask, set: MaskSet, look: Look): Picture {
  return paintMask(formulas, mask, look, set.toggle ? [{ ...set.toggle, on: true }] : []);
}

/**
 * Checks a mask against each of its set's reference shots in turn.
 *
 * @param formulas How the face's formulas read and paint.
 * @param mask The mask.
 * @param set The set the mask belongs to.
 * @param looks Each reference variant's look.
 * @param read Reads a reference variant's shot of the picture.
 * @return Null when every shot matches, or why the first one that does not fails.
 */
export async function checkMask<Formula, Look>(formulas: MaskFormulas<Formula, Look>, mask: Mask, set: MaskSet, looks: Record<string, Look>, read: (variant: string) => Promise<Picture>): Promise<string | null> {
  for (const variant of set.checks) {
    const wrong = differing(paintReference(formulas, mask, set, looks[variant]), await read(variant));

    if (wrong > 0) {
      return `painted in ${variant} it differs from the shot in ${wrong} pixels`;
    }
  }

  return null;
}
