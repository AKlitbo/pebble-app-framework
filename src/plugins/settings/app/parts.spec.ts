/**
 * Specs for the parts list a face's skin styles.
 *
 * A skin reaches the shell only through its `data-part` pieces and its `--sa-*` tokens, so a part dropped
 * from a component, or one drawn but never listed and documented, breaks a skin with no type error and no
 * failing build. What is worth pinning is that the list, the components, and the README all name the same
 * parts.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { PARTS } from './parts';

/** The app's own folder. */
const APP = import.meta.dirname;

/** Every component under a folder, specs left out. */
function componentsIn(folder: string): string[] {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);

    if (entry.isDirectory()) {
      return componentsIn(full);
    }

    return entry.name.endsWith('.tsx') ? [full] : [];
  });
}

/** Every part the components draw, each once, in order. */
function drawnParts(): string[] {
  const found = componentsIn(APP).flatMap((file) => [...fs.readFileSync(file, 'utf8').matchAll(/data-part="([a-z0-9-]+)"/g)].map((match) => match[1]));

  return [...new Set(found)].sort();
}

describe('the parts list', () => {
  /** A part a component stops drawing leaves every skin that styles it with a piece in the shell's own look. */
  test('names every part a component draws, and no other', () => {
    const result = drawnParts();

    expect(result).toEqual([...PARTS].sort());
  });

  /** A skin could not reach the plugin page's tabs or the editor's size and Custom chips, so they kept the shell's look under any skin. */
  test('marks the plugin pages\' tabs and chips', () => {
    const area = fs.readFileSync(path.join(APP, 'plugins', 'area', 'plugin-area.tsx'), 'utf8');
    const editor = fs.readFileSync(path.join(APP, 'plugins', 'editor', 'plugin-editor.tsx'), 'utf8');

    const result = ['area-tabs', 'area-tabs-tab', 'size-chip', 'size-chip-key', 'header-chip'].filter((part) => !(area + editor).includes('data-part="' + part + '"'));

    expect(result).toEqual([]);
  });

  /** A skin reached the tab's count and the palette's size strip only through the shell's structure, which a markup change breaks. */
  test("marks the tab badge and the palette's size strip", () => {
    const tabs = fs.readFileSync(path.join(APP, 'components', 'tab-bar', 'tab-bar.tsx'), 'utf8');
    const palette = fs.readFileSync(path.join(APP, 'components', 'tile-palette', 'tile-palette.tsx'), 'utf8');

    const result = [tabs.includes('class="tab-bar-badge" data-part="tab-badge"'), palette.includes('class="palette-sizes" data-part="palette-sizes"')];

    expect(result).toEqual([true, true]);
  });

  /** The README is where a face's author finds the parts, so one missing there is a part nobody styles. */
  test('matches the parts the README lists', () => {
    const readme = fs.readFileSync(path.join(APP, '..', 'README.md'), 'utf8');
    const section = /### Parts\n([\s\S]*?)\n#/.exec(readme);

    const result = [...new Set([...(section ? section[1] : '').matchAll(/`([a-z0-9-]+)`/g)].map((match) => match[1]))].sort();

    expect(result).toEqual([...PARTS].sort());
  });
});
