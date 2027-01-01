/**
 * The shell's half of the store: the Doc with its undo history, the toast along the foot, how the last save
 * went, and which page and sheet are open.
 *
 * The reducer here is plain, so the specs drive it without a page. A face's page keeps its own state beside
 * these fields, such as which panel is selected, and passes rules that run its half of each step. context.tsx
 * puts the reducer on the page with the save.
 */

import { applySetting, isShellChange } from './doc';
import type { Doc, ShellChange } from './doc';
import { push, redo, startHistory, undo } from './history';
import type { History } from './history';
import type { SaveState } from './save';
import { copiedDoc } from '../plugins/handouts';
import type { FaceModel, FaceOutcome } from '../app.models';

/** The line along the foot, whether its Undo shows, and a button of its own for a line that offers one. */
export interface Toast<C> {
  text: string;
  undo: boolean;
  /** A button beside the line, such as the opening Bring Back, and the change it makes. */
  action?: { label: string; change: C };
  /**
   * Stays up until the wearer closes it, taps its button, or makes a change that takes it down, for a line whose
   * button is the only way back. The face's model says which steps take it down. A refused change leaves it up,
   * and so does an undo the model says leaves it standing. An undo of the change that took it down brings it back.
   */
  stays?: boolean;
  /** The staying toast a plain line covers, which comes back once the line goes by itself. */
  under?: Toast<C>;
}

/** How long a toast stays up. */
export const TOAST_MS = 4000;

/**
 * How long a toast stays up before it goes by itself.
 *
 * @param toast The toast, or null for none.
 * @return The wait in ms, or null for no toast or one that stays until the wearer acts on it.
 */
export function toastLasts(toast: Toast<unknown> | null): number | null {
  return toast && !toast.stays ? TOAST_MS : null;
}

/** A staying toast a change took down, and the Doc that change made, so stepping off that Doc brings the toast back. */
export interface Parked<F, T> {
  after: Doc<F>;
  toast: T;
}

/** The shell's fields of the store's state. A face's page state sits beside them in the same object. */
export interface ShellState<F, C, T extends Toast<C> = Toast<C>> {
  history: History<Doc<F>>;
  /** The line along the foot, or null for none. */
  toast: T | null;
  /** A staying toast a change took down, kept for this visit only, so undoing that change brings it back. */
  parked: Parked<F, T> | null;
  saveState: SaveState;
  /** The tab's page open over the home page, or null for home. */
  page: string | null;
  /** The sheet open over everything, or null for none. */
  sheet: string | null;
  /** The sheet closing the open one goes back to, such as a library sheet under its Import, or null for none. */
  sheetBack: string | null;
  /** The text an export sheet shows. */
  exportText: string;
}

/** The actions the shell answers. Every other action is the face page's. */
export type ShellAction<F, C> =
  /**
   * One change as one undo step. note is the line a change says when its model says nothing, such as a panel
   * the plugin editor saved on its way out. That line offers Undo whenever the change went in.
   */
  | { type: 'change'; change: C | ShellChange; note?: string }
  /**
   * A change to the face's part that is how the page looks rather than a change to the watch, such as keeping
   * the watch in view. It takes no undo step, and every Doc in the history takes it, so an undo never takes it
   * back. It still saves, since it is part of the Doc.
   */
  | { type: 'set'; update: (face: F) => F }
  | { type: 'undo' }
  | { type: 'redo' }
  /**
   * A backup's picked groups going in as one undo step, with the toast's line. fresh says whether the backup
   * brought the face's panels of its own, which takes a staying toast down and starts a fresh readings handout.
   */
  | { type: 'importBackup'; doc: Doc<F>; note: string; fresh: boolean }
  | { type: 'toast'; text: string | null }
  | { type: 'saveState'; state: SaveState }
  /** Opens a tab's page over home, or goes back home for null. */
  | { type: 'page'; page: string | null }
  /**
   * Opens a sheet, or closes it for null. back names the sheet closing this one goes back to, and exportText
   * the text an export sheet shows.
   */
  | { type: 'sheet'; sheet: string | null; back?: string | null; exportText?: string };

const SHELL_ACTIONS = ['change', 'set', 'undo', 'redo', 'importBackup', 'toast', 'saveState', 'page', 'sheet'];

/**
 * Whether an action is one the shell answers.
 *
 * @param action The action.
 * @return True for a shell action.
 */
export function isShellAction<F, C>(action: { type: string }): action is ShellAction<F, C> {
  return SHELL_ACTIONS.includes(action.type);
}

/**
 * The shell's fields a page opens on.
 *
 * @param doc The Doc the page read.
 * @param toast The line the page opens with, or null.
 * @return The fields, with nothing to undo, on the home page with no sheet open.
 */
export function startShell<F, C, T extends Toast<C>>(doc: Doc<F>, toast: T | null = null): ShellState<F, C, T> {
  return { history: startHistory(doc), toast, parked: null, saveState: 'saved', page: null, sheet: null, sheetBack: null, exportText: '' };
}

/**
 * A history with one look change made to every Doc in it, so an undo never takes it back.
 *
 * @param history The history.
 * @param update The change to the face's part.
 * @return The history with every Doc changed.
 */
export function setEverywhere<F>(history: History<Doc<F>>, update: (face: F) => F): History<Doc<F>> {
  const set = (doc: Doc<F>) => {
    const copy = { ...doc, face: update(doc.face) };

    // the readings handout kept for a Doc across a backup import follows it to its copy
    copiedDoc(doc, copy);

    return copy;
  };

  return { past: history.past.map(set), now: set(history.now), future: history.future.map(set) };
}

/** The face page's half of each step, run beside the shell's. */
export interface PageRules<F, C, S, A> {
  /** The face page's own actions. */
  reduce(state: S, action: A): S;
  /**
   * Whether an undo or a redo can run now. A page holding a draft outside the history, such as an open
   * editor, rests them, since a step would change the Doc under the draft.
   */
  canStep?(state: S, step: 'undo' | 'redo'): boolean;
  /**
   * The face page's half of a shell action, on the state the shell's half left.
   *
   * @param next The state after the shell's half.
   * @param before The state the action met.
   * @param action The action.
   * @param outcome What the face's model said about a face change, or null for any other action.
   * @return The state with the page's half done.
   */
  after?(next: S, before: S, action: ShellAction<F, C>, outcome: FaceOutcome<F> | null): S;
}

/**
 * Makes the reducer for one face.
 *
 * @param model The face's model, for its changes and its toast rules.
 * @param rules The face page's half of each step.
 * @return The reducer, for the shell's actions and the page's alike.
 */
export function makeShellReducer<F, C extends { type: string }, T extends Toast<C>, S extends ShellState<F, C, T>, A extends { type: string }>(
  model: Pick<FaceModel<F, C>, 'apply' | 'offersUndo' | 'givesWay' | 'keepsToast'>,
  rules: PageRules<F, C, S, A>
): (state: S, action: ShellAction<F, C> | A) => S {
  const after = (next: S, before: S, action: ShellAction<F, C>, outcome: FaceOutcome<F> | null = null) => (rules.after ? rules.after(next, before, action, outcome) : next);
  const canStep = (state: S, step: 'undo' | 'redo') => !rules.canStep || rules.canStep(state, step);

  /** Whether a staying toast is still up after a step from one Doc to the next. */
  function staysUp(toast: T | null, before: Doc<F>, next: Doc<F>): boolean {
    return Boolean(toast && toast.stays) && (!model.keepsToast || model.keepsToast(before.face, next.face));
  }

  /** What is parked once a change or an import goes in: the staying toast it took down, or what was parked already. */
  function parkedAfter(state: S, history: History<Doc<F>>, toast: T | null): Parked<F, T> | null {
    return state.toast && state.toast.stays && toast !== state.toast ? { after: history.now, toast: state.toast } : state.parked;
  }

  /**
   * A line over a staying toast holds it underneath, so a step on the Doc sees the staying toast, as if the line
   * had already gone. A move then keeps it up and a removal parks it, rather than the line taking it away.
   */
  function seen(state: S, action: ShellAction<F, C>): S {
    const steps = action.type === 'undo' || action.type === 'redo' || action.type === 'importBackup' || action.type === 'change';

    return steps && state.toast && state.toast.under ? { ...state, toast: state.toast.under as T } : state;
  }

  function reduce(state: S, action: ShellAction<F, C>): S {
    switch (action.type) {
      case 'change': {
        const now = state.history.now;
        const shell = isShellChange(action.change);
        let outcome: FaceOutcome<F> | null = null;
        let doc: Doc<F>;
        let note: string | undefined;

        if (isShellChange(action.change)) {
          ({ doc, note } = applySetting(now, action.change));
        } else {
          outcome = model.apply(now.face, action.change, now.settings);
          doc = outcome.face === now.face ? now : { ...now, face: outcome.face };
          note = outcome.note;
        }

        // the caller's line stands in only where the model has nothing to say, and never for a change turned away
        const own = !note && action.note !== undefined && doc !== now;

        if (own) {
          note = action.note;
        }

        const change = action.change as C;
        const history = push(state.history, doc);
        const changed = history !== state.history;
        // a later change clears the toast, so its Undo never takes back a change other than the one it names. a
        // staying toast stays until the model says a step takes it down or a change that went in gives way to its
        // own line, so a refused change still leaves the way back. the status bar's Undo still takes a change
        // back while its line is hidden. a change that takes it down parks it, for its undo to bring back
        // a caller's own line always offers Undo, so it takes a staying toast down as any change with Undo does
        const kept = staysUp(state.toast, now, history.now) && !(changed && note && !shell && (own || (model.givesWay ? model.givesWay(change) : model.offersUndo(change))));
        const offers = own || (shell ? action.change.type === 'reset' : model.offersUndo(change));
        const made = note ? ({ text: note, undo: changed && offers } as T) : null;
        const toast = kept ? state.toast : made || (changed ? null : state.toast);

        return after({ ...state, history, toast, parked: changed ? parkedAfter(state, history, toast) : state.parked }, state, action, outcome);
      }

      case 'set': {
        const history = setEverywhere(state.history, action.update);
        const steps = (each: History<Doc<F>>) => [...each.past, each.now, ...each.future];
        const parked = state.parked;
        // the parked toast's Doc was swapped one for one, so it follows to its copy
        const copy = parked ? steps(history)[steps(state.history).indexOf(parked.after)] : undefined;

        return after({ ...state, history, parked: parked && copy ? { ...parked, after: copy } : null }, state, action);
      }

      // the import's Doc is worked out by the backup, so it lands here whole, and its toast offers Undo. one that
      // brought the face's own panels takes them away, so it gives way as any change that takes something away does
      case 'importBackup': {
        const history = push(state.history, action.doc);

        if (history === state.history) {
          return state;
        }

        const toast = !action.fresh && staysUp(state.toast, state.history.now, history.now) ? state.toast : ({ text: action.note, undo: true } as T);

        return after({ ...state, history, toast, parked: parkedAfter(state, history, toast) }, state, action);
      }

      // an undo off the Doc whose change took a staying toast down brings that toast back
      case 'undo': {
        if (!canStep(state, 'undo')) {
          return state;
        }

        const history = undo(state.history);
        const parked = state.parked;
        const back = parked && history !== state.history && state.history.now === parked.after;

        return after({ ...state, history, toast: back ? parked.toast : staysUp(state.toast, state.history.now, history.now) ? state.toast : null }, state, action);
      }

      // a redo onto that Doc takes it down again
      case 'redo': {
        if (!canStep(state, 'redo')) {
          return state;
        }

        const history = redo(state.history);
        const gone = state.parked && history !== state.history && history.now === state.parked.after;

        return after({ ...state, history, toast: !gone && staysUp(state.toast, state.history.now, history.now) ? state.toast : null }, state, action);
      }

      // a line over a staying toast holds it, and puts it back once the line goes by itself. the staying toast's own
      // close turns it down, so an undo no longer brings it back
      case 'toast': {
        const toast = state.toast;
        const under = toast && (toast.stays ? toast : toast.under);

        if (action.text) {
          return { ...state, toast: (under ? { text: action.text, undo: false, under } : { text: action.text, undo: false }) as T };
        }

        return toast && toast.stays ? { ...state, toast: null, parked: null } : { ...state, toast: (under || null) as T | null };
      }

      case 'saveState':
        return { ...state, saveState: action.state };

      case 'page':
        return after({ ...state, page: action.page }, state, action);

      case 'sheet':
        return after({ ...state, sheet: action.sheet, sheetBack: action.back ?? null, exportText: action.exportText ?? state.exportText }, state, action);

      default:
        return state;
    }
  }

  return (state: S, action: ShellAction<F, C> | A) => (isShellAction<F, C>(action) ? reduce(seen(state, action), action) : rules.reduce(state, action as A));
}
