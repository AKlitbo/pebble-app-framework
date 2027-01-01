/**
 * Specs for the page state and reducer of a face whose looks are saved setups with plugin pages, over a made up
 * face whose setups each hold a number.
 *
 * A spot names a place on the setup it was picked on, so a step that opens another setup has to let go of it, or a
 * Save & Place would land on a setup out of view. The editor works on the open setup, so its one undo must not move
 * the page off it. An undo that takes away the panel the editor has open has to close the editor, and a face's own
 * step after a plugin page action has to run on the state that action left.
 */

import { describe, expect, test } from 'vitest';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { draftFor, newEditId } from '../plugins/editor/plugin-editor.ts';
import type { LibraryPanel } from '../plugins/plugin-view';
import type { FaceModel } from '../types';
import { setupsPage } from './setups-page';
import type { SetupsPageAction, SetupsPageState } from './setups-page';
import type { ShellAction } from '../store/shell';

/** The made up face: five setups each holding a number, empty ones as null, and the Plugin panel library. */
interface Toy {
  setups: (number | null)[];
  day: number;
  night: number;
  quiet: number;
  library: LibraryPanel[];
}

/** Its changes: a setup's number, and saving a panel into the library. */
type ToyChange = { type: 'number'; setup: number; value: number } | { type: 'savePanel'; panel: LibraryPanel };

/** Where its picker opens: a spot on the open setup. */
interface ToyPick {
  spot: number;
}

/** The made up face's model, with only what the reducer reads. */
const MODEL: Pick<FaceModel<Toy, ToyChange>, 'apply' | 'offersUndo'> = {
  apply: (face, change) => {
    if (change.type === 'savePanel') {
      return { face: { ...face, library: [...face.library, change.panel] } };
    }

    const setups = face.setups.slice();

    setups[change.setup] = change.value;
    return { face: { ...face, setups } };
  },
  offersUndo: () => true,
};

/** A plugin panel with nothing picked, saved under an id. */
function panel(id: string): PanelDef {
  return { ...(draftFor(newEditId('1x2'), []) as PanelDef), id, name: 'Panel ' + id };
}

type State = SetupsPageState<Toy, ToyChange, ToyPick>;
type Action = ShellAction<Toy, ToyChange> | SetupsPageAction<ToyPick>;

const PAGE = setupsPage<Toy, ToyChange, ToyPick>(MODEL, { count: 5, opensOn: 'look' });

/** The page as it opens, on the Day setup, the second one. */
function opened(): State {
  return PAGE.start({ settings: {}, face: { setups: [1, 2, 3, null, null], day: 1, night: -1, quiet: -1, library: [] } }, null);
}

/** Runs actions one after another from a state. */
function run(state: State, actions: Action[]): State {
  return actions.reduce(PAGE.reduce, state);
}

describe('setupsPage', () => {
  /** The page opens on the setup the watch wears by day, on the face's own page, so the first draw pushes no history. */
  test('opens on the Day setup and the face\'s page', () => {
    const result = opened();

    expect([result.open, result.page]).toEqual([1, 'look']);
  });

  /** A new panel's spot named a place on the setup it was picked on, so Save & Place would fill a setup out of view. */
  test('lets go of a new panel\'s spot and the picker\'s when another setup opens', () => {
    const start = run(opened(), [{ type: 'edit', id: newEditId('1x2'), at: 2 }]);

    const result = run(start, [{ type: 'openSetup', setup: 3 }]);

    expect([result.open, result.editAt, result.pickAt]).toEqual([3, null, null]);
  });

  /** An undo lands on the setup it changed, so the wearer sees what came back. */
  test('opens the setup an undo changed', () => {
    const start = run(opened(), [{ type: 'change', change: { type: 'number', setup: 0, value: 9 } }, { type: 'openSetup', setup: 2 }]);

    const result = run(start, [{ type: 'undo' }]);

    expect(result.open).toBe(0);
  });

  /** A library change made elsewhere can take away the open editor's panel, which would leave an editor for nothing. */
  test('closes an editor whose panel is gone from the library', () => {
    const start = { ...opened(), editing: 'p1' };

    const result = run(start, [{ type: 'openSetup', setup: 2 }]);

    expect(result.editing).toBeNull();
  });

  /** An editor on a panel the library holds stays open whatever else the page does. */
  test('keeps an editor whose panel is in the library', () => {
    const start = run(opened(), [{ type: 'change', change: { type: 'savePanel', panel: panel('p1') } }, { type: 'edit', id: 'p1' }]);

    const result = run(start, [{ type: 'openSetup', setup: 2 }]);

    expect(result.editing).toBe('p1');
  });

  /** A face whose sheet opens again after backing out of a picker reads the picker's spot from before the action. */
  test('runs the face\'s own step on what a plugin page action left', () => {
    type Backed = State & { backFrom: number | null };
    const page = setupsPage<Toy, ToyChange, ToyPick, Backed>(MODEL, {
      count: 5,
      opensOn: 'look',
      pluginAction: (next, before, action) => (action.type === 'pick' && action.at === null && before.pickAt ? { ...next, backFrom: before.pickAt.spot } : next),
    });
    const start: Backed = { ...page.start({ settings: {}, face: opened().history.now.face }, null), backFrom: null };

    const result = [{ type: 'pick', at: { spot: 4 } }, { type: 'pick', at: null }].reduce((state, action) => page.reduce(state, action as Action), start);

    expect([result.pickAt, result.backFrom]).toEqual([null, 4]);
  });
});
