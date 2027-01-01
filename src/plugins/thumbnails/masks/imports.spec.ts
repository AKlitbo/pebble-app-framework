/**
 * Specs for which way the mask machinery's imports run.
 *
 * The machinery is the part of the mask tools no face owns, and each face hands it a scheme. A face sees the
 * framework as paf/ beside its own code, so one import out into a face's formulas, probes, or panels would reach
 * a file that is not there in any other face, and drag one face's colours into all of them. A face only gets
 * the plugins it turns on, so an import into another plugin breaks the tool for a face without that one. What is
 * worth pinning is that every relative import in the machinery, specs included, lands in the framework's core or
 * in this plugin.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

/** The machinery's own folder. */
const MASKS = import.meta.dirname;

/** The thumbnails plugin. */
const PLUGIN = path.resolve(MASKS, '..');

/** Every plugin's folder. */
const PLUGINS = path.resolve(MASKS, '../..');

/** The framework the machinery sits in, src/ here and paf/ in a face. */
const FRAMEWORK = path.resolve(MASKS, '../../..');

/** Every TypeScript file under a folder. */
function filesIn(folder: string): string[] {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);

    if (entry.isDirectory()) {
      return filesIn(full);
    }

    return entry.name.endsWith('.ts') ? [full] : [];
  });
}

/** Each relative path a file imports, from an import, an export, a dynamic import, or a mock. */
function importsOf(text: string): string[] {
  const found = text.matchAll(/(?:\bfrom|\bimport|\bmock|\brequire)\s*\(?\s*['"](\.\.?\/[^'"]+)['"]/g);

  return [...found].map((match) => match[1]);
}

/** Whether a path sits inside a folder. */
function inside(file: string, folder: string): boolean {
  const relative = path.relative(folder, file);

  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

/** Each import of the machinery's files, as `file: import`, whose target fails a test. */
function importsWhere(fails: (target: string) => boolean): string[] {
  return filesIn(MASKS).flatMap((file) =>
    importsOf(fs.readFileSync(file, 'utf8'))
      .filter((spec) => fails(path.resolve(path.dirname(file), spec)))
      .map((spec) => path.relative(MASKS, file).split(path.sep).join('/') + ': ' + spec)
  );
}

describe('the mask machinery', () => {
  /** An import out into a face would break every other face's masks tool and carry that face's colours into them. */
  test('imports only from the framework', () => {
    const result = importsWhere((target) => !inside(target, FRAMEWORK));

    expect(result).toEqual([]);
  });

  /** A face that turns on thumbnails without the plugin an import reaches would have the masks tool fail to load. */
  test('imports from no other plugin', () => {
    const result = importsWhere((target) => inside(target, PLUGINS) && !inside(target, PLUGIN));

    expect(result).toEqual([]);
  });
});
