/**
 * The made up face's store, for the plugin pages' specs that mount a page. It runs the shell's reducer with the
 * plugin pages' half beside it, the way a face's own store does, so a spec drives the pages through the same
 * undo list and page state a face gives them.
 *
 * Nothing in the app imports it, so a face's page never bundles it.
 */

import type { ComponentChildren } from 'preact';
import { createContext } from 'preact';
import { useContext, useMemo, useReducer } from 'preact/hooks';
import { assignmentFrom } from '../../../../ts/readings/plugin-panels';
import type { PanelCatalogue } from '../../../../ts/readings/plugin-panels';
import type { Host } from '../host/host';
import { makeShellReducer, startShell } from '../store/shell';
import type { ShellAction, ShellState } from '../store/shell';
import { FAKE_MODEL, FAKE_RULES, fakePorts, fakeWrite } from './fake-face';
import type { FakeChange, FakeFace, FakePickAt } from './fake-face';
import { editorGone, pluginCanStep, pluginPageAfter, reducePluginPage, startPluginPage } from './page-state';
import type { PluginPageAction, PluginPageState, PluginToast } from './page-state';
import { PluginsProvider } from './ports';
import type { PluginPorts, PluginStore } from './ports';

/** The made up face's page state: the shell's, the plugin pages', and the look open. */
export interface FakeState extends ShellState<FakeFace, FakeChange, PluginToast<FakeChange>>, PluginPageState<number, FakePickAt> {
  open: number;
}

/** Every action the made up face's store answers. */
export type FakeAction = ShellAction<FakeFace, FakeChange> | PluginPageAction<number, FakePickAt>;

const reduceShell = makeShellReducer<FakeFace, FakeChange, PluginToast<FakeChange>, FakeState, PluginPageAction<number, FakePickAt>>(FAKE_MODEL, {
  reduce: reducePluginPage,
  canStep: pluginCanStep,
  after: (next, before, action) => pluginPageAfter(next, before, action, FAKE_RULES),
});

/**
 * The made up face's reducer, letting go of an editor whose panel is gone after each action.
 *
 * @param state The state.
 * @param action The action.
 * @return The state after it.
 */
export function fakeReduce(state: FakeState, action: FakeAction): FakeState {
  const next = reduceShell(state, action);

  return editorGone(next, next.history.now.face.library) ? { ...next, editing: null } : next;
}

/**
 * The state a page of the made up face opens on.
 *
 * @param face The part.
 * @return The state, on the Day look with nothing open.
 */
export function fakeState(face: FakeFace): FakeState {
  return { ...startShell<FakeFace, FakeChange, PluginToast<FakeChange>>({ settings: {}, face }), ...startPluginPage<number, FakePickAt>(), open: face.day };
}

/** What a spec reads back from the mounted store. */
export interface FakeStore {
  state: FakeState;
  dispatch: (action: FakeAction) => void;
}

const FakeContext = createContext<FakeStore | null>(null);

/**
 * The mounted store, from anywhere under `FakePlugins`.
 *
 * @return The state and its dispatch.
 */
export function useFakeStore(): FakeStore {
  return useContext(FakeContext) as FakeStore;
}

/** The spot the picker reads while it is closed. */
const NO_PICK: FakePickAt = { spot: 0 };

interface Props {
  face: FakeFace;
  catalogue: PanelCatalogue;
  host: Host;
  /** The face's answers, for a spec that changes one. Left out, the made up face's own. */
  ports?: PluginPorts<FakeFace, FakeChange, number, FakePickAt>;
  children: ComponentChildren;
}

/**
 * The made up face's store on the page, with its answers for the plugin pages under it.
 *
 * @param props The part it opens on, the phone's plugins, the host, the face's answers, and the pages under it.
 * @return The provider.
 */
export function FakePlugins({ face, catalogue, host, ports: given, children }: Props) {
  const [state, dispatch] = useReducer(fakeReduce, face, fakeState);
  const ports = useMemo(() => given || fakePorts(), [given]);
  const now = state.history.now.face;
  const assignment = useMemo(() => assignmentFrom([], []), []);
  const written = useMemo(() => fakeWrite(now), [now]);
  const store: PluginStore<FakeFace, FakeChange, number, FakePickAt> = {
    ports,
    face: now,
    page: { open: state.open, editing: state.editing, editAt: state.editAt, pickAt: state.pickAt || NO_PICK, areaTab: state.areaTab, focusPanel: state.focusPanel, headerBefore: state.headerBefore, editorUndo: state.toast ? state.toast.editorUndo : undefined },
    host,
    catalogue,
    assignment,
    written,
    readPlugin: () => Promise.resolve(),
    dispatch,
    change: (change) => dispatch({ type: 'change', change }),
  };

  return (
    <FakeContext.Provider value={{ state, dispatch }}>
      <PluginsProvider value={store as PluginStore}>{children}</PluginsProvider>
    </FakeContext.Provider>
  );
}
