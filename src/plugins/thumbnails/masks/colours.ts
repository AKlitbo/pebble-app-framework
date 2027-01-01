/**
 * Small helpers for the 6 bit colours masks paint in, packed as r << 4 | g << 2 | b with each channel 0 to 3.
 * That is a Pebble 64 colour with its two alpha bits dropped, so 0 is black and 63 is white.
 *
 * The blend is PebbleOS's own, which every scheme's soft edges need, so it sits here rather than in each face.
 */

/** The four levels a channel takes, as css hex. */
const LEVELS = ['00', '55', 'aa', 'ff'];

/**
 * Splits a colour into its red, green, and blue channels.
 *
 * @param rgb The colour.
 * @return Each channel, 0 to 3.
 */
export function channels(rgb: number): [number, number, number] {
  return [(rgb >> 4) & 3, (rgb >> 2) & 3, rgb & 3];
}

/**
 * Mixes two colours one channel at a time.
 *
 * @param first The first colour.
 * @param second The second colour.
 * @param mix Works out one channel from the first's and the second's.
 * @return The mixed colour.
 */
export function mixChannels(first: number, second: number, mix: (from: number, to: number) => number): number {
  const [firstRed, firstGreen, firstBlue] = channels(first);
  const [secondRed, secondGreen, secondBlue] = channels(second);

  return (mix(firstRed, secondRed) << 4) | (mix(firstGreen, secondGreen) << 2) | mix(firstBlue, secondBlue);
}

/**
 * PebbleOS's two bit alpha blend of one colour over another, rounded to the nearest of the 64. Step 1 lays a
 * third of the top colour on and step 2 two thirds. Each channel is the nearest whole number to the mix, which
 * in integers is (2 * mix + 3) / 6 with mix the weighted sum over three.
 *
 * @param over The colour drawn on top.
 * @param under The colour already there.
 * @param step 1 or 2.
 * @return The blended colour.
 */
export function blend(over: number, under: number, step: 1 | 2): number {
  const overWeight = step;
  const underWeight = 3 - step;

  return mixChannels(over, under, (top, bottom) => Math.floor((2 * (top * overWeight + bottom * underWeight) + 3) / 6));
}

/**
 * A colour as css hex, each channel one of 00, 55, aa, ff.
 *
 * @param rgb The colour.
 * @return Its hex, as #ff5500.
 */
export function hexFromRgb(rgb: number): string {
  return '#' + channels(rgb).map((channel) => LEVELS[channel]).join('');
}

/**
 * Reads a css hex colour back, refusing one that is not a Pebble 64 colour.
 *
 * @param hex The colour, as #ff5500, in either case.
 * @return The 6 bit colour.
 */
export function rgbFromHex(hex: string): number {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(hex.toLowerCase());
  const levels = match ? match.slice(1).map((part) => LEVELS.indexOf(part)) : [-1];

  if (levels.includes(-1)) {
    throw new Error('"' + hex + '" is not a Pebble 64 colour');
  }

  return (levels[0] << 4) | (levels[1] << 2) | levels[2];
}
