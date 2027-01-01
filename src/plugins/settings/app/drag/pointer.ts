/**
 * Drag and drop with pointer events, so a mouse, a finger, and a pen all drag.
 *
 * A press on a palette tile or a placed panel can start a drag. Until the pointer moves a few pixels it is
 * still a tap, so a tap places a tile or opens a panel without anything moving. A mouse starts the drag as
 * soon as it moves. A finger or a pen has to hold still for a moment first, so a swipe that starts on a tile
 * or the watch scrolls the page instead, and a hold let go without moving is still a tap. Once the drag is
 * on, the face's ghost follows the pointer.
 *
 * This is only the pointer. Where a spot on the screen would drop a source, and what a drop does there,
 * are the face's, so a grid and a frame of fixed slots both drag the same way.
 */

import { useEffect, useRef, useState } from 'preact/hooks';

/** How far a press can wander and still count as a tap, in page pixels. */
const TAP_SLOP = 6;

/**
 * How long a finger or a pen holds still before a drag starts. Shorter, and a slow swipe meant to scroll
 * picks the tile up. The phone's own long press, which selects text, comes later.
 */
export const HOLD_MS = 250;

/**
 * How long after a pointer tap its click can still arrive. A phone's web view can send the click a few
 * hundred milliseconds after the finger lifts, and a click later than this is a new one.
 */
const CLICK_WINDOW_MS = 1000;

/** Where a spot on the screen would drop a source: whether it is over the drop area, and where it lands. */
export interface Hit<T> {
  inside: boolean;
  target: T | null;
}

/** A drag that is on, with where it would drop. */
export interface PointerDrag<S, T> extends Hit<T> {
  source: S;
  x: number;
  y: number;
  moved: boolean;
}

/** What letting go does. */
export interface PointerEnds<S, T> {
  /** A press that never moved, on a tile or a panel. */
  tap(source: S): void;
  /** A drag let go, with where it would have dropped. */
  drop(source: S, ended: Hit<T>): void;
  /** The panel coming up into the pointer's hold, once a drag. */
  lift?(): void;
}

interface Options<S, T> {
  /**
   * Where a pointer at a spot would drop a source, or null while there is nothing on the page to drop on.
   * Read again at every move, so it always sees the page as it stands.
   */
  hit(source: S, x: number, y: number): Hit<T> | null;
  ends: PointerEnds<S, T>;
  /** What the window listeners start again on, such as the watch they measure. */
  keys: unknown[];
}

/**
 * The drag state and the way to start one.
 *
 * @param options Where a spot would drop, what letting go does, and what the listeners start again on.
 * @return The drag while one is on, start, which a tile or a panel calls on pointer down, and activate,
 *   which it calls on click.
 */
export function usePointerDrag<S, T>({ hit, ends, keys }: Options<S, T>) {
  const [drag, setDrag] = useState<PointerDrag<S, T> | null>(null);
  // the press being held, from where it went down. held is false while a finger or a pen still waits out
  // its hold, and wandered is set once the pointer goes past the tap slop
  const begun = useRef<{ source: S; x: number; y: number; held: boolean; wandered: boolean } | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  // a press is handled when it lets go, as a tap or a drop, so the click that follows it on the same button
  // is not a second tap. this holds when it let go, and stays at 0 when no click is owed
  const tapped = useRef(0);
  // the latest of each, read inside the window listeners so they never see an old copy
  const live = useRef({ drag, hit, ends });

  live.current = { drag, hit, ends };

  // the drag state for a pointer at a spot, with where it would drop
  function dragAt(source: S, x: number, y: number, moved: boolean): PointerDrag<S, T> | null {
    const spot = live.current.hit(source, x, y);

    return spot ? { source, x, y, moved, ...spot } : null;
  }

  useEffect(() => {
    function onMove(event: PointerEvent) {
      const begin = begun.current;

      if (!begin) {
        return;
      }

      const wandered = Math.hypot(event.clientX - begin.x, event.clientY - begin.y) > TAP_SLOP;

      // a finger that moves before its hold ends is a swipe, so the press is let go and the page scrolls
      if (!begin.held && wandered) {
        forget();
        return;
      }

      begin.wandered = begin.wandered || wandered;

      const lifted = Boolean(live.current.drag && live.current.drag.moved);
      const moved = lifted || wandered;

      if (moved) {
        event.preventDefault();
      }

      if (moved && !lifted) {
        live.current.ends.lift?.();
      }

      setDrag(dragAt(begin.source, event.clientX, event.clientY, moved));
    }

    // once a finger's hold ends the page must not scroll under the drag. pan-y leaves an up and down swipe
    // to the browser, and only a touchmove's preventDefault takes it back
    function onTouchMove(event: TouchEvent) {
      if (begun.current && begun.current.held && event.cancelable) {
        event.preventDefault();
      }
    }

    function onUp() {
      const begin = begun.current;
      const ended = live.current.drag;
      const actions = live.current.ends;

      stopHold();
      begun.current = null;
      setDrag(null);

      if (!begin) {
        return;
      }

      tapped.current = Date.now();

      // a finger held and let go without moving is a slow tap, even though the hold already showed the ghost
      if (!ended || !begin.wandered) {
        actions.tap(begin.source);
        return;
      }

      actions.drop(begin.source, { inside: ended.inside, target: ended.target });
    }

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', forget);
    window.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      stopHold();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', forget);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, keys);

  function stopHold() {
    if (hold.current !== null) {
      clearTimeout(hold.current);
      hold.current = null;
    }
  }

  // a press the browser took for a scroll, or a swipe, owes no click and leaves nothing behind
  function forget() {
    stopHold();
    begun.current = null;
    tapped.current = 0;
    setDrag(null);
  }

  /** Starts a drag from a tile or a placed panel. */
  function start(source: S, event: PointerEvent) {
    if (event.button !== undefined && event.button > 0) {
      return;
    }

    // a mouse has no swipe to tell apart, so only a finger or a pen waits out the hold
    const waits = event.pointerType === 'touch' || event.pointerType === 'pen';
    const press = { source, x: event.clientX, y: event.clientY, held: !waits, wandered: false };

    stopHold();
    tapped.current = 0;
    begun.current = press;

    if (waits) {
      // the hold ending picks the panel up where the finger is, so the ghost shows before it moves
      hold.current = setTimeout(() => {
        hold.current = null;

        if (begun.current === press) {
          press.held = true;
          live.current.ends.lift?.();
          setDrag(dragAt(press.source, press.x, press.y, true));
        }
      }, HOLD_MS);
    }
  }

  /**
   * A click on a tile or a placed panel. A press was already handled when it let go, as a tap or a drop,
   * so the pointer click just after one is passed over. Any other click acts, which is how a keyboard or a
   * screen reader activates a button.
   *
   * A drop let go away from its tile sends no click, so the click it was owed never comes. A click from
   * the keyboard, with a detail of 0, always acts and leaves the owed click alone, so Enter just after a
   * drop still places the tile.
   */
  function activate(source: S, event?: MouseEvent) {
    if (event && event.detail === 0) {
      live.current.ends.tap(source);
      return;
    }

    const owed = tapped.current > 0 && Date.now() - tapped.current < CLICK_WINDOW_MS;

    tapped.current = 0;

    if (!owed) {
      live.current.ends.tap(source);
    }
  }

  return { drag, start, activate };
}
