/**
 * Specs for where a ⋯ menu shows.
 *
 * A plugin card low on the Plugins tab sat its ⋯ just over the bottom bar, so a menu dropping from it opened
 * under the bar with its items out of reach. On a phone on its side the menu fits on neither side of the
 * button, and rising whole put its first item under the top bar. What is worth pinning is that it only rises
 * when it has to, that it always lands between the two bars, and that the page scrolls it into room before it
 * is ever held short with Delete scrolled out of sight.
 */

import { describe, expect, test } from 'vitest';
import { menuPlace, menuScroll, roomOverToast } from './more-menu.ts';

// the window between a 52 px top bar and a 58 px bottom bar on a 780 px tall phone
const ROOM = { top: 52, bottom: 722 };

// the room between the bars at 780 by 360, where the menu with its gap is 138 px and the button 44 px
const SHORT = { top: 108, bottom: 290 };
const FAR = { up: 1000, down: 1000 };

describe('menuPlace', () => {
  /** A menu that fits under its button drops there, which is where every other menu on the page opens. */
  test('drops under a button with room under it', () => {
    const result = menuPlace({ top: 300, bottom: 344 }, 140, ROOM);

    expect(result).toEqual({ up: false, most: null });
  });

  /** The menu on the lowest card opened under the bottom bar, so its Remove could not be reached. */
  test('rises over a button near the bottom bar', () => {
    const result = menuPlace({ top: 640, bottom: 684 }, 140, ROOM);

    expect(result).toEqual({ up: true, most: null });
  });

  /**
   * At 780 by 360 the room runs from 108 to 290. Risen whole from a button at 224, the menu's top sat at 86,
   * under the top bar, so it is held to the 116 px over the button and scrolls.
   */
  test('holds a risen menu to the room over its button when it fits on neither side', () => {
    const result = menuPlace({ top: 224, bottom: 268 }, 138, { top: 108, bottom: 290 });

    expect(result).toEqual({ up: true, most: 116 });
  });

  /** A button high on a short window has more room under it, so the menu drops and stops at the bottom bar. */
  test('holds a dropped menu to the room under its button when it fits on neither side', () => {
    const result = menuPlace({ top: 150, bottom: 194 }, 138, { top: 108, bottom: 290 });

    expect(result).toEqual({ up: false, most: 96 });
  });
});

describe('menuScroll', () => {
  /** A scroll for a menu that fits already would jump the page under the wearer on every ⋯ they open. */
  test('leaves the page alone when the menu fits under its button', () => {
    const result = menuScroll({ top: 300, bottom: 344 }, 140, ROOM, FAR);

    expect(result).toBe(0);
  });

  /** A button high on a short window leaves the menu 42 px short under it and 96 px short over it, so the page scrolls 42 down. */
  test('scrolls the page down the shorter way to fit the menu under its button', () => {
    const result = menuScroll({ top: 150, bottom: 194 }, 138, SHORT, FAR);

    expect(result).toBe(42);
  });

  /**
   * The last card sat its ⋯ on the bottom bar with only 100 px over it, so Delete was scrolled out of sight in a
   * menu held to that room. Brought down 38 px, the menu fits whole over the button.
   */
  test('scrolls the page up to fit the menu over the last card', () => {
    const result = menuScroll({ top: 208, bottom: 252 }, 138, SHORT, { up: 1000, down: 0 });

    expect(result).toBe(-38);
  });

  /** At the foot of the page there is no scrolling down, so the menu takes the longer way up rather than none. */
  test('takes the longer way when the page cannot scroll the shorter one', () => {
    const result = menuScroll({ top: 160, bottom: 204 }, 138, SHORT, { up: 1000, down: 0 });

    expect(result).toBe(-86);
  });

  /** No scroll fits a menu taller than the room between the bars, so the page keeps still and the menu is held, where it scrolls. */
  test('leaves the page alone when the room is shorter than the menu', () => {
    const result = menuScroll({ top: 150, bottom: 194 }, 138, { top: 108, bottom: 240 }, FAR);

    expect(result).toBe(0);
  });

  /** A 178 px menu in a 182 px room would leave all but 4 px of the ⋯ under the top bar, with nothing left to tap closed. */
  test('leaves the page alone when the room cannot hold the menu and half its button', () => {
    const result = menuScroll({ top: 150, bottom: 194 }, 178, SHORT, FAR);

    expect(result).toBe(0);
  });

  /** A page too short to scroll far enough either way leaves the menu held rather than half scrolled. */
  test('leaves the page alone when it cannot scroll far enough either way', () => {
    const result = menuScroll({ top: 150, bottom: 194 }, 138, SHORT, { up: 20, down: 20 });

    expect(result).toBe(0);
  });
});

describe('roomOverToast', () => {
  /**
   * An Undo line stays up as a menu opens, and on a 360 by 780 phone it sat across Delete on the lowest card's
   * menu until it faded. Counted as taken room, it sends that menu up over its button.
   */
  test('sends a low menu up over its button when an Undo line sits under it', () => {
    const room = roomOverToast(ROOM, 652, 604);

    const result = menuPlace({ top: 560, bottom: 604 }, 140, room);

    expect(result).toEqual({ up: true, most: null });
  });

  /**
   * At 780 by 360 with the page at its end, the lowest card's ⋯ sat right under the top bar with an Undo line 60 px
   * under it. The menu fits on neither side, so it drops and is held to those 60 px, where it scrolls, rather than
   * running Export and Delete under the line.
   */
  test('holds a menu to the room over an Undo line when it fits on neither side', () => {
    const room = roomOverToast(SHORT, 212, 152);

    const result = menuPlace({ top: 108, bottom: 152 }, 138, room);

    expect(result).toEqual({ up: false, most: 60 });
  });

  /** With no line at the foot the room runs to the bottom bar, so the same menu still drops under its button. */
  test('leaves the room to the bottom bar with no line up', () => {
    const result = roomOverToast(ROOM, null, 604);

    expect(result).toEqual(ROOM);
  });

  /** A line sitting lower than the bottom bar's top takes nothing more off the room. */
  test('takes nothing off when the line sits under the bar\'s top', () => {
    const result = roomOverToast(ROOM, 740, 604);

    expect(result).toEqual(ROOM);
  });

  /** With a sheet up the Undo line rides over the sheet's top edge, above a menu in the sheet, and cutting the room there left the menu no room on either side. */
  test('leaves the room alone when the line sits above the button', () => {
    const result = roomOverToast(ROOM, 52, 300);

    expect(result).toEqual(ROOM);
  });
});
