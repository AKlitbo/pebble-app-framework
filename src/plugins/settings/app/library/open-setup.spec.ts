/**
 * Specs for the open setup, over a made up face whose setups are words.
 *
 * Every edit to a setup lands in the open one, so a wrong one sends an edit to a setup the wearer is not
 * looking at. What is worth pinning is that an undo or a redo opens the setup it changed, since a step on a
 * setup out of view looks like it did nothing, and that a step that moves only a job stays put.
 */

import { describe, expect, test } from 'vitest';
import { makeShellReducer, startShell } from '../store/shell';
import type { ShellState, Toast } from '../store/shell';
import type { FaceModel } from '../app.models';
import type { OpenAction, OpenState } from './open-setup';
import { openAfter, reduceOpen, startOpen, stepEntry } from './open-setup';

/** A face with five setups, each a word or empty, and the three jobs. */
interface Words {
  setups: (string | null)[];
  day: number;
  night: number;
  quiet: number;
}

type WordsChange = { type: 'word'; setup: number; word: string } | { type: 'quiet'; setup: number };

type State = ShellState<Words, WordsChange> & OpenState;

const model: Pick<FaceModel<Words, WordsChange>, 'apply' | 'offersUndo'> = {
  apply(face, change) {
    if (change.type === 'word') {
      return { face: { ...face, setups: face.setups.map((word, index) => (index === change.setup ? change.word : word)) } };
    }

    return { face: { ...face, quiet: change.setup } };
  },
  offersUndo: () => false,
};

/** The shell's reducer with the open setup as its page state. */
const reduce = makeShellReducer<Words, WordsChange, Toast<WordsChange>, State, OpenAction>(model, { reduce: (state, action) => reduceOpen(state, action, 5), after: openAfter });

/** A page opened with the day setup first, a night setup second, and the rest empty, then moved to a setup. */
function openedOn(open: number): State {
  const face: Words = { setups: ['sun', 'moon', null, null, null], day: 0, night: 1, quiet: -1 };

  return { ...startShell<Words, WordsChange, Toast<WordsChange>>({ settings: {}, face }), ...startOpen(face), open };
}

describe('startOpen', () => {
  /** The watch wears the Day setup most of the time, so the page has to open on it. */
  test('opens on the Day setup', () => {
    const result = startOpen({ day: 2 });

    expect(result).toEqual({ open: 2 });
  });
});

describe('reduceOpen', () => {
  /** A setup past the library's rows would leave every edit landing nowhere. */
  test.each([[5], [-1], [1.5]])('ignores a setup of %j', (setup) => {
    const state = openedOn(1);

    const result = reduceOpen(state, { type: 'openSetup', setup }, 5);

    expect(result).toBe(state);
  });

  /** Opening a setup is page state, so it moves the open setup and leaves the history alone. */
  test('opens a setup without an undo step', () => {
    const state = openedOn(1);

    const result = reduce(state, { type: 'openSetup', setup: 3 });

    expect(result.open).toBe(3);
    expect(result.history).toBe(state.history);
  });
});

describe('stepping', () => {
  /** An undo that put a word back on a setup out of view looked like it did nothing. */
  test('opens the setup an undo changes', () => {
    const changed = reduce(openedOn(1), { type: 'change', change: { type: 'word', setup: 1, word: 'stars' } });
    const moved = reduce(changed, { type: 'openSetup', setup: 3 });

    const result = reduce(moved, { type: 'undo' }).open;

    expect(result).toBe(1);
  });

  /** A redo has the same trouble as an undo when the setup it changes is out of view. */
  test('opens the setup a redo changes', () => {
    const changed = reduce(openedOn(2), { type: 'change', change: { type: 'word', setup: 2, word: 'rain' } });
    const undone = reduce(reduce(changed, { type: 'undo' }), { type: 'openSetup', setup: 4 });

    const result = reduce(undone, { type: 'redo' }).open;

    expect(result).toBe(2);
  });

  /** A job moving changes no setup, so stepping it throws nobody off the setup they are looking at. */
  test('stays on the open setup for a step that only moves a job', () => {
    const changed = reduce(openedOn(1), { type: 'change', change: { type: 'quiet', setup: 0 } });
    const moved = reduce(changed, { type: 'openSetup', setup: 3 });

    const result = reduce(moved, { type: 'undo' }).open;

    expect(result).toBe(3);
  });

  /** A step that changes the open setup and another keeps the open one, rather than jumping away from it. */
  test('keeps the open entry when the step changes it among others', () => {
    const result = stepEntry(['a', 'b', 'c'], ['x', 'b', 'y'], 2);

    expect(result).toBe(2);
  });
});
