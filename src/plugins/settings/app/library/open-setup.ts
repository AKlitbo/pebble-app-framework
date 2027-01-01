/**
 * Which setup the page has open, the page's own state that every edit to a setup lands in.
 *
 * Opening a setup is page state, so it takes no undo step and leaves the Doc as it was. Nothing the watch reads
 * changes with it, so opening the Night setup sends the watch nothing at all. The page opens on the Day setup,
 * and an undo or a redo opens the setup it changed, so the step never lands on a setup out of view.
 *
 * A face keeps `OpenState` in its page state beside the shell's, answers `OpenAction` with `reduceOpen`, and
 * runs `openAfter` in its page rules' `after`.
 */

/** The page state the open setup needs. */
export interface OpenState {
  /** The setup open in the page. */
  open: number;
}

/** Opens a setup. */
export interface OpenAction {
  type: 'openSetup';
  setup: number;
}

/** The face's part as the open setup reads it: its setups, and which one does the Day job. */
export interface OpenPart {
  setups: readonly unknown[];
  day: number;
}

/**
 * The open setup a page starts on.
 *
 * @param part The face's part as it was read.
 * @return The state, on the Day setup.
 */
export function startOpen(part: Pick<OpenPart, 'day'>): OpenState {
  return { open: part.day };
}

/**
 * Opens a setup. One past the library's rows is ignored.
 *
 * @param state The page state.
 * @param action The action.
 * @param count How many setups the library keeps.
 * @return The state on the setup, or the same state when nothing moved.
 */
export function reduceOpen<S extends OpenState>(state: S, action: OpenAction, count: number): S {
  const setup = action.setup;

  if (!Number.isInteger(setup) || setup < 0 || setup >= count || setup === state.open) {
    return state;
  }

  return { ...state, open: setup };
}

/**
 * The entry an undo or a redo opens: the open one when the step changes it or changes no entry at all, such as
 * a job moving, and otherwise the first entry it changes. Entries are compared as they sit in the part, so a
 * face's model has to keep an entry it does not change.
 *
 * @param before The entries before the step.
 * @param after The entries after it.
 * @param open The entry open now.
 * @return The entry to open.
 */
export function stepEntry(before: readonly unknown[], after: readonly unknown[], open: number): number {
  if (before[open] !== after[open]) {
    return open;
  }

  const changed = after.findIndex((entry, index) => entry !== before[index]);

  return changed < 0 ? open : changed;
}

/**
 * The open setup's half of a shell action, for the page rules' `after`. An undo or a redo opens the setup it
 * changed. Every other action leaves the open setup alone.
 *
 * @param next The state after the shell's half.
 * @param before The state the action met.
 * @param action The action.
 * @return The state with the open setup moved.
 */
export function openAfter<F extends OpenPart, S extends OpenState & { history: { now: { face: F } } }>(next: S, before: S, action: { type: string }): S {
  if (action.type !== 'undo' && action.type !== 'redo') {
    return next;
  }

  const open = stepEntry(before.history.now.face.setups, next.history.now.face.setups, next.open);

  return open === next.open ? next : { ...next, open };
}
