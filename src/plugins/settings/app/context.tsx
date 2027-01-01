/**
 * Puts the shell's store on the page: the reducer, the host, and the save that runs after every change.
 *
 * The face hands over its model and its reducer, which answers the shell's actions and its page's own, and
 * draws its page under the provider. useShell and useFace read the store back from anywhere under it.
 */

import { createContext } from 'preact';
import type { ComponentChildren } from 'preact';
import { useContext, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { PanelCatalogue, SlotAssignment } from '../../../ts/readings/plugin-panels';
import type { Host } from './host/host';
import type { Page } from './rows/page';
import { writeDoc } from './store/doc';
import type { Doc, ShellChange } from './store/doc';
import { carryHandout, importHandout, startHandouts, stepHandout } from './plugins/handouts';
import type { SentHandout } from './plugins/handouts';
import { createSaver } from './store/save';
import { toastLasts } from './store/shell';
import type { ShellAction, ShellState, Toast } from './store/shell';
import type { FaceModel, Settings, Written } from './types';

export interface ShellStore<F, C, S, A> {
  /** The face's model as the provider was handed it, for a part that reads values the way the page opens them. */
  model: ShellModel<F, C>;
  host: Host;
  platform: string;
  /** The page as the phone folded it, with its sections, rows, and defaults. */
  page: Page;
  state: S;
  doc: Doc<F>;
  settings: Settings;
  dispatch: (action: ShellAction<F, C> | A) => void;
  /** Makes one change, a settings row's or the face's, as one undo step. */
  change: (change: C | ShellChange) => void;
  /** Makes a change to the face's part that takes no undo step, across every Doc in the history. */
  set: (update: (face: F) => F) => void;
  /** What the Doc writes, worked out once per change, which the readings counter reads. */
  written: Written;
  /** Where the last save the phone took put each reading, which the next save hands out from. */
  assignment: SlotAssignment;
  /** The phone's plugins, their last readings, and the complication picks, for a face with Plugin panels. */
  catalogue: PanelCatalogue;
  /** Reads one plugin afresh and keeps the catalogue it hands back. */
  readPlugin: (uuid: string) => Promise<void>;
  /** Sends a save that failed straight away rather than waiting for the next try. */
  retry: () => void;
  /**
   * Sends the Doc as it stands in this call, changes not yet drawn included, for a page about to go or a box
   * the wearer just finished. Does nothing when that Doc is already sent.
   */
  saveNow: () => void;
}

// the store's types are the face's, so the context holds any face's and each hook hands it back typed
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ShellContext = createContext<ShellStore<any, any, any, any> | null>(null);

/**
 * The store's saveNow, or one that does nothing outside the provider, for a part that also draws on its own.
 *
 * @return What sends the Doc at once.
 */
export function useSaveNow(): () => void {
  const store = useContext(ShellContext);

  return store ? store.saveNow : () => undefined;
}

/**
 * The shell's store, from anywhere under the provider.
 *
 * @return The store.
 */
export function useShell<F, C, S, A>(): ShellStore<F, C, S, A> {
  const store = useContext(ShellContext);

  if (!store) {
    throw new Error('useShell outside the ShellProvider');
  }

  return store;
}

/**
 * The face's part of the Doc and the two ways to change it, from anywhere under the provider.
 *
 * @return The part as it stands, a change that takes an undo step, and one that takes none.
 */
export function useFace<F, C>(): { face: F; change: (change: C | ShellChange) => void; set: (update: (face: F) => F) => void } {
  const store = useShell<F, C, unknown, never>();

  return { face: store.doc.face, change: store.change, set: store.set };
}

/** What the provider asks of the face's model: its read, for a backup's import, and its write, for every save. */
type ShellModel<F, C> = Pick<FaceModel<F, C & { type: string }>, 'read' | 'write'>;

interface Props<F, C extends { type: string }, S, A> {
  model: ShellModel<F, C>;
  /** The reducer for the shell's actions and the face page's own. */
  reduce: (state: S, action: ShellAction<F, C> | A) => S;
  /** The state the page opens on, asked for once. */
  start: () => S;
  host: Host;
  platform: string;
  page: Page;
  /** True when the host cannot keep a save, so the bar says so from the first paint. */
  notKept?: boolean;
  /** Where the watch reads each placed Plugin panel from, as the phone keeps it. */
  assignment: SlotAssignment;
  /** The phone's plugins as the page opened, or none for a face without Plugin panels. */
  catalogue?: PanelCatalogue;
  children: ComponentChildren;
}

/** The catalogue of a face without Plugin panels, or of a phone with no plugins. */
export const EMPTY_CATALOGUE: PanelCatalogue = { plugins: [], copy: {}, complications: [] };

/**
 * Puts the store on the page for everything under it.
 *
 * @param props The face's model and reducer, the opening state, the host, the watch, the folded page, the last handout, the catalogue, and what it holds.
 * @return The provider.
 */
export function ShellProvider<F, C extends { type: string }, T extends Toast<C>, S extends ShellState<F, C, T>, A>({ model, reduce, start, host, platform, page, notKept = false, assignment, catalogue: firstCatalogue = EMPTY_CATALOGUE, children }: Props<F, C, S, A>) {
  // the state runs ahead of the drawing, so a page about to go saves a change made in the same moment. a
  // hidden page never draws again, and the save that follows a draw would never go
  const latest = useRef<S | null>(null);
  const reduceNow = useRef(reduce);
  const [, redraw] = useState(0);
  const [catalogue, setCatalogue] = useState(firstCatalogue);

  reduceNow.current = reduce;
  latest.current = latest.current || { ...start(), saveState: notKept ? 'offline' : 'saved' };

  const [dispatch] = useState(() => (action: ShellAction<F, C> | A) => {
    const before = latest.current as S;
    const after = reduceNow.current(before, action);

    if (after !== before) {
      latest.current = after;
      redraw((count) => count + 1);
    }
  });
  const state = latest.current;
  const doc = state.history.now;
  // each save hands the readings out from where the last save the phone took put them, so a reading keeps
  // its slots. the values sent are tied to the handout behind them, which carries forward once they land.
  // handouts.ts keeps it right across a backup import
  const handouts = useRef(startHandouts(assignment));
  const sentWith = useRef(new WeakMap<object, SentHandout>());
  const written = useMemo(() => writeDoc(model, doc, handouts.current.now), [model, doc]);
  const saver = useMemo(
    () =>
      createSaver({
        save: (values) =>
          host.saveSettings(values).then((answer) => {
            const sent = sentWith.current.get(values);

            if (sent && !(answer && answer.error)) {
              carryHandout(handouts.current, sent);
            }

            return answer;
          }),
        onState: (saveState) => dispatch({ type: 'saveState', state: saveState }),
      }),
    [host]
  );
  // the Doc just read is what the phone already keeps, so it is never sent. every later Doc is, an undo back
  // to the opening one included, so the phone never keeps a change the page dropped
  const sentDoc = useRef(doc);
  const send = (next: Doc<F>, values: Written, now: boolean) => {
    sentDoc.current = next;

    if (values.assignment) {
      sentWith.current.set(values.values, { handout: values.assignment, generation: handouts.current.generation });
    }

    saver.change(values.values, now);

    if (values.refused) {
      dispatch({ type: 'saveState', state: 'refused' });
    }
  };
  const saveNow = () => {
    const now = (latest.current as S).history.now;

    if (now === sentDoc.current) {
      saver.flush(true);
      return;
    }

    send(now, now === doc ? written : writeDoc(model, now, handouts.current.now), true);
  };

  useEffect(() => {
    // a Doc saveNow already sent goes no second time
    if (doc !== sentDoc.current) {
      send(doc, written, false);
    }
  }, [doc]);

  // a page going away sends what it has in this same call, a save that failed included, rather than after
  // the next draw or the retry wait. the phone's web view can hide the page without unloading it, so going
  // out of view counts as well
  const saveNowLatest = useRef(saveNow);

  saveNowLatest.current = saveNow;

  useEffect(() => {
    const flush = () => saveNowLatest.current();
    const hidden = () => {
      if (document.visibilityState === 'hidden') {
        saveNowLatest.current();
      }
    };

    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', hidden);

    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [saver]);

  useEffect(() => {
    const lasts = toastLasts(state.toast);

    if (lasts === null) {
      return undefined;
    }

    const timer = setTimeout(() => dispatch({ type: 'toast', text: null }), lasts);

    return () => clearTimeout(timer);
  }, [state.toast]);

  const store: ShellStore<F, C, S, A> = {
    model,
    host,
    platform,
    page,
    state,
    doc,
    settings: doc.settings,
    dispatch: (action) => {
      const { past, now, future } = (latest.current as S).history;
      const step = action as ShellAction<F, C>;

      // a backup's panel ids can name other panels on this phone, so the handout swaps as an import that brought
      // the face's own panels goes in, and again as an undo or redo steps back across one
      if (step.type === 'importBackup' && step.fresh) {
        importHandout(handouts.current, now, step.doc);
      } else if (step.type === 'undo') {
        stepHandout(handouts.current, now, past[past.length - 1]);
      } else if (step.type === 'redo') {
        stepHandout(handouts.current, now, future[0]);
      }

      dispatch(action);
    },
    change: (change) => dispatch({ type: 'change', change }),
    set: (update) => dispatch({ type: 'set', update }),
    written,
    assignment: handouts.current.now,
    catalogue,
    readPlugin: (uuid) => host.readPlugin(uuid).then(setCatalogue),
    retry: () => saver.flush(),
    saveNow,
  };

  return <ShellContext.Provider value={store}>{children}</ShellContext.Provider>;
}
