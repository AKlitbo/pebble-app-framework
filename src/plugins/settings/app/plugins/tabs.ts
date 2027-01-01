/**
 * The Plugins tab on a face's bottom bar: the count of picked complications a look still lacks, and what a tap
 * on any tab does while the plugin editor is open. Both work from the face's `PluginPorts`, so they hold for
 * any face's looks.
 */

import type { Tab } from '../components/tab-bar/tab-bar.models.ts';
import type { ShellState } from '../store/shell';
import type { PanelCatalogue } from '../../../../ts/readings/plugin-panels';
import { unplacedPicks } from './budget';
import type { PluginPageState } from './page-state';
import { PLUGINS_PAGE } from './ports';
import type { PluginFace, PluginPorts } from './ports';

/**
 * The complications picked in the Pebble app that nothing on a look follows yet, while the look has room for
 * one. A complication goes on at any of the face's sizes, so a look with no free spot at any size takes none,
 * and the count waits until a panel comes off rather than asking for what the page would refuse.
 *
 * @param ports The face's answers, for its sizes, its free spots, and the panels each look places.
 * @param face The face's part of the Doc, for its library.
 * @param layout The look.
 * @param catalogue The phone's picks.
 * @return The complication numbers, the first first, or none while the look is full.
 */
export function waitingPicks<F extends PluginFace>(ports: Pick<PluginPorts<F, unknown, unknown, unknown>, 'sizes' | 'firstSpot' | 'layouts'>, face: F, layout: number, catalogue: PanelCatalogue): number[] {
  if (!ports.sizes.some((size) => ports.firstSpot(face, layout, size.key) !== null)) {
    return [];
  }

  return unplacedPicks(catalogue, face.library, ports.layouts(face)[layout] || []);
}

/**
 * The bar's tabs with the count on Plugins, such as from `waitingPicks`, and its words for a screen reader.
 *
 * @param tabs The face's tabs.
 * @param waiting How many complications wait to be placed.
 * @return The tabs, the Plugins tab carrying the count.
 */
export function withPluginsBadge(tabs: readonly Tab[], waiting: number): Tab[] {
  const words = waiting + (waiting === 1 ? ' complication' : ' complications') + ' to place';

  return tabs.map((tab) => (tab.page === PLUGINS_PAGE ? { ...tab, badge: { count: waiting, words } } : tab));
}

/**
 * The actions a tab tap sends: the sheet closing, the plugin editor closing, and a page opening. Each fits both
 * the shell's actions and the plugin page's, so a face's own action list takes them as they are.
 */
export type PluginTabAction = { type: 'sheet'; sheet: null } | { type: 'edit'; id: null } | { type: 'page'; page: string | null };

/**
 * What a tap on a tab of the bottom bar does on a face with Plugin panels, for the frame's `tabActions`. A
 * sheet closes first. The plugin editor closes, so Plugins lands on its list, and any other tab opens its page
 * in the editor's place. A tap on the tab already showing does nothing. The editor's leave check runs before
 * any of this, in the frame. A face with something of its own to close, such as a placed panel's sheet, sends
 * that ahead of these.
 *
 * @param state Where the wearer is.
 * @param to The tab's page, or null for home.
 * @return The actions to send, in order.
 */
export function pluginTabActions(state: Pick<ShellState<unknown, unknown>, 'page' | 'sheet'> & Pick<PluginPageState<unknown, unknown>, 'editing' | 'editFrom'>, to: string | null): PluginTabAction[] {
  const actions: PluginTabAction[] = [];

  if (state.sheet) {
    actions.push({ type: 'sheet', sheet: null });
  }

  if (state.editing !== null && to === PLUGINS_PAGE) {
    actions.push({ type: 'edit', id: null });

    // the editor from home closes back to it, so the Plugins page has to open after it
    if (state.editFrom === 'builder') {
      actions.push({ type: 'page', page: PLUGINS_PAGE });
    }
  } else if (state.editing !== null || state.page !== to) {
    actions.push({ type: 'page', page: to });
  }

  return actions;
}
