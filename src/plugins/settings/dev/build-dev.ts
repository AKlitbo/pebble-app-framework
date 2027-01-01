#!/usr/bin/env node
/**
 * Builds a face's settings app as a page to click through in a browser, on the browser host with the made
 * up phone in fixture.ts.
 *
 *   paf tool <face> settings-dev [--out <folder>] [--watch]
 *
 * The face's src/settings-app/app.ts exports its app as `app`, a SettingsEntry, and the page the dev page opens
 * on is the default export of its src/pkjs/config.ts. It writes index.html, app.js, app.css, and the face's
 * pictures into the folder, by default the unit's targets/settings-dev/<face>/, and reports each file's size
 * and gzipped size. The pictures are the ones the
 * face's settingsPage.assets names, under the names the phone serves them by, so Chrome asks for what the phone
 * would. Serve the folder with any static server and open index.html. --watch rebuilds on every change, and
 * stops once the tool's own code changes, since the plugins it loaded at the start would build against new files.
 *
 * It runs in WSL with the rest of the unit's tools, since esbuild's binary there is the Linux one.
 */
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { context } from 'esbuild';
import type { Plugin } from 'esbuild';
import { faceDir } from '../../../tools/shared/faces.ts';
import { WORKSPACE } from '../../../tools/shared/paths.ts';
import { isMainScript } from '../../../tools/shared/entry.ts';
import { readDefines, readSettingsPage } from '../../../tools/manifest/build-manifests.ts';
import type { Appinfo, SettingsPage } from '../../../tools/manifest/build-manifests.ts';
import { readProviders } from '../../../tools/manifest/providers.ts';
import { bundledProviders } from '../../../tools/pkjs/build-pkjs.ts';
import { loadPagePlugins, pageAssetFiles } from '../../../tools/pkjs/own-page.ts';
import { sassPlugin } from '../page-plugins.ts';
import { CATALOGUE_FILE } from './site-files.ts';

/** The face's providers lists as the phone build writes them into its bundle, which the dev page narrows its page to. */
function writtenProviders(face: string): ReturnType<typeof bundledProviders> {
  const appinfo = JSON.parse(fs.readFileSync(path.join(faceDir(face), 'pebble.appinfo.json'), 'utf8')) as Appinfo;

  return bundledProviders(readProviders(appinfo, face, readDefines(appinfo, face)));
}

/**
 * Points the dev entry's `face:setup` at the face's settings app, `face:config` at its settings page, and
 * `face:providers` at its providers lists.
 */
function facePlugin(face: string): Plugin {
  const dir = faceDir(face);

  return {
    name: 'face',
    setup(build) {
      build.onResolve({ filter: /^face:setup$/ }, () => ({ path: path.join(dir, 'src', 'settings-app', 'app.ts') }));
      build.onResolve({ filter: /^face:config$/ }, () => ({ path: path.join(dir, 'src', 'pkjs', 'config.ts') }));
      build.onResolve({ filter: /^face:providers$/ }, () => ({ path: 'providers', namespace: 'face' }));
      // read again on each build, and the appinfo is watched, so --watch picks up an appinfo edit
      build.onLoad({ filter: /.*/, namespace: 'face' }, () => ({ contents: JSON.stringify(writtenProviders(face)), loader: 'json', watchFiles: [path.join(dir, 'pebble.appinfo.json')] }));
    },
  };
}

/**
 * The page around the app. Its links carry the build's time, so a plain reload fetches the new app rather
 * than one the browser kept from an earlier build.
 */
function pageHtml(title: string): string {
  const version = Date.now().toString(36);

  return [
    '<!DOCTYPE html>',
    '<html lang="en-CA">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${title}</title>`,
    `<link rel="stylesheet" href="app.css?v=${version}">`,
    '</head>',
    '<body>',
    '<div id="app"></div>',
    `<script src="app.js?v=${version}"></script>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

/** Each file's size, and gzipped, for the report. */
function sizes(out: string): string[] {
  return ['app.js', 'app.css', 'index.html'].map((file) => {
    const bytes = fs.readFileSync(path.join(out, file));

    return `${file}: ${(bytes.length / 1024).toFixed(1)} KB, ${(gzipSync(bytes).length / 1024).toFixed(1)} KB gzipped`;
  });
}

/**
 * The face's appinfo, with the fields the page and site builds read.
 *
 * @param face The face.
 * @return Its appinfo.
 */
export function readAppinfo(face: string): { displayName: string; version: string; targetPlatforms: string[]; settingsPage?: unknown } {
  return JSON.parse(fs.readFileSync(path.join(faceDir(face), 'pebble.appinfo.json'), 'utf8'));
}

/** Copies every picture the face's settingsPage.assets serves into the folder, each under the name the page asks for. */
function copyPictures(face: string, page: SettingsPage | null, out: string): void {
  for (const [name, file] of Object.entries(pageAssetFiles(page ? page.assets : [], face))) {
    fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true });
    fs.copyFileSync(file, path.join(out, name));
  }
}

/**
 * Stops a watcher once the tool's own code changes under it, as when paf points the unit at another framework.
 * esbuild rebuilds the page from the new files, but the plugins that resolve the face's modules are the ones
 * this process loaded, so a rebuild against newer files can fail to resolve a module the old plugins never knew.
 * Starting again loads the new ones.
 *
 * @param files The tool's own files and the page plugins it loaded.
 * @param stop Closes the watcher.
 */
function stopOnToolChange(files: string[], stop: () => Promise<void>): void {
  // a face that names the plugin's own page plugins lists the same file twice
  const watched = [...new Set(files.map((file) => path.resolve(file)))].filter((file) => fs.existsSync(file));
  let stopping = false;

  const changed = (file: string) => {
    if (stopping) {
      return;
    }

    stopping = true;
    console.log(`settings-dev's own ${path.basename(file)} changed, so the watcher stops. Start it again to build with the new code.`);
    watched.forEach((each) => fs.unwatchFile(each));
    stop().then(() => process.exit(1));
  };

  watched.forEach((file) => fs.watchFile(file, { interval: 1000 }, (now, before) => {
    if (now.mtimeMs !== before.mtimeMs) {
      changed(file);
    }
  }));
}

/** What a build of the page can change. */
export interface BuildOptions {
  /** Whether to keep rebuilding on every change. */
  watch?: boolean;
  /** The app's entry, by default the dev page with its watch log. */
  entry?: string;
}

/**
 * Builds the page once, or keeps building it while --watch is on.
 *
 * @param face The face.
 * @param out The folder to write into.
 * @param options Whether to keep rebuilding, and the entry to build from.
 */
export async function buildDev(face: string, out: string, options: BuildOptions = {}): Promise<void> {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), pageHtml(readAppinfo(face).displayName + ' Settings'));
  const page = readSettingsPage(readAppinfo(face), face, faceDir(face));

  copyPictures(face, page, out);

  // the dev page's ?site reads the sample store list beside it. the site build puts its list at the site's root
  if (!options.entry) {
    fs.copyFileSync(path.join(import.meta.dirname, 'plugin-catalogue.sample.json'), path.join(out, CATALOGUE_FILE));
  }

  const built = await context({
    entryPoints: { app: options.entry ?? path.join(import.meta.dirname, 'dev-entry.tsx') },
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2019',
    jsx: 'automatic',
    jsxImportSource: 'preact',
    outdir: out,
    logLevel: 'warning',
    loader: { '.png': 'empty', '.json': 'json' },
    // the face's own esbuild plugins, as the phone build loads them, so the page builds here as it does for the phone
    plugins: [...(page && page.plugins ? await loadPagePlugins(page.plugins, face) : [sassPlugin]), facePlugin(face)],
  });

  await built.rebuild();
  console.log(`built ${face}'s settings into ${out}`);
  sizes(out).forEach((line) => console.log('  ' + line));

  if (options.watch) {
    await built.watch();
    stopOnToolChange([path.join(import.meta.dirname, 'build-dev.ts'), path.join(import.meta.dirname, '..', 'page-plugins.ts'), ...(page && page.plugins ? [page.plugins] : [])], () => built.dispose());
    console.log('watching for changes');
  } else {
    await built.dispose();
  }
}

if (isMainScript(import.meta)) {
  const args = process.argv.slice(2);
  const face = args.find((arg) => !arg.startsWith('--') && args[args.indexOf(arg) - 1] !== '--out');
  const outAt = args.indexOf('--out');

  if (!face) {
    throw new Error('usage: paf tool <face> settings-dev [--out <folder>] [--watch]');
  }

  const out = outAt >= 0 ? path.resolve(args[outAt + 1]) : path.join(WORKSPACE, 'targets', 'settings-dev', face);

  buildDev(face, out, { watch: args.includes('--watch') });
}
