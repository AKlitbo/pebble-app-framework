/**
 * Specs for the check that every row of a face's folded page has an owner.
 *
 * A hidden store nobody writes keeps the value the page opened with forever, and no backup group carries it,
 * so a face would ship a setting the wearer can neither change nor restore. What is worth pinning is that such
 * a row is named, and that the rows the shell draws, the face keeps, or the watch leaves off are not.
 */

import { describe, expect, test } from 'vitest';
import type { ClayConfigItem } from '../../../../ts/clay/types';
import { checkPageKeys } from './page-keys';

const OWNERS = { keptTypes: ['slotBuilder'], keys: ['SETUPS'] };

/** A page section holding the given items under a heading. */
function sectionOf(items: ClayConfigItem[]): ClayConfigItem[] {
  return [{ type: 'section', items: [{ type: 'heading', defaultValue: 'Look' }, ...items] }];
}

describe('checkPageKeys', () => {
  /** Drawn rows, a kept builder, a store the face writes, and the framework's own lists all have an owner. */
  test('passes a page whose every row has an owner', () => {
    const page = sectionOf([
      { type: 'toggle', messageKey: 'MESH', defaultValue: true },
      { type: 'slotBuilder', messageKey: 'SLOTS' },
      { type: 'hiddenStore', messageKey: 'SETUPS' },
      { type: 'pluginKinds', messageKey: 'PLUGIN_KINDS' },
    ] as ClayConfigItem[]);

    const result = checkPageKeys(page, 'emery', OWNERS);

    expect(result).toEqual([]);
  });

  /** A store the face forgot to write is the row that never reaches a backup. */
  test('names a hidden store the face does not write', () => {
    const page = sectionOf([{ type: 'hiddenStore', messageKey: 'NIGHT_CODE' }] as ClayConfigItem[]);

    const result = checkPageKeys(page, 'emery', OWNERS);

    expect(result).toEqual(['hiddenStore NIGHT_CODE: not drawn, not kept, and not a key the face writes']);
  });

  /** The page's own Save button sits at the top with no key, and every real page ends with it. */
  test('passes over the Save button', () => {
    const page = [...sectionOf([]), { type: 'submit', defaultValue: 'Save' }] as ClayConfigItem[];

    const result = checkPageKeys(page, 'emery', OWNERS);

    expect(result).toEqual([]);
  });

  /** A page opens with its title and intro over the first section, and neither holds a setting to own. */
  test('passes over the heading and text at the top of the page', () => {
    const page = [{ type: 'heading', defaultValue: 'My Face' }, { type: 'text', defaultValue: 'Pick your settings.' }, ...sectionOf([])] as ClayConfigItem[];

    const result = checkPageKeys(page, 'emery', OWNERS);

    expect(result).toEqual([]);
  });

  /** The page draws rows only inside a section, so a toggle out at the top is never seen by the wearer. */
  test('names a row outside any section', () => {
    const page = [...sectionOf([]), { type: 'toggle', messageKey: 'LOOSE', defaultValue: false }] as ClayConfigItem[];

    const result = checkPageKeys(page, 'emery', OWNERS);

    expect(result).toEqual(['toggle LOOSE: not drawn, not kept, and not a key the face writes']);
  });

  /** A row the round watch leaves off is not on its page, so naming it there would fail a page that is fine. */
  test('skips a row the watch leaves off', () => {
    const page = sectionOf([{ type: 'hiddenStore', messageKey: 'NIGHT_CODE', capabilities: ['RECT'] }] as ClayConfigItem[]);

    const result = checkPageKeys(page, 'gabbro', OWNERS);

    expect(result).toEqual([]);
  });
});
