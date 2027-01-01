/**
 * Specs for which way the settings app's imports run.
 *
 * The app is browser code that a face bundles into its settings page, and paf copies into a face only the
 * framework's runtime and the plugins the face lists. One import into another plugin, the framework's node
 * tools, or a face's own code would leave the page reaching for a file the face does not have, and fail its
 * build. What is worth pinning is that every relative import in the app, specs and stylesheets included,
 * lands inside the app or in the framework's phone runtime under ts/.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

/** The app's own folder. */
const APP = import.meta.dirname;

/** The framework's phone runtime, which a face sees as paf/ts/ and the plugin as three folders up. */
const RUNTIME = path.resolve(APP, '../../../ts');

/** The plugin pages' folder, which builds on the shell. */
const PLUGINS = path.join(APP, 'plugins');

/** The plugin data layer beside the pages, which the shell's store and hosts read. */
const DATA_LAYER = ['catalogue', 'handouts', 'store-catalogue', 'store-names'];

/** Whether a file, or an import's target, is one of the data layer's. */
function inDataLayer(file: string): boolean {
  return path.dirname(file) === PLUGINS && DATA_LAYER.includes(path.basename(file).replace(/\.(spec\.)?tsx?$/, ''));
}

/** Every source file under a folder, stylesheets included. */
function filesIn(folder: string): string[] {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);

    if (entry.isDirectory()) {
      return filesIn(full);
    }

    return /\.(ts|tsx|scss)$/.test(entry.name) ? [full] : [];
  });
}

/** Each relative path a file imports, from an import, an export, a dynamic import, a mock, or a stylesheet's use. */
function importsOf(text: string): string[] {
  const found = text.matchAll(/(?:\bfrom|\bimport|\bmock|\brequire|@use|@forward)\s*\(?\s*['"](\.\.?\/[^'"]+)['"]/g);

  return [...found].map((match) => match[1]);
}

/** Whether a path sits inside a folder. */
function inside(file: string, folder: string): boolean {
  const relative = path.relative(folder, file);

  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

describe('the settings app', () => {
  /** An import anywhere else names a file a face's copy of the framework may not hold, so its page stops building. */
  test('imports only from itself and the framework runtime', () => {
    const result = filesIn(APP).flatMap((file) =>
      importsOf(fs.readFileSync(file, 'utf8'))
        .filter((spec) => {
          const target = path.resolve(path.dirname(file), spec);

          return !inside(target, APP) && !inside(target, RUNTIME);
        })
        .map((spec) => path.relative(APP, file).split(path.sep).join('/') + ': ' + spec)
    );

    expect(result).toEqual([]);
  });

  /** A face with no Plugin panels still bundles whatever the shell imports, so the shell reaching the plugin pages would put the editor in every page. */
  test('keeps the shell off the plugin pages, which build on the shell', () => {
    const result = filesIn(APP)
      .filter((file) => !inside(file, PLUGINS) || inDataLayer(file))
      .flatMap((file) =>
        importsOf(fs.readFileSync(file, 'utf8'))
          .filter((spec) => {
            const target = path.resolve(path.dirname(file), spec);

            return inside(target, PLUGINS) && !inDataLayer(target);
          })
          .map((spec) => path.relative(APP, file).split(path.sep).join('/') + ': ' + spec)
      );

    expect(result).toEqual([]);
  });

  /** The made up face exists for the plugin pages' specs, and a page importing it would ship a fake face to the wearer. */
  test('leaves the made up face to the specs', () => {
    const result = filesIn(APP)
      .filter((file) => !/\.spec\.ts$/.test(file) && !/fake-(face|store)\.tsx?$/.test(file))
      .filter((file) => importsOf(fs.readFileSync(file, 'utf8')).some((spec) => /fake-(face|store)/.test(spec)))
      .map((file) => path.relative(APP, file).split(path.sep).join('/'));

    expect(result).toEqual([]);
  });
});
