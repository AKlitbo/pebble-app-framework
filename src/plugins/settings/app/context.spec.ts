// @vitest-environment jsdom
/**
 * Specs for the shell's store on the page, driven over a small face of its own.
 *
 * The save hands the face's model the readings handout it starts from. A backup import that brought the face's
 * panels starts a fresh one, and an undo past the import puts back the one from before, even once a change with
 * no undo step, such as the pin, has swapped every Doc in the history for a copy. Getting that wrong shows a
 * reading in another panel's slot until the phone sends the readings again. Each save also carries the settings
 * rows with the face's own values over them.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test } from 'vitest';
import type { SlotAssignment } from '../../../ts/readings/plugin-panels';
import type { Host } from './host/host.models';
import { ShellProvider, useShell } from './context';
import type { ShellStore } from './context';
import { makeShellReducer, startShell } from './store/shell';
import type { ShellState, Toast } from './store/shell';
import type { FaceModel, SettingValue } from './app.models';

interface Toy {
  items: string[];
  pin: boolean;
}

type ToyChange = { type: 'add'; item: string };

type ToyState = ShellState<Toy, ToyChange>;

/** A handout the phone kept, with panel p1 on watch number 3. */
const OLD: SlotAssignment = { numbers: { p1: 3 }, slots: { p1: 5 }, sizes: { p1: 1 }, used: 1, over: false, repacked: false };

/** Writes the items, and the watch numbers of the handout it was handed, so a spec can read which one each save used. */
const model: FaceModel<Toy, ToyChange> = {
  read: () => ({ face: { items: [], pin: false } }),
  write: (face, _settings, handout) => ({ values: { ITEMS: face.items.join(','), NUMBERS: JSON.stringify(handout ? handout.numbers : null) }, refused: null, readings: 0, assignment: null }),
  apply: (face, change) => ({ face: { ...face, items: [...face.items, change.item] } }),
  offersUndo: () => false,
};

const reduce = makeShellReducer<Toy, ToyChange, Toast<ToyChange>, ToyState, never>(model, { reduce: (state) => state });

afterEach(() => {
  act(() => render(null, document.body));
});

/** Draws the store over a host that keeps every save it is handed. */
function draw() {
  const saved: Record<string, SettingValue>[] = [];
  const host = { saveSettings: (values: Record<string, SettingValue>) => Promise.resolve(saved.push(values)).then(() => undefined) } as unknown as Host;
  let store: ShellStore<Toy, ToyChange, ToyState, never> | null = null;

  function Probe() {
    store = useShell<Toy, ToyChange, ToyState, never>();

    return null;
  }

  act(() => render(h(ShellProvider<Toy, ToyChange, Toast<ToyChange>, ToyState, never>, { model, reduce, start: () => startShell<Toy, ToyChange, Toast<ToyChange>>({ settings: { UNITS: 'metric' }, face: { items: ['a'], pin: false } }), host, platform: 'emery', page: { sections: [], defaults: {}, unknown: [] }, catalogue: { plugins: [], copy: {}, complications: [] }, assignment: OLD, children: h(Probe, null) }), document.body));

  return { saved, store: () => store as unknown as ShellStore<Toy, ToyChange, ToyState, never> };
}

/** Runs a call on the store and lets its save go out and answer. */
async function step(call: () => void): Promise<void> {
  act(call);

  await act(async () => {
    for (let turn = 0; turn < 5; turn++) {
      await Promise.resolve();
    }
  });
}

describe('the readings handout across the split', () => {
  /** The backup's panel ids can name other panels on this phone, so its save must not number them by this phone's handout. */
  test('starts a fresh handout for an import that brought the face\'s panels', async () => {
    const page = draw();

    await step(() => page.store().dispatch({ type: 'importBackup', doc: { settings: { UNITS: 'metric' }, face: { items: ['x'], pin: false } }, note: 'Imported Layouts', fresh: true }));

    expect(page.saved).toEqual([{ UNITS: 'metric', ITEMS: 'x', NUMBERS: '{}' }]);
  });

  /** The pin copies every Doc, and an undo after it once kept the backup's handout, so this phone's panels read from other slots. */
  test('puts back the handout from before the import on an undo after the pin', async () => {
    const page = draw();

    await step(() => page.store().dispatch({ type: 'importBackup', doc: { settings: { UNITS: 'metric' }, face: { items: ['x'], pin: false } }, note: 'Imported Layouts', fresh: true }));
    await step(() => page.store().set((face) => ({ ...face, pin: true })));
    await step(() => page.store().dispatch({ type: 'undo' }));

    const result = page.saved.map((values) => [values.ITEMS, values.NUMBERS]);

    expect(result).toEqual([
      ['x', '{}'],
      ['x', '{}'],
      ['a', '{"p1":3}'],
    ]);
  });

  /** An import with only settings changes no panel, so starting afresh would move every reading for nothing. */
  test('keeps the handout for an import that brought no panels', async () => {
    const page = draw();

    await step(() => page.store().dispatch({ type: 'importBackup', doc: { settings: { UNITS: 'imperial' }, face: { items: ['a'], pin: false } }, note: 'Imported Settings', fresh: false }));

    expect(page.saved).toEqual([{ UNITS: 'imperial', ITEMS: 'a', NUMBERS: '{"p1":3}' }]);
  });
});
