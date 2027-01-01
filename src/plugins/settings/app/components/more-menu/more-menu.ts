/**
 * The ⋯ menu's logic: an open menu closes on a press or a click outside it, or on Escape. Opening another menu
 * is a press or a click outside this one, so only one is ever open. It drops under its button, or opens over it
 * when the room under it runs out.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

/**
 * Whether a menu opens over its button rather than under it. It drops under the button whenever it fits there,
 * and opens over it only when it does not fit under and there is more room over it.
 *
 * @param button The button's top and bottom, in px down the window.
 * @param height The menu's height with its gap from the button, in px.
 * @param room The top and bottom of the room the menu can show in, in px down the window.
 * @return True to open over the button.
 */
export function opensUp(button: { top: number; bottom: number }, height: number, room: { top: number; bottom: number }): boolean {
  const below = room.bottom - button.bottom;
  const above = button.top - room.top;

  return height > below && above > below;
}

/** A px length a custom property holds, or 0 when it holds none. */
function cssPx(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

/**
 * The part of the window a menu can show in: the box of whatever it scrolls inside, since that cuts off
 * anything past its edges, or the window when nothing does. Outside a sheet the top bar and the bottom bar
 * ride over the page, so the room stops at both. A sheet sits over both bars, so inside one it does not.
 */
function roomFor(element: HTMLElement): { top: number; bottom: number } {
  let room = { top: 0, bottom: window.innerHeight };

  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const overflow = getComputedStyle(parent).overflowY;

    if (overflow === 'auto' || overflow === 'scroll' || overflow === 'hidden') {
      const box = parent.getBoundingClientRect();

      room = { top: box.top, bottom: box.bottom };
      break;
    }
  }

  if (element.closest('[role="dialog"]')) {
    return room;
  }

  return { top: Math.max(room.top, cssPx('--bars-only')), bottom: Math.min(room.bottom, window.innerHeight - cssPx('--sa-tab-bar-height')) };
}

/**
 * A ⋯ menu's state: whether it is open, and the refs its view puts on the whole menu and on its button.
 * While it is open a tap outside it closes it, and Escape or a picked item closes it with the focus back on
 * the button, so a keyboard or a screen reader carries on from the ⋯ rather than the top of the page.
 *
 * @return Whether it is open and which way, what a tap on the button does, what closes it, and the refs.
 */
export function useMoreMenu() {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLSpanElement>(null);

  // measured before the first paint of the open menu, so it never shows under the bottom bar and then jumps
  useLayoutEffect(() => {
    const shown = list.current;

    if (!open || !shown || !button.current) {
      setUp(false);

      return;
    }

    const margin = parseFloat(getComputedStyle(shown).marginTop) || 0;

    setUp(opensUp(button.current.getBoundingClientRect(), shown.offsetHeight + margin, roomFor(shown)));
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

  return { open, up, toggle: () => setOpen(!open), close: closeToButton, root, button, list };
}
