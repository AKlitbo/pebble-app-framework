// @vitest-environment jsdom
/**
 * Specs for Clear All in a section's header.
 *
 * It empties the open look as one change, so what is worth pinning is that it hands the tap to the face and rests
 * on a look with nothing on it, where a tap would only take an undo step that does nothing.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ClearAll } from './clear-all.component.tsx';

afterEach(() => {
  render(null, document.body);
});

/** The button as drawn. */
function drawn(disabled: boolean, onClear: () => void): HTMLButtonElement {
  act(() => render(h(ClearAll, { disabled, onClear }), document.body));

  return document.querySelector('button') as HTMLButtonElement;
}

describe('ClearAll', () => {
  /** The face's change is what empties the look, so a tap that never reached it would leave every panel on. */
  test('makes the face\'s change on a tap', () => {
    const onClear = vi.fn();
    const button = drawn(false, onClear);

    act(() => button.click());

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  /** A look with nothing on it has nothing to clear, and a live button there reads as broken. */
  test('rests while the look has nothing on it', () => {
    const result = drawn(true, vi.fn()).disabled;

    expect(result).toBe(true);
  });
});
