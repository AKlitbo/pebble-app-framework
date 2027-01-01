/**
 * Writes a face's masks from the crops of its mask walk, and the reference shots beside them, as the `masks`
 * tool.
 *
 * The crops folder holds one folder a variant, each with one crop a picture under the same file name. For every
 * picture a set's first shot folder holds, this decodes a mask for each set that has its shots, paints it in
 * each reference look, and keeps it only when every pixel matches the shots. A picture that fails either way
 * stops the run before anything is written, with every such picture named and why it failed, so a mask set never
 * goes out with a picture missing. Then it writes into the output folder the face's scheme module names:
 *
 *   <set>/<picture>.png   each set's masks, one folder a set
 *   masks.json            the formulas, and the formula each mask index stands for
 *   the reference shots   each variant in the folder the scheme names, so the masks and the shots they are
 *                         checked against always come from one shoot
 *
 * It writes every mask afresh from the crops, so the folder has to hold every walk of the shoot. A folder of a
 * few reshot pictures would leave the rest out of masks.json.
 *
 * With --search it writes no masks. It looks for new probe palettes from the seed, 1 unless --seed names
 * another, and hands them to the face's scheme module to keep. Every mask is shot under the kept palettes, so new
 * ones mean shooting every mask again.
 *
 * The face's scheme module is named under the plugin's options in the unit's paf.config.json, as a path from
 * the unit, and its default export is a FaceMasksModule:
 *
 *   "thumbnails": { "masks": "tools/masks/scheme.ts" }
 *
 * Run: paf tool <face> masks --crops=<folder> [--round]
 *      paf tool <face> masks --search [--seed=<n>] [--round]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainScript } from '../../../tools/shared/entry.ts';
import { WORKSPACE, unitConfigFile } from '../../../tools/shared/paths.ts';
import { ToolError, reportFailure } from '../../../tools/shared/tool-error.ts';
import { rgbaOf } from '../pack-thumbnails.ts';
import { checkMask } from './check.ts';
import { decodeMask } from './decode.ts';
import { indexMasks, maskPng, writeMaskIndex, type MaskIndex } from './mask-file.ts';
import { searchPalettes } from './probes.ts';
import { readPicture } from './shots.ts';
import type { FaceMasksModule, Mask, MaskScheme, MaskSet, ProbePalettes } from './scheme.ts';

const USAGE = 'usage: paf tool <face> masks --crops=<folder> [--round], or paf tool <face> masks --search [--seed=<n>] [--round]';

/** The part of a unit's settings file that names the face's scheme module. */
export type MaskSchemeConfig = { plugins?: { thumbnails?: { masks?: unknown } } };

/**
 * The scheme module a unit's paf.config.json names, as written.
 *
 * @param config The unit's paf.config.json.
 * @return The path from the unit. A unit that names none, or names it as anything but a relative path, throws
 *   with how to name it.
 */
export function maskSchemeSetting(config: MaskSchemeConfig): string {
  const masks = config.plugins && config.plugins.thumbnails && config.plugins.thumbnails.masks;

  if (typeof masks !== 'string' || masks.trim() === '' || path.isAbsolute(masks)) {
    throw new ToolError('the masks tool needs the face\'s scheme module as a path from the unit, named as "plugins": { "thumbnails": { "masks": "<file>" } } in the unit\'s paf.config.json, or its paf.lib.json for a lib');
  }

  return masks;
}

/**
 * The pictures in a folder, which are its PNG files.
 *
 * Anything else, such as the Thumbs.db or .DS_Store a file browser drops, is left out, so it neither stops the
 * run as a picture that does not decode nor gets copied in with the reference shots.
 */
function picturesIn(folder: string): string[] {
  return fs.readdirSync(folder).filter((file) => path.extname(file).toLowerCase() === '.png');
}

/** Whether two PNG files draw the same pixels. */
async function samePicture(first: string, second: string): Promise<boolean> {
  const [one, other] = await Promise.all([rgbaOf(fs.readFileSync(first)), rgbaOf(fs.readFileSync(second))]);

  return one.width === other.width && one.height === other.height && one.data.equals(other.data);
}

/** Decodes one mask from its crops and checks it, giving the mask or why there is none. */
async function decodeChecked<Formula, Look>(scheme: MaskScheme<Formula, Look>, palettes: ProbePalettes, crops: string, file: string, set: MaskSet, looks: Record<string, Look>): Promise<Mask | string> {
  const read = (variant: string) => readPicture(path.join(crops, variant, file));

  try {
    const shots = await Promise.all(set.shots.map(read));
    const toggle = set.toggle ? { ...set.toggle, picture: await read(set.toggle.shot) } : undefined;
    const mask = decodeMask(scheme, palettes, { shots, toggle }, file);

    return (await checkMask(scheme, mask, set, looks, read)) ?? mask;
  } catch (error) {
    return (error as Error).message;
  }
}

/**
 * Decodes, checks, and writes every mask the crops hold, and copies the reference shots in.
 *
 * @param scheme The face's scheme.
 * @param crops The folder the mask walk's shots were cropped into.
 * @param out The folder the masks, masks.json, and the reference shots go in.
 * @return The index written to masks.json. A picture that does not decode, or whose mask does not paint its
 *   reference shots back, throws with each such picture named and why, and nothing is written.
 */
export async function writeMasks<Formula, Look>(scheme: MaskScheme<Formula, Look>, crops: string, out: string): Promise<MaskIndex> {
  const palettes = scheme.palettes();
  const sets = Object.entries(scheme.sets);
  const failed: string[] = [];
  const masks: Record<string, Mask> = {};

  // the first set's pictures, and any picture only a later set has shots of
  const later = sets.slice(1).map(([, set]) => path.join(crops, set.shots[0])).filter((folder) => fs.existsSync(folder));
  const files = new Set([path.join(crops, sets[0][1].shots[0]), ...later].flatMap(picturesIn));

  for (const file of [...files].sort()) {
    const looks = scheme.referenceLooks(file);

    for (const [folder, set] of sets) {
      if (!fs.existsSync(path.join(crops, set.shots[0], file))) {
        continue;
      }

      const result = await decodeChecked(scheme, palettes, crops, file, set, looks);

      if (typeof result === 'string') {
        failed.push(`${folder}/${file}: ${result}`);
        continue;
      }

      masks[`${folder}/${file}`] = result;
    }
  }

  if (failed.length > 0) {
    throw new ToolError(`no mask written, since these pictures did not decode or paint their shots back:\n${failed.map((line) => `   ${line}`).join('\n')}`);
  }

  const index = indexMasks(masks);

  for (const [folder] of sets) {
    fs.rmSync(path.join(out, folder), { recursive: true, force: true });
    fs.mkdirSync(path.join(out, folder), { recursive: true });
  }

  for (const [name, mask] of Object.entries(masks)) {
    fs.writeFileSync(path.join(out, name), maskPng(mask));
  }

  for (const [variant, folder] of Object.entries(scheme.references)) {
    const from = path.join(crops, variant);

    fs.mkdirSync(path.join(out, folder), { recursive: true });

    for (const file of fs.existsSync(from) ? picturesIn(from) : []) {
      const to = path.join(out, folder, file);

      // a PNG encoder packs the same picture into other bytes, so a shot that draws what is committed is left alone
      if (!fs.existsSync(to) || !(await samePicture(path.join(from, file), to))) {
        fs.copyFileSync(path.join(from, file), to);
      }
    }
  }

  await writeMaskIndex(path.join(out, 'masks.json'), index);
  return index;
}

/** Loads the face's scheme module from the unit's settings file. */
async function faceMasksModule(): Promise<FaceMasksModule<unknown, unknown>> {
  const configFile = unitConfigFile(WORKSPACE);
  const config: MaskSchemeConfig = fs.existsSync(configFile) ? JSON.parse(fs.readFileSync(configFile, 'utf8')) : {};
  const file = path.resolve(WORKSPACE, maskSchemeSetting(config));

  if (!fs.existsSync(file)) {
    throw new ToolError(`the scheme module ${file}, which plugins.thumbnails.masks names in ${configFile}, is not there`);
  }

  const loaded = (await import(pathToFileURL(file).href)) as { default?: unknown };

  if (typeof loaded.default !== 'function') {
    throw new ToolError(`${file} needs a default export that takes the run and gives the face's masks`);
  }

  return loaded.default as FaceMasksModule<unknown, unknown>;
}

/** Runs the tool for a face with the arguments after its name. */
async function run(face: string, args: string[]): Promise<void> {
  const option = (name: string) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  const crops = option('crops');
  const search = args.includes('--search');
  const faceMasks = (await faceMasksModule())({ face, round: args.includes('--round') });

  if (search) {
    const seed = Number(option('seed') ?? 1);

    if (!Number.isInteger(seed)) {
      throw new ToolError(`--seed takes a whole number. ${USAGE}`);
    }

    const found = searchPalettes(faceMasks.scheme, seed);

    faceMasks.savePalettes(found.palettes);
    console.log(`found probe palettes in ${found.iterations} tries from seed ${seed}`);
    return;
  }

  if (!crops) {
    throw new ToolError(USAGE);
  }

  const index = await writeMasks(faceMasks.scheme, path.resolve(crops), faceMasks.out);

  console.log(`${Object.keys(index.files).length} masks, ${index.formulas.length} formulas`);
}

if (isMainScript(import.meta)) {
  const [face, ...args] = process.argv.slice(2);

  if (!face) {
    reportFailure(new ToolError(USAGE));
  } else {
    run(face, args).catch(reportFailure);
  }
}
