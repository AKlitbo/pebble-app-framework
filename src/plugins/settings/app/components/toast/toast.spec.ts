/**
 * Specs for where the toast line sits.
 *
 * The line rides at the foot, where a sheet's switches sit too. Over them it takes the tap, so a switch the
 * wearer flips never moves. What is worth pinning is the line keeping off an open sheet, and a plain line going
 * as a sheet or a ⋯ menu opens, while one with a way back stays.
 */

import { describe, expect, test } from 'vitest';
import { dropsForMenu, dropsForSheet, overSheet, toastPlace } from './toast.ts';

describe('toastPlace', () => {
  /**
   * The opening Bring Back stays up until the wearer acts. Over the placed panel sheet it sat on the Header
   * and Border switches, so a tap on either landed on the line and nothing changed.
   */
  test('holds back a line that stays while a sheet is up', () => {
    const result = toastPlace(true, 1);

    expect(result).toBe('waiting');
  });

  /** A switch's own line carries its Undo, so it has to stay in view, just off the sheet's controls. */
  test('lifts a passing line over the sheet', () => {
    const result = toastPlace(false, 1);

    expect(result).toBe('over-sheet');
  });

  /** A tall dialog's top edge reaches the top bar on a wide screen, so a line over it sat on Undo, Redo, and the saved line. */
  test('drops a passing line under a wide screen\'s dialog', () => {
    const result = toastPlace(false, 1, true);

    expect(result).toBe('under-sheet');
  });

  /** With no sheet up the line goes back to the foot, and Bring Back comes back with it. */
  test('puts a line that stays back at the foot once the sheets close', () => {
    const result = toastPlace(true, 0);

    expect(result).toBe('foot');
  });
});

describe('overSheet', () => {
  /**
   * Build lifts a placed panel to just above its short sheet, so a line over that edge sat on about half the
   * panel for as long as it was up, hiding the header or border the wearer had just switched. Over the title
   * bar it stops short of the ✕, or a tap meant to close the sheet would land on the line.
   */
  test('puts the line inside the short sheet\'s top edge, clear of its close button', () => {
    const result = overSheet(400, 780, true, 48);

    expect(result).toEqual({ top: '408px', bottom: 'auto', right: '56px' });
  });

  /** A full sheet dims the page above it, so the line still rides there, off the sheet's own controls. */
  test('keeps the line above a full sheet\'s top edge', () => {
    const result = overSheet(400, 780, false);

    expect(result).toEqual({ top: '', bottom: '388px', right: '' });
  });

  /** On a phone on its side a full sheet reaches 8 px from the top, and a line over that edge would sit off the screen. */
  test('puts the line on a full sheet\'s title bar when no room is left over its edge', () => {
    const result = overSheet(8, 360, false, 48);

    expect(result).toEqual({ top: '16px', bottom: 'auto', right: '56px' });
  });
});

describe('dropsForSheet', () => {
  const plain = { text: 'Already on this layout.', undo: false };

  /** A line with Undo is the only way back from what it says, so a sheet opening must never take it. */
  test('keeps a line with Undo or a button of its own', () => {
    const undo = { text: 'Removed Battery', undo: true };
    const action = { text: 'Restored', undo: false, action: { label: 'Bring Back', change: null } };

    const result = [dropsForSheet(undo, undo, 1, 0), dropsForSheet(action, action, 1, 0)];

    expect(result).toEqual([false, false]);
  });

  /** A sheet closing leaves the line where it was, since it no longer covers anything. */
  test('keeps a line as a sheet closes', () => {
    const result = dropsForSheet(plain, plain, 0, 1);

    expect(result).toBe(false);
  });
});

describe('dropsForMenu', () => {
  /** A copy's line sat on the ⋯ menu's Delete until it faded, so a tap meant for Delete landed on the line. */
  test('drops a plain line as a menu opens', () => {
    const line = { text: 'Made Pixel copy', undo: false };

    const result = dropsForMenu(line);

    expect(result).toBe(true);
  });

  /** Undo, a button of its own, or a line waiting on the wearer is the only way to act on it, so a menu never takes it. */
  test('keeps a line with Undo, a button of its own, or one that stays', () => {
    const lines = [
      { text: 'Removed Battery', undo: true },
      { text: 'Restored', undo: false, action: { label: 'Bring Back', change: null } },
      { text: 'Your settings came back', undo: false, stays: true },
    ];

    const result = lines.map(dropsForMenu);

    expect(result).toEqual([false, false, false]);
  });
});
