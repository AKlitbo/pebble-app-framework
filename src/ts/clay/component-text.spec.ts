/**
 * Specs for the text Clay writes for each of the framework's own components.
 *
 * Clay puts a registered component on the settings page by writing each key followed by the function's
 * own toString, and pastes the whole lot in with a plain string replace. Both break the page in a way
 * nothing else in the build catches, and every component on the page goes down with the broken one, so
 * the settings never open. The files are found by name, so a component added later is checked too.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, test, expect } from 'vitest';

/** Every framework component's file, in the two folders that hold them. */
const FILES = ['.', '../plugin-sources'].flatMap((folder) => {
  const full = path.join(import.meta.dirname, folder);

  return fs.readdirSync(full).filter((name) => name.endsWith('-component.ts')).map((name) => path.join(full, name));
});

/** The text of every function a component carries, its manipulator's included, by the function's name. */
function functionTexts(component: object, prefix = ''): Record<string, string> {
  return Object.entries(component).reduce((texts: Record<string, string>, [key, value]) => {
    if (typeof value === 'function') {
      texts[prefix + key] = String(value);
    } else if (key === 'manipulator' && value && typeof value === 'object') {
      Object.assign(texts, functionTexts(value, 'manipulator.'));
    }

    return texts;
  }, {});
}

describe('the text of each framework component', () => {
  /** A folder that moved would leave the loop below with nothing to check. */
  test('finds the components in both folders', () => {
    const result = FILES.map((file) => path.basename(file));

    expect(result).toEqual(expect.arrayContaining(['location-component.ts', 'hidden-store-component.ts', 'note-component.ts', 'panel-component.ts']));
  });

  /**
   * A shorthand method comes out as `initialize:initialize() {`, which does not parse. An arrow parses
   * and loses the `this` Clay binds, so $element is undefined. A dollar sign ahead of a quote or an
   * ampersand is a pattern to the replace, which pastes another part of the page in its place.
   */
  test.each(FILES.map((file) => [path.basename(file), file]))('%s writes plain function expressions with no replacement pattern', async (_name, file) => {
    const component = (await import(file)).default as object;

    const result = Object.entries(functionTexts(component)).filter(([, text]) => !/^function\s*\(/.test(text) || /\$[$&`']/.test(text)).map(([name]) => name);

    expect(result).toEqual([]);
  });
});
