/**
 * Specs for the tool that packs a face's panel PNGs as palette PNGs.
 *
 * It rewrites committed pictures in place, so the thing to pin is that it never changes a pixel. A
 * packed picture that looked different would be committed and shipped without anyone noticing. A
 * picture it cannot hold exactly, or one that would come out no smaller, has to stay byte for byte as
 * it was, and a set folder inside the one it packs is left for that set's own run.
 */
import { describe, test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { packFolder, packPng } from './pack-thumbnails';
import { tempDir } from '../../ts/testing/temp-dir';

/** A width by height RGBA picture whose pixel at each index comes from colourAt, saved as a plain PNG. */
async function rgbaPng(width: number, height: number, colourAt: (index: number) => number[]): Promise<Buffer> {
  const raw = Buffer.alloc(width * height * 4);

  for (let index = 0; index < width * height; index++) {
    raw.set(colourAt(index), index * 4);
  }

  return sharp(raw, { raw: { width: width, height: height, channels: 4 } }).png({ palette: false }).toBuffer();
}

/** A fixed jumble of numbers by index, so a test picture does not compress away to nothing. */
function scatter(index: number): number {
  return ((index + 1) * 2654435761) % 4294967296 >>> 16;
}

/** The picture's pixels as RGBA bytes, with the colour under a fully see-through pixel left out since it never shows. */
async function pixelsOf(png: Buffer): Promise<Buffer> {
  const data = await sharp(png).ensureAlpha().raw().toBuffer();

  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] === 0) {
      data.fill(0, offset, offset + 3);
    }
  }

  return data;
}

// the byte in a PNG's header that holds its colour type, which is 3 for a palette PNG
const COLOUR_TYPE_BYTE = 25;
const PALETTE_COLOUR_TYPE = 3;

describe('packPng', () => {
  /**
   * The whole point. A panel picture of a few flat colours, see-through edges included, has to come
   * back smaller as a palette PNG with every pixel the same, or the builder shows a picture that is not
   * the committed one.
   */
  test('packs a picture of 256 colours or fewer into a smaller palette PNG with the same pixels', async () => {
    const colours = [[0, 0, 0, 255], [255, 153, 0, 255], [204, 102, 255, 128], [0, 0, 0, 0], [255, 255, 255, 255]];
    const original = await rgbaPng(72, 33, (index) => colours[scatter(index) % colours.length]);

    const result = await packPng(original);

    expect(result.length).toBeLessThan(original.length);
    expect(result[COLOUR_TYPE_BYTE]).toBe(PALETTE_COLOUR_TYPE);
    expect((await pixelsOf(result)).equals(await pixelsOf(original))).toBe(true);
  });

  /** Colours a step apart are where a palette encoder merges two into one, so a full 256 of them still has to come back exact. */
  test('keeps every pixel of a picture holding 256 colours a step apart', async () => {
    const original = await rgbaPng(64, 64, (index) => {
      const step = index % 256;

      return [step, 255 - step, step, step % 3 === 0 ? 200 : 255];
    });

    const result = await packPng(original);

    expect((await pixelsOf(result)).equals(await pixelsOf(original))).toBe(true);
  });

  /** A palette holds 256 colours at most, so a picture with more has to come back as it was rather than lose colours. */
  test('leaves a picture of more than 256 colours as it was', async () => {
    const original = await rgbaPng(32, 32, (index) => [index % 256, Math.floor(index / 256) * 60, 0, 255]);

    const result = await packPng(original);

    expect(result.equals(original)).toBe(true);
  });

  /** Packing a tiny picture adds a palette that costs more than it saves, and a bigger page helps nobody. */
  test('leaves a picture as it was when the palette PNG comes out no smaller', async () => {
    const original = await rgbaPng(1, 1, () => [255, 0, 0, 255]);

    const result = await packPng(original);

    expect(result.equals(original)).toBe(true);
  });
});

describe('packFolder', () => {
  /**
   * The tool is the only thing that rewrites committed pictures. A packable one has to be written back
   * with the same pixels, one with too many colours left alone, and a set's own folder left for its run.
   */
  test('rewrites the packable pictures, keeps the rest, and leaves a folder inside alone', async () => {
    const dir = tempDir('pack-folder-');
    const colours = [[0, 0, 0, 255], [255, 153, 0, 255], [204, 102, 255, 255], [255, 255, 255, 255]];
    const flat = await rgbaPng(72, 33, (index) => colours[scatter(index) % colours.length]);
    const busy = await rgbaPng(32, 32, (index) => [index % 256, Math.floor(index / 256) * 60, 0, 255]);

    fs.mkdirSync(path.join(dir, 'night'));
    fs.writeFileSync(path.join(dir, 'battery-slot.png'), flat);
    fs.writeFileSync(path.join(dir, 'busy-slot.png'), busy);
    fs.writeFileSync(path.join(dir, 'night', 'battery-slot.png'), flat);

    const result = await packFolder(dir);

    expect({ packed: result.packed, kept: result.kept }).toEqual({ packed: 1, kept: 1 });
    expect(result.after).toBeLessThan(result.before);
    expect((await pixelsOf(fs.readFileSync(path.join(dir, 'battery-slot.png')))).equals(await pixelsOf(flat))).toBe(true);
    expect(fs.readFileSync(path.join(dir, 'busy-slot.png')).equals(busy)).toBe(true);
    expect(fs.readFileSync(path.join(dir, 'night', 'battery-slot.png')).equals(flat)).toBe(true);
  });

  /** A second run over packed pictures has nothing left to save, so it has to leave every file as it is. */
  test('leaves a folder it already packed as it is', async () => {
    const dir = tempDir('pack-again-');
    const colours = [[0, 0, 0, 255], [255, 153, 0, 255], [204, 102, 255, 255]];

    fs.writeFileSync(path.join(dir, 'battery-slot.png'), await rgbaPng(72, 33, (index) => colours[scatter(index) % colours.length]));
    await packFolder(dir);
    const once = fs.readFileSync(path.join(dir, 'battery-slot.png'));

    const result = await packFolder(dir);

    expect(result.packed).toBe(0);
    expect(fs.readFileSync(path.join(dir, 'battery-slot.png')).equals(once)).toBe(true);
  });
});
