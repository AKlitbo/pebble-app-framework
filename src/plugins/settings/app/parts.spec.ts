/**
 * Specs for the parts list a face's skin styles.
 *
 * A skin reaches the shell only through its `data-part` pieces and its `--sa-*` tokens, so a part dropped
 * from a component, or one drawn but never listed and documented, breaks a skin with no type error and no
 * failing build. What is worth pinning is that the list, the components, and the plugin's docs page all name the same
 * parts, that every control drawn in one of the shell's shared looks carries a part, since one left unmarked
 * keeps the shell's look under every skin, and that every token a stylesheet reads has a default or a line in
 * the docs page.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { PARTS } from './parts';

/** The app's own folder. */
const APP = import.meta.dirname;

/** The plugin's docs page, whose Reference lists every token and part. The specs run in the framework repo, where it sits. */
const DOCS_PAGE = path.join(APP, '..', '..', '..', '..', 'docs', 'how', 'settings-plugin.md');

/** Every file under a folder with the extension. */
function filesIn(folder: string, extension: string): string[] {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);

    if (entry.isDirectory()) {
      return filesIn(full, extension);
    }

    return entry.name.endsWith(extension) ? [full] : [];
  });
}

/** The mixins that draw a control or a box in one of the shell's shared looks. */
const LOOKS = ['secondary-button', 'primary-button', 'chip', 'add-button', 'bar-end-button', 'tabs', 'tab', 'tab-box'];

/** Each class a stylesheet draws in a shared look, from rules whose first lines include the look's mixin. */
function classesInLooks(): string[] {
  return filesIn(APP, '.scss').flatMap((file) =>
    [...fs.readFileSync(file, 'utf8').matchAll(/^((?:\.[a-z0-9-]+(?:,\n)?)+) \{\n((?: {2}@include [a-z-]+(?:\([^)]*\))?;\n)+)/gm)]
      .filter((rule) => [...rule[2].matchAll(/@include ([a-z-]+)/g)].some((mixin) => LOOKS.includes(mixin[1])))
      .flatMap((rule) => rule[1].split(',\n').map((name) => name.slice(1)))
  );
}

/**
 * Every opening tag in the components, read up to the `>` that closes it outside any braces or quotes, so an
 * arrow function's `=>` in a handler stays inside the tag.
 */
function openingTags(): string[] {
  return filesIn(APP, '.tsx').flatMap((file) => {
    const text = fs.readFileSync(file, 'utf8');
    const tags: string[] = [];

    for (const start of text.matchAll(/<[a-z]/g)) {
      let depth = 0;
      let quote = '';
      let end = start.index + 1;

      for (; end < text.length; end++) {
        const char = text[end];

        if (quote) {
          quote = char === quote ? '' : quote;
        } else if (char === '"' || (depth > 0 && (char === "'" || char === '`'))) {
          quote = char;
        } else if (char === '{') {
          depth++;
        } else if (char === '}') {
          depth--;
        } else if (char === '>' && depth === 0) {
          break;
        }
      }

      tags.push(text.slice(start.index, end + 1));
    }

    return tags;
  });
}

/** Every part the components draw, each once, in order. */
function drawnParts(): string[] {
  const found = filesIn(APP, '.tsx').flatMap((file) => [...fs.readFileSync(file, 'utf8').matchAll(/data-part="([a-z0-9-]+)"/g)].map((match) => match[1]));

  return [...new Set(found)].sort();
}

describe('the parts list', () => {
  /** A part a component stops drawing leaves every skin that styles it with a piece in the shell's own look. */
  test('names every part a component draws, and no other', () => {
    const result = drawnParts();

    expect(result).toEqual([...PARTS].sort());
  });

  /**
   * The Plugins page's buttons, the plugin editor's chips and foot, and the pickers' tabs and boxes kept the shell's
   * own look under a skin that restyled every other button, chip, and tab, since nothing marked them.
   */
  test('marks every control and box drawn in one of the shell\'s shared looks', () => {
    const tags = openingTags();

    const result = [...new Set(classesInLooks())].filter((name) => {
      const drawn = tags.filter((tag) => new RegExp(`["'\\s]${name}["'\\s]`).test(tag));

      return drawn.some((tag) => !tag.includes('data-part='));
    });

    expect(result).toEqual([]);
  });

  /**
   * A token a stylesheet reads with no default in `app.component.scss` and no line in the docs page, such as the room beside a
   * palette tile's name, is one no skin knows to set, so the shell's look stays under every skin.
   */
  test('defaults or documents every token the stylesheets read', () => {
    const docs = fs.readFileSync(DOCS_PAGE, 'utf8');
    const defaults = fs.readFileSync(path.join(APP, 'app.component.scss'), 'utf8');
    const read = filesIn(APP, '.scss').flatMap((file) => [...fs.readFileSync(file, 'utf8').matchAll(/var\((--sa-[a-z0-9-]+)/g)].map((match) => match[1]));

    const result = [...new Set(read)].filter((token) => !defaults.includes(token + ':') && !docs.includes('`' + token + '`'));

    expect(result).toEqual([]);
  });

  /** The docs page is where a face's author finds the parts, so one missing there is a part nobody styles. */
  test('matches the parts the docs page lists', () => {
    const docs = fs.readFileSync(DOCS_PAGE, 'utf8');
    const section = /### Parts\r?\n([\s\S]*?)\r?\n#/.exec(docs);

    const result = [...new Set([...(section ? section[1] : '').matchAll(/`([a-z0-9-]+)`/g)].map((match) => match[1]))].sort();

    expect(result).toEqual([...PARTS].sort());
  });
});
