/**
 * Base64-encodes a face's theme preview pictures into the JS assets the picture pickers read, so each
 * option shows a small picture of itself beside its name.
 *
 * It embeds and does not draw. The pictures are made elsewhere, often the same screenshots a face's
 * README shows, and the face owns where they live. All this does is inline them, because the picker
 * runs in a sandboxed config webview that cannot reach local files, so the pictures have to travel
 * as data URLs.
 *
 * The manifest names a map under mapsByKey for each picker, one whose shots follow another control
 * through previewsByKey. Each map holds keys, each value of that control mapped to a name, and
 * previews, the picker's options. The options are read once per key, with {key} in each path swapped
 * for that key's name, and each map is written to src/pkjs/clay/theme-previews-<name>.g.js, keyed first
 * by the other control's value and then by the option's:
 *
 *   { "mapsByKey": { "scene-palette": {
 *     "keys": { "0": "beach", "1": "forest" },
 *     "previews": { "0": { "emery": ["shots/{key}/emery_day.png", "shots/{key}/emery_night.png"] } } } } }
 *
 * An option carries one picture or a few (such as a day and a night shot), so a value is a path or a
 * list of paths, and the output always holds a list. A value can instead be a map keyed by platform,
 * so a face shows a round watch its round shots and a rectangular one its own. A platform name has to
 * be one Pebble knows, so a typo stops the run rather than shipping a theme that shows nothing on that
 * watch.
 *
 * The keys are the option values as strings, since JSON keys are strings and Clay sends the value as
 * one anyway. A path is relative to the face folder, and may climb out of it with .. since the whole
 * repo is checked out when this runs. JS lists an object's integer keys smallest first and any other
 * key in insertion order, so the asset is the same however the manifest is ordered.
 *
 * Run: paf gen <face> theme-previews, or by hand with no face for every face with a manifest. It
 * reports what it encoded and throws if a path is missing or is not a PNG.
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir, listFaceNames } from '../../tools/shared/faces.ts';
import { ToolError, reportFailure } from '../../tools/shared/tool-error.ts';
import { isMainScript } from '../../tools/shared/entry.ts';
import { hasClayPage, noClayPageLine } from './clay-page.ts';
import { isPng, pngDataUrl } from './data-url.ts';

/**
 * A face's theme-previews manifest.
 *
 * @param face The face.
 * @return The manifest's path, resources/theme-previews.json under the face.
 */
export function manifestFile(face: string): string {
  return path.join(faceDir(face), 'resources', 'theme-previews.json');
}

/** The folder the generated assets land in, under the face. */
function clayDir(face: string): string {
  return path.join(faceDir(face), 'src', 'pkjs', 'clay');
}

/**
 * The file name a map is written to.
 *
 * @param name The map's name.
 * @return The file name, theme-previews-<name>.g.js, with no folder.
 */
export function outName(name: string): string {
  return `theme-previews-${name}.g.js`;
}

/**
 * Where a face's generated theme-preview asset is written.
 *
 * @param face The face.
 * @param name The map's name.
 * @return The generated asset's path, under src/pkjs/clay/ in the face.
 */
export function outFile(face: string, name: string): string {
  return path.join(clayDir(face), outName(name));
}

/** A map's name lands in a file name and an import, so it keeps to lowercase words joined by dashes. */
const MAP_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Whether a name is one a map can carry. The name component and any name ending in -component are
 * refused as well, since the file would end in -component.g.js, the name a Clay component's generated
 * output takes, and the component check would read the map as one of its own.
 */
function isMapName(name: string): boolean {
  return MAP_NAME.test(name) && name !== 'component' && !name.endsWith('-component');
}

/**
 * The generated theme-preview assets a face has on disk, by file name, whether or not its manifest
 * builds them. Only a name a map could be written to counts, so another generator's output that
 * starts theme-previews-, such as a Clay component's theme-previews-picker-component.g.js, is left
 * alone rather than reported as a map's leftover.
 *
 * @param face The face.
 * @return Each theme-previews-<name>.g.js file name, sorted.
 */
export function committedOutNames(face: string): string[] {
  const dir = clayDir(face);

  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir)
    .filter((file) => {
      const match = file.match(/^theme-previews-(.+)\.g\.js$/);

      return match !== null && isMapName(match[1]);
    })
    .sort();
}

/** The platform names a platform-keyed value may use, the ones Pebble builds for. */
export const KNOWN_PLATFORMS = ['emery', 'gabbro', 'chalk', 'basalt', 'aplite', 'diorite', 'flint'];

/** What a path in a map writes for each key's name. */
const KEY_TOKEN = '{key}';

/** {key} however it is spelt, with any capitals or spaces, so a near miss is caught rather than read as a folder name. */
const ANY_KEY_TOKEN = /\{\s*key\s*\}/i;

/** The two fields every map holds. */
const MAP_FIELDS = ['keys', 'previews'];

/**
 * One manifest entry: the option value as its string key, and its pictures.
 *
 * A flat entry carries one list of paths for every watch. A platform-keyed one carries a list per
 * platform, in the order the manifest wrote them so the asset is stable.
 */
export type PreviewEntry =
  | { value: string; kind: 'flat'; files: string[] }
  | { value: string; kind: 'byPlatform'; platforms: Array<{ platform: string; files: string[] }> };

/** One map the manifest describes, by the name of the file it is written to, with a group of entries per value of the control it follows. */
export interface PreviewMap {
  name: string;
  groups: Array<{ key: string; entries: PreviewEntry[] }>;
}

/** Validates one value's paths, a single path or a list of them, and hands them back as a list.
 * label says what the paths belong to, the value or a platform under it, so a bad one names the
 * right thing. */
function readPaths(picture: unknown, label: string, file: string): string[] {
  const paths = Array.isArray(picture) ? picture : [picture];

  if (!paths.length) {
    throw new ToolError(`${file}: ${label} has to name at least one picture`);
  }

  paths.forEach((one) => {
    if (typeof one !== 'string' || one.trim() === '') {
      throw new ToolError(`${file}: a path for ${label} has to be a non-empty string`);
    }

    if (path.isAbsolute(one)) {
      throw new ToolError(`${file}: a path for ${label} has to be relative to the face folder, not absolute`);
    }

    // a map swaps the name in before its paths get here, so a token left in a path is one the key's
    // own name brought in, and would be read as a folder called {key}
    if (ANY_KEY_TOKEN.test(one)) {
      throw new ToolError(`${file}: a path for ${label} holds ${one.match(ANY_KEY_TOKEN)?.[0]} after its key's name went in`);
    }
  });

  return paths as string[];
}

/** Whether a parsed value is a plain JSON object, not a list or null. */
function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Reads one group's entries, each value to a path, a list of paths, or a map of either per platform.
 * where names the group in a message. */
function readEntries(map: Record<string, unknown>, keys: string[], where: string, file: string): PreviewEntry[] {
  return keys.map((value): PreviewEntry => {
    const picture = map[value];
    const label = `"${value}"${where}`;

    // a map keyed by platform: a list per watch, so each shows its own shots
    if (isObject(picture)) {
      const names = Object.keys(picture);

      if (!names.length) {
        throw new ToolError(`${file}: ${label} has to name at least one platform`);
      }

      const platforms = names.map((platform) => {
        if (KNOWN_PLATFORMS.indexOf(platform) === -1) {
          throw new ToolError(`${file}: ${label} names an unknown platform "${platform}". known: ${KNOWN_PLATFORMS.join(', ')}`);
        }

        const files = readPaths(picture[platform], `${label} platform "${platform}"`, file);

        return { platform: platform, files: files };
      });

      return { value: value, kind: 'byPlatform', platforms: platforms };
    }

    return { value: value, kind: 'flat', files: readPaths(picture, label, file) };
  });
}

/** A copy of a map's options with {key} in every path swapped for one key's name. */
function withKeyName(value: unknown, name: string): unknown {
  if (typeof value === 'string') {
    return value.split(KEY_TOKEN).join(name);
  }

  if (Array.isArray(value)) {
    return value.map((one) => withKeyName(one, name));
  }

  if (isObject(value)) {
    const copy: Record<string, unknown> = {};

    Object.keys(value).forEach((field) => {
      copy[field] = withKeyName(value[field], name);
    });

    return copy;
  }

  return value;
}

/** Every string inside a map's options, which are its paths. */
function pathsIn(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(pathsIn);
  }

  return isObject(value) ? Object.keys(value).flatMap((field) => pathsIn(value[field])) : [];
}

/** Reads a map as a group per key with that key's name in every path. Each group is checked on its
 * own, so a path the swap makes absolute is refused too. */
function readKeyedGroups(map: Record<string, unknown>, name: string, file: string): Array<{ key: string; entries: PreviewEntry[] }> {
  if (!Object.prototype.hasOwnProperty.call(map, 'keys')) {
    throw new ToolError(`${file}: the map "${name}" has no keys. Add keys, each value of the other control mapped to the name ${KEY_TOKEN} stands for`);
  }

  const extra = Object.keys(map).filter((field) => MAP_FIELDS.indexOf(field) === -1);

  if (extra.length) {
    throw new ToolError(`${file}: the map "${name}" holds keys and previews and nothing else, not ${extra.map((field) => `"${field}"`).join(', ')}`);
  }

  const keys = map.keys;

  if (!isObject(keys) || !Object.keys(keys).length) {
    throw new ToolError(`${file}: keys in map "${name}" has to be an object naming at least one value of the other control, such as { "0": "beach" }`);
  }

  const previews = map.previews;

  if (!isObject(previews) || !Object.keys(previews).length) {
    throw new ToolError(`${file}: the map "${name}" needs previews, an object naming at least one option`);
  }

  const paths = pathsIn(previews);
  const nearMiss = paths.map((one) => one.match(ANY_KEY_TOKEN)?.[0]).find((token) => token !== undefined && token !== KEY_TOKEN);

  if (nearMiss) {
    throw new ToolError(`${file}: a path in map "${name}" holds ${nearMiss}, which is not ${KEY_TOKEN}, so no name is swapped into it`);
  }

  // without the token every key reads the same pictures
  if (!paths.some((one) => one.indexOf(KEY_TOKEN) !== -1)) {
    throw new ToolError(`${file}: no path in map "${name}" holds ${KEY_TOKEN}, so every key would get the same pictures. Put ${KEY_TOKEN} where each key's name goes`);
  }

  return Object.keys(keys).map((key) => {
    const keyName = keys[key];

    if (typeof keyName !== 'string' || keyName.trim() === '' || keyName.trim() !== keyName) {
      throw new ToolError(`${file}: key "${key}" in map "${name}" has to name a string for ${KEY_TOKEN} in its paths, not empty and with no spaces at either end`);
    }

    const swapped = withKeyName(previews, keyName) as Record<string, unknown>;

    return { key: key, entries: readEntries(swapped, Object.keys(swapped), ` under "${key}" in map "${name}"`, file) };
  });
}

/**
 * Reads and validates the manifest text into the maps it describes, keeping the keys in the order JS
 * lists them, smallest integer first.
 *
 * The manifest parses as an object holding mapsByKey alone, a map per name, each holding keys and
 * previews. A value that is not a path, a list of paths, or a map of either per platform, a path that
 * is absolute, a platform name Pebble does not build for, a map name that cannot be a file name, or a
 * key with an empty name is the author's mistake and stops the run naming it. A single path is
 * normalised to a one-item list. Whether a file is there is left to encodePreviews, since that is a
 * separate thing from whether the manifest is well formed.
 *
 * @param text The manifest's contents.
 * @param file The manifest's path, for the error message.
 * @return The maps, in manifest order.
 */
export function readManifest(text: string, file: string): PreviewMap[] {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new ToolError(`${file} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!isObject(parsed)) {
    throw new ToolError(`${file} has to be a JSON object holding mapsByKey`);
  }

  const extra = Object.keys(parsed).filter((key) => key !== 'mapsByKey');

  if (extra.length) {
    throw new ToolError(`${file} holds mapsByKey and nothing else, not ${extra.map((key) => `"${key}"`).join(', ')}. Give each picker a map under mapsByKey`);
  }

  const section = parsed.mapsByKey;

  // an empty block builds nothing and says nothing, and the check then reports every committed
  // map file as one no map builds, which reads as a broken check rather than an empty block
  if (!isObject(section) || !Object.keys(section).length) {
    throw new ToolError(`${file}: mapsByKey has to be an object naming at least one map`);
  }

  return Object.keys(section).map((name): PreviewMap => {
    if (!MAP_NAME.test(name)) {
      throw new ToolError(`${file}: the map name "${name}" has to be lowercase letters and digits, with dashes between words, since it names the file the map is written to`);
    }

    if (!isMapName(name)) {
      throw new ToolError(`${file}: the map name "${name}" is component or ends in -component, so its file would end in -component.g.js, the name a Clay component's output takes. Give it another name`);
    }

    const map = section[name];

    if (!isObject(map) || !Object.keys(map).length) {
      throw new ToolError(`${file}: the map "${name}" has to be an object holding keys and previews`);
    }

    return { name: name, groups: readKeyedGroups(map, name, file) };
  });
}

/**
 * One encoded value, ready to write. A flat one holds a list of data URLs. A platform-keyed one
 * holds a list per platform, in the manifest's order.
 */
export type EncodedPreview =
  | { value: string; dataUrls: string[] }
  | { value: string; byPlatform: Array<{ platform: string; dataUrls: string[] }> };

/** One encoded group of a map: the other control's value and its previews. */
export interface EncodedGroup {
  key: string;
  previews: EncodedPreview[];
}

/** Renders a list of data URLs as a JS array literal. */
function urlList(dataUrls: string[]): string {
  return '[' + dataUrls.map((url) => JSON.stringify(url)).join(', ') + ']';
}

/** Renders one value's pictures as the right-hand side of its row. */
function pictures(preview: EncodedPreview): string {
  if ('byPlatform' in preview) {
    return '{ ' + preview.byPlatform.map((one) => JSON.stringify(one.platform) + ': ' + urlList(one.dataUrls)).join(', ') + ' }';
  }

  return urlList(preview.dataUrls);
}

/** The lines every generated asset opens with. */
const BANNER = [
  '// generated by the thumbnails plugin',
  '// do not edit by hand: run `paf gen <face> theme-previews` after changing the pictures',
  'module.exports = {',
];

/**
 * Renders a map's asset source, a block per value of the control it follows, rows in the order given
 * so the file is stable across runs.
 *
 * @param groups Each value of the other control and its previews, smallest key first.
 * @return The generated asset's full source text.
 */
export function buildKeyedSource(groups: EncodedGroup[]): string {
  const lines = [...BANNER];

  groups.forEach((group) => {
    lines.push('  ' + JSON.stringify(group.key) + ': {');
    group.previews.forEach((preview) => {
      lines.push('    ' + JSON.stringify(preview.value) + ': ' + pictures(preview) + ',');
    });
    lines.push('  },');
  });
  lines.push('};', '');
  return lines.join('\n');
}

/** One asset a run would write: the map's name, its source, and how many values it encoded. */
export interface BuiltFile {
  name: string;
  source: string;
  count: number;
}

/** What one run would produce: every asset, and any paths it could not use. */
export interface BuiltPreviews {
  files: BuiltFile[];
  problems: string[];
}

/**
 * Reads the manifest and encodes each picture inline, without touching the output.
 *
 * Split from build so check-theme-previews.ts can ask what the generator would write and compare it
 * to the committed copies. A path that is missing or is not a PNG becomes a problem line rather than
 * a throw, so the check can report every face's trouble in one pass. Each source is built from the
 * pictures that did encode, smallest key first.
 *
 * @param face The face to read the manifest and pictures for.
 * @return What this run would produce, an encoded source per map plus any paths it could not use.
 */
export function encodePreviews(face: string): BuiltPreviews {
  const file = manifestFile(face);
  const maps = readManifest(fs.readFileSync(file, 'utf8'), file);
  const dir = faceDir(face);
  const problems: string[] = [];

  /** Encodes one value's paths, noting any it cannot use as a problem line, and hands back the data
   * URLs and whether every path encoded. */
  function encodeFiles(label: string, files: string[]): { dataUrls: string[]; ok: boolean } {
    const urls: string[] = [];
    let ok = true;

    files.forEach((one) => {
      const picture = path.resolve(dir, one);

      if (!fs.existsSync(picture)) {
        problems.push(`${label}: ${one} is missing`);
        ok = false;
        return;
      }

      if (!isPng(picture)) {
        problems.push(`${label}: ${one} is not a PNG`);
        ok = false;
        return;
      }

      urls.push(pngDataUrl(picture));
    });

    return { dataUrls: urls, ok: ok };
  }

  /** Encodes one map's entries. A value goes in whole or not at all, so one with a good and a bad
   * picture is held back rather than shipping half its row. The bad path is already a problem line. */
  function encodeEntries(entries: PreviewEntry[], where: string): EncodedPreview[] {
    const encoded: EncodedPreview[] = [];

    entries.forEach((entry) => {
      const label = `"${entry.value}"${where}`;

      if (entry.kind === 'flat') {
        const built = encodeFiles(label, entry.files);

        if (built.ok) {
          encoded.push({ value: entry.value, dataUrls: built.dataUrls });
        }

        return;
      }

      const byPlatform = entry.platforms.map((one) => ({ platform: one.platform, built: encodeFiles(label, one.files) }));

      if (byPlatform.every((one) => one.built.ok)) {
        encoded.push({ value: entry.value, byPlatform: byPlatform.map((one) => ({ platform: one.platform, dataUrls: one.built.dataUrls })) });
      }
    });

    return encoded;
  }

  const files = maps.map((map): BuiltFile => {
    const groups = map.groups.map((group) => ({ key: group.key, previews: encodeEntries(group.entries, ` under "${group.key}" in map "${map.name}"`) }));
    const count = groups.reduce((total, group) => total + group.previews.length, 0);

    return { name: map.name, source: buildKeyedSource(groups), count: count };
  });

  return { files: files, problems: problems };
}

/**
 * Writes every asset, once the run is known good. Throws rather than ship a half-right one. A face with no
 * Clay page gets a line saying so and nothing written.
 *
 * @param face The face to build the theme-preview assets for.
 */
export function build(face: string): void {
  if (!hasClayPage(face)) {
    console.log(noClayPageLine(face));
    return;
  }

  if (!fs.existsSync(manifestFile(face))) {
    throw new ToolError(`${face} has no resources/theme-previews.json to embed`);
  }

  const built = encodePreviews(face);

  // check before writing. writing first would clobber the good committed assets with broken ones on
  // the way to throwing, and nothing would force a checkout
  if (built.problems.length) {
    const lines = built.problems.map((problem) => `  ${problem}`);

    throw new ToolError(`${face}: picture the face cannot use (${built.problems.length}):\n${lines.join('\n')}`);
  }

  built.files.forEach((one) => {
    const out = outFile(face, one.name);

    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, one.source);

    const bytes = fs.statSync(out).size;

    console.log('wrote ' + out + ' (' + Math.round(bytes / 1024) + ' KB), ' + one.count + ' previews');
  });

  // a map renamed or taken out leaves its old asset behind. the face may still import it, so it is
  // named here for the face to delete rather than deleted under it
  const written = built.files.map((one) => outName(one.name));

  committedOutNames(face)
    .filter((name) => written.indexOf(name) === -1)
    .forEach((name) => console.warn(`warning: ${path.join(clayDir(face), name)} is built by no map in the manifest, so delete it`));
}

if (isMainScript(import.meta)) {
  try {
    const face = process.argv[2];
    // no face means every face that ships a manifest
    const faces = face ? [face] : listFaceNames().filter((name) => fs.existsSync(manifestFile(name)));

    faces.forEach((name) => build(name));
  } catch (error) {
    reportFailure(error);
  }
}
