/**
 * Builds a face's own settings page into its phone code, and the loader page that opens it.
 *
 * A face that names `settingsPage` in its appinfo brings its own app in place of the Clay page. The
 * Pebble app opens config.html from the pbw, so that file is a small loader with no face code in it,
 * built from own-page-loader.ts. The app itself rides in the phone code, where the settings host hands
 * it to the loader over the settings page bridge one chunk at a time. Keeping it out of config.html
 * means the page never sits in the pbw twice and the loader stays the same for every face.
 *
 * The app is bundled with esbuild into one script for the web view. Any CSS it imports, plain or from
 * a plugin such as a sass compiler, comes out of esbuild as a second file, and goes into the script as a
 * style tag added to the head before the app's own code runs. The bundle is gzipped, put in base64, and
 * split into OWN_PAGE_CHUNK sized chunks. Each picture the page asks for by name is put in base64 and
 * split the same way, without the gzip, since a PNG is already compressed.
 *
 * The chunks go into the phone code as the emitted ts/own-page/index.js, written over tsc's null stub
 * the way build-pkjs.ts writes app-name/index.js, so the face never imports anything of its own for it.
 */

import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';
import { CONFIG_PAGE } from '../manifest/build-manifests.ts';
import type { PageAsset, SettingsPage } from '../manifest/build-manifests.ts';
import { writeIfChanged } from '../shared/files.ts';
import { UNIT_NODE_MODULES } from '../shared/paths.ts';
import { ToolError } from '../shared/tool-error.ts';
import type { OwnPageChunks } from '../../ts/own-page/index.ts';

/** The most a face's own page can be once gzipped. The bridge has no limit, but the phone code carries all of it. */
export const SETTINGS_PAGE_MAX = 256 * 1024;

/** How many base64 characters each chunk holds, which is what one bridge reply carries. */
export const OWN_PAGE_CHUNK = 48 * 1024;

const requireHere = createRequire(import.meta.url);

/** The loader's source, beside this file, which the bundle starts from. */
const LOADER_SOURCE = path.join(import.meta.dirname, 'own-page-loader.ts');

/** The marker in the page template the bundled loader goes in place of. */
const SCRIPT_MARK = '/*LOADER*/';

/**
 * The page the Pebble app opens. The app draws into #app, which says it is loading until the loader
 * writes into it.
 */
const LOADER_TEMPLATE = [
  '<!doctype html>',
  '<html lang="en">',
  '<head>',
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<title>Settings</title>',
  '</head>',
  '<body>',
  '<div id="app" role="status">Loading settings</div>',
  `<script>${SCRIPT_MARK}</script>`,
  '</body>',
  '</html>',
  '',
].join('\n');

/**
 * fflate's licence, read from the installed package, as the comment the loader script opens with.
 *
 * Its MIT licence asks for the copyright and permission notice to travel with the code, and fflate's
 * own files carry no licence comment for esbuild to keep, so the whole licence goes in front. Reading
 * it from the package keeps it the one for the version bundled.
 */
function fflateNotice(): string {
  const licence = path.join(path.dirname(requireHere.resolve('fflate/package.json')), 'LICENSE');

  if (!fs.existsSync(licence)) {
    throw new ToolError(`fflate's LICENSE is missing from ${path.dirname(licence)}, so the settings page loader would ship its code without its licence. Run npm install`);
  }

  const text = fs.readFileSync(licence, 'utf8').trim().replace(/\*\//g, '* /');

  return `/*! fflate, the inflate the loader falls back on, from https://github.com/101arrowz/fflate\n\n${text}\n*/`;
}

/** A face's own page, built and split, with the sizes the build reports. */
export interface OwnPageBuild {
  /** The chunks the phone code carries. */
  chunks: OwnPageChunks;
  /** The page's app once gzipped, in bytes. */
  gzipped: number;
  /** The pictures' total size, in bytes, before base64. */
  assetBytes: number;
  /** The loader page, config.html. */
  loader: string;
}

/** What the build line says about a face's own page. */
export interface OwnPageReport {
  /** The page's app once gzipped, in bytes. */
  gzipped: number;
  /** How many chunks the app splits into. */
  pageChunks: number;
  /** How many pictures the page can ask for. */
  assetCount: number;
  /** The pictures' total size, in bytes, before base64. */
  assetBytes: number;
  /** What the emitted own-page/index.js adds to the phone code, in bytes. */
  phoneBytes: number;
}

/**
 * Turns esbuild's failure into the lines of its messages, so a refusal says what esbuild said rather
 * than only that it stopped.
 */
function esbuildMessage(error: unknown): string {
  const failure = error as { errors?: esbuild.Message[] };

  if (Array.isArray(failure.errors) && failure.errors.length > 0) {
    // one mistake, such as a missing JSX import source, can fail every file, so only the first few are named
    const named = failure.errors.slice(0, 3).map((message) => (message.location ? `${message.location.file}:${message.location.line}: ${message.text}` : message.text));
    const more = failure.errors.length > named.length ? `, and ${failure.errors.length - named.length} more` : '';

    return named.join('. ') + more;
  }

  return error instanceof Error ? error.message : String(error);
}

/**
 * A value as JavaScript source, through JSON, with the two line separators JSON leaves bare escaped,
 * since an older engine reads either one as the end of the line.
 */
function scriptLiteral(value: unknown): string {
  return JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/**
 * Puts a bundle's CSS into its script, as a style tag the script adds to the head before its own code.
 *
 * @param js The bundle's script.
 * @param css The CSS esbuild gathered from everything the bundle imports, or empty for none.
 * @return The script, with the style tag first when there is any CSS.
 */
export function injectCss(js: string, css: string): string {
  if (!css.trim()) {
    return js;
  }

  const style = `(function(){var s=document.createElement("style");s.textContent=${scriptLiteral(css)};document.head.appendChild(s)})();`;

  return style + '\n' + js;
}

/**
 * The esbuild plugins a face's page bundle uses, from the module settingsPage.plugins names.
 *
 * @param file The module, or null when the face names none.
 * @param face The face, which a refusal names.
 * @return The plugins, empty for a face that names none.
 */
export async function loadPagePlugins(file: string | null, face: string): Promise<esbuild.Plugin[]> {
  if (file === null) {
    return [];
  }

  let loaded: { default?: unknown };

  try {
    loaded = await import(pathToFileURL(file).href);
  } catch (error) {
    throw new ToolError(`${face}'s settingsPage.plugins module ${file} did not load. ${error instanceof Error ? error.message : String(error)}`);
  }

  const plugins = loaded.default;

  if (!Array.isArray(plugins) || plugins.some((plugin) => !plugin || typeof plugin.name !== 'string' || typeof plugin.setup !== 'function')) {
    throw new ToolError(`${face}'s settingsPage.plugins module ${file} has to export a list of esbuild plugins as its default, as in export default [sassPlugin]`);
  }

  return plugins as esbuild.Plugin[];
}

/**
 * Bundles a face's own page into one script for the web view, with its CSS inside it.
 *
 * The app is an IIFE for ES2017, minified, with JSX in the automatic runtime. The JSX import source
 * comes from the tsconfig settingsPage names, or else from the tsconfig nearest the entry, as esbuild
 * finds it.
 *
 * A package is looked for from the importing file's folder up, as node does, and then in the unit's
 * node_modules. A lib's face can sit outside the lib with no node_modules above it, and its page still
 * imports Preact, if only through its JSX.
 *
 * @param page The face's own page, from readSettingsPage.
 * @param face The face, which a refusal names.
 * @param nodePaths The folders a package is looked for in last, the unit's node_modules unless a spec passes its own.
 * @return The script.
 */
export async function bundleOwnPage(page: SettingsPage, face: string, nodePaths: string[] = [UNIT_NODE_MODULES]): Promise<string> {
  const plugins = await loadPagePlugins(page.plugins, face);
  let result: esbuild.BuildResult<{ write: false }>;

  try {
    result = await esbuild.build({
      entryPoints: { app: page.entry },
      // the output files are only named, never written, but esbuild needs a folder to name the CSS beside
      // the script. one outside the face keeps a source file such as app.css from reading as its output
      outdir: path.join(os.tmpdir(), 'paf-own-page'),
      write: false,
      bundle: true,
      minify: true,
      format: 'iife',
      target: 'es2017',
      platform: 'browser',
      jsx: 'automatic',
      define: { 'process.env.NODE_ENV': '"production"' },
      logLevel: 'silent',
      nodePaths,
      ...(page.tsconfig ? { tsconfig: page.tsconfig } : {}),
      plugins,
    });
  } catch (error) {
    throw new ToolError(`${face}'s own settings page did not bundle. ${esbuildMessage(error)}`);
  }

  const js = result.outputFiles.find((file) => file.path.endsWith('.js'));
  const css = result.outputFiles.filter((file) => file.path.endsWith('.css')).map((file) => file.text).join('\n');

  if (!js) {
    throw new ToolError(`${face}'s own settings page bundled to no script. Check settingsPage.entry`);
  }

  return injectCss(js.text, css);
}

/**
 * Refuses a page past SETTINGS_PAGE_MAX once gzipped, naming its size.
 *
 * @param gzipped The page's size once gzipped, in bytes.
 * @param face The face, which the refusal names.
 */
export function checkPageSize(gzipped: number, face: string): void {
  if (gzipped > SETTINGS_PAGE_MAX) {
    throw new ToolError(`${face}'s own settings page is ${kilobytes(gzipped)} gzipped, past the ${kilobytes(SETTINGS_PAGE_MAX)} the phone code carries. Move pictures out of the app into settingsPage.assets, or trim what it bundles`);
  }
}

/**
 * Splits text into chunks of at most a given length, in order.
 *
 * @param text The text, normally base64.
 * @param size The longest a chunk can be.
 * @return The chunks, one empty chunk for empty text, so the loader always has a first chunk to ask for.
 */
export function splitChunks(text: string, size: number = OWN_PAGE_CHUNK): string[] {
  const chunks: string[] = [];

  for (let start = 0; start < text.length; start += size) {
    chunks.push(text.slice(start, start + size));
  }

  return chunks.length > 0 ? chunks : [''];
}

/**
 * Gzips a page's script, puts it in base64, and splits it, after checking its size.
 *
 * @param script The bundled script.
 * @param face The face, which a refusal names.
 * @return The chunks, and the size once gzipped.
 */
export function packPage(script: string, face: string): { chunks: string[]; gzipped: number } {
  const zipped = gzipSync(Buffer.from(script, 'utf8'), { level: 9 });

  checkPageSize(zipped.length, face);
  return { chunks: splitChunks(zipped.toString('base64')), gzipped: zipped.length };
}

/**
 * Every picture the page can ask for, by the name it asks with.
 *
 * A folder with a prefix serves each file as `<prefix>/<file>`, one without serves the bare file name,
 * and a single file is served under its own key. Only files straight inside each folder count, not
 * those in a folder below it, and a hidden file such as .DS_Store is left out. Two sources that would
 * serve the same name are refused, since the page could only ever get one of them.
 *
 * @param sources The asset folders and files, from readSettingsPage.
 * @param face The face, which a refusal names.
 * @return Each name with its file's absolute path, sorted by name.
 */
export function pageAssetFiles(sources: PageAsset[], face: string): Record<string, string> {
  const files: Record<string, string> = {};
  const add = (name: string, file: string): void => {
    if (files[name] !== undefined) {
      throw new ToolError(`${face}'s settingsPage.assets serves ${name} twice, so the page could only get one. Give the folders different prefixes, or the file another name`);
    }

    files[name] = file;
  };

  for (const source of sources) {
    if (!source.folder) {
      add(source.name as string, source.path);
      continue;
    }

    for (const entry of fs.readdirSync(source.path, { withFileTypes: true })) {
      if (entry.isFile() && !entry.name.startsWith('.')) {
        add(source.name === null ? entry.name : `${source.name}/${entry.name}`, path.join(source.path, entry.name));
      }
    }
  }

  return Object.fromEntries(Object.entries(files).sort(([one], [two]) => (one < two ? -1 : one > two ? 1 : 0)));
}

/**
 * Puts each picture in base64 and splits it into chunks, one file at a time.
 *
 * @param files Each name with its file's path, from pageAssetFiles.
 * @return Each name's chunks, and the pictures' total size before base64.
 */
export function packAssets(files: Record<string, string>): { assets: Record<string, string[]>; bytes: number } {
  const assets: Record<string, string[]> = {};
  let bytes = 0;

  for (const [name, file] of Object.entries(files)) {
    const data = fs.readFileSync(file);

    bytes += data.length;
    assets[name] = splitChunks(data.toString('base64'));
  }

  return { assets, bytes };
}

/**
 * The own-page/index.js a face builds with, holding its page's chunks.
 *
 * It reads the same as tsc's output for index.ts, so the settings host's import of it works unchanged.
 * A face on Clay keeps tsc's own copy, which sets ownPage to null.
 *
 * @param chunks The page's chunks and its pictures' chunks.
 * @return The file's text.
 */
export function ownPageSource(chunks: OwnPageChunks): string {
  // base64 is plain ASCII, so a picture's file name is the only text that could hold a line separator
  return [
    "'use strict';",
    "Object.defineProperty(exports, '__esModule', { value: true });",
    `exports.ownPage = ${scriptLiteral(chunks)};`,
  ].join('\n') + '\n';
}

/** The loader's script once bundled, kept for the rest of the run, since it is the same for every face. */
let loaderScript: string | null = null;

/**
 * Bundles the loader into the script config.html carries.
 *
 * @return The script, opening with fflate's licence.
 */
export async function bundleLoader(): Promise<string> {
  if (loaderScript !== null) {
    return loaderScript;
  }

  let result: esbuild.BuildResult<{ write: false }>;

  try {
    result = await esbuild.build({
      stdin: {
        contents: `import { startLoader } from ${JSON.stringify('./' + path.basename(LOADER_SOURCE))};\nstartLoader(window);\n`,
        resolveDir: path.dirname(LOADER_SOURCE),
        sourcefile: 'own-page-loader-entry.ts',
        loader: 'ts',
      },
      write: false,
      bundle: true,
      minify: true,
      format: 'iife',
      target: 'es2017',
      platform: 'browser',
      legalComments: 'none',
      banner: { js: fflateNotice() },
      logLevel: 'silent',
    });
  } catch (error) {
    throw new ToolError(`the settings page loader did not bundle. ${esbuildMessage(error)}`);
  }

  loaderScript = result.outputFiles[0].text;
  return loaderScript;
}

/**
 * The loader page, config.html, with the bundled loader as its inline script.
 *
 * @param script The bundled loader, from bundleLoader.
 * @return The page's HTML.
 */
export function renderLoader(script: string): string {
  // a closing script tag inside the code would end the inline script early. the same text with the
  // slash escaped reads the same inside a string or a regular expression, which is the only place it can be
  const safe = script.replace(/<\/(script)/gi, '<\\/$1').trim();

  return LOADER_TEMPLATE.replace(SCRIPT_MARK, () => safe);
}

/**
 * Builds a face's own page: the app bundled and split, its pictures split, and the loader page.
 *
 * @param page The face's own page, from readSettingsPage.
 * @param face The face, which a refusal names.
 * @return The chunks, the sizes, and the loader page.
 */
export async function buildOwnPage(page: SettingsPage, face: string): Promise<OwnPageBuild> {
  const packed = packPage(await bundleOwnPage(page, face), face);
  const { assets, bytes } = packAssets(pageAssetFiles(page.assets, face));

  return { chunks: { page: packed.chunks, assets }, gzipped: packed.gzipped, assetBytes: bytes, loader: renderLoader(await bundleLoader()) };
}

/**
 * Writes the emitted own-page/index.js again with a face's page, or leaves tsc's null one for a face on Clay.
 *
 * @param dir The emitted own-page folder, from FacePaths.
 * @param built The face's own page, or null for a face on Clay.
 * @return What the build line says about it, or null for a face on Clay.
 */
export function writeOwnPageEntry(dir: string, built: OwnPageBuild | null): OwnPageReport | null {
  if (built === null) {
    return null;
  }

  const source = ownPageSource(built.chunks);

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.js'), source);

  return {
    gzipped: built.gzipped,
    pageChunks: built.chunks.page.length,
    assetCount: Object.keys(built.chunks.assets).length,
    assetBytes: built.assetBytes,
    phoneBytes: Buffer.byteLength(source),
  };
}

/**
 * Writes config.html into a sandbox for a face with its own page, or takes away one an earlier build
 * left for a face that has gone back to Clay.
 *
 * The SDK carries the file into the pbw because the manifest names it in configPage. A file left behind
 * with nothing naming it would do no harm, but it would read as if the face still had its own page.
 *
 * @param sandbox The target's sandbox.
 * @param built The face's own page, or null for a face on Clay.
 */
export function writeLoaderPage(sandbox: string, built: OwnPageBuild | null): void {
  const file = path.join(sandbox, CONFIG_PAGE);

  if (built === null) {
    fs.rmSync(file, { force: true });
    return;
  }

  fs.mkdirSync(sandbox, { recursive: true });
  writeIfChanged(file, built.loader);
}

/** A size in KB with one decimal, the way the build line shows it. */
function kilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * The line that says what the build made of a face's own page.
 *
 * @param face The face.
 * @param report What writeOwnPageEntry returned.
 * @return The line, naming the page's gzipped size and chunks, the pictures, and what the phone code carries for them.
 */
export function describeOwnPage(face: string, report: OwnPageReport): string {
  const chunks = report.pageChunks === 1 ? '1 chunk' : `${report.pageChunks} chunks`;
  const pictures = report.assetCount === 1 ? '1 picture' : `${report.assetCount} pictures`;

  return `built ${face}'s own settings page, ${kilobytes(report.gzipped)} gzipped in ${chunks}, with ${pictures} (${kilobytes(report.assetBytes)}), adding ${kilobytes(report.phoneBytes)} to the phone code and ${CONFIG_PAGE} to each sandbox`;
}
