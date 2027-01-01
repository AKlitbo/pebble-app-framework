// @vitest-environment jsdom
/**
 * Specs for the Settings page.
 *
 * Every face hands the page its sections in its own page order, and the page draws them in the one order
 * every face shares. Worth pinning is that it does the sorting itself, since a face that left it out drew
 * its own sections first and the clock somewhere below them.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { SettingsPage } from './settings.page.tsx';
import type { Section } from '../page';

// the cards draw as their id alone, so the page's order is all that shows
vi.mock('../../context', () => ({ useShell: () => ({ written: { values: {} } }) }));
vi.mock('../settings-rows/settings-rows.ts', () => ({ rowsShown: () => ['a row'] }));
vi.mock('../settings-rows/settings-rows.component.tsx', () => ({ SettingsRows: () => null }));
vi.mock('../../components/section/section.component.tsx', () => ({ Section: ({ id }: { id: string }) => h('p', { 'data-id': id }) }));
vi.mock('../../backup/backup-card.component.tsx', () => ({ BackupCard: () => null }));

/** A section with no rows, by its id. */
function section(id: string): Section {
  return { id, title: id, rows: [] };
}

afterEach(() => {
  render(null, document.body);
  document.body.innerHTML = '';
});

describe('SettingsPage', () => {
  /** A face that put its own section first drew it above the clock, where no other face has it. */
  test('draws the sections in the Settings page\'s order, whatever order the face hands them in', () => {
    const sections = ['animation', 'clock', 'health', 'bluetooth', 'weather'].map(section);

    act(() => render(h(SettingsPage<unknown>, { sections, backup: {} as never }), document.body));

    const result = [...document.querySelectorAll('[data-id]')].map((card) => card.getAttribute('data-id'));

    expect(result).toEqual(['clock', 'weather', 'health', 'animation', 'bluetooth']);
  });
});
