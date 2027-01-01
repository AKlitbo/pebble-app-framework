/**
 * Specs for the theme-previews generator.
 *
 * The manifest is face-owned and points at arbitrary paths, so readManifest is what turns a typo
 * into a named error rather than a broken page. Each picker's map lists its options once under keys
 * and previews, and the name each key swaps into the paths is what sends each scene to its own folder,
 * so a slip there shows one scene another's shots. buildKeyedSource keeps the committed assets stable
 * run to run, so the staleness check means something, and build writes each map to its own file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { readManifest, buildKeyedSource, build, outFile } from './embed-theme-previews';
import { ToolError } from '../../tools/shared/tool-error';
import { openFaceWorkspace, pictureUrl, writeFace } from '../../ts/testing/preview-faces';

const requireAsset = createRequire(import.meta.url);

// the token a map puts where each key's name goes
const KEY = '{key}';

// the faces live in a temp folder per spec, so build reads and writes there and never in the repo
vi.mock('../../tools/shared/faces.ts', () => import('../../ts/testing/preview-faces'));

/** A manifest holding one map with one key, its previews as given. */
function oneMap(previews: unknown, name = 'scene-palette'): string {
  return JSON.stringify({ mapsByKey: { [name]: { keys: { 0: 'ridge' }, previews } } });
}

/** The entries of the one group a oneMap manifest reads into. */
function entriesOf(text: string): unknown {
  return readManifest(text, 'f.json')[0].groups[0].entries;
}

describe('readManifest', () => {
  /** A manifest that is a list, not an object, cannot map theme values, so it stops with a message. */
  test('refuses a manifest that is not an object', () => {
    const result = () => readManifest('["a.png"]', 'theme-previews.json');

    expect(result).toThrow(ToolError);
  });

  /** Entries beside mapsByKey belong to no picker, so the face would commit pictures nothing reads. */
  test.each(['{ "0": "a.png" }', '{ "maps": { "layout": { "0": "a.png" } } }'])('refuses a manifest holding more than mapsByKey, such as %s', (text) => {
    const result = () => readManifest(text, 'f.json');

    expect(result).toThrow(/holds mapsByKey and nothing else/);
  });

  /** An empty block builds nothing, and the check would then report every committed map file as one no map builds. */
  test.each(['{}', '{ "mapsByKey": {} }'])('refuses %s, which names no map', (text) => {
    const result = () => readManifest(text, 'f.json');

    expect(result).toThrow(/mapsByKey has to be an object naming at least one map/);
  });

  /** A theme with a day and a night shot keeps both, in order, so the picker draws them left to right. */
  test('keeps a list of paths in order', () => {
    const result = entriesOf(oneMap({ 0: [`${KEY}/day.png`, `${KEY}/night.png`] }));

    expect(result).toEqual([{ value: '0', kind: 'flat', files: ['ridge/day.png', 'ridge/night.png'] }]);
  });

  /** An absolute path would not survive a fresh checkout on another machine, so it is refused. */
  test('refuses an absolute path', () => {
    const result = () => readManifest(oneMap({ 0: `/tmp/${KEY}/a.png` }), 'f.json');

    expect(result).toThrow(ToolError);
  });

  /** A value that names no picture is a slip worth stopping on rather than a blank row. */
  test.each(['', 5])('refuses %j as a path', (picture) => {
    const result = () => readManifest(oneMap({ 0: `${KEY}/a.png`, 1: picture }), 'f.json');

    expect(result).toThrow(/a path for "1" under "0" in map "scene-palette" has to be a non-empty string/);
  });

  /** A platform-keyed value keeps a list per platform in order, so each watch draws its own shots. */
  test('keeps a platform-keyed value as a list per platform', () => {
    const result = entriesOf(oneMap({ 0: { emery: [`${KEY}/e.png`], gabbro: [`${KEY}/g1.png`, `${KEY}/g2.png`] } }));

    expect(result).toEqual([
      {
        value: '0',
        kind: 'byPlatform',
        platforms: [
          { platform: 'emery', files: ['ridge/e.png'] },
          { platform: 'gabbro', files: ['ridge/g1.png', 'ridge/g2.png'] },
        ],
      },
    ]);
  });

  /** An empty platform map names no pictures, so it stops rather than shipping a blank row. */
  test('refuses an empty platform map', () => {
    const result = () => readManifest(oneMap({ 0: `${KEY}/a.png`, 1: {} }), 'f.json');

    expect(result).toThrow(ToolError);
  });

  /** A typo inside a map has to say which map and key it is in, or the author hunts through every map's "0". */
  test('names the map in a refusal from inside it', () => {
    const result = () => readManifest(oneMap({ 0: { emry: `${KEY}/e.png` } }), 'f.json');

    expect(result).toThrow(/"0" under "0" in map "scene-palette" names an unknown platform "emry"/);
  });

  /** A map's name becomes a file name and an import, so a capital, an underscore, or a slash would write somewhere the face does not look. */
  test.each(['Layout', 'my_layout', '../layout', '', '-layout'])('refuses the map name "%s"', (name) => {
    const result = () => readManifest(oneMap({ 0: `${KEY}/a.png` }, name), 'f.json');

    expect(result).toThrow(/has to be lowercase letters and digits/);
  });

  /** A map called picker-component writes theme-previews-picker-component.g.js, which reads as a Clay component's output. */
  test.each(['component', 'picker-component'])('refuses the map name "%s", which is component or ends in -component', (name) => {
    const result = () => readManifest(oneMap({ 0: `${KEY}/a.png` }, name), 'f.json');

    expect(result).toThrow(/is component or ends in -component, so its file would end in -component\.g\.js/);
  });
});

describe('readManifest keys and previews', () => {
  /** A map with the given previews and keys, as manifest text. */
  function shortForm(previews: unknown, keys: unknown = { 0: 'ridge' }): string {
    return JSON.stringify({ mapsByKey: { 'scene-palette': { keys, previews } } });
  }

  /** A face can list 8 palettes once for 11 scenes, so each scene's group has to get every option with its own folder in each path. */
  test('reads a group per key with its name in every path', () => {
    const manifest = { mapsByKey: { 'scene-palette': { keys: { 1: 'shore', 0: 'ridge' }, previews: { 0: { emery: `shots/${KEY}/e.png`, gabbro: [`shots/${KEY}/g.png`] }, 1: `shots/${KEY}/mono.png` } } } };

    const result = readManifest(JSON.stringify(manifest), 'f.json');

    expect(result).toEqual([
      {
        name: 'scene-palette',
        groups: [
          {
            key: '0',
            entries: [
              { value: '0', kind: 'byPlatform', platforms: [{ platform: 'emery', files: ['shots/ridge/e.png'] }, { platform: 'gabbro', files: ['shots/ridge/g.png'] }] },
              { value: '1', kind: 'flat', files: ['shots/ridge/mono.png'] },
            ],
          },
          {
            key: '1',
            entries: [
              { value: '0', kind: 'byPlatform', platforms: [{ platform: 'emery', files: ['shots/shore/e.png'] }, { platform: 'gabbro', files: ['shots/shore/g.png'] }] },
              { value: '1', kind: 'flat', files: ['shots/shore/mono.png'] },
            ],
          },
        ],
      },
    ]);
  });

  /**
   * A key with no name has nothing to swap in, and one with a space at an end would be swapped into the path
   * as it is, so every one of its pictures would point at the wrong folder.
   */
  test.each(['', ' ridge '])('refuses a key named "%s"', (name) => {
    const result = () => readManifest(shortForm({ 0: `${KEY}/a.png` }, { 0: name }), 'f.json');

    expect(result).toThrow(/key "0" in map "scene-palette" has to name a string for \{key\} in its paths, not empty and with no spaces at either end/);
  });

  /** A field beside keys and previews is a slip, such as preview for previews, that would otherwise drop every picture. */
  test('refuses a field beside keys and previews', () => {
    const result = () => readManifest('{ "mapsByKey": { "scene-palette": { "keys": { "0": "ridge" }, "preview": { "0": "{key}/a.png" } } } }', 'f.json');

    expect(result).toThrow(/holds keys and previews and nothing else, not "preview"/);
  });

  /** previews with keys misspelt would otherwise read as a group per option, and the picker would find no shots under any scene. */
  test.each(['key', 'Keys'])('refuses previews beside "%s" rather than keys, saying keys is missing', (field) => {
    const result = () => readManifest(JSON.stringify({ mapsByKey: { 'scene-palette': { [field]: { 0: 'ridge' }, previews: { 0: `${KEY}/a.png` } } } }), 'f.json');

    expect(result).toThrow(/the map "scene-palette" has no keys/);
  });

  /** Keys with no options under them write an asset where no scene shows a picture. */
  test('refuses keys without previews', () => {
    const result = () => readManifest('{ "mapsByKey": { "scene-palette": { "keys": { "0": "ridge" } } } }', 'f.json');

    expect(result).toThrow(/needs previews/);
  });

  /** An empty keys block nests the options under nothing, so the picker would never draw a picture. */
  test('refuses an empty keys block', () => {
    const result = () => readManifest(shortForm({ 0: `${KEY}/a.png` }, {}), 'f.json');

    expect(result).toThrow(/keys in map "scene-palette" has to be an object naming at least one value/);
  });

  /** Paths with no token give every scene the same pictures, which is never what a map listed once means. */
  test('refuses previews whose paths never hold the token', () => {
    const result = () => readManifest(shortForm({ 0: 'shots/ridge/a.png' }), 'f.json');

    expect(result).toThrow(/no path in map "scene-palette" holds \{key\}, so every key would get the same pictures/);
  });

  /** A token spelt with a capital or spaces is read as a folder name, so every scene would look in a folder that is not there. */
  test.each(['{Key}', '{ key }'])('refuses the near miss %s', (token) => {
    const result = () => readManifest(shortForm({ 0: `${KEY}/a.png`, 1: `${token}/b.png` }), 'f.json');

    expect(result).toThrow(`holds ${token}, which is not {key}`);
  });

});

describe('buildKeyedSource', () => {
  /**
   * A picker with previewsByKey reads the other control's value first and its own second, so the asset has to
   * nest in that order. A platform-keyed value writes a map of lists, which is the shape it reads per watch.
   */
  test('writes a block per value of the other control, each holding its own values', () => {
    const result = buildKeyedSource([
      { key: '1', previews: [{ value: '0', dataUrls: ['data:image/png;base64,AA'] }] },
      { key: '2', previews: [{ value: '0', byPlatform: [{ platform: 'emery', dataUrls: ['data:image/png;base64,BB'] }, { platform: 'gabbro', dataUrls: ['data:image/png;base64,CC', 'data:image/png;base64,DD'] }] }] },
    ]);

    expect(result).toBe(
      '// generated by the thumbnails plugin\n' +
      '// do not edit by hand: run `paf gen <face> theme-previews` after changing the pictures\n' +
      'module.exports = {\n' +
      '  "1": {\n' +
      '    "0": ["data:image/png;base64,AA"],\n' +
      '  },\n' +
      '  "2": {\n' +
      '    "0": { "emery": ["data:image/png;base64,BB"], "gabbro": ["data:image/png;base64,CC", "data:image/png;base64,DD"] },\n' +
      '  },\n' +
      '};\n');
  });
});

describe('build', () => {
  beforeEach(() => {
    openFaceWorkspace('previews-');
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Each map lands in its own file that a face imports straight into its picker, so a map written into another's file hands one picker the other's shots. */
  test('writes each map to its own file, keyed by the other control and then the option', () => {
    const pictures = ['shots/ridge/a.png', 'shots/ridge/b.png', 'shots/shore/a.png', 'shots/shore/b.png'];

    writeFace('my-face', { mapsByKey: { 'scene-palette': { keys: { 0: 'ridge', 1: 'shore' }, previews: { 0: 'shots/{key}/a.png', 1: 'shots/{key}/b.png' } } } }, pictures);

    build('my-face');

    expect(fs.readdirSync(path.dirname(outFile('my-face', 'scene-palette')))).toEqual(['theme-previews-scene-palette.g.js']);
    expect(requireAsset(outFile('my-face', 'scene-palette'))).toEqual({ 0: { 0: [pictureUrl(0)], 1: [pictureUrl(1)] }, 1: { 0: [pictureUrl(2)], 1: [pictureUrl(3)] } });
  });

  /** A scene missing one shot has to say which scene's folder is short, so the message names the option, the key, and the path with the name in it. */
  test('names the option, the key, and the filled-in path for a missing picture', () => {
    writeFace('my-face', { mapsByKey: { 'scene-palette': { keys: { 0: 'ridge', 1: 'shore' }, previews: { 0: 'shots/{key}/a.png' } } } }, ['shots/ridge/a.png']);

    const result = () => build('my-face');

    expect(result).toThrow('"0" under "1" in map "scene-palette": shots/shore/a.png is missing');
  });

  /** A missing picture has to stop the run before any file is written, or a good committed asset is replaced on the way to failing. */
  test('writes nothing when a map names a missing picture', () => {
    writeFace('my-face', { mapsByKey: { layout: { keys: { 0: 'ridge' }, previews: { 0: '{key}/gone.png' } } } }, []);

    const result = () => build('my-face');

    expect(result).toThrow(/"0" under "0" in map "layout": ridge\/gone\.png is missing/);
    expect(fs.existsSync(outFile('my-face', 'layout'))).toBe(false);
  });
});
