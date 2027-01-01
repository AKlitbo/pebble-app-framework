/**
 * Specs for the share sheet's copy.
 *
 * The copy matters because a settings page inside the Pebble app often has no clipboard, or one that refuses.
 * A Copy that did nothing there would leave the wearer thinking their backup was saved.
 */

import { describe, expect, test, vi } from 'vitest';
import { copyText } from './share-sheet.ts';

describe('copyText', () => {
  /** WebKit only copies inside the tap, so waiting on the clipboard first left the select and copy too late to work. */
  test('copies by selecting without waiting on the clipboard', async () => {
    const clipboard = { writeText: vi.fn(() => Promise.resolve()) };

    const result = await copyText('~6abc', { clipboard, selectAndCopy: () => true });

    expect([result, clipboard.writeText.mock.calls.length]).toEqual(['copied', 0]);
  });

  /** A select and copy the page refuses would leave the Copy button doing nothing while a clipboard was there. */
  test('tries the clipboard when the select and copy fails', async () => {
    const clipboard = { writeText: () => Promise.resolve() };

    const result = await copyText('~6abc', { clipboard, selectAndCopy: () => false });

    expect(result).toBe('copied');
  });

  /** When both fail the wearer has to be told to copy by hand, rather than shown Copied. */
  test('leaves the text selected when both ways fail', async () => {
    const clipboard = { writeText: () => Promise.reject(new Error('not allowed')) };

    const result = await copyText('~6abc', { clipboard, selectAndCopy: () => false });

    expect(result).toBe('selected');
  });

  /** A select and copy that throws on a page with no clipboard would break the button, so it counts as a failed copy. */
  test('leaves the text selected when the select and copy throws and there is no clipboard', async () => {
    const selectAndCopy = () => {
      throw new Error('execCommand is gone');
    };

    const result = await copyText('~6abc', { selectAndCopy });

    expect(result).toBe('selected');
  });
});
