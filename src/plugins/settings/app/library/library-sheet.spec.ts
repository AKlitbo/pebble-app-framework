// @vitest-environment jsdom
/**
 * Specs for the library sheet's Replace With.
 *
 * A face can hand Replace With its starters in groups, each under a heading with a line saying what they are
 * for. What is worth pinning is that a group draws its heading, its help, and its starters, and that a face
 * with no groups gets the one row of starters it always had.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { LibrarySheet } from './library-sheet.tsx';
import type { LibraryView, StarterGroup } from './types';

/** A library of two entries, the first open, with a starter and the groups given. */
function view(starterGroups?: StarterGroup[]): LibraryView {
  return {
    day: 0,
    night: -1,
    quiet: -1,
    noun: { one: 'Setup', many: 'Setups' },
    entries: [
      { name: 'Work', empty: false },
      { name: '', empty: true },
    ],
    open: 0,
    name: 'Work',
    nameMax: 20,
    starters: [{ id: 'blank', name: 'Blank' }],
    starterGroups,
    copyName: null,
    close: vi.fn(),
    openEntry: vi.fn(),
    rename: vi.fn(),
    setRole: vi.fn(),
    start: vi.fn(),
    copy: vi.fn(),
    clear: vi.fn(),
    exportEntry: vi.fn(),
    importEntry: vi.fn(),
  };
}

/** A group of one starter. */
const CREWS: StarterGroup[] = [{ heading: 'Crews', help: 'A setup made for one crew.', starters: [{ id: 'bridge', name: 'Bridge' }] }];

/** Opens the sheet over a library and hands back one of its buttons by its words. */
function buttonOn(library: LibraryView, words: string): HTMLButtonElement {
  act(() => render(h(LibrarySheet, { view: library }), document.body));

  return [...document.querySelectorAll('button')].find((each) => each.textContent === words) as HTMLButtonElement;
}

/** Replace With's card as text, each heading, help line, and button on its own line. */
function replaceWith(): string[] {
  const card = document.querySelector('[aria-label="Replace this setup with"]') as HTMLElement;

  return [...card.querySelectorAll('[data-part="starter-heading"], [data-part="starter-help"], button')].map((element) => element.textContent || '');
}

afterEach(() => {
  render(null, document.body);
  document.body.innerHTML = '';
});

describe('LibrarySheet', () => {
  /** Replace With was one flat list, so a face had no way to say what each kind of starter does. */
  test('draws each group under its heading with its help', () => {
    act(() => render(h(LibrarySheet, { view: view(CREWS) }), document.body));

    const result = replaceWith();

    expect(result).toEqual(['Blank', 'Crews', 'A setup made for one crew.', 'Bridge']);
  });

  /** A face with no groups has to get its one row of starters, with no heading or help over it. */
  test('draws only the starters for a face with no groups', () => {
    act(() => render(h(LibrarySheet, { view: view() }), document.body));

    const result = replaceWith();

    expect(result).toEqual(['Blank']);
  });

  /** A tap on a grouped starter has to replace the entry like any other starter, or the button does nothing. */
  test('starts from a grouped starter', () => {
    const library = view(CREWS);
    const button = buttonOn(library, 'Bridge');

    act(() => button.click());

    expect(library.start).toHaveBeenCalledWith('bridge');
  });
});
