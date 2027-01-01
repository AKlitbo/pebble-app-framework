/**
 * The Plugins & Complications tab and the plugin editor that covers it, ready for a face's frame. Both draw
 * under the face's `PluginsProvider`, which answers them from the face's own store.
 */

import type { RefObject } from 'preact';
import type { Cover, PageDef } from '../app.component.tsx';
import type { LeaveCheck } from '../components/page/page.ts';
import type { Section } from '../rows/page';
import { SettingsRows } from '../rows/settings-rows/settings-rows.component.tsx';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { PluginArea } from './area/plugin-area.component.tsx';
import { PluginEditor } from './editor/plugin-editor.component.tsx';
import { editorKey, editorTitle } from './editor/plugin-editor.ts';
import type { PluginPageState } from './page-state';
import { PLUGINS_PAGE } from './ports';

/** What back sends to close an editor that opened from its tab's page. */
export type CloseEditor = { type: 'edit'; id: null };

/**
 * The Plugins & Complications tab's page: the page's own plugin note rows, then the complications and the
 * Plugin panel library.
 *
 * @param notes The folded page's rows that belong on the tab, such as a plugin note, or none.
 * @return The page, for the frame's pages.
 */
export function pluginsPage(notes?: Section | null): PageDef {
  return {
    id: PLUGINS_PAGE,
    title: 'Plugins & Complications',
    view: (
      <>
        {notes && <SettingsRows section={notes} />}
        <PluginArea />
      </>
    ),
  };
}

/**
 * The plugin editor as the frame's cover, while a panel is open in it. It covers the tab's page when it opened
 * there, and stands in the page's place when it opened from home.
 *
 * @param state The page state, for the panel open and where it opened from.
 * @param library The Plugin panel library, for the editor's title.
 * @param leave The leave check the page's back and the phone's back ask, which the editor fills.
 * @return The cover, or null with no editor open.
 */
export function pluginEditorCover(state: Pick<PluginPageState<unknown, unknown>, 'editing' | 'editFrom'>, library: readonly PanelDef[], leave: RefObject<LeaveCheck | null>): Cover<CloseEditor> | null {
  if (state.editing === null) {
    return null;
  }

  return {
    id: 'editor',
    title: editorTitle(state.editing, library),
    view: <PluginEditor key={editorKey(state.editing, library)} leave={leave} />,
    overPage: state.editFrom === 'area',
    close: { type: 'edit', id: null },
  };
}
