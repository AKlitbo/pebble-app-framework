/**
 * Specs for the pages' history.
 *
 * The phone's back has to mean "where I just was". Each page on the bottom bar is one step over home, so a
 * tab tap from one page to another adds no step, and one back from any of them lands home. A page pushed over
 * the others from home stands in its tab's place, so one back returns home. Pushed from its tab's page it is
 * a page over that one, so one back returns to the page. A face that opens on a tab's page counts from that
 * page instead, with home one step over it.
 */

import { describe, expect, test } from 'vitest';
import { keptPages, pageDepth } from './page.ts';

describe('pageDepth', () => {
  /** Counting the page under an editor opened from the builder would make the first back land on a page the wearer never saw. */
  test.each([
    ['the main page', false, false, false, 0],
    ['a page', true, false, false, 1],
    ['the editor opened from the builder', true, true, false, 1],
    ['the editor opened from its page', true, true, true, 2],
  ])('counts %s', (_, page, editing, fromArea, expected) => {
    const result = pageDepth(page, editing, fromArea);

    expect(result).toBe(expected);
  });

  /** On a face that opens on Look, a back from the editor opened from the builder would land on Look rather than the builder. */
  test.each([
    ['the page it opens on', false, false, false, 0],
    ['home', true, false, false, 1],
    ['the editor opened from the builder', true, true, false, 2],
    ['the editor opened from its page', true, true, true, 2],
  ])('counts %s on a face that opens on a tab\'s page', (_, page, editing, fromArea, expected) => {
    const result = pageDepth(page, editing, fromArea, true);

    expect(result).toBe(expected);
  });
});

describe('keptPages', () => {
  /** A page dropped when hidden would lose its scroll, and coming back would land at its top. */
  test('keeps each page opened, once', () => {
    const result = keptPages(keptPages(keptPages([], 'appearance'), 'settings'), 'appearance');

    expect(result).toEqual(['appearance', 'settings']);
  });

  /** A kept editor would show the last panel's draft the next time it opened. */
  test('leaves out the editor and the builder', () => {
    const result = keptPages(keptPages([], 'editor', 'editor'), null);

    expect(result).toEqual([]);
  });
});

