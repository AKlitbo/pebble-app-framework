/**
 * The files a face's masks are kept in: one PNG a mask, and masks.json beside them.
 *
 * A mask is a palette PNG whose entry N is the grey (N, N, N), 4 bit when it holds 16 formulas or fewer, with no
 * gamma or colour profile chunk, so a page reads each pixel's red channel back as its index. masks.json lists
 * every formula string the masks use once, and for each mask file the formula each of its indices stands for.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Mask } from './scheme.ts';

/** What masks.json holds. */
export type MaskIndex = {
  /** Every formula a face's masks use, once each. */
  formulas: string[];
  /** For each mask file, the formula each of its indices stands for, by its place in formulas. */
  files: Record<string, number[]>;
  /**
   * Always empty. The masks tool stops on a picture whose decode or check fails rather than leaving it out, and
   * the list stays so a settings page reading masks.json keeps the shape it was typed with.
   */
  plain: string[];
};

/** The code-style plugin's Prettier settings, which paf format checks a unit's JSON files with. */
const PRETTIER_CONFIG = path.resolve(import.meta.dirname, '..', '..', 'code-style', 'prettier.config.json');

/** A PNG chunk with its length and check. */
function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(4);
  const tail = Buffer.alloc(4);
  const typed = Buffer.concat([Buffer.from(type, 'ascii'), body]);

  head.writeUInt32BE(body.length);
  tail.writeUInt32BE(zlib.crc32(typed));
  return Buffer.concat([head, typed, tail]);
}

/**
 * A mask as a palette PNG, entry N the grey (N, N, N).
 *
 * @param mask The mask.
 * @return The file's bytes.
 */
export function maskPng(mask: Mask): Buffer {
  const depth = mask.formulas.length <= 16 ? 4 : 8;
  const rowBytes = Math.ceil((mask.width * depth) / 8);
  const raw = Buffer.alloc((rowBytes + 1) * mask.height);

  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const index = mask.indices[y * mask.width + x];
      const at = y * (rowBytes + 1) + 1 + (depth === 8 ? x : x >> 1);

      raw[at] |= depth === 8 ? index : x % 2 === 0 ? index << 4 : index;
    }
  }

  const header = Buffer.alloc(13);

  header.writeUInt32BE(mask.width, 0);
  header.writeUInt32BE(mask.height, 4);
  header.set([depth, 3, 0, 0, 0], 8);

  const palette = Buffer.from(mask.formulas.flatMap((_formula, index) => [index, index, index]));

  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('PLTE', palette), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/**
 * The index masks.json keeps for a set of masks, each formula listed once in the order the masks first use it.
 *
 * @param masks Each mask by its file, such as `mask/battery-1x2.png`.
 * @return The index.
 */
export function indexMasks(masks: Record<string, Mask>): MaskIndex {
  const index: MaskIndex = { formulas: [], files: {}, plain: [] };

  for (const [name, mask] of Object.entries(masks)) {
    index.files[name] = mask.formulas.map((formula) => {
      const at = index.formulas.indexOf(formula);

      return at === -1 ? index.formulas.push(formula) - 1 : at;
    });
  }

  return index;
}

/**
 * Writes masks.json, laid out the way the unit's format check wants it, so a fresh shoot passes paf format as it
 * is.
 *
 * @param file Where to write it.
 * @param index The index.
 */
export async function writeMaskIndex(file: string, index: MaskIndex): Promise<void> {
  // the code-style plugin brings Prettier and the format check, and a unit without it has no check to pass,
  // so it gets plain JSON and needs no Prettier of its own
  if (!fs.existsSync(PRETTIER_CONFIG)) {
    fs.writeFileSync(file, JSON.stringify(index, null, 2) + '\n');
    return;
  }

  const prettier = await import('prettier');
  const style = JSON.parse(fs.readFileSync(PRETTIER_CONFIG, 'utf8'));

  fs.writeFileSync(file, await prettier.format(JSON.stringify(index), { ...style, parser: 'json' }));
}
