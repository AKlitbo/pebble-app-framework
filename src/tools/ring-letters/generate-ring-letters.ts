/**
 * Packs a font's letter outlines into a raw resource, which the watch reads to bend a word around its
 * screen.
 *
 * The watch's own fonts are pictures of letters that only sit level, so a bent word is drawn from its
 * outline instead. This reads the outlines straight from the font file, turns each curve into a few
 * short lines, and keeps the characters from space to Z.
 *
 * A face lists what to pack in resources/ring-letters.json, each resource file and the font it comes
 * from, both from resources/:
 *
 *   { "data/ring-letters.g.bin": "fonts/ShareTechMono-Regular.ttf" }
 *
 * A file opens with how tall the capitals are, then where each character starts, 16 bits each, low byte
 * first. A character is its width, how many outlines it has, how many points are in each, and then the
 * points, a byte each way. Lengths are in 1/200ths of the font's size, with ORIGIN_X and ORIGIN_Y added
 * to a point so none is negative. src/c/core/ui/ring_letter.h has the same numbers.
 *
 * Run with `paf gen <face> ring-letters`. The files are committed, and check-ring-letters.ts fails when
 * they drift from the fonts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir, listFaceNames } from '../shared/faces.ts';
import { readText } from '../shared/files.ts';
import { isMainScript } from '../shared/entry.ts';
import { ToolError, reportFailure } from '../shared/tool-error.ts';
import { isObject } from '../shared/values.ts';
import { Font, flatten } from './font-outlines.ts';

/** The first and last characters kept. */
const FIRST = ' '.charCodeAt(0);
const LAST = 'Z'.charCodeAt(0);

/** How finely a length is kept, as parts of the font's size. */
const UNITS = 200;

/** Added to each point, so one left of the letter's start or under its line still fits a byte. */
const ORIGIN_X = 20;
const ORIGIN_Y = 50;

/** One resource a face packs, as full paths. */
export interface RingLettersJob {
  /** The file as the face's list names it. */
  name: string;
  /** Where it is written. */
  output: string;
  /** The font it comes from. */
  font: string;
}

/**
 * Packs one font's letters.
 *
 * @param file The font file.
 * @return The packed letters.
 */
export function packRingLetters(file: string): Buffer {
  const font = new Font(file);
  const scale = UNITS / font.unitsPerEm;
  const capitals = font.outlines(font.glyphFor('H'.charCodeAt(0))).flat().map((point) => point.y);
  const letters: Buffer[] = [];

  for (let char = FIRST; char <= LAST; char++) {
    const glyph = font.glyphFor(char);
    const outlines = font.outlines(glyph).map(flatten);
    const points = outlines.flat().flatMap((point) => [Math.round(point.x * scale) + ORIGIN_X, Math.round(point.y * scale) + ORIGIN_Y]);

    letters.push(bytesOf(file, String.fromCharCode(char), [
      Math.round(font.advance(glyph) * scale),
      outlines.length,
      ...outlines.map((outline) => outline.length),
      ...points,
    ]));
  }

  const height = bytesOf(file, 'H', [Math.round(Math.max(0, ...capitals) * scale)]);
  const starts = Buffer.alloc(letters.length * 2);
  let at = height.length + starts.length;

  letters.forEach((letter, index) => {
    starts.writeUInt16LE(at, index * 2);
    at += letter.length;
  });

  return Buffer.concat([height, starts, ...letters]);
}

/** A character's numbers as bytes, or a stop that names the one that doesn't fit. */
function bytesOf(file: string, char: string, numbers: number[]): Buffer {
  if (numbers.some((number) => number < 0 || number > 255)) {
    throw new ToolError(`${path.basename(file)} draws "${char}" with a number that doesn't fit a byte, so the ring letters cannot hold it`);
  }

  return Buffer.from(numbers);
}

/**
 * What a face lists in resources/ring-letters.json.
 *
 * @param dir The face's folder.
 * @return Its resources, empty when it has no list.
 */
export function ringLettersJobs(dir: string): RingLettersJob[] {
  const resources = path.join(dir, 'resources');
  const list = path.join(resources, 'ring-letters.json');

  if (!fs.existsSync(list)) {
    return [];
  }

  const jobs: unknown = JSON.parse(readText(list));

  if (!isObject(jobs)) {
    throw new ToolError('resources/ring-letters.json has to be an object of resource files and the fonts they come from');
  }

  return Object.entries(jobs).map(([name, font]) => {
    if (typeof font !== 'string' || !fs.existsSync(path.join(resources, font))) {
      throw new ToolError(`resources/ring-letters.json packs ${name} from ${JSON.stringify(font)}, which is not a file under resources/`);
    }

    return { name, output: path.join(resources, name), font: path.join(resources, font) };
  });
}

/** Writes every resource a face lists. */
function generate(face: string): void {
  for (const job of ringLettersJobs(faceDir(face))) {
    const packed = packRingLetters(job.font);

    fs.mkdirSync(path.dirname(job.output), { recursive: true });
    fs.writeFileSync(job.output, packed);
    console.log(`wrote resources/${job.name} (${packed.length} bytes)`);
  }
}

if (isMainScript(import.meta)) {
  try {
    const face = process.argv[2];

    (face ? [face] : listFaceNames()).forEach(generate);
  } catch (error) {
    reportFailure(error);
  }
}
