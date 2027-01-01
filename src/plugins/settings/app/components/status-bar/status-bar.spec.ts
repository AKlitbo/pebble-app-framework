/**
 * Specs for the top bar's words.
 *
 * The save words have one rule worth pinning, that a refused save outranks the saver's own state.
 */

import { describe, expect, test } from 'vitest';
import { saveWords } from './status-bar.ts';

describe('saveWords', () => {
  /** The saver goes on saving the rest, so a refused save that read Synced would hide that the layouts never reached the watch. */
  test('shows Not Saved over a save that went through', () => {
    const result = saveWords('saved', 'Too many readings to save.');

    expect([result.text, result.tone]).toEqual(['Not Saved', 'danger']);
  });

  /** A failed save waits to try again, and the wearer should see that rather than Synced. */
  test('shows Offline while a save waits to go again', () => {
    const result = saveWords('offline', null);

    expect([result.text, result.tone]).toEqual(['Offline', 'warning']);
  });
});
