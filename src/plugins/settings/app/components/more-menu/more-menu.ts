/**
 * The ⋯ menu's logic: an open menu closes on a press or a click outside it, or on Escape. Opening another menu
 * is a press or a click outside this one, so only one is ever open. It drops under its button, or opens over it
 * when the room under it runs out, and it always shows between the top bar and the bottom bar,
 * clear of a line with Undo staying at the foot. When it fits on neither side the page scrolls just far enough
 * that it fits whole on one. When no scroll makes that room, it is held to the larger side and scrolls inside.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

/** Where a menu shows: over its button or under it, and how tall it may be. */
export interface MenuPlace {
  up: boolean;
  /** The most the menu may take with its gap, in px, or null when it fits whole. */
  most: number | null;
}

/**
 * Where a menu shows. It drops under its button whenever it fits there, and opens over it when it fits there
 * instead. When it fits on neither side, as on a phone on its side with the page unable to scroll it into room,
 * it opens toward the side with more room and is held to that room, where it scrolls. It never slides back over
 * its button, since a second tap on the ⋯ to close it would land on an item there, and a risen menu's last item
 * is often Delete.
 *
 * @param button The button's top and bottom, in px down the window.
 * @param height The menu's height with its gap from the button, in px.
 * @param room The top and bottom of the room the menu can show in, in px down the window.
 * @return Which way it opens and how tall it may be.
 */
export function menuPlace(button: { top: number; bottom: number }, height: number, room: { top: number; bottom: number }): MenuPlace {
  const below = room.bottom - button.bottom;
  const above = button.top - room.top;

  if (height <= below) {
    return { up: false, most: null };
  }

  if (height <= above) {
    return { up: true, most: null };
  }

  const up = above > below;

  return { up, most: Math.max(0, up ? above : below) };
}

/**
 * How far to scroll the page so a menu that fits on neither side of its button fits whole on one. It takes the
 * shorter way the page can still scroll, which moves the button less. It leaves the page where it is when the
 * menu fits already, or when the room between the bars cannot hold the menu and at least half its button, where
 * the menu is held and scrolls. Half the button can end up under a bar, since at 780 by 360 the menu and its
 * button together run a couple of px past the room, and a whole menu with its Delete in sight is worth an edge
 * of the ⋯. More than half under a bar would leave too little of the ⋯ to tap closed.
 *
 * @param button The button's top and bottom, in px down the window.
 * @param height The menu's height with its gap from the button, in px.
 * @param room The top and bottom of the room the menu can show in, in px down the window.
 * @param reach How far the page can still scroll up and down, in px.
 * @return The px to scroll the page down, less than 0 to scroll it up, or 0 to leave it.
 */
export function menuScroll(button: { top: number; bottom: number }, height: number, room: { top: number; bottom: number }, reach: { up: number; down: number }): number {
  const below = room.bottom - button.bottom;
  const above = button.top - room.top;

  if (height <= below || height <= above || room.bottom - room.top < height + (button.bottom - button.top) / 2) {
    return 0;
  }

  // scrolling the page down a px lifts the button a px, which gives the room under it one more. rounded up, so a
  // browser rounding the scroll to whole px never leaves the menu a fraction short
  const down = Math.ceil(height - below);
  const up = Math.ceil(height - above);

  if (down <= reach.down && (down <= up || up > reach.up)) {
    return down;
  }

  return up <= reach.up ? -up : 0;
}

/**
 * The nearest box over an element set to scroll, or the window's own scroller when none is. A page short enough
 * not to scroll is still its own scroller, so its reach of 0 leaves the home under it alone.
 */
function scrollerOf(element: Element): Element {
  for (let at = element.parentElement; at; at = at.parentElement) {
    const overflow = getComputedStyle(at).overflowY;

    if (overflow === 'auto' || overflow === 'scroll') {
      return at;
    }
  }

  return document.scrollingElement || document.documentElement;
}

/**
 * The room a menu can show in once a line staying at the foot is counted. A line with Undo stays up while a menu
 * opens, since its button is the only way back, so the room ends where the line starts and a low menu rises over
 * its button rather than dropping behind the line onto Delete. Only a line under the button counts. With a sheet up
 * the line rides over the sheet's top edge instead, and a menu below that line keeps the room to the bottom bar.
 *
 * @param room The top and bottom of the room between the bars, in px down the window.
 * @param toastTop The top of a line staying up, with the gap the menu keeps from it, or null for none.
 * @param buttonBottom The bottom of the menu's button, in px down the window.
 * @return The room with the line's part taken off its foot.
 */
export function roomOverToast(room: { top: number; bottom: number }, toastTop: number | null, buttonBottom: number): { top: number; bottom: number } {
  return toastTop === null || toastTop <= buttonBottom ? room : { top: room.top, bottom: Math.min(room.bottom, toastTop) };
}

/** The px a menu keeps clear of a line at the foot. */
const TOAST_GAP = 8;

/** A menu that drops under its button whole, as every menu starts. */
const PLACE_UNDER: MenuPlace = { up: false, most: null };

/** A px length a custom property holds, or 0 when it holds none. */
function cssPx(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

/** The part of the window a menu can show in: between the top bar and the bottom bar, which ride over the page. */
function roomFor(): { top: number; bottom: number } {
  return { top: cssPx('--bars-only'), bottom: window.innerHeight - cssPx('--sa-tab-bar-height') };
}

/**
 * A ⋯ menu's state: whether it is open, and the refs its view puts on the whole menu and on its button.
 * While it is open a tap outside it closes it, and Escape or a picked item closes it with the focus back on
 * the button, so a keyboard or a screen reader carries on from the ⋯ rather than the top of the page.
 *
 * @param toastStays Whether a line at the foot stays up as the menu opens, which the menu keeps clear of.
 * @return Whether it is open and where it shows, what a tap on the button does, what closes it, and the refs.
 */
export function useMoreMenu(toastStays = false) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<MenuPlace>(PLACE_UNDER);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLSpanElement>(null);

  // measured before the first paint of the open menu, so it never shows under the bottom bar and then jumps
  useLayoutEffect(() => {
    const shown = list.current;

    if (!open || !shown || !button.current) {
      setPlace(PLACE_UNDER);

      return;
    }

    const margin = parseFloat(getComputedStyle(shown).marginTop) || 0;
    const height = shown.offsetHeight + margin;
    const toast = toastStays ? document.querySelector('[data-part="toast"]') : null;
    const room = roomOverToast(roomFor(), toast ? toast.getBoundingClientRect().top - TOAST_GAP : null, button.current.getBoundingClientRect().bottom);
    const scroller = scrollerOf(button.current);

    // the menu hangs under its button while it is measured, and near the page's foot that would count as room to
    // scroll into, so the page's length is read with the menu out of it
    shown.style.display = 'none';
    const length = scroller.scrollHeight;

    shown.style.display = '';
    const reach = { up: scroller.scrollTop, down: length - scroller.clientHeight - scroller.scrollTop };

    const shift = menuScroll(button.current.getBoundingClientRect(), height, room, reach);
    let next = menuPlace(button.current.getBoundingClientRect(), height, room);

    if (shift !== 0) {
      scroller.scrollTop += shift;
      next = menuPlace(button.current.getBoundingClientRect(), height, room);

      // a ⋯ in a sticky header moves less than its page, or not at all, so a scroll that still leaves the menu
      // short goes back rather than jumping the page for nothing
      if (next.most !== null) {
        scroller.scrollTop -= shift;
        next = menuPlace(button.current.getBoundingClientRect(), height, room);
      }
    }

    // the menu's gap is on whichever side faces the button, so the most it takes leaves the gap out
    setPlace(next.most === null ? next : { ...next, most: Math.max(0, next.most - margin) });
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const close = () => setOpen(false);
    // a press or a click anywhere outside closes it, caught before it reaches what it lands on. a press closes
    // it as a scroll starts, and a click covers a screen reader's double tap and a keyboard, which send no press
    const onPress = (event: Event) => {
      if (root.current && !root.current.contains(event.target as Node)) {
        close();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // marked as handled, so the plugin editor under the menu stays open
        event.preventDefault();
        close();
        button.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('pointerdown', onPress, true);
    document.addEventListener('click', onPress, true);
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('pointerdown', onPress, true);
      document.removeEventListener('click', onPress, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const closeToButton = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return { open, place, toggle: () => setOpen(!open), close: closeToButton, root, button, list };
}
