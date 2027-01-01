/**
 * Indexed pictures: a palette PNG whose pixels each name an entry in a colour table the face gives, such as a
 * panel's mask painted in the wearer's colours.
 *
 * A picture comes through the same picture source as a shot, a file beside the page in Chrome or the bridge on
 * a phone. It is drawn to a canvas once and each pixel's red channel read back as its index, since entry N of
 * the file's palette is the grey N.
 */

import { useEffect, useState } from 'preact/hooks';
import { usePicture } from './source';

/** An indexed picture as the page reads it back, each pixel the index of its entry in the colour table. */
export interface Indexed {
  width: number;
  height: number;
  indices: Uint8Array;
}

/** A box inside an indexed picture, in its pixels, such as the spot a round strip shows a panel in. */
export interface IndexedArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What a picture has come to: its pixels, failed when it would not read, or undefined while on its way. */
export type IndexedState = Indexed | 'failed' | undefined;

// each picture's pixels by its address, read once however many places show it
const reading = new Map<string, Promise<Indexed>>();
const read = new Map<string, Indexed | 'failed'>();

/** Draws a picture to a canvas and reads each pixel's index back out of its red channel. */
function readPixels(address: string): Promise<Indexed> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      // a canvas that throws would otherwise leave the read waiting for good
      try {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        if (!context || canvas.width === 0) {
          reject(new Error('no canvas to read the picture on'));
          return;
        }

        context.drawImage(image, 0, 0);

        const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data;
        const indices = new Uint8Array(canvas.width * canvas.height);

        for (let pixel = 0; pixel < indices.length; pixel++) {
          indices[pixel] = rgba[pixel * 4];
        }

        resolve({ width: canvas.width, height: canvas.height, indices });
      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => reject(new Error('the picture would not load'));
    image.src = address;
  });
}

/**
 * An indexed picture's pixels, once it has come and been read.
 *
 * @param name The picture, such as `thumbs-mask/battery-1x2.png`.
 * @return Its pixels, failed when it would not read, or undefined while it is on its way.
 */
export function useIndexed(name: string): IndexedState {
  const address = usePicture(name);
  const [, redraw] = useState(0);

  useEffect(() => {
    if (address === undefined || read.has(address)) {
      return undefined;
    }

    let live = true;
    let waiting = reading.get(address);

    if (!waiting) {
      waiting = readPixels(address);
      reading.set(address, waiting);
    }

    waiting.then(
      (pixels) => read.set(address, pixels),
      () => {
        console.warn('settings: the mask ' + name + ' would not read');
        read.set(address, 'failed');
      }
    ).finally(() => {
      reading.delete(address);

      if (live) {
        redraw((count) => count + 1);
      }
    });

    return () => {
      live = false;
    };
  }, [address, name]);

  return address === undefined ? undefined : read.get(address);
}

/**
 * The part of a picture inside a box, so a round spot paints only its own piece of a strip rather than every
 * spot the panel can sit in.
 *
 * A box that runs past the bottom of the picture stops at its last line, and the caller leaves the rest of the
 * box empty. A strip shot shorter than the spots it serves then shows what it holds, as its plain shot would,
 * rather than the panel's name.
 *
 * @param picture The picture's pixels.
 * @param area The box, in the picture's pixels.
 * @return The box's pixels down to the picture's last line, or null when the box starts below the picture or
 *   does not fit across it, which a strip shot for another layout gives.
 */
export function cropIndexed(picture: Indexed, area: IndexedArea): Indexed | null {
  if (area.x < 0 || area.y < 0 || area.width <= 0 || area.height <= 0 || area.x + area.width > picture.width || area.y >= picture.height) {
    return null;
  }

  const height = Math.min(area.height, picture.height - area.y);
  const indices = new Uint8Array(area.width * height);

  for (let line = 0; line < height; line++) {
    const start = (area.y + line) * picture.width + area.x;

    indices.set(picture.indices.subarray(start, start + area.width), line * area.width);
  }

  return { width: area.width, height, indices };
}

/**
 * Paints an indexed picture as RGBA pixels from a colour table.
 *
 * @param picture The picture's pixels.
 * @param colours The colour each index paints, as 0xRRGGBB.
 * @param colourAt A colour for one pixel in place of its entry's, such as the background past a round watch's
 *   ring, or undefined to keep the entry's.
 * @return The pixels, four bytes each, or null when a pixel's index is past the table, which a canvas that
 *   hands back pixels other than the file's own would give.
 */
export function paintIndexed(picture: Indexed, colours: number[], colourAt?: (x: number, y: number) => number | undefined): Uint8ClampedArray<ArrayBuffer> | null {
  if (picture.indices.some((index) => index >= colours.length)) {
    return null;
  }

  const rgba = new Uint8ClampedArray(picture.indices.length * 4);

  picture.indices.forEach((index, pixel) => {
    const own = colourAt ? colourAt(pixel % picture.width, Math.floor(pixel / picture.width)) : undefined;
    const colour = own === undefined ? colours[index] : own;

    rgba[pixel * 4] = colour >> 16;
    rgba[pixel * 4 + 1] = (colour >> 8) & 255;
    rgba[pixel * 4 + 2] = colour & 255;
    rgba[pixel * 4 + 3] = 255;
  });

  return rgba;
}
