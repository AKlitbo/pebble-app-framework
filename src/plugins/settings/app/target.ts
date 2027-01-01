/**
 * Growing a small box on a drawn watch to a size a finger can hit. A watch drawn small, such as a round one
 * pinned on a narrow phone, draws some of its spots shorter than a finger, so their buttons grow about their
 * middle while the drawing stays as it is.
 */

/** The smallest a finger can hit reliably, as $target in the tokens. */
export const TARGET = 44;

/** A box on the page or on the watch, by its top left corner and its size. */
export interface TargetBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Where a spot's button sits on the page, at the scale the watch is drawn at. A spot smaller than a finger
 * grows about its middle to the 44 px a tap needs. It runs a few pixels under its neighbours there, so a face
 * draws its placed panels over it, and a tap on a panel still lands on the panel.
 *
 * @param box The spot's box, in the watch's pixels.
 * @param scale The scale the watch is drawn at.
 * @return The button's box, in the page's pixels.
 */
export function spotTarget(box: TargetBox, scale: number): TargetBox {
  const width = Math.max(TARGET, box.width * scale);
  const height = Math.max(TARGET, box.height * scale);

  return {
    left: box.left * scale - (width - box.width * scale) / 2,
    top: box.top * scale - (height - box.height * scale) / 2,
    width,
    height,
  };
}
