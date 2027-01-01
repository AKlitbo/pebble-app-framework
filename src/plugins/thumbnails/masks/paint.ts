/**
 * Paints a mask in a look. The settings page paints with this, and so does the check that proves a mask against
 * its shots, so the two can never paint a mask differently. Nothing here touches node.
 */
import type { MaskFormulas, Mask, Picture, Toggle } from './scheme.ts';

/** A part the wearer can turn off, and whether it shows in this painting. */
export type ToggleState = Pick<Toggle, 'mark' | 'leaves'> & { on: boolean };

/**
 * Paints a mask in a look, as 6 bit rgb a pixel.
 *
 * @param formulas How the face's formulas read and paint.
 * @param mask The mask.
 * @param look The colours to paint in.
 * @param toggles Each part the mask can mark, and whether it shows. A pixel a part draws paints what the part
 *   leaves when it is off.
 * @return The painted picture.
 */
export function paintMask<Formula, Look>(formulas: MaskFormulas<Formula, Look>, mask: Mask, look: Look, toggles: ToggleState[] = []): Picture {
  // a formula that is the same at every pixel is worked out once for its index
  const painters = mask.formulas.map((text) => {
    const toggle = toggles.find((each) => text.endsWith(each.mark));
    const formula = formulas.parse(!toggle ? text : toggle.on ? text.slice(0, -toggle.mark.length) : toggle.leaves);

    if (formulas.variesByPixel?.(formula)) {
      return (pixel: number) => formulas.evaluate(formula, look, pixel);
    }

    const colour = formulas.evaluate(formula, look, 0);

    return () => colour;
  });

  // an index past the table paints black, which a check then counts as wrong
  return { width: mask.width, height: mask.height, rgb: mask.indices.map((index, pixel) => painters[index]?.(pixel) ?? 0) };
}
