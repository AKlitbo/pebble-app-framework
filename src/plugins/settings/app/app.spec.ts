// @vitest-environment jsdom
/**
 * Specs for the frame's browser history over the page the app opens on.
 *
 * The frame pushes an entry for each step up from the page the app opens on, so the phone's back walks the
 * pages back down. Opening has to push none, since Chromium can skip an entry a page pushed with no tap behind
 * it, and the Pebble app's back would then close the settings page rather than go back a page. A face that
 * opens on a tab's page counts from there, with home one step over it. A face that names none counts from home.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppFrame } from './app.component.tsx';
import { ShellProvider, useShell } from './context';
import type { Host } from './host/host.models';
import { makeShellReducer, startShell } from './store/shell';
import type { ShellState, Toast } from './store/shell';
import type { FaceModel } from './app.models';

type ToyState = ShellState<object, never>;

const model: Pick<FaceModel<object, never>, 'read' | 'write'> = {
  read: () => ({ face: {} }),
  write: () => ({ values: {}, refused: null, readings: 0, assignment: null }),
};

const reduce = makeShellReducer<object, never, Toast<never>, ToyState, never>(
  { apply: (face) => ({ face }), offersUndo: () => false },
  { reduce: (state) => state }
);

const TABS = [
  { page: null, label: 'Build', icon: 'build' as const },
  { page: 'look', label: 'Look', icon: 'look' as const },
  { page: 'settings', label: 'Settings', icon: 'settings' as const },
];

const PAGES = [
  { id: 'look', title: 'Look', view: null },
  { id: 'settings', title: 'Settings', view: null },
];

beforeEach(() => {
  vi.spyOn(history, 'pushState');
});

afterEach(() => {
  act(() => render(null, document.body));
  vi.restoreAllMocks();
});

/** Draws the frame for a face that opens on a page, and hands back the page showing now. */
function draw(opensOn: string | undefined) {
  const host = { saveSettings: () => Promise.resolve() } as unknown as Host;
  let page: string | null = null;

  function Frame() {
    page = useShell<object, never, ToyState, never>().state.page;

    return h(AppFrame<ToyState, never>, { name: 'Toy', noun: { one: 'Look', many: 'Looks' }, canStep: () => true, watch: { view: null, pinned: false, card: { current: null } }, home: null, tabs: TABS, pages: PAGES, sheets: {}, opensOn, tabActions: (state, to) => (state.page === to ? [] : [{ type: 'page', page: to }]) });
  }

  const start = () => ({ ...startShell<object, never, Toast<never>>({ settings: {}, face: {} }), page: opensOn ?? null });

  act(() => render(h(ShellProvider<object, never, Toast<never>, ToyState, never>, { model, reduce, start, host, platform: 'emery', page: { sections: [], defaults: {}, unknown: [] }, catalogue: { plugins: [], copy: {}, complications: [] }, assignment: { numbers: {}, slots: {}, sizes: {}, used: 0, over: false, repacked: false }, children: h(Frame, null) }), document.body));

  return () => page;
}

/** Taps a tab on the bottom bar by its label. */
function tap(label: string): void {
  const tab = Array.from(document.querySelectorAll('.tab-bar-tab')).find((button) => button.textContent?.includes(label)) as HTMLButtonElement;

  act(() => tab.click());
}

/** The phone's back, waited out until the frame has answered its popstate. */
async function back(): Promise<void> {
  await act(async () => {
    const popped = new Promise((resolve) => window.addEventListener('popstate', resolve, { once: true }));

    history.back();
    await popped;
  });
}

describe('the page the app opens on', () => {
  /** An entry pushed with no tap behind it can be skipped, so the Pebble app's first back would close the settings page. */
  test.each([
    ['home', undefined, 'Build'],
    ["a tab's page", 'look', 'Look'],
  ])('opens on %s with nothing pushed', (_, opensOn, tab) => {
    draw(opensOn);

    const result = [vi.mocked(history.pushState).mock.calls.length, document.querySelector('[aria-current="page"] .tab-bar-label')?.textContent];

    expect(result).toEqual([0, tab]);
  });

  /** Counted from the wrong page, back would close the settings page from Build, or land on a page the wearer never opened. */
  test.each([
    ['home', undefined, 'Look', null],
    ["a tab's page", 'look', 'Build', 'look'],
  ])('goes back to %s from another tab', async (_, opensOn, other, expected) => {
    const showing = draw(opensOn);

    tap(other);
    await back();

    const result = [vi.mocked(history.pushState).mock.calls.length, showing()];

    expect(result).toEqual([1, expected]);
  });
});
