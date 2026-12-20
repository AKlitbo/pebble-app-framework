// @vitest-environment jsdom
/**
 * Specs for the shared import/export panel.
 *
 * This is the only way a user gets a layout or a colour set out of the watch
 * and back in, and every failure here is silent: the box seeds with the wrong
 * string, Apply re-imports the text the user just replaced, or Copy leaves
 * whatever was on the clipboard before.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { buildIoPanel } from './io-panel';
import type { IoPanelOpts } from './io-panel';

const CSS = { title: 'tb-pick-title', textarea: 'tb-io-textarea', buttons: 'tb-io-btns', button: 'tb-io-btn' };
// longer than the 1500 the builders pass, so a delay written into the panel cannot pass for the caller's
const COPY_RESET_MS = 2000;

// what the fake execCommand saw selected at the moment the copy ran
let copied: string | null;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '';
  copied = null;

  // jsdom has no execCommand so stand in for it. recording the selected text
  // rather than the call is what proves select() ran first
  document.execCommand = ((command: string) => {
    const textarea = document.querySelector('textarea');

    if (command === 'copy' && textarea) {
      copied = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
    }

    return true;
  }) as typeof document.execCommand;
});

afterEach(() => {
  vi.useRealTimers();
});

/** Builds the panel into a fresh host, with the pieces a spec drives handed back. */
function build(overrides?: Partial<IoPanelOpts>) {
  const panel = document.createElement('div');

  document.body.appendChild(panel);

  const onApply = vi.fn();

  buildIoPanel(panel, {
    title: 'Import / Export Colours',
    css: CSS,
    value: 'seeded-wire-string',
    onApply: onApply,
    copyResetMs: COPY_RESET_MS,
    ...overrides,
  });

  const textarea = panel.querySelector('textarea') as HTMLTextAreaElement;
  const buttons = panel.querySelectorAll('button');

  return { panel, textarea, onApply, copyButton: buttons[0], applyButton: buttons[1] };
}

describe('layout', () => {
  /** An unseeded box means the user opens Export and copies nothing at all. */
  test('seeds the textarea with the current wire string', () => {
    const { textarea } = build({ value: 'gl:1,2,3' });

    const result = textarea.value;

    expect(result).toBe('gl:1,2,3');
  });
});

describe('Apply', () => {
  /** Passing the seed instead of the live text silently discards the string the user just pasted in. */
  test('hands the edited text to onApply', () => {
    const { textarea, applyButton, onApply } = build({ value: 'old-layout' });

    textarea.value = 'pasted-layout';

    applyButton.click();

    expect(onApply.mock.calls).toEqual([['pasted-layout']]);
  });
});

describe('Copy', () => {
  /**
   * Copying without selecting first leaves the old clipboard in place, so the user pastes something
   * unrelated to a friend. Copy must not commit anything either, or it writes the box over the live settings.
   */
  test('copies the whole textarea contents and applies nothing', () => {
    const { textarea, copyButton, onApply } = build();

    textarea.value = 'edited-wire-string';

    copyButton.click();

    expect(copied).toBe('edited-wire-string');
    expect(onApply).not.toHaveBeenCalled();
  });

  /** No label change reads as a dead button, and one stuck on Copied! gives the next copy no feedback at all. */
  test('reads Copied! for the caller\'s copyResetMs and then Copy again', () => {
    const { copyButton } = build();

    copyButton.click();

    vi.advanceTimersByTime(COPY_RESET_MS - 1);
    expect(copyButton.textContent).toBe('Copied!');

    vi.advanceTimersByTime(1);
    expect(copyButton.textContent).toBe('Copy');
  });
});
