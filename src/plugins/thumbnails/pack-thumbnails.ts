/**
 * Shrinks a face's panel PNGs on disk, in resources/thumbnails and in every extra set folder the
 * unit's paf.config.json names, by rewriting each one as a palette PNG where that changes no pixel.
 *
 * The whole settings page travels as one data URL and stops opening once it grows too big, and the
 * panel pictures go into it whole. Panel pictures are usually a handful of flat colours, so a palette
 * PNG often holds the same picture in about two thirds of the bytes.
 *
 * It rewrites the committed PNGs rather than packing them on the way into the page. The encoder's
 * output can differ by a few bytes from one machine to the next, and paf check compares the
 * generated file byte for byte, so the generator embeds the committed bytes and this runs by hand.
 * The face commits the packed files and runs paf gen <face> thumbnails after.
 *
 * Run: paf tool <face> pack-thumbnails
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { faceDir } from '../../tools/shared/faces.ts';
import { ToolError, reportFailure } from '../../tools/shared/tool-error.ts';
import { isMainScript } from '../../tools/shared/entry.ts';
import { thumbsDir, unitSets } from './embed-thumbnails.ts';

/** The most colours a palette PNG can hold. */
const PALETTE_MAX = 256;

/**
 * The pixels of a PNG as RGBA bytes, so two encodings of one picture can be compared exactly.
 *
 * A pixel with no alpha at all reads as 0, 0, 0, 0 whatever colour it carries. Nothing of it shows on
 * the page, and the palette encoder writes its own colour under every one of them, so comparing the
 * colour there would turn away every picture with a see-through corner.
 *
 * @param bytes The PNG's bytes.
 * @return Its pixels as RGBA bytes, with its width and height.
 */
export async function rgbaOf(bytes: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] === 0) {
      data.fill(0, offset, offset + 3);
    }
  }

  return { data: data, width: info.width, height: info.height };
}

/** How many colours a picture uses, alpha included. It stops counting once past what a palette holds. */
function colourCount(rgba: Buffer): number {
  const seen = new Set<number>();

  for (let offset = 0; offset < rgba.length && seen.size <= PALETTE_MAX; offset += 4) {
    seen.add(rgba.readUInt32LE(offset));
  }

  return seen.size;
}

/**
 * A PNG packed as a palette PNG, when that keeps every pixel and comes out smaller.
 *
 * A picture of 256 colours or fewer goes through sharp's palette encoder with no dither, then is read
 * back and compared with the original pixel for pixel, alpha included. A pixel with no alpha only has
 * to stay see-through, since its colour never shows. Only an exact match that saves bytes is kept.
 * Anything else, such as a picture with more colours or one the encoder could not match, comes back
 * as the bytes it came in as.
 *
 * @param bytes The PNG as read from disk.
 * @return The smaller palette PNG, or the same bytes when packing would change a pixel or save nothing.
 */
export async function packPng(bytes: Buffer): Promise<Buffer> {
  const before = await rgbaOf(bytes);
  const colours = colourCount(before.data);

  if (colours > PALETTE_MAX) {
    return bytes;
  }

  // the encoder wants at least two colours, and asking for exactly the count the picture has
  // leaves it nothing to merge
  const packed = await sharp(bytes)
    .png({ palette: true, colours: Math.max(2, colours), dither: 0, effort: 10, compressionLevel: 9 })
    .toBuffer();

  if (packed.length >= bytes.length) {
    return bytes;
  }

  const after = await rgbaOf(packed);
  const same = after.width === before.width && after.height === before.height && after.data.equals(before.data);

  return same ? packed : bytes;
}

/** What packing one folder did. */
export interface Packed {
  /** How many PNGs were rewritten. */
  packed: number;
  /** How many were left as they were. */
  kept: number;
  /** The folder's PNG bytes before. */
  before: number;
  /** The folder's PNG bytes after. */
  after: number;
}

/**
 * Packs every PNG directly in a folder, rewriting the ones packPng shrinks. The folders inside it,
 * such as a set kept under resources/thumbnails, are left for their own run.
 *
 * @param dir The folder to pack.
 * @return How many PNGs were rewritten and kept, and the folder's bytes before and after.
 */
export async function packFolder(dir: string): Promise<Packed> {
  const files = fs.readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith('.png'))
    .map((name) => path.join(dir, name))
    .filter((file) => fs.statSync(file).isFile());
  const result: Packed = { packed: 0, kept: 0, before: 0, after: 0 };

  for (const file of files) {
    const bytes = fs.readFileSync(file);
    const packed = await packPng(bytes);

    result.before += bytes.length;
    result.after += packed.length;

    if (packed === bytes) {
      result.kept++;
    } else {
      fs.writeFileSync(file, packed);
      result.packed++;
    }
  }

  return result;
}

/**
 * The folders the tool packs for a face: resources/thumbnails, then each set's folder in the order
 * paf.config.json lists them.
 *
 * @param face The face.
 * @param sets The extra sets by name with their folders.
 * @return Each folder's absolute path with the name it is reported under.
 */
export function foldersToPack(face: string, sets: Record<string, string>): Array<{ name: string; dir: string }> {
  const main = { name: 'resources/thumbnails', dir: thumbsDir(face) };

  return [main].concat(Object.keys(sets).map((name) => ({ name: sets[name], dir: path.resolve(faceDir(face), sets[name]) })));
}

/** Packs a face's folders and says what each one saved. A folder that is not there stops the run before anything is written. */
async function packFace(face: string): Promise<void> {
  const folders = foldersToPack(face, unitSets());
  const gone = folders.filter((folder) => !fs.existsSync(folder.dir) || !fs.statSync(folder.dir).isDirectory());

  if (gone.length) {
    throw new ToolError(`${face}: no thumbnail folder at ${gone.map((folder) => folder.name).join(', ')}`);
  }

  for (const folder of folders) {
    const result = await packFolder(folder.dir);
    const saved = result.before - result.after;

    console.log(`${folder.name}: packed ${result.packed}, kept ${result.kept}, ${result.before} to ${result.after} bytes (${Math.round(saved / 1024)} KB saved)`);
  }

  console.log(`commit the packed pictures and run paf gen ${face} thumbnails`);
}

if (isMainScript(import.meta)) {
  const face = process.argv[2];

  if (!face) {
    reportFailure(new ToolError('usage: paf tool <face> pack-thumbnails'));
  } else {
    packFace(face).catch(reportFailure);
  }
}
