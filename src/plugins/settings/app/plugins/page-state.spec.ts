/**
 * Specs for the plugin pages' half of a face's reducer, run over the made up face's store.
 *
 * The editor holds a draft outside the undo list, so Undo rests while it is open, except for the one step that
 * takes back a variation the editor deleted, which opens the editor on it again. Back from the editor has to land
 * where it was opened from, and the card it tinted has to go with the page. A header turned off on this visit has
 * to come back as it was, and the picker's spot has to go with any other sheet.
 */

import { describe, expect, test } from 'vitest';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { draftFor, newEditId } from './editor/plugin-editor.ts';
import { fakeApply, fakeFace } from './fake-face';
import type { FakeFace } from './fake-face';
import { fakeReduce, fakeState } from './fake-store.tsx';
import type { FakeAction, FakeState } from './fake-store.tsx';
import { editorGone, pluginCanStep, reducePluginPage } from './page-state';

/** A plugin panel with nothing picked, saved under an id. */
function panel(id: string): PanelDef {
  return { ...(draftFor(newEditId('1x2'), []) as PanelDef), id, name: 'Panel ' + id };
}

/** Complication 1 with variations at Small and Big, as two taps on its tiles make them. */
function twoVariations(): FakeFace {
  const small = fakeApply(fakeFace(), { type: 'add', layout: 0, tile: { kind: 'complication', complication: 1, size: '1x2' } }).face;

  return fakeApply(small, { type: 'add', layout: 1, tile: { kind: 'complication', complication: 1, size: '2x2' } }).face;
}

/** Runs actions one after another from a state. */
function run(state: FakeState, actions: FakeAction[]): FakeState {
  return actions.reduce(fakeReduce, state);
}

describe('opening and closing the editor', () => {
  /** An editor opened from home has to open its tab's page under it, and say so, or back lands on the wrong page. */
  test('opens the Plugins page from home and remembers it came from home', () => {
    const result = run(fakeState(fakeFace()), [{ type: 'edit', id: newEditId('1x2') }]);

    expect([result.page, result.editFrom]).toEqual(['plugins', 'builder']);
  });

  /** Back from an editor opened from home went to the Plugins page, a page the wearer never asked for. */
  test('closes an editor opened from home back home, with no tint left', () => {
    const result = run(fakeState(fakeFace()), [{ type: 'edit', id: newEditId('1x2') }, { type: 'edit', id: null }]);

    expect([result.editing, result.page, result.focusPanel]).toEqual([null, null, null]);
  });

  /** A complication's size tabs move the editor between variations, and that move must not forget where it opened. */
  test('keeps where it opened from when it moves to another panel', () => {
    const start = run(fakeState(fakeFace()), [{ type: 'page', page: 'plugins' }, { type: 'edit', id: newEditId('1x2', 1) }]);

    const result = run(start, [{ type: 'edit', id: newEditId('2x2', 1) }]);

    expect([result.editing, result.editFrom]).toEqual([newEditId('2x2', 1), 'area']);
  });

  /** A page that closes under the editor would leave an editor for a page nobody sees. */
  test('closes the editor and its tint with its page', () => {
    const start = run(fakeState(fakeFace()), [{ type: 'page', page: 'plugins' }, { type: 'areaTab', tab: 'plugins', focus: 'p1' }, { type: 'edit', id: newEditId('1x2') }]);

    const result = run(start, [{ type: 'page', page: null }]);

    expect([result.editing, result.focusPanel]).toEqual([null, null]);
  });
});

describe('undo with the editor open', () => {
  /** An undo under the open editor would change the Doc beneath its draft. */
  test('rests while the editor is open', () => {
    const start = run(fakeState(fakeFace()), [{ type: 'change', change: { type: 'savePanel', panel: panel('p1') } }, { type: 'edit', id: 'p1' }]);

    const result = [pluginCanStep(start, 'undo'), run(start, [{ type: 'undo' }]).history.now.face.library.length];

    expect(result).toEqual([false, 1]);
  });

  /** Deleting one variation leaves the editor on the next, so the delete's Undo has to work in there and bring it back to view. */
  test('takes back a variation deleted from the editor and opens it again', () => {
    const face = twoVariations();
    const [small, big] = face.library.map((each) => each.id as string);
    const start = run(fakeState(face), [{ type: 'edit', id: big }, { type: 'change', change: { type: 'deletePanel', id: small } }]);

    const result = run(start, [{ type: 'undo' }]);

    expect([start.toast && start.toast.editorUndo, result.editing, result.history.now.face.library.length]).toEqual([small, small, 2]);
  });

  /** A panel deleted from its own editor closes it, so its line is an ordinary one with no way back into a closed editor. */
  test('closes the editor on a delete of its own panel, with an ordinary line', () => {
    const start = run(fakeState(fakeFace()), [{ type: 'change', change: { type: 'savePanel', panel: panel('p1') } }, { type: 'edit', id: 'p1' }]);

    const result = run(start, [{ type: 'change', change: { type: 'deletePanel', id: 'p1' } }]);

    expect([result.editing, result.toast && result.toast.editorUndo]).toEqual([null, undefined]);
  });
});

describe('the headers a visit turned off', () => {
  /** Header On after Header Off has to give back the header the panel had, not the one a new panel starts with. */
  test('keeps the header a save turned off', () => {
    const start = run(fakeState(fakeFace()), [{ type: 'change', change: { type: 'savePanel', panel: { ...panel('p1'), header: 'own', ownText: 'RUN' } } }]);

    const result = run(start, [{ type: 'change', change: { type: 'savePanel', panel: { ...panel('p1'), header: 'off' } } }]).headerBefore;

    expect(result).toEqual({ p1: 'own' });
  });
});

describe('the picker', () => {
  /** The picker opens over the page, so its spot has to be there while it shows and gone once another sheet takes over. */
  test('keeps its spot only while its own sheet is up', () => {
    const open = run(fakeState(fakeFace()), [{ type: 'pick', at: { spot: 2 } }]);

    const result = [open.sheet, open.pickAt, run(open, [{ type: 'sheet', sheet: 'export' }]).pickAt];

    expect(result).toEqual(['pick', { spot: 2 }, null]);
  });

  /** A face that counts picker places by number has a place 0, which read as closing the picker, so a tap on the first spot did nothing. */
  test('opens on a place the face counts as 0', () => {
    const state = { ...fakeState(fakeFace()), pickAt: null as number | null };

    const result = reducePluginPage(state, { type: 'pick', at: 0 });

    expect([result.sheet, result.pickAt]).toEqual(['pick', 0]);
  });
});

describe('editorGone', () => {
  /** An undo of the save that made a panel would leave its editor open on nothing, while a new panel has nothing saved yet. */
  test('lets go of an editor whose panel is gone, and keeps a new one', () => {
    const result = [editorGone({ editing: 'p1' }, []), editorGone({ editing: newEditId('1x2') }, []), editorGone({ editing: 'p1' }, [panel('p1')])];

    expect(result).toEqual([true, false, false]);
  });
});
