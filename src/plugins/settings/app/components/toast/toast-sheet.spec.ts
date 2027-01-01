// @vitest-environment jsdom
/**
 * Specs for the toast line as a sheet opens, drawn on a page.
 *
 * A sheet joins the count of open sheets only after the draw that opens it, so a line read against the count as
 * drawn looks older than a sheet opened by the same tap. What is worth pinning is the line that was already up
 * going, and the one the tap itself made staying.
 */

import { Fragment, h, render } from 'preact';
import { useState } from 'preact/hooks';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test } from 'vitest';
import { ShellProvider, useShell } from '../../context';
import type { Host } from '../../host/host.models';
import { makeShellReducer, startShell } from '../../store/shell';
import type { ShellAction, ShellState, Toast as ToastLine } from '../../store/shell';
import { Sheet } from '../sheet/sheet.component.tsx';
import { Toast } from './toast.component.tsx';

type ToyState = ShellState<object, never>;

const reduce = makeShellReducer<object, never, ToastLine<never>, ToyState, never>({ apply: (face) => ({ face }), offersUndo: () => false }, { reduce: (state) => state });

/** What a spec reaches into the drawn page with. */
const page: { dispatch: (action: ShellAction<object, never>) => void; open: (open: boolean) => void } = { dispatch: () => undefined, open: () => undefined };

/** Draws the toast region with a sheet that opens on demand. */
function draw(): void {
  const host = { saveSettings: () => Promise.resolve() } as unknown as Host;
  const model = { read: () => ({ face: {} }), write: () => ({ values: {}, refused: null, readings: 0, assignment: null }) };
  const start = () => startShell<object, never, ToastLine<never>>({ settings: {}, face: {} });

  function Frame() {
    const [open, setOpen] = useState(false);

    page.dispatch = useShell<object, never, ToyState, never>().dispatch;
    page.open = setOpen;

    return h(Fragment, null, h(Toast, { undoWorks: true }), open ? h(Sheet, { title: 'Battery', onClose: () => setOpen(false), children: 'Size' }) : null);
  }

  act(() => render(h(ShellProvider<object, never, ToastLine<never>, ToyState, never>, { model, reduce, start, host, platform: 'emery', page: { sections: [], defaults: {}, unknown: [] }, catalogue: { plugins: [], copy: {}, complications: [] }, assignment: { numbers: {}, slots: {}, sizes: {}, used: 0, over: false, repacked: false }, children: h(Frame, null) }), document.body));
}

/** The words on the toast line, or null with no line up. */
function shownLine(): string | null {
  const line = document.querySelector('.toast-text');

  return line ? line.textContent : null;
}

afterEach(() => {
  act(() => render(null, document.body));
  document.body.innerHTML = '';
});

describe('the toast line as a sheet opens', () => {
  /** An old Already On line rode over the title of the sheet a tap on the watch opened, for the rest of its four seconds. */
  test('takes down a plain line that was up before the sheet opened', () => {
    draw();
    act(() => page.dispatch({ type: 'toast', text: 'Already on this layout.' }));

    act(() => page.open(true));

    const result = shownLine();

    expect(result).toBe(null);
  });

  /** Read against the count as drawn, the line the opening tap made looked older than its sheet and went before it was read. */
  test('keeps a line made by the tap that opened the sheet', () => {
    draw();

    act(() => {
      page.dispatch({ type: 'toast', text: 'Swapped in Battery' });
      page.open(true);
    });

    const result = shownLine();

    expect(result).toBe('Swapped in Battery');
  });
});
