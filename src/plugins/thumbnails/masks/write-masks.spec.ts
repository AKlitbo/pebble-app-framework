/**
 * Specs for how the masks tool finds a face's scheme module, and what it does with a picture it cannot decode.
 *
 * The tool knows no face, so everything it decodes with comes from the module the unit names. A unit that names
 * it wrong has to be told how to name it, rather than the tool loading some other file or failing on an import
 * with no word on the setting. A picture that does not decode has to stop the run, or the face's mask set goes
 * out without it. A file that is not a picture at all is left out rather than stopping it. The decode and the check themselves are pinned by the specs beside them, and by a face's own
 * masks matching its shots.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { tempDir } from '../../../ts/testing/temp-dir.ts';
import { SHOT_COLOURS } from './shot-colours.ts';
import { maskSchemeSetting, writeMasks } from './write-masks.ts';
import type { MaskScheme } from './scheme.ts';

type Formula = 'role';
type Look = { role: number };

/** A made-up scheme with one formula, the role's colour, shot under two probes into probe-a and probe-b. */
const SCHEME: MaskScheme<Formula, Look> = {
  evaluate: (_formula, look) => look.role,
  format: () => 'r',
  parse: () => 'role',
  formulas: () => ['role'],
  mixes: () => [],
  decodeLooks: () => [{ role: 48 }, { role: 3 }],
  probes: { count: 2, groups: [1], ground: () => [] },
  palettes: () => [[48], [3]],
  sets: { mask: { shots: ['probe-a', 'probe-b'], checks: [] } },
  references: {},
  referenceLooks: () => ({}),
};

/**
 * A crops folder holding one picture, a single pixel in each variant, each a watch colour as the emulator's
 * screenshot shows it. It sits in a temp folder with room for the output beside it.
 */
async function cropsOf(file: string, colours: Record<string, number>): Promise<string> {
  const crops = path.join(tempDir('write-masks-'), 'crops');

  for (const [variant, rgb] of Object.entries(colours)) {
    const shot = SHOT_COLOURS[rgb];
    const pixel = Buffer.from([shot >> 16, (shot >> 8) & 0xff, shot & 0xff]);

    fs.mkdirSync(path.join(crops, variant), { recursive: true });
    await sharp(pixel, { raw: { width: 1, height: 1, channels: 3 } }).png().toFile(path.join(crops, variant, file));
  }

  return crops;
}

describe('maskSchemeSetting', () => {
  /** A unit with no setting would otherwise fail on a missing import that says nothing of paf.config.json. */
  test.each([
    ['no setting', { plugins: { thumbnails: {} } }],
    ['an absolute path', { plugins: { thumbnails: { masks: '/tools/masks/scheme.ts' } } }],
    ['a setting that is not a path', { plugins: { thumbnails: { masks: { scheme: 'tools/masks/scheme.ts' } } } }],
  ])('refuses %s with how to name it', (_case, config) => {
    const call = () => maskSchemeSetting(config);

    expect(call).toThrow('"plugins": { "thumbnails": { "masks": "<file>" } }');
  });
});

describe('writeMasks', () => {
  /**
   * A picture whose shots drew two readings decodes to a pixel no formula paints. Listed as plain and left out,
   * the face's settings page painted that panel from its reference shot in every theme, and nothing said so.
   */
  test('stops on a picture that does not decode, naming it and why', async () => {
    const crops = await cropsOf('clock-2x2.png', { 'probe-a': 0, 'probe-b': 0 });

    const result = writeMasks(SCHEME, crops, path.join(crops, '..', 'out'));

    await expect(result).rejects.toThrow(/mask\/clock-2x2\.png: clock-2x2 at 0,0 shows #000000 #000000, which no formula paints/);
  });

  /** A Thumbs.db or .DS_Store a file browser left in the crops read as a picture that does not decode and stopped every run. */
  test('leaves out a file in the crops that is not a PNG', async () => {
    const crops = await cropsOf('clock-2x2.png', { 'probe-a': 48, 'probe-b': 3 });

    fs.writeFileSync(path.join(crops, 'probe-a', 'Thumbs.db'), 'not a picture');
    fs.writeFileSync(path.join(crops, 'probe-a', '.DS_Store'), 'not a picture');

    const result = await writeMasks(SCHEME, crops, path.join(crops, '..', 'out'));

    expect(Object.keys(result.files)).toEqual(['mask/clock-2x2.png']);
  });
});
