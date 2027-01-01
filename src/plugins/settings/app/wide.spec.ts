// @vitest-environment jsdom
/**
 * Specs for the short window edge the app's code shares with its stylesheets, and the pin that follows it.
 *
 * On a short window, such as a phone on its side, the stylesheets stop the editor's preview and a pinned watch
 * sticking. The code reads the same edge to keep the preview at its full size there and to take the pin away.
 * Kept apart, the two drift, and a window between their edges shrinks a preview that no longer sticks or shows
 * Pinned over a watch that scrolls away. What is worth pinning is that the code's query is the one the
 * stylesheets' `short` and `tall` rules use, and that only a phone tall enough can pin.
 */

import fs from 'node:fs';
import path from 'node:path';
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { SHORT_QUERY, usePinnable } from './wide';

/** The media query a mixin in the shared tokens wraps its rules in. */
function mixinQuery(name: string): string {
  const tokens = fs.readFileSync(path.join(import.meta.dirname, 'styles', '_tokens.scss'), 'utf8');
  const found = new RegExp(`@mixin ${name} \\{\\s*@media ([^{]+?)\\s*\\{`).exec(tokens);

  return found ? found[1] : '';
}

describe('SHORT_QUERY', () => {
  /** A window the stylesheets call short but the code calls tall would shrink a preview that scrolls away. */
  test('is the query the short rule uses', () => {
    const result = mixinQuery('short');

    expect(result).toBe(SHORT_QUERY);
  });

  /** The tall rule is the other side of the same edge, so no window height falls between the two. */
  test('meets the tall rule at 500 px', () => {
    const result = mixinQuery('tall');

    expect(result).toBe('(min-height: 500px)');
    expect(SHORT_QUERY).toBe('(max-height: 499.98px)');
  });
});

/** Whether a window of this size matches a query made of min-width, min-height, and max-height parts. */
function matchesAt(query: string, width: number, height: number): boolean {
  return query.split(' and ').every((part) => {
    const found = /\((min|max)-(width|height): ([\d.]+)px\)/.exec(part);

    if (!found) {
      return false;
    }

    const size = found[2] === 'width' ? width : height;

    return found[1] === 'min' ? size >= Number(found[3]) : size <= Number(found[3]);
  });
}

/** Draws a component reading usePinnable in a window of this size, and hands back what it read. */
function pinnableAt(width: number, height: number): boolean {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: matchesAt(query, width, height) }));
  let read: boolean | null = null;

  function Reader() {
    read = usePinnable();

    return null;
  }

  act(() => render(h(Reader, null), document.body));

  return read === true;
}

describe('usePinnable', () => {
  afterEach(() => {
    act(() => render(null, document.body));
    vi.unstubAllGlobals();
  });

  /** A phone on its side scrolled the watch with the page while its pin still read Pinned. */
  test('refuses a phone on its side', () => {
    const result = pinnableAt(780, 360);

    expect(result).toBe(false);
  });

  /** A phone held upright is where the pinned watch rides under the top bar. */
  test('allows a phone held upright', () => {
    const result = pinnableAt(360, 780);

    expect(result).toBe(true);
  });

  /** A wide window keeps the watch beside the page, so a pin there would do nothing. */
  test('refuses a wide window', () => {
    const result = pinnableAt(1280, 800);

    expect(result).toBe(false);
  });
});
