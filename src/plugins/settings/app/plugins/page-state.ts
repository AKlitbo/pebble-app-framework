/**
 * The page state the plugin pages need, and its half of the face's reducer: which panel the plugin editor has
 * open and where it opened from, where the picker was opened, which tab the Plugins & Complications page shows,
 * and the headers a visit turned off.
 *
 * A face keeps these fields in its own page state beside the shell's, answers the plugin actions with
 * `reducePluginPage`, and runs `pluginPageAfter` in its page rules' `after`, so its undo list and its other
 * pages see every change the plugin pages make. None of it saves, since it is how the page stands rather than
 * what the watch wears.
 */

import type { ShellChange } from '../store/doc';
import type { ShellAction, ShellState, Toast } from '../store/shell';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { PLUGINS_PAGE } from './ports';
import type { AreaTab, LibraryChange, PluginFace } from './ports';

/** The id of the sheet the picker opens in, which a face lists with `PickSheet` among its sheets. */
export const PICK_SHEET = 'pick';

/**
 * The plugin pages' fields of the page state. `S` is where a panel goes on a look, as the face counts places,
 * and `P` is where the picker was opened, which can be a placed panel to swap.
 */
export interface PluginPageState<S, P> {
  /** The plugin panel open in the editor, by its library id or a new panel's editing id. */
  editing: string | null;
  /**
   * Where the editor was opened from: the Plugins & Complications page, or the face's home page, which opens
   * the page straight into the editor. Back from the editor goes to whichever it was.
   */
  editFrom: 'area' | 'builder';
  /** The open spot a new plugin panel was started from, which its Save & Place fills, or null for none. */
  editAt: S | null;
  /** Where the picker sheet was opened, while it is open. */
  pickAt: P | null;
  areaTab: AreaTab;
  /**
   * The plugin panel card that wears a tint after its editor closes, so the wearer sees which one they edited. It
   * goes as the page closes or the editor opens again, so the tint never greets a later visit.
   */
  focusPanel: string | null;
  /**
   * The header each library panel had before its header went off on this visit, by its library id, so
   * Header On brings that one back. It lives in the page state rather than the Doc, so it never saves.
   */
  headerBefore: Record<string, PanelDef['header']>;
}

/** The toast, with what a delete from the open editor took. */
export interface PluginToast<C> extends Toast<C> {
  /**
   * The complication variation a delete took while the plugin editor stayed open on the next one. Its Undo works
   * with the editor open, since the editor's draft is not in the history, and opens the editor on it again.
   */
  editorUndo?: string;
}

/** The plugin pages' own actions, which `reducePluginPage` answers. */
export type PluginPageAction<S, P> =
  | { type: 'edit'; id: string | null; /** For a new plugin panel, the open spot it was started from. */ at?: S }
  /** Opens the picker where it was asked for, or closes it. back takes a swap's picker back to the panel it was swapping. */
  | { type: 'pick'; at: P | null; back?: boolean }
  | { type: 'areaTab'; tab: AreaTab; focus?: string };

/**
 * What the plugin page's half of the reducer asks of a face whose own changes set a panel's header, past the
 * plugin editor's save, which it reads itself.
 */
export interface PluginRules<C> {
  /** The library panel one of the face's own changes sets a header on, and the header, or none for a change that sets none. */
  header?(change: C | ShellChange): { id: string; header: PanelDef['header'] } | undefined;
}

/** A change as one of the library changes the plugin pages make, or null for any other. */
function libraryChange(change: unknown): LibraryChange | null {
  const type = (change as { type?: unknown }).type;

  return type === 'savePanel' || type === 'deletePanel' || type === 'duplicatePanel' ? (change as LibraryChange) : null;
}

/** The whole state the plugin page's half reads and writes: the shell's fields and its own. */
type State<F, C, S, P> = ShellState<F, C, PluginToast<C>> & PluginPageState<S, P>;

/**
 * The plugin pages' fields a page opens on.
 *
 * @return The fields, with no editor open, no picker, and the Complications tab.
 */
export function startPluginPage<S, P>(): PluginPageState<S, P> {
  return { editing: null, editFrom: 'area', editAt: null, pickAt: null, areaTab: 'complications', focusPanel: null, headerBefore: {} };
}

/**
 * Answers one of the plugin pages' own actions.
 *
 * @param state The page state.
 * @param action The action.
 * @return The state after it.
 */
export function reducePluginPage<F, C, S, P, T extends State<F, C, S, P>>(state: T, action: PluginPageAction<S, P>): T {
  switch (action.type) {
    // the plugin editor lives on the Plugins & Complications page, so opening it from home opens the page
    case 'edit':
      // an editor opened from home closes back to it, as its back arrow does, and the card it tinted is out of view
      if (!action.id) {
        return state.editFrom === 'builder' ? { ...state, editing: null, page: null, focusPanel: null } : { ...state, editing: null };
      }

      // an editor moving to another panel while open, as a complication's size tabs do, keeps where it was
      // opened from, since the page is already Plugins under an editor opened from home
      if (state.editing !== null) {
        return { ...state, editing: action.id, editAt: action.at ?? null };
      }

      // a passing line is about the page the editor opens over, such as a save that could not place its panel,
      // so it goes rather than sit over the editor's own controls. a line that stays keeps waiting for the
      // wearer. the last tint goes too, so a card edited twice tints afresh as the editor closes
      return { ...state, editing: action.id, page: PLUGINS_PAGE, editFrom: state.page === PLUGINS_PAGE ? 'area' : 'builder', editAt: action.at ?? null, toast: state.toast && (state.toast.stays ? state.toast : (state.toast.under as PluginToast<C> | undefined) || null), focusPanel: null };

    case 'pick':
      // a place is whatever the face counts places by, a number among them, so only null closes the picker
      return action.at !== null ? { ...state, sheet: PICK_SHEET, sheetBack: null, pickAt: action.at } : { ...state, sheet: null, sheetBack: null, pickAt: null };

    // a tab opened with a card to tint tints it, and a plain tab tap lets the last tint go, since the tint has
    // already shown and a list drawn anew would play it again
    case 'areaTab':
      return { ...state, areaTab: action.tab, focusPanel: action.focus ?? null };
    default:
      return state;
  }
}

/**
 * Whether an action is one of the plugin pages' own.
 *
 * @param action The action.
 * @return True for an action `reducePluginPage` answers.
 */
export function isPluginPageAction<S, P>(action: { type: string }): action is PluginPageAction<S, P> {
  return action.type === 'edit' || action.type === 'pick' || action.type === 'areaTab';
}

/**
 * The header map with a panel's header kept, when a change turns a header that was on off. The plugin
 * editor's save counts as well as any look toggle of the face's, so Header On after either brings back the
 * same header.
 */
function keptHeader<F extends PluginFace, C, S, P>(state: State<F, C, S, P>, change: C | ShellChange, rules: PluginRules<C>): Record<string, PanelDef['header']> {
  const library = libraryChange(change);
  const set = library && library.type === 'savePanel' ? (library.panel.id ? { id: library.panel.id, header: library.panel.header } : undefined) : rules.header ? rules.header(change) : undefined;

  if (!set || set.header !== 'off') {
    return state.headerBefore;
  }

  const before = state.history.now.face.library.find((panel) => panel.id === set.id);

  return before && before.header !== 'off' ? { ...state.headerBefore, [set.id]: before.header } : state.headerBefore;
}

/**
 * The plugin pages' half of a shell action, for the face's page rules' `after`, on the state the shell's half
 * left. A face runs its own half on what this hands back.
 *
 * @param next The state after the shell's half.
 * @param before The state the action met.
 * @param action The action.
 * @param rules Which headers the face's own changes set, for a face with changes that set one.
 * @return The state with the plugin pages' half done.
 */
export function pluginPageAfter<F extends PluginFace, C, S, P, T extends State<F, C, S, P>>(next: T, before: T, action: ShellAction<F, C>, rules: PluginRules<C> = {}): T {
  switch (action.type) {
    case 'change': {
      const change = action.change;
      const changed = next.history !== before.history;
      const library = libraryChange(change);
      const deleted = library && library.type === 'deletePanel' ? library.id : undefined;
      // a variation deleted from the editor leaves it open on the next one, so its Undo has to work in there. a
      // panel deleted from its own editor closes it, so its line is an ordinary one
      const stays = before.editing !== null && deleted !== undefined && before.editing !== deleted;
      const made = next.toast !== null && next.toast !== before.toast;
      const result: T = { ...next, toast: made && changed && stays ? { ...(next.toast as PluginToast<C>), editorUndo: deleted } : next.toast, headerBefore: changed ? keptHeader(before, change, rules) : before.headerBefore };

      // a panel that is gone takes its editor with it
      if (deleted !== undefined && before.editing === deleted) {
        result.editing = null;
      }

      return result;
    }

    case 'importBackup':
      return { ...next, editing: null };

    // a variation deleted from the editor opens the editor on it again
    case 'undo': {
      const deleted = before.toast && before.toast.editorUndo;

      return { ...next, editing: before.editing !== null && deleted ? deleted : before.editing };
    }

    // a page that closes takes its editor and its tinted card with it
    case 'page':
      return action.page === PLUGINS_PAGE ? next : { ...next, editing: null, focusPanel: null };

    // the picker's spot goes with any sheet but its own
    case 'sheet':
      return { ...next, pickAt: action.sheet === PICK_SHEET ? before.pickAt : null };

    default:
      return next;
  }
}

/**
 * Whether an undo or a redo can run. The plugin editor's draft is not in the history, so Undo rests while it is
 * open and Cancel backs out. A variation deleted from the editor is the one step Undo takes back there.
 *
 * @param state The page state.
 * @param step The step asked for.
 * @return True when it can run now.
 */
export function pluginCanStep<C>(state: Pick<PluginPageState<unknown, unknown>, 'editing'> & { toast: PluginToast<C> | null }, step: 'undo' | 'redo'): boolean {
  return state.editing === null || (step === 'undo' && Boolean(state.toast && state.toast.editorUndo));
}

/**
 * Whether the editor is open on a library panel that is gone, as after an undo of the change that saved it, so
 * the face lets go of it rather than show an editor for nothing. A new panel's editor has nothing saved yet.
 *
 * @param state The page state.
 * @param library The library as it stands.
 * @return True when the editor's panel is gone.
 */
export function editorGone(state: Pick<PluginPageState<unknown, unknown>, 'editing'>, library: readonly PanelDef[]): boolean {
  return state.editing !== null && !state.editing.startsWith('new:') && !library.some((panel) => panel.id === state.editing);
}
