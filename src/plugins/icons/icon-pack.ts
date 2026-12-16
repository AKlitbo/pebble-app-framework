/**
 * Packs a set of icons into one raw resource, so a set counts once toward the 256 resources an app can
 * hold.
 *
 * A pack opens with how many icons it holds. Each icon then has four bytes: its width, its height, and
 * where its pixels start from the front of the pack, low byte first. The pixels are how see-through
 * each one is, 0 to 3, two bits each with the leftmost highest, and every row starts on a new byte.
 * That is the picture the Pebble SDK makes of a white icon, and src/c/core/ui/icon_pack.h reads it.
 */
import { ToolError } from '../../tools/shared/tool-error.ts';

/** One icon's pixels, four bytes each, as red, green, blue, and how solid it is. */
export interface IconPixels {
  /** The icon's name in icons.json. */
  name: string;
  /** How wide it is. */
  width: number;
  /** How tall it is. */
  height: number;
  /** The pixels, left to right and then down. */
  rgba: Uint8Array;
}

/** The bytes before the first icon's entry, and in each entry. */
const HEAD = 1;
const ENTRY = 4;

/** The most icons a pack's count byte can hold, and the furthest an entry's two bytes can point. */
const MOST_ICONS = 255;
const FURTHEST = 0xffff;

/** Below this a visible pixel counts as a colour of its own rather than white with a rounding slip. */
const WHITE_LEAST = 250;

/** One icon's rows, two bits a pixel. A colour other than white stops the run, since a pack has nowhere to keep it. */
function rowsOf(icon: IconPixels): Buffer {
  const row = Math.ceil(icon.width / 4);
  const out = Buffer.alloc(row * icon.height);

  for (let y = 0; y < icon.height; y++) {
    for (let x = 0; x < icon.width; x++) {
      const at = (y * icon.width + x) * 4;
      // the nearest of the watch's four levels, which is how the SDK rounds an icon of its own
      const solid = Math.round(icon.rgba[at + 3] / 85);

      if (solid > 0 && Math.min(icon.rgba[at], icon.rgba[at + 1], icon.rgba[at + 2]) < WHITE_LEAST) {
        throw new ToolError(`${icon.name} has a colour of its own, and a pack only keeps white icons. Take its "pack" out of icons.json`);
      }

      out[y * row + (x >> 2)] |= solid << (6 - 2 * (x & 3));
    }
  }

  return out;
}

/**
 * Packs a set of icons, in the order given.
 *
 * @param pack The pack's name, for an error to say.
 * @param icons The icons' pixels.
 * @return The pack.
 */
export function packIcons(pack: string, icons: IconPixels[]): Buffer {
  if (icons.length > MOST_ICONS) {
    throw new ToolError(`The icon pack ${pack} has ${icons.length} icons, and a pack holds up to ${MOST_ICONS}`);
  }

  const entries = Buffer.alloc(HEAD + icons.length * ENTRY);
  const pixels = icons.map(rowsOf);
  let start = entries.length;

  entries[0] = icons.length;
  icons.forEach((icon, index) => {
    const at = HEAD + index * ENTRY;

    if (icon.width > 255 || icon.height > 255 || start > FURTHEST) {
      throw new ToolError(`${icon.name} does not fit the icon pack ${pack}, which holds icons up to 255 pixels a side and 64 KB in all`);
    }

    entries[at] = icon.width;
    entries[at + 1] = icon.height;
    entries.writeUInt16LE(start, at + 2);
    start += pixels[index].length;
  });

  return Buffer.concat([entries, ...pixels]);
}

/**
 * The size of each icon a pack holds, so the check can compare them with icons.json without drawing
 * anything.
 *
 * @param bytes The pack.
 * @return Each icon's width and height in order, or null when the file is cut short.
 */
export function packSizes(bytes: Buffer): [number, number][] | null {
  if (bytes.length < HEAD || bytes.length < HEAD + bytes[0] * ENTRY) {
    return null;
  }

  const count = bytes[0];
  const sizes: [number, number][] = [];
  let end = HEAD + count * ENTRY;

  for (let index = 0; index < count; index++) {
    const at = HEAD + index * ENTRY;
    const [width, height] = [bytes[at], bytes[at + 1]];

    end = bytes.readUInt16LE(at + 2) + Math.ceil(width / 4) * height;
    sizes.push([width, height]);
  }

  return end === bytes.length ? sizes : null;
}
