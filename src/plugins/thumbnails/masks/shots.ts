/**
 * Reads an emulator screenshot crop back as the watch colour of each pixel.
 */
import fs from 'node:fs';
import sharp from 'sharp';
import { rgbOfShot } from './shot-colours.ts';
import type { Picture } from './scheme.ts';

/**
 * Reads a screenshot crop as the watch colour of each pixel.
 *
 * The file is read whole before sharp decodes it, since sharp opening it by path is about 15 times slower on a
 * Windows drive under WSL.
 *
 * @param file The PNG.
 * @return Its pixels, as 6 bit rgb. A pixel in a colour no screenshot shows a Pebble colour as throws.
 */
export async function readPicture(file: string): Promise<Picture> {
  const { data, info } = await sharp(fs.readFileSync(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const rgb = new Uint8Array(info.width * info.height);

  for (let pixel = 0; pixel < rgb.length; pixel++) {
    const shot = (data[pixel * 3] << 16) | (data[pixel * 3 + 1] << 8) | data[pixel * 3 + 2];
    const colour = rgbOfShot(shot);

    if (colour < 0) {
      throw new Error(`${file} has #${shot.toString(16).padStart(6, '0')} at ${pixel % info.width},${Math.floor(pixel / info.width)}, which is not how a screenshot shows any Pebble colour`);
    }

    rgb[pixel] = colour;
  }

  return { width: info.width, height: info.height, rgb };
}
