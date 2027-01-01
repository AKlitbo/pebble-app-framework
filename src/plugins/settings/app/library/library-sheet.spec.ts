// @vitest-environment jsdom
/**
 * Specs for the library sheet's Replace With and what it holds back on an empty entry.
 *
 * Replace With draws the face's starters under Start Fresh, with a line saying what a starter does, after a copy
 * of another entry. What is worth pinning is that the heading and its line follow the starters, so a face with no
 * starters gets no heading over nothing. Every face gets Name and Use For held back on an empty entry, and Clear
 * on the Day entry, each with a line saying why, so Clear means the same on every face.
 * An empty entry leads with Replace With, since starting it is the first thing to do there. An entry with no
 * panels that keeps a name or a job still holds those, so it can be renamed and cleared, while Export and a new
 * job wait for something in it.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { LibrarySheet } from './library-sheet.component.tsx';
import { dayNotCleared, fillFirst } from './library-words';
import type { LibraryView } from './library.models';

/** A library of two entries, the first open, with one starter. */
function view(): LibraryView {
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
  /** A starter replaces the setup and keeps its name, and a row of bare buttons left the wearer guessing at both. */
  test('draws the starters under Start Fresh with its line, after the copy', () => {
    act(() => render(h(LibrarySheet, { view: { ...view(), copyName: 'Home' } }), document.body));

    const result = replaceWith();

    expect(result).toEqual(['Copy from Home', 'Start Fresh', 'Each one replaces this setup with that starter. Its name stays.', 'Blank']);
  });

  /** A face offering only a copy drew Start Fresh and its line over no buttons. */
  test('draws no Start Fresh for a face with no starters', () => {
    act(() => render(h(LibrarySheet, { view: { ...view(), copyName: 'Home', starters: [] } }), document.body));

    const result = replaceWith();

    expect(result).toEqual(['Copy from Home']);
  });

  /**
   * On an empty setup the starters sat under Name, Use For, and the Night rows, as far as 422 px down a phone,
   * so the one thing to do there was off the first screen. A filled setup keeps its name first.
   */
  test('leads with Replace With on an empty entry and with Name on a filled one', () => {
    const titles = () => [...document.querySelectorAll('[data-part="set-in-title"]')].map((title) => title.textContent);

    act(() => render(h(LibrarySheet, { view: view() }), document.body));
    const filled = titles();

    act(() => render(h(LibrarySheet, { view: { ...view(), open: 1, name: '' } }), document.body));

    const result = [filled, titles()];

    expect(result).toEqual([
      ['Name', 'Use For', 'Replace With'],
      ['Replace With', 'Name', 'Use For'],
    ]);
  });

  /** A tap on a starter has to replace the entry, or the button does nothing. */
  test('starts from a starter', () => {
    const library = view();
    const button = buttonOn(library, 'Blank');

    act(() => button.click());

    expect(library.start).toHaveBeenCalledWith('blank');
  });
});

describe('LibrarySheet on an empty entry and the Day entry', () => {
  const SETUP = { one: 'Setup', many: 'Setups' };

  /** Name and Use For took a tap on an empty setup and only then said it was empty, so the controls looked broken. */
  test('holds back Name and Use For on an empty entry and says why', () => {
    const library = { ...view(), open: 1, name: '' };

    act(() => render(h(LibrarySheet, { view: library }), document.body));

    const result = [
      (document.querySelector('[data-part="text-field"]') as HTMLInputElement).disabled,
      [...document.querySelectorAll<HTMLButtonElement>('[data-part="chip"]')].map((chip) => chip.disabled),
      [...document.querySelectorAll('.layouts-sheet-help')].map((line) => line.textContent),
    ];

    expect(result).toEqual([true, [true, true, true], [fillFirst(SETUP)]]);
  });

  /** Clear on the Day setup looked ready and then refused, since the watch always wears a Day setup. */
  test('holds back Clear on the Day entry and says why', () => {
    const clear = buttonOn(view(), 'Clear');

    const result = [clear.disabled, [...document.querySelectorAll('.layouts-sheet-help')].map((line) => line.textContent)];

    expect(result).toEqual([true, [dayNotCleared(SETUP)]]);
  });

  /** The open entry's controls: Name, each Use For chip, Export, and Clear, true where held back. */
  function heldBack(): [boolean, boolean[], boolean, boolean] {
    const buttons = [...document.querySelectorAll('button')];
    const named = (words: string) => (buttons.find((each) => each.textContent === words) as HTMLButtonElement).disabled;

    return [
      (document.querySelector('[data-part="text-field"]') as HTMLInputElement).disabled,
      [...document.querySelectorAll<HTMLButtonElement>('[data-part="chip"]')].map((chip) => chip.disabled),
      named('Export'),
      named('Clear'),
    ];
  }

  /**
   * Clear All on the build leaves a layout with no panels that keeps its name and its Night job. Held back as
   * empty, it could not be renamed or cleared until a panel went back on.
   */
  test('keeps Name and Clear on an entry with no panels that keeps a name and a job, and holds back Export and new jobs', () => {
    const library = { ...view(), night: 1, open: 1, name: 'Late', entries: [{ name: 'Work', empty: false }, { name: 'Late', empty: true }] };

    act(() => render(h(LibrarySheet, { view: library }), document.body));

    const result = heldBack();

    expect(result).toEqual([false, [true, false, true], true, false]);
  });

  /** An entry with no panels whose only hold is a job, such as Quiet Time, still has a job to take away by clearing it. */
  test('keeps Name and Clear on an entry with no panels and no name that keeps a job', () => {
    const library = { ...view(), quiet: 1, open: 1, name: '' };

    act(() => render(h(LibrarySheet, { view: library }), document.body));

    const result = heldBack();

    expect(result).toEqual([false, [true, true, false], true, false]);
  });

  /** An entry with no panels, no name, and no job has nothing to name, export, give a job, or clear. */
  test('holds back every control on an entry that holds nothing', () => {
    act(() => render(h(LibrarySheet, { view: { ...view(), open: 1, name: '' } }), document.body));

    const result = heldBack();

    expect(result).toEqual([true, [true, true, true], true, true]);
  });

  /** A named entry with no panels has a name to see and change, so it keeps Name first rather than leading with Replace With. */
  test('leads with Name on an entry with no panels that keeps a name', () => {
    const library = { ...view(), open: 1, name: 'Late', entries: [{ name: 'Work', empty: false }, { name: 'Late', empty: true }] };

    act(() => render(h(LibrarySheet, { view: library }), document.body));

    const result = [...document.querySelectorAll('[data-part="set-in-title"]')].map((title) => title.textContent);

    expect(result).toEqual(['Name', 'Use For', 'Replace With']);
  });
});
