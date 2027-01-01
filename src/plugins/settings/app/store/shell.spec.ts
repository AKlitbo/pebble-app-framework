/**
 * Specs for the shell's half of the store, driven over a small face of its own.
 *
 * A settings row's change and a face change land on one undo list, so Undo has to step back through both in the
 * order they were made. A change the face makes with no undo step, such as keeping the watch in view, has to land
 * on every Doc in the history, or an undo flips it back. The staying toast crosses the split as well: the face's
 * model says which changes take it down and which steps leave it up, or leaves both to the shell, and the shell
 * parks it so an undo brings it back, even after a change with no undo step swapped every Doc for a copy. A
 * caller can give a change its own line, which only stands in where the model has none.
 */

import { describe, expect, test } from 'vitest';
import { makeShellReducer, startShell } from './shell';
import type { ShellState, Toast } from './shell';
import type { FaceModel } from '../app.models';

/** A face with a list of items, a colour the staying toast is about, and a pin. */
interface Toy {
  items: string[];
  colour: string;
  pin: boolean;
}

type ToyChange = { type: 'add'; item: string } | { type: 'remove'; item: string } | { type: 'paint'; colour: string };

type ToyState = ShellState<Toy, ToyChange> & { opened: number };

const model: Pick<FaceModel<Toy, ToyChange>, 'apply' | 'offersUndo' | 'givesWay' | 'keepsToast'> = {
  apply(face, change) {
    if (change.type === 'add') {
      return face.items.includes(change.item) ? { face, note: 'Already there' } : { face: { ...face, items: [...face.items, change.item] } };
    }

    if (change.type === 'remove') {
      return { face: { ...face, items: face.items.filter((item) => item !== change.item) }, note: 'Removed ' + change.item };
    }

    return { face: { ...face, colour: change.colour } };
  },
  offersUndo: (change) => change.type === 'remove',
  givesWay: (change) => change.type === 'remove',
  keepsToast: (before, after) => before.colour === after.colour,
};

const reduce = makeShellReducer<Toy, ToyChange, Toast<ToyChange>, ToyState, { type: 'open' }>(model, { reduce: (state) => ({ ...state, opened: state.opened + 1 }) });

/** The staying toast a face opens with, whose button is the only way back. */
const STAYING: Toast<ToyChange> = { text: 'Your colour was left off', undo: false, action: { label: 'Bring Back', change: { type: 'paint', colour: 'blue' } }, stays: true };

/** The state a page opens on, with one item and one setting. */
function opened(toast: Toast<ToyChange> | null = null): ToyState {
  return { ...startShell<Toy, ToyChange, Toast<ToyChange>>({ settings: { UNITS: 'metric' }, face: { items: ['a'], colour: 'red', pin: false } }, toast), opened: 0 };
}

/** Keeps the watch in view, as a change with no undo step. */
const pin = { type: 'set' as const, update: (face: Toy) => ({ ...face, pin: true }) };

describe('one undo list', () => {
  /** A settings row on a list of its own would let Undo skip a toggle switched between two panel moves. */
  test('steps back through a setting and a face change in the order they were made', () => {
    const added = reduce(opened(), { type: 'change', change: { type: 'add', item: 'b' } });
    const set = reduce(added, { type: 'change', change: { type: 'setting', key: 'UNITS', value: 'imperial' } });
    const once = reduce(set, { type: 'undo' });

    const result = [once.history.now, reduce(once, { type: 'undo' }).history.now];

    expect(result).toEqual([
      { settings: { UNITS: 'metric' }, face: { items: ['a', 'b'], colour: 'red', pin: false } },
      { settings: { UNITS: 'metric' }, face: { items: ['a'], colour: 'red', pin: false } },
    ]);
  });

  /** A refused face change that still pushed would make the next Undo look like it did nothing. */
  test('pushes no step for a face change the model refuses, and shows its line', () => {
    const start = opened();

    const result = reduce(start, { type: 'change', change: { type: 'add', item: 'a' } });

    expect([result.history, result.toast]).toEqual([start.history, { text: 'Already there', undo: false }]);
  });

  /** A face change whose model offers Undo has to say so on its line, or the wearer has no quick way back. */
  test('offers Undo on a face change the model says takes something away', () => {
    const result = reduce(opened(), { type: 'change', change: { type: 'remove', item: 'a' } }).toast;

    expect(result).toEqual({ text: 'Removed a', undo: true });
  });

  /**
   * A caller's line is for a change its model says nothing about, so it offers Undo. Over a refused change it
   * would offer an Undo of nothing, and over the model's own line it would hide why the change was refused.
   */
  test('shows a caller\'s line with Undo only for a change that went in and has no line of its own', () => {
    const start = opened();

    const result = [
      reduce(start, { type: 'change', change: { type: 'add', item: 'b' }, note: 'Saved b' }).toast,
      reduce(start, { type: 'change', change: { type: 'add', item: 'a' }, note: 'Saved a' }).toast,
    ];

    expect(result).toEqual([
      { text: 'Saved b', undo: true },
      { text: 'Already there', undo: false },
    ]);
  });
});

describe('a change with no undo step', () => {
  /** Undo flipping the pin back would scroll the watch away under the wearer while they undo something else. */
  test('lands on every Doc in the history, so an undo keeps it', () => {
    const added = reduce(opened(), { type: 'change', change: { type: 'add', item: 'b' } });
    const pinned = reduce(added, pin);

    const result = reduce(pinned, { type: 'undo' }).history;

    expect([pinned.history.past.length, result.now.face, result.future[0].face.pin]).toEqual([1, { items: ['a'], colour: 'red', pin: true }, true]);
  });
});

describe('the staying toast', () => {
  /** A change that takes something away has its own Undo, and the staying toast's button must come back once that is undone. */
  test('parks for a change the model says gives way, and comes back on its undo', () => {
    const removed = reduce(opened(STAYING), { type: 'change', change: { type: 'remove', item: 'a' } });

    const result = [removed.toast, reduce(removed, { type: 'undo' }).toast];

    expect(result).toEqual([{ text: 'Removed a', undo: true }, STAYING]);
  });

  /** A caller's line offers Undo, so under the staying toast the save it names went by with no word and no way back. */
  test('parks for a change with a caller\'s line, and comes back on its undo', () => {
    const saved = reduce(opened(STAYING), { type: 'change', change: { type: 'add', item: 'b' }, note: 'Saved b' });

    const result = [saved.toast, reduce(saved, { type: 'undo' }).toast];

    expect(result).toEqual([{ text: 'Saved b', undo: true }, STAYING]);
  });

  /** The model says what the toast is about, so a change to that part takes it down where any other change leaves it. */
  test('stays through a change that leaves the model\'s part alone, and goes once it changes', () => {
    const added = reduce(opened(STAYING), { type: 'change', change: { type: 'add', item: 'b' } });

    const result = [added.toast, reduce(added, { type: 'change', change: { type: 'paint', colour: 'green' } }).toast];

    expect(result).toEqual([STAYING, null]);
  });

  /** Most faces give neither rule, and a removal that kept the staying toast up hid its own Undo under it. */
  test('gives way to a change that offers Undo and stays through the rest, for a model with neither rule', () => {
    const plain = makeShellReducer<Toy, ToyChange, Toast<ToyChange>, ToyState, never>({ apply: model.apply, offersUndo: model.offersUndo }, { reduce: (state) => state });
    const painted = plain(opened(STAYING), { type: 'change', change: { type: 'paint', colour: 'green' } });

    const result = [painted.toast, plain(painted, { type: 'change', change: { type: 'remove', item: 'a' } }).toast];

    expect(result).toEqual([STAYING, { text: 'Removed a', undo: true }]);
  });

  /** The pin swaps every Doc for a copy, so the parked toast has to follow its Doc to the copy or an undo loses it. */
  test('comes back on an undo after a change with no undo step', () => {
    const removed = reduce(opened(STAYING), { type: 'change', change: { type: 'remove', item: 'a' } });
    const pinned = reduce(removed, pin);

    const result = reduce(pinned, { type: 'undo' }).toast;

    expect(result).toEqual(STAYING);
  });
});

describe('the page\'s own actions', () => {
  /** An action the shell answered would leave the face's page state where it was, so a tab or a sheet would never open. */
  test('go to the face page\'s reducer and leave the Doc alone', () => {
    const start = opened();

    const result = reduce(start, { type: 'open' });

    expect([result.opened, result.history]).toEqual([1, start.history]);
  });
});
