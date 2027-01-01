/**
 * The page state and reducer for a face whose looks are saved setups with plugin pages: the shell's state with the
 * open setup and the plugin pages' fields beside it, and the reducer the shell's store runs over all three.
 *
 * Opening a setup is page state, so it takes no undo step and sends the watch nothing, and an undo or a redo opens
 * the setup it changed. A spot is a slot or a cell of the open setup, so opening another setup lets go of a new
 * panel's spot and the picker's. A face with fields of its own beside these lays them over `start`'s state, and
 * changes them after a plugin page action through `pluginAction`.
 */

import { editorGone, isPluginPageAction, pluginCanStep, pluginPageAfter, reducePluginPage, startPluginPage } from '../plugins/page-state';
import type { PluginPageAction, PluginPageState, PluginToast } from '../plugins/page-state';
import type { PluginFace } from '../plugins/ports';
import type { Doc } from '../store/doc';
import { makeShellReducer, startShell } from '../store/shell';
import type { ShellAction, ShellState } from '../store/shell';
import type { FaceModel } from '../types';
import { openAfter, reduceOpen, startOpen } from './open-setup';
import type { OpenAction, OpenPart, OpenState } from './open-setup';

/** The page state: the shell's, the open setup, and the plugin pages', a spot being a number on the open setup. `P` is where the picker was opened. */
export type SetupsPageState<F, C, P> = ShellState<F, C, PluginToast<C>> & OpenState & PluginPageState<number, P>;

/** The page's own actions beside the shell's: opening a setup, and the plugin pages'. */
export type SetupsPageAction<P> = OpenAction | PluginPageAction<number, P>;

/** What the face says about its setups page. `S` is its page state, which can hold fields of its own. */
export interface SetupsPageRules<S, P> {
  /** How many setups the library keeps. */
  count: number;
  /** The page the app opens on, which the frame's `opensOn` names too, so opening adds no history entry. */
  opensOn: string;
  /**
   * The face's own step after one of the plugin pages' actions, for a field of its own, such as a sheet that opens
   * again when the wearer backs out of a picker it opened.
   *
   * @param next The state after the plugin pages' half.
   * @param before The state the action met.
   * @param action The action.
   * @return The state with the face's step done.
   */
  pluginAction?(next: S, before: S, action: PluginPageAction<number, P>): S;
}

/** The reducer and the opening state `setupsPage` gives. */
export interface SetupsPage<F, C, P, S> {
  /**
   * The reducer for the shell's actions, the open setup's, and the plugin pages'. An editor whose panel is gone, as
   * after an undo of the change that saved it, is let go, so the page never shows an editor for nothing.
   *
   * @param state The page state.
   * @param action The action.
   * @return The state after it.
   */
  reduce(state: S, action: ShellAction<F, C> | SetupsPageAction<P>): S;
  /**
   * The state the page opens on, on the Day setup and the page the face opens on.
   *
   * @param doc The Doc as it was read.
   * @param toast The line the page opens with, or null.
   * @return The state, without any field of the face's own.
   */
  start(doc: Doc<F>, toast: PluginToast<C> | null): SetupsPageState<F, C, P>;
}

/**
 * The page state and reducer for a face whose looks are saved setups with plugin pages.
 *
 * @param model The face's model, for its changes and its toast rules.
 * @param rules How many setups there are, the page the app opens on, and any step of the face's own.
 * @return The reducer and the opening state.
 */
export function setupsPage<F extends PluginFace & OpenPart, C extends { type: string }, P, S extends SetupsPageState<F, C, P> = SetupsPageState<F, C, P>>(
  model: Pick<FaceModel<F, C>, 'apply' | 'offersUndo' | 'givesWay' | 'keepsToast'>,
  rules: SetupsPageRules<S, P>
): SetupsPage<F, C, P, S> {
  // a spot names a place on the setup it was picked on, so a step that opens another setup lets go of a new
  // panel's spot and the picker's
  const letGo = (next: S, before: S): S => (next.open === before.open ? next : { ...next, editAt: null, pickAt: null });

  const reducePage = (state: S, action: SetupsPageAction<P>): S => {
    if (isPluginPageAction<number, P>(action)) {
      const next = reducePluginPage(state, action);

      return rules.pluginAction ? rules.pluginAction(next, state, action) : next;
    }

    return letGo(reduceOpen(state, action, rules.count), state);
  };

  // the one undo the open editor allows brings back a deleted complication panel, and the editor works on the
  // open setup, so the setup stays put under it. an undo or a redo opens the setup it changed otherwise
  const pageAfter = (next: S, before: S, action: ShellAction<F, C>): S => {
    const plugin = pluginPageAfter(next, before, action);

    return letGo(before.editing !== null ? plugin : openAfter(plugin, before, action), before);
  };

  const shellReduce = makeShellReducer<F, C, PluginToast<C>, S, SetupsPageAction<P>>(model, { reduce: reducePage, canStep: pluginCanStep, after: pageAfter });

  return {
    reduce: (state, action) => {
      const next = shellReduce(state, action);

      return editorGone(next, next.history.now.face.library) ? { ...next, editing: null } : next;
    },
    start: (doc, toast) => ({ ...startShell<F, C, PluginToast<C>>(doc, toast), page: rules.opensOn, ...startOpen(doc.face), ...startPluginPage<number, P>() }),
  };
}
