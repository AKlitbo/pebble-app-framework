/**
 * The icon side of a face's appinfo media array: which Pebble resource each icon becomes, how
 * icons.json folds into the array, and how the array is written back without disturbing the rest
 * of the file.
 *
 * Kept apart from the rasterizer so the icon check can compare media blocks without loading sharp.
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir } from '../../tools/shared/faces.ts';
import { unitConfigFile } from '../../tools/shared/paths.ts';
import { ToolError } from '../../tools/shared/tool-error.ts';
import type { MediaEntry } from '../../tools/manifest/build-manifests.ts';
import { mediaOf, replaceMediaArray } from '../../tools/shared/appinfo-media.ts';
import { packSizes } from './icon-pack.ts';

export { mediaOf, replaceMediaArray };

/**
 * One icon's row in resources/icons.json: which vendored svg, its final pixel size, and the pack it goes
 * in when it is one of a set.
 */
export type IconSpec = { svg: string; size: [number, number]; trim?: boolean; pack?: string };

/** resources/icons.json, keyed by icon name (the file basename). */
export type IconManifest = Record<string, IconSpec>;

/** The icons plugin's block in a unit's paf.config.json, or its paf.lib.json for a lib. */
export type IconsConfig = { plugins?: { icons?: { sources?: string; packs?: string } } };

/** The folder under a face's resources/ that holds its icon packs when the plugin's block names none. */
export const DEFAULT_PACKS = 'icons';

/** A folder under resources/, as forward-slashed names with no dot of their own, so it cannot climb out. */
const PACKS_FOLDER = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/;

/**
 * The folder under each face's resources/ that the unit keeps its icon packs in, from the plugin's
 * `packs` setting, such as `data` for resources/data/. A face's own icon PNGs stay in resources/icons/.
 *
 * @param config The unit's settings file, parsed.
 * @param configFile The settings file as a refusal names it.
 * @return The folder, `icons` when the setting is left out.
 */
export function iconPacksFolder(config: IconsConfig, configFile: string): string {
  const packs = config.plugins?.icons?.packs;

  if (packs === undefined) {
    return DEFAULT_PACKS;
  }

  if (typeof packs !== 'string' || !PACKS_FOLDER.test(packs)) {
    throw new ToolError(`${configFile} sets plugins.icons.packs to ${JSON.stringify(packs)}. It takes a folder under the face's resources/ with forward slashes, such as "data"`);
  }

  return packs;
}

/**
 * The icons plugin's block of a unit's settings file, read from the unit's folder.
 *
 * @param root The unit's folder.
 * @return The settings file parsed, or nothing for a unit without one, with the file as a refusal names it.
 */
export function readIconsConfig(root: string): { config: IconsConfig; configFile: string } {
  const configFile = unitConfigFile(root);

  return { config: fs.existsSync(configFile) ? JSON.parse(fs.readFileSync(configFile, 'utf8')) : {}, configFile };
}

/**
 * Where a face declares the icons it wants.
 *
 * @param face The face.
 * @return The face's resources/icons.json.
 */
export function iconsManifestPath(face: string): string {
  return path.join(faceDir(face), 'resources', 'icons.json');
}

/**
 * Turns an icon's basename into its Pebble resource id, for example "wi-clear" into
 * "ICON_WI_CLEAR".
 *
 * @param basename The icon's file basename.
 * @return Its Pebble resource id.
 */
export function resourceName(basename: string): string {
  return 'ICON_' + basename.toUpperCase().replace(/-/g, '_');
}

/**
 * Turns an icon pack's name into its Pebble resource id, for example "moons-sm" into "ICONS_MOONS_SM".
 *
 * @param pack The pack's name in icons.json.
 * @return Its Pebble resource id.
 */
export function packResourceName(pack: string): string {
  return 'ICONS_' + pack.toUpperCase().replace(/-/g, '_');
}

/**
 * The packs a manifest asks for, each with its icons in the order icons.json lists them, which is the
 * order the watch counts them in.
 *
 * @param manifest The face's icons.json.
 * @return Each pack's icon names by the pack's name.
 */
export function iconPacks(manifest: IconManifest): Map<string, string[]> {
  const packs = new Map<string, string[]>();

  for (const [name, spec] of Object.entries(manifest)) {
    if (spec.pack === undefined) {
      continue;
    }

    // the name becomes a file and a C name, so anything else in it would break one or the other
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(spec.pack)) {
      throw new ToolError(`${name} in icons.json names the pack "${spec.pack}". Use small letters, digits, and dashes, such as "moons-sm"`);
    }

    packs.set(spec.pack, [...(packs.get(spec.pack) ?? []), name]);
  }

  return packs;
}

// a media entry is a face icon when it is a bitmap or a pack under an icons/ folder. media file paths
// are relative to the face's resources/ folder, so this matches a face's own "icons/foo.png"
// and an icons/ folder anywhere further up the path. a packs folder of the unit's own can hold other
// raw files, such as a font's ring letters, so a pack there also has to carry its pack's resource name
function isIconEntry(entry: MediaEntry, packs: string): boolean {
  if (typeof entry.file !== 'string') {
    return false;
  }

  if (/(^|\/)icons\//.test(entry.file)) {
    return entry.type === 'bitmap' || (entry.type === 'raw' && entry.file.endsWith('.g.bin'));
  }

  const pack = entry.file.startsWith(`${packs}/`) && /^([a-z0-9-]+)\.g\.bin$/.exec(entry.file.slice(packs.length + 1));

  return entry.type === 'raw' && Boolean(pack) && entry.name === packResourceName((pack as RegExpExecArray)[1]);
}

/**
 * Merges a manifest's icons into an existing media array. Non-icon entries (fonts,
 * background images) keep their place and order. The icon block is replaced in
 * full and lands where the first old icon sat (or just before the fonts on a face
 * that had none). An icon the old block already had keeps its own extra fields, such
 * as a `memoryFormat` or `targetPlatforms`, while its path points at the face's own
 * render. A pack is one raw entry where its first icon would be, and its icons have none of
 * their own, and its file sits in the packs folder. Pure so it can be tested without touching disk.
 *
 * @param media The face's current media array.
 * @param manifest The face's icons.json manifest.
 * @param packs The folder under resources/ the packs sit in, from iconPacksFolder.
 * @return The media array with its icon block replaced from the manifest.
 */
export function buildMedia(media: MediaEntry[], manifest: IconManifest, packs: string = DEFAULT_PACKS): MediaEntry[] {
  const isIcon = (entry: MediaEntry): boolean => isIconEntry(entry, packs);
  const previous = new Map(media.filter(isIcon).map((entry) => [entry.name, entry]));
  const packed = iconPacks(manifest);
  const icons: MediaEntry[] = Object.entries(manifest).flatMap(([name, spec]) => {
    if (spec.pack === undefined) {
      return [{ ...previous.get(resourceName(name)), type: 'bitmap', name: resourceName(name), file: `icons/${name}.png` }];
    }

    if (packed.get(spec.pack)?.[0] !== name) {
      return [];
    }

    const id = packResourceName(spec.pack);

    return [{ ...previous.get(id), type: 'raw', name: id, file: `${packs}/${spec.pack}.g.bin` }];
  });

  let insertAt = media.findIndex(isIcon);

  if (insertAt === -1) {
    const firstFont = media.findIndex((entry) => entry.type === 'font');

    insertAt = firstFont === -1 ? media.length : firstFont;
  }

  const keptBefore = media.slice(0, insertAt).filter((entry) => !isIcon(entry));
  const keptAfter = media.slice(insertAt).filter((entry) => !isIcon(entry));

  return [...keptBefore, ...icons, ...keptAfter];
}

/**
 * Where an icon's PNG sits in its face, the path the generator writes and the check reads. The
 * media block names the same file from inside resources/, as icons/<name>.png.
 *
 * @param name The icon's name in icons.json.
 * @return The PNG's path from the face's folder, with forward slashes.
 */
export function iconPngPath(name: string): string {
  return `resources/icons/${name}.png`;
}

/**
 * Where an icon pack sits in its face, the path the generator writes and the check reads.
 *
 * @param pack The pack's name in icons.json.
 * @param packs The folder under resources/ the packs sit in, from iconPacksFolder.
 * @return The pack's path from the face's folder, with forward slashes.
 */
export function iconPackPath(pack: string, packs: string = DEFAULT_PACKS): string {
  return `resources/${packs}/${pack}.g.bin`;
}

/**
 * Every icon pack that is missing, cut short, or holds icons of other sizes than icons.json asks for.
 *
 * The watch asks for a packed icon by its place, so an icon added to the middle of a set without a fresh
 * pack would leave every one after it drawing its neighbour. A changed svg keeps the sizes, so this
 * cannot see that.
 *
 * @param manifest The face's icons.json.
 * @param readPack Reads a committed pack by name, or gives null when there is none.
 * @param packs The folder under resources/ the packs sit in, which the lines name.
 * @return One line per pack that is out of step, empty when every pack matches.
 */
export function iconPackProblems(manifest: IconManifest, readPack: (pack: string) => Buffer | null, packs: string = DEFAULT_PACKS): string[] {
  const problems: string[] = [];

  for (const [pack, names] of iconPacks(manifest)) {
    const bytes = readPack(pack);
    const sizes = bytes && packSizes(bytes);
    const file = iconPackPath(pack, packs);

    if (bytes === null) {
      problems.push(`${file} is missing`);
    } else if (!sizes) {
      problems.push(`${file} is not an icon pack`);
    } else if (JSON.stringify(sizes) !== JSON.stringify(names.map((name) => manifest[name].size))) {
      problems.push(`${file} does not hold the icons icons.json puts in it`);
    }
  }

  return problems;
}

/**
 * The first 24 bytes of a file, which hold a PNG's signature, width, and height.
 *
 * A file that is there but cannot be read, such as a folder in the PNG's place, stops with one line
 * naming it rather than a stack that reads as a bug in the check.
 *
 * @param file The file to read.
 * @return Up to the first 24 bytes, or null when there is no such file.
 */
export function readPngHeader(file: string): Buffer | null {
  let fd: number | null = null;

  try {
    fd = fs.openSync(file, 'r');

    const header = Buffer.alloc(24);
    const read = fs.readSync(fd, header, 0, header.length, 0);

    return header.subarray(0, read);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (code === 'ENOENT') {
      return null;
    }

    throw new ToolError(`${file} could not be read (${code ?? (error as Error).message})`);
  } finally {
    if (fd !== null) {
      fs.closeSync(fd);
    }
  }
}

/** The eight bytes every PNG file starts with. */
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * The width and height a PNG's header records, read straight from its bytes so the icon check needs
 * no image library.
 *
 * A PNG opens with its eight byte signature and then the IHDR chunk, whose first two fields are the
 * width and height as big-endian 32-bit numbers, at bytes 16 and 20.
 *
 * @param bytes The file's contents, or at least its first 24 bytes.
 * @return The width and height, or null when the bytes are not a PNG.
 */
export function pngSize(bytes: Buffer): [number, number] | null {
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE) || bytes.toString('latin1', 12, 16) !== 'IHDR') {
    return null;
  }

  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

/**
 * Every icon whose committed PNG is missing, is not a PNG, or is not the size icons.json asks for.
 *
 * The generator draws each icon at exactly its size, so a PNG of another size was drawn before
 * icons.json changed. Left alone it ships the old icon, drawn at the old size inside a box laid out
 * for the new one. A changed svg or trim keeps the size, so this cannot see those.
 *
 * @param manifest The face's icons.json.
 * @param readPng Reads an icon's committed PNG by name, or gives null when there is none.
 * @return One line per icon that is out of step, empty when every PNG matches.
 */
export function iconSizeProblems(manifest: IconManifest, readPng: (name: string) => Buffer | null): string[] {
  const problems: string[] = [];

  for (const [name, spec] of Object.entries(manifest)) {
    const file = iconPngPath(name);
    const bytes = readPng(name);

    if (bytes === null) {
      problems.push(`${file} is missing`);
      continue;
    }

    const size = pngSize(bytes);

    if (size === null) {
      problems.push(`${file} is not a PNG`);
    } else if (size[0] !== spec.size[0] || size[1] !== spec.size[1]) {
      problems.push(`${file} is ${size[0]}x${size[1]} where icons.json asks for ${spec.size[0]}x${spec.size[1]}`);
    }
  }

  return problems;
}
