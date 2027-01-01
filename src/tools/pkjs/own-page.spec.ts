/**
 * Specs for the build step of a face's own settings page.
 *
 * The page's app rides in the phone code as gzipped base64 chunks, and the loader in config.html joins
 * and unzips them in the web view. Nothing but these specs checks that the two sides agree, so the round
 * trip runs the build's packing against the loader's own decoding. The rest pin what a wearer would
 * meet if it broke: a page too big for the phone code, pictures the page asks for under the wrong name,
 * a manifest that never names config.html, a loader that carries face code, CSS left out of the script,
 * and an emitted entry the phone cannot load.
 *
 * They run against the small face under fixtures/own-page, which imports plain CSS and CSS a plugin
 * hands back, and serves pictures from two folders.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { buildManifest, readSettingsPage } from '../manifest/build-manifests';
import type { SettingsPage } from '../manifest/build-manifests';
import { NO_BRIDGE, decodeBase64, gunzipText, startLoader } from './own-page-loader';
import type { BridgeMessage } from './own-page-loader';
import { OWN_PAGE_CHUNK, SETTINGS_PAGE_MAX, buildOwnPage, bundleOwnPage, checkPageSize, packPage, pageAssetFiles, writeOwnPageEntry } from './own-page';

const FACE_DIR = path.join(import.meta.dirname, 'fixtures', 'own-page');

/** The fixture face's own page, read from its appinfo the way the build reads it. */
function fixturePage(): SettingsPage {
  const appinfo = JSON.parse(fs.readFileSync(path.join(FACE_DIR, 'pebble.appinfo.json'), 'utf8'));

  return readSettingsPage(appinfo, 'own-page', FACE_DIR) as SettingsPage;
}

/** Text that gzip cannot shrink much, so its chunks run past one, made the same way every run. */
function noisyText(length: number): string {
  let seed = 7;
  let text = '';

  while (text.length < length) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    // the low bits of this kind of generator repeat quickly, so the high ones pick the character
    text += String.fromCharCode(33 + ((seed >>> 16) % 90));
  }

  return text;
}

describe('checkPageSize', () => {
  /** The phone code carries the whole page, so one past the limit has to stop the build and say how big it is. */
  test('refuses a page one byte past the limit, naming its size', () => {
    const call = () => checkPageSize(SETTINGS_PAGE_MAX + 1, 'my-face');

    expect(call).toThrow('my-face\'s own settings page is 256.0 KB gzipped, past the 256.0 KB');
  });
});

describe('the chunks', () => {
  /**
   * The build gzips, puts in base64, and splits, and the loader joins, decodes, and unzips. A chunk cut
   * in the wrong place or a byte lost on either side leaves the wearer on "Settings could not open".
   */
  test.each([
    ['DecompressionStream', globalThis.DecompressionStream],
    ['the inflate fallback', undefined],
  ])('come back to the same script through the loader with %s', async (_name, Stream) => {
    const script = noisyText(OWN_PAGE_CHUNK * 2);
    const { chunks } = packPage(script, 'my-face');

    const result = await gunzipText(decodeBase64(chunks.join('')), Stream);

    expect([result === script, chunks.length > 1, chunks.every((chunk) => chunk.length <= OWN_PAGE_CHUNK)]).toEqual([true, true, true]);
  });
});

describe('pageAssetFiles', () => {
  /**
   * The page asks for a picture by the name it is served under, so a prefix has to lead it, a bare
   * folder has to serve the file name alone, a single file has to go by its key, and a hidden file or a
   * folder below never gets served.
   */
  test.each([
    ['a map of prefixes', { thumbs: 'resources/thumbs', round: 'resources/round' }, ['round/clock.svg', 'thumbs/clock.svg']],
    ['a single folder', 'resources/thumbs', ['clock.svg']],
    ['a single file by its key', { 'face.svg': 'resources/round/clock.svg' }, ['face.svg']],
  ])('serves %s under the names the page asks with', (_name, assets, names) => {
    const page = readSettingsPage({ settingsPage: { entry: 'src/settings-app/page.ts', assets } }, 'own-page', FACE_DIR) as SettingsPage;

    const result = Object.keys(pageAssetFiles(page.assets, 'own-page'));

    expect(result).toEqual(names);
  });
});

describe('the manifest', () => {
  const ROOT_PKG = { author: 'Someone', version: '1.0.0' };
  const TARGET = { name: 'my-face', watchface: true };
  const CONFIG = { displayName: 'My Face', uuid: 'abc', targetPlatforms: ['emery'], messageKeys: [], resources: { media: [] } };

  /** Without configPage the Pebble app fires showConfiguration rather than opening the loader, and the page never opens. */
  test.each([
    ['names config.html for a face with its own page', { settingsPage: { entry: 'src/settings-app/page.ts' } }, 'config.html'],
    ['names none for a face on Clay', {}, undefined],
  ])('%s', (_name, extra, configPage) => {
    const manifest = buildManifest({ ...CONFIG, ...extra }, ROOT_PKG, TARGET);

    const result = (manifest.pebble as { configPage?: string }).configPage;

    expect(result).toBe(configPage);
  });
});

describe('bundleOwnPage', () => {
  /** CSS esbuild leaves in a second file would never reach the web view, so the page would open unstyled. */
  test('puts plain CSS and CSS a plugin hands back into the script ahead of the app', async () => {
    const script = await bundleOwnPage(fixturePage(), 'own-page');

    const result = [script.indexOf('.fixture-plain') !== -1, script.indexOf('.fixture-plugin') !== -1, script.indexOf('document.head.appendChild') < script.indexOf('fixture page')];

    expect(result).toEqual([true, true, true]);
  });

  /** esbuild names its outputs app.js and app.css, and with them beside the entry it refuses to write over a source file of that name. */
  test('bundles an entry that sits beside an app.css of its own', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-page-app-'));

    fs.writeFileSync(path.join(dir, 'app.css'), '.beside { color: red; }');
    fs.writeFileSync(path.join(dir, 'app.ts'), "import './app.css';\nconsole.log('beside');\n");

    const script = await bundleOwnPage({ entry: path.join(dir, 'app.ts'), assets: [], plugins: null, tsconfig: null }, 'own-page');

    const result = script.indexOf('.beside') !== -1;

    fs.rmSync(dir, { recursive: true, force: true });
    expect(result).toBe(true);
  });

  /**
   * A lib's face can sit outside the lib, with no node_modules above it, so a package its page imports,
   * Preact through its JSX if nothing else, would not resolve and the page would not build at all.
   */
  test("finds a package the page imports in the unit's node_modules when none sits above the face", async () => {
    const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'own-page-lib-'));
    const modules = path.join(repo, 'libs', 'kit', 'node_modules');
    const face = path.join(repo, 'watchfaces', 'outside');

    fs.mkdirSync(path.join(modules, 'kit-only'), { recursive: true });
    fs.writeFileSync(path.join(modules, 'kit-only', 'package.json'), JSON.stringify({ name: 'kit-only', main: 'index.js' }));
    fs.writeFileSync(path.join(modules, 'kit-only', 'index.js'), "module.exports = 'from the unit';\n");
    fs.mkdirSync(face, { recursive: true });
    fs.writeFileSync(path.join(face, 'app.ts'), "import word from 'kit-only';\nconsole.log(word);\n");

    const script = await bundleOwnPage({ entry: path.join(face, 'app.ts'), assets: [], plugins: null, tsconfig: null }, 'outside', [modules]);

    const result = script.includes('from the unit');

    fs.rmSync(repo, { recursive: true, force: true });
    expect(result).toBe(true);
  });
});

describe('the built page', () => {
  let out: string;

  beforeEach(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), 'own-page-'));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fs.rmSync(out, { recursive: true, force: true });
  });

  /** config.html is the same for every face, so a face's own code showing up in it would ship the page twice and leak between faces. */
  test('has a loader page holding the loader script and none of the face\'s code', async () => {
    const built = await buildOwnPage(fixturePage(), 'own-page');

    const result = [built.loader.includes('<div id="app" role="status">Loading settings</div>'), built.loader.includes(NO_BRIDGE), built.loader.includes('fixture page'), built.loader.includes('/*LOADER*/')];

    expect(result).toEqual([true, true, false, false]);
  });

  /** The settings host reads ownPage off this file, so one that does not load leaves every face with its own page unable to open it. */
  test('writes an own-page entry that loads and carries the chunks', async () => {
    const built = await buildOwnPage(fixturePage(), 'own-page');
    const exports: Record<string, unknown> = {};

    writeOwnPageEntry(out, built);
    new Function('exports', fs.readFileSync(path.join(out, 'index.js'), 'utf8'))(exports);

    const result = exports.ownPage;

    expect(result).toEqual(built.chunks);
  });

  /** The whole trip a wearer takes: the loader asks the phone for each chunk, unzips the app, and runs it into #app. */
  test('opens through the loader and draws into #app', async () => {
    const built = await buildOwnPage(fixturePage(), 'own-page');
    const root = { textContent: 'Loading settings' };
    const styles: unknown[] = [];
    const fakeDocument = { getElementById: () => root, createElement: () => ({}), head: { appendChild: (style: unknown) => styles.push(style) } };
    const sendMessage = async (_target: string, message: BridgeMessage) => ({ ok: true, result: { data: built.chunks.page[(message.params as { chunk: number }).chunk], count: built.chunks.page.length } });

    vi.stubGlobal('document', fakeDocument);
    await startLoader({ document: fakeDocument as unknown as Document, Pebble: { sendMessage, readyTargets: () => ['pkjs'] }, DecompressionStream: globalThis.DecompressionStream });

    const result = [root.textContent, styles.length];

    expect(result).toEqual(['fixture page', 1]);
  });
});
