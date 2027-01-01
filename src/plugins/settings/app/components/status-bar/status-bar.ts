/** What the top bar shows: whether undo and redo have anything, and how the save stands. */

import type { AwayWords } from '../../host/host';
import { useShell } from '../../context';
import type { SaveState } from '../../store/save';
import type { ShellState } from '../../store/shell';

/** How the save reads in the bar. */
export type SaveTone = 'ok' | 'busy' | 'warning' | 'danger';

/**
 * The words for how the save stands. A save the readings budget refused shows over everything else,
 * since the watch keeps its last save until the wearer makes room.
 *
 * A host with no phone behind it, such as the browser's, says where a save went and why one failed in its
 * own words, since there is no watch to be synced with or out of reach of.
 *
 * @param state The saver's state.
 * @param refused Why the face's part was left out, or null.
 * @param away The host's own words, or undefined on the phone.
 * @return The words, a mark drawn after them that a screen reader skips, and the tone.
 */
export function saveWords(state: SaveState, refused: string | null, away?: AwayWords): { text: string; mark: string; tone: SaveTone } {
  if (refused) {
    return { text: 'Not Saved', mark: '', tone: 'danger' };
  }

  switch (state) {
    case 'saving':
      return { text: 'Saving...', mark: '', tone: 'busy' };
    case 'offline':
      return { text: away ? away.failed : 'Offline', mark: '⟳', tone: 'warning' };
    default:
      return { text: away ? away.saved : 'Synced', mark: '✓', tone: 'ok' };
  }
}

/**
 * Whether the bar's Undo and Redo have anything to take back or put back. Both rest while the face holds a
 * draft outside the history, such as an open editor, since Cancel is the way out of it. An undo there would
 * change the Doc under the draft, which Done would then save over.
 *
 * @param state The store's state.
 * @param resting Whether the face holds a draft that rests them.
 * @return Whether each button can be tapped.
 */
export function historyButtons(state: Pick<ShellState<unknown, unknown>, 'history'>, resting: boolean): { canUndo: boolean; canRedo: boolean } {
  return { canUndo: !resting && state.history.past.length > 0, canRedo: !resting && state.history.future.length > 0 };
}

/**
 * The top bar: undo and redo, and what the save is doing.
 *
 * @param resting Whether the face holds a draft that rests Undo and Redo.
 * @return The bar's state and actions.
 */
export function useStatusBar(resting: boolean) {
  const store = useShell<unknown, never, ShellState<unknown, never>, never>();
  const { state, dispatch, written } = store;

  return {
    ...historyButtons(state, resting),
    save: saveWords(state.saveState, written.refused, store.host.away),
    offline: state.saveState === 'offline',
    offlineLine: store.host.away ? store.host.away.failedLine : "Can't reach the watch. Keep editing, and the page keeps trying.",
    refused: written.refused,
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    retry: () => store.retry(),
  };
}
