// @vitest-environment jsdom
/**
 * Specs for the text box that saves once the wearer is done typing.
 *
 * A layout's name trims its ends as it saves. Saving on every key dropped the space in "Gym Day" before the D
 * arrived, and made every key its own undo step. What is worth pinning is that typing saves nothing, letting
 * go saves once, and a box that goes from the page while still holding typing saves it. A reload or the Pebble
 * app closing the page never draws again, and the store only sends a save after a draw, so over the store a box
 * that saves as the page hides, or on Enter right before a reload, has to reach the host in the same call.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { SlotAssignment } from '../../../../../ts/readings/plugin-panels';
import { ShellProvider, useFace } from '../../context';
import type { Host } from '../../host/host.models';
import { makeShellReducer, startShell } from '../../store/shell';
import type { ShellState, Toast } from '../../store/shell';
import type { FaceModel, SettingValue } from '../../app.models';
import { CommitField } from './commit-field.component.tsx';

/** Draws a box over a saved value and hands back the input and what saving calls. */
function draw(value = '') {
  const onCommit = vi.fn();

  act(() => render(h(CommitField, { value, onCommit }), document.body));

  return { onCommit, input: document.querySelector('input') as HTMLInputElement };
}


/** Types each step of the text in turn, as each key would leave it. */
function type(input: HTMLInputElement, text: string) {
  for (let length = 1; length <= text.length; length++) {
    act(() => {
      input.value = text.slice(0, length);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
}

afterEach(() => {
  render(null, document.body);
  document.body.innerHTML = '';
});

describe('CommitField', () => {
  /** A save on every key would trim "Gym " to "Gym" and the wearer would end up with GymDay. */
  test('keeps a space typed between two words', () => {
    const { input } = draw();

    type(input, 'Gym Day');

    const result = input.value;

    expect(result).toBe('Gym Day');
  });

  /** One rename should be one undo step, not one for each key. */
  test('saves once as the box loses the focus', () => {
    const { onCommit, input } = draw();

    type(input, 'Gym Day');

    act(() => {
      input.dispatchEvent(new FocusEvent('blur'));
    });

    expect(onCommit.mock.calls).toEqual([['Gym Day']]);
  });

  /** Enter is how a keyboard says the name is done, without leaving the box. */
  test('saves on Enter', () => {
    const { onCommit, input } = draw('Run');

    type(input, 'Rest');

    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });

    expect(onCommit.mock.calls).toEqual([['Rest']]);
  });

  /** Escape and the phone's back close the sheet without a blur, which would lose a name still being typed. */
  test('saves what is typed as the box goes from the page', () => {
    const { onCommit, input } = draw();

    type(input, 'Gym');

    act(() => render(null, document.body));

    expect(onCommit.mock.calls).toEqual([['Gym']]);
  });

  /** The phone's web view can hide the page with the box still focused, and the save on the way out only sends the Doc. */
  test('saves what is typed as the page hides', () => {
    const { onCommit, input } = draw();

    type(input, 'Gym');

    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });

    expect(onCommit.mock.calls).toEqual([['Gym']]);
  });


  /** A blur with nothing typed would make an undo step that changes nothing. */
  test('saves nothing when the text is unchanged', () => {
    const { onCommit, input } = draw('Gym');

    type(input, 'Gym');

    act(() => {
      input.dispatchEvent(new FocusEvent('blur'));
    });

    expect(onCommit).not.toHaveBeenCalled();
  });
});

describe('CommitField over the store', () => {
  /** A face whose part is one name. */
  interface Named {
    name: string;
  }

  type Rename = { type: 'rename'; name: string };

  const model: FaceModel<Named, Rename> = {
    read: () => ({ face: { name: '' } }),
    write: (face) => ({ values: { NAME: face.name }, refused: null, readings: 0, assignment: null }),
    apply: (_face, change) => ({ face: { name: change.name } }),
    offersUndo: () => false,
  };

  const reduce = makeShellReducer<Named, Rename, Toast<Rename>, ShellState<Named, Rename>, never>(model, { reduce: (state) => state });

  const NO_HANDOUT: SlotAssignment = { numbers: {}, slots: {}, sizes: {}, used: 0, over: false, repacked: false };

  /** Draws a name box over the store, on a host that keeps each save as it is handed one, and hands back the names saved. */
  function drawOverStore() {
    const saved: string[] = [];
    const host = { saveSettings: (values: Record<string, SettingValue>) => Promise.resolve(saved.push(String(values.NAME))).then(() => undefined) } as unknown as Host;

    function Name() {
      const { face, change } = useFace<Named, Rename>();

      return h(CommitField, { value: face.name, onCommit: (name: string) => change({ type: 'rename', name }) });
    }

    act(() =>
      render(
        h(ShellProvider<Named, Rename, Toast<Rename>, ShellState<Named, Rename>, never>, { model, reduce, start: () => startShell<Named, Rename, Toast<Rename>>({ settings: {}, face: { name: '' } }), host, platform: 'emery', page: { sections: [], defaults: {}, unknown: [] }, catalogue: { plugins: [], copy: {}, complications: [] }, assignment: NO_HANDOUT, children: h(Name, null) }),
        document.body
      )
    );

    return { saved, input: document.querySelector('input') as HTMLInputElement };
  }

  /** Closing the page in the Pebble app or reloading it lost a name still being typed, since the page never drew the change that the save follows. */
  test('sends a name typed as the page hides, in the same call', () => {
    const { saved, input } = drawOverStore();

    type(input, 'Gym Day');
    window.dispatchEvent(new Event('pagehide'));

    const result = saved;

    expect(result).toContain('Gym Day');
  });

  /** Enter and then a reload straight away lost the name now and then, when the reload beat the draw. */
  test('sends a name on Enter before the page draws again', () => {
    const { saved, input } = drawOverStore();

    type(input, 'Gym Day');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    const result = saved;

    expect(result).toContain('Gym Day');
  });
});
