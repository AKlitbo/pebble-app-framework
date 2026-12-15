/**
 * Specs for packing a font's letters.
 *
 * The watch reads these bytes with numbers of its own in ring_letter.h, so a change to the layout on one
 * side draws every bent word as a scribble and nothing else notices. The font here is built by hand, one
 * square for every letter, so each byte of the pack can be written out.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { packRingLetters, ringLettersJobs } from './generate-ring-letters.ts';

/** Two byte numbers, the way a font file holds them. */
function words(...numbers: number[]): Buffer {
  const out = Buffer.alloc(numbers.length * 2);

  numbers.forEach((number, index) => out.writeInt16BE(number << 16 >> 16, index * 2));
  return out;
}

/**
 * A font of 1000 units where a space is blank and every other character is the same square, 500 wide
 * and 700 tall, 100 in from the left.
 */
function squareFont(): Buffer {
  const square = Buffer.concat([
    words(1, 100, 0, 600, 700), // one outline, and its bounds
    words(3), // its last point
    words(0), // no instructions
    Buffer.from([1, 1, 1, 1]), // every point is on the outline, with two byte steps
    words(100, 0, 500, 0),
    words(0, 700, 0, -700),
  ]);
  const head = Buffer.alloc(54);

  head.writeUInt16BE(1000, 18);
  const hhea = Buffer.alloc(36);

  hhea.writeUInt16BE(1, 34);
  // space is glyph 0, and ! to Z are glyph 1 through a table of glyph numbers
  const count = 'Z'.charCodeAt(0) - ' '.charCodeAt(0) + 1;
  const map = Buffer.concat([
    words(4, 0, 0, 4, 0, 0, 0), // format 4, two segments
    words(0x5a, 0xffff), words(0),
    words(0x20, 0xffff), words(0, 1), words(4, 0),
    words(0, ...Array(count - 1).fill(1)),
  ]);
  const tables: Array<[string, Buffer]> = [
    ['cmap', Buffer.concat([words(0, 1, 3, 1, 0, 12), map])],
    ['glyf', square],
    ['head', head],
    ['hhea', hhea],
    ['hmtx', words(600, 0)],
    ['loca', words(0, 0, square.length / 2)],
  ];
  const directory = Buffer.alloc(12 + tables.length * 16);

  directory.writeUInt16BE(tables.length, 4);
  let at = directory.length;

  tables.forEach(([name, bytes], index) => {
    directory.write(name, 12 + index * 16, 'latin1');
    directory.writeUInt32BE(at, 12 + index * 16 + 8);
    at += bytes.length;
  });

  return Buffer.concat([directory, ...tables.map(([, bytes]) => bytes)]);
}

let face: string;

beforeEach(() => {
  face = fs.mkdtempSync(path.join(os.tmpdir(), 'ring-letters-'));
  fs.mkdirSync(path.join(face, 'resources'));
  fs.writeFileSync(path.join(face, 'resources', 'square.ttf'), squareFont());
});

afterEach(() => {
  fs.rmSync(face, { recursive: true, force: true });
});

describe('packRingLetters', () => {
  /** The layout ring_letter.h and ring_words.c read. A byte out of place scrambles every word. */
  test('writes the capitals height, the starts, and then each letter', () => {
    const result = packRingLetters(path.join(face, 'resources', 'square.ttf'));

    expect(result[0]).toBe(140);
    // 1 byte of height and 59 starts, then a space of 2 bytes, then letters of 11
    expect(result.readUInt16LE(1)).toBe(119);
    expect(result.readUInt16LE(3)).toBe(121);
    expect(result.readUInt16LE(5)).toBe(132);
    expect([...result.subarray(119, 121)]).toEqual([120, 0]);
    expect([...result.subarray(121, 132)]).toEqual([120, 1, 4, 40, 50, 40, 190, 140, 190, 140, 50]);
    expect(result).toHaveLength(119 + 2 + 58 * 11);
  });
});

describe('ringLettersJobs', () => {
  /** A typo in the list has to stop the run, since a missing resource only shows as a bare header. */
  test('names a font that is not there', () => {
    fs.writeFileSync(path.join(face, 'resources', 'ring-letters.json'), '{ "data/a.bin": "fonts/Gone.ttf" }');

    expect(() => ringLettersJobs(face)).toThrow('packs data/a.bin from "fonts/Gone.ttf"');
  });

  /** A face with no bent words has no list, and paf check still looks at every face. */
  test('finds nothing for a face with no list', () => {
    const result = ringLettersJobs(face);

    expect(result).toEqual([]);
  });
});
