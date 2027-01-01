/** Fits a picture's box into the room a page gives it. */

/**
 * A box drawn to fit a room with its proportions kept: as big as the room allows and never bigger than a
 * scale. Each caller rounds the way its pictures always have, so the result is left unrounded unless a
 * rounding is given.
 *
 * @param box The box, in the watch's pixels.
 * @param room The most width it can take, and the most height when that is held too, in px.
 * @param most The largest scale.
 * @param round How to round each side, or nothing to leave them as worked out.
 * @return The width and height in px.
 */
export function fitBox(box: { width: number; height: number }, room: { width: number; height?: number }, most: number, round: (value: number) => number = (value) => value): { width: number; height: number } {
  const scale = Math.min(most, room.width / box.width, room.height === undefined ? most : room.height / box.height);

  return { width: round(box.width * scale), height: round(box.height * scale) };
}
