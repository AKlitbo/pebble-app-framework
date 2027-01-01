/**
 * Specs for the Plugins tab on a face's bottom bar.
 *
 * The plugin editor holds a draft outside the history, so a tab tap that left it open under another page, or
 * that opened Plugins on top of an editor started from home, would strand the draft. Worth pinning are the
 * actions a tab tap sends with the editor open, and that the count waits while the look has no room.
 */

import { describe, expect, test } from 'vitest';
import type { PanelCatalogue, PanelDef } from '../../../../ts/readings/plugin-panels';
import { BUILT_IN, fakeFace, fakeLook, fakePorts } from './fake-face';
import { pluginTabActions, waitingPicks, withPluginsBadge } from './tabs';

/** The made up face's answers. */
const PORTS = fakePorts();

/** A catalogue with complication 1 picked. */
const CATALOGUE: PanelCatalogue = { plugins: [], copy: {}, complications: [{ number: 1, label: 'Complication 1', value: 'Steps' }] };

describe('a tab tap', () => {
  /** The editor from home closes back to home, so Plugins has to open after it or the tap lands on home. */
  test('closes an editor opened from home and then opens Plugins', () => {
    const result = pluginTabActions({ page: 'plugins', sheet: null, editing: 'p1', editFrom: 'builder' }, 'plugins');

    expect(result).toEqual([
      { type: 'edit', id: null },
      { type: 'page', page: 'plugins' },
    ]);
  });

  /** Plugins over its own editor has to land on the list, not open the page again over the editor. */
  test('closes an editor opened from its page back to the list', () => {
    const result = pluginTabActions({ page: 'plugins', sheet: 'pick', editing: 'p1', editFrom: 'area' }, 'plugins');

    expect(result).toEqual([
      { type: 'sheet', sheet: null },
      { type: 'edit', id: null },
    ]);
  });

  /** Another tab over the editor opens its page in the editor's place, so the draft does not sit under it. */
  test('opens another tab in the editor place', () => {
    const result = pluginTabActions({ page: 'plugins', sheet: null, editing: 'p1', editFrom: 'area' }, 'settings');

    expect(result).toEqual([{ type: 'page', page: 'settings' }]);
  });

  /** A tap on the tab already showing would close and reopen its page, losing where the wearer scrolled to. */
  test('does nothing on the tab already showing', () => {
    const result = pluginTabActions({ page: 'look', sheet: null, editing: null, editFrom: 'area' }, 'look');

    expect(result).toEqual([]);
  });
});

describe("the Plugins tab's count", () => {
  /** A look with no free spot cannot take a complication, so counting one would ask for what the page refuses. */
  test('counts nothing while the look has no room at any size', () => {
    const face = fakeFace(fakeLook([BUILT_IN, BUILT_IN, BUILT_IN, BUILT_IN]));

    const result = waitingPicks(PORTS, face, 0, CATALOGUE);

    expect(result).toEqual([]);
  });

  /** One free spot is enough for a complication, so the count has to come back with it. */
  test('counts a picked complication once a spot is free', () => {
    const face = fakeFace(fakeLook([BUILT_IN, null, BUILT_IN, BUILT_IN]));

    const result = waitingPicks(PORTS, face, 0, CATALOGUE);

    expect(result).toEqual([1]);
  });

  /** A complication on another look is not on the watch the wearer is building, so it still counts. */
  test('still counts a complication placed only on another look', () => {
    const face = { ...fakeFace(), library: [{ id: 'c1', complication: 1 } as PanelDef] };

    face.looks[1] = fakeLook(['c1', null]);

    const result = waitingPicks(PORTS, face, 0, CATALOGUE);

    expect(result).toEqual([1]);
  });

  /** The count rides on the Plugins tab alone, with words a screen reader says. */
  test('puts the count on the Plugins tab', () => {
    const tabs = [
      { page: null, label: 'Build', icon: 'build' as const },
      { page: 'plugins', label: 'Plugins', icon: 'plugins' as const },
    ];

    const result = withPluginsBadge(tabs, 1);

    expect(result).toEqual([tabs[0], { ...tabs[1], badge: { count: 1, words: '1 complication to place' } }]);
  });
});
