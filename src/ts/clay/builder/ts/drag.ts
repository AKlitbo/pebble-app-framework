/**
 * The pointer machinery every Clay builder's drag and drop is built on.
 *
 * What is shared is the handling of the pointer itself: arming a press so a tap is not mistaken
 * for a drag, carrying a ghost under the finger, tracking what is beneath it, and finishing on
 * release or cancel. What is not shared is anything about the thing being dragged or the place it
 * lands, so both are opaque here: the payload is whatever the face wants to move, the target
 * whatever the face wants to drop it on.
 *
 * That split is what lets a resizable grid and a fixed row of panels use the same engine. The
 * grid answers hitTest with a row and column, the panels answer with a slot index, and neither
 * shape reaches this file.
 *
 * A list of panels can run far past the bottom of a phone, so holding a drag near the top or bottom
 * of the screen scrolls the page until the face's drop area is in view.
 *
 * A Clay builder piece: esbuild bundles it into the component's initialize, which runs in the
 * config webview, so it sticks to browser APIs.
 */

/** Where a drag began. A palette item has no origin because it is not placed yet. */
export const FROM_PALETTE = null;

/** What a face has to answer for its own drags. */
export interface DragSpec<TPayload, TTarget> {
  /**
   * How far the pointer must travel before an armed press becomes a drag.
   *
   * Without it a tap on something already placed spawns a ghost, which on a touchscreen makes
   * the builder feel like it grabs at every touch. Ten pixels is comfortably past a shaky tap
   * and well under a deliberate drag.
   */
  threshold?: number;

  /** Whether the ghost hangs from its top-left corner or rides centred under the pointer. */
  anchor?: 'pointer' | 'center';

  /** Builds the element that follows the pointer. Sizing it is the face's business. */
  ghost(payload: TPayload): HTMLElement;

  /**
   * The element the payload is dropped on, such as the grid. A drag held near the top or bottom of
   * the screen scrolls the page until all of it shows. Without one the page never scrolls.
   */
  area?: HTMLElement;

  /** What sits under this point, or null for nothing droppable. */
  hitTest(x: number, y: number): TTarget | null;

  /** Whether this payload may land here. Drives the highlight as well as the drop. */
  allows(payload: TPayload, target: TTarget): boolean;

  /**
   * Show the drop feedback, or clear it when target is null.
   *
   * The payload comes along because feedback usually depends on it: a grid lights the whole
   * footprint of the block being carried, not just the cell under the pointer.
   */
  highlight(payload: TPayload | null, target: TTarget | null, allowed: boolean): void;

  /** Commit a drop that allows() approved. */
  drop(payload: TPayload, target: TTarget): void;

  /** Released away from any target. For a placed item this usually means remove it. */
  dropOutside(payload: TPayload): void;

  /**
   * An armed press has passed the threshold and is now a real drag.
   *
   * A builder that takes the item out of its model while it moves does that here, so the space
   * it left reads as free for the rest of the drag.
   */
  lift?(payload: TPayload): void;

  /**
   * The pointer was taken away mid drag, so the item was never released anywhere.
   *
   * The webview claiming the touch to scroll is what raises this. A builder that took the item out
   * of its model in lift puts it back here. A spec without one falls through to dropOutside, which
   * for a placed item is what removes it.
   */
  cancel?(payload: TPayload): void;
}

/** The two ways a face starts a drag. */
export interface DragHandle<TPayload> {
  /**
   * Begin at once. For a palette item, where a press means nothing else. A drag already under way
   * is cancelled first, so its ghost goes and a lifted item is put back.
   */
  start(payload: TPayload, event: PointerEvent): void;

  /**
   * Arm, and begin only once the pointer has moved far enough to not be a tap. A drag already
   * under way is cancelled first, the same as for start.
   */
  arm(payload: TPayload, event: PointerEvent): void;
}

const DEFAULT_THRESHOLD = 10;

/** How close to the top or bottom of the screen a drag has to be held for the page to scroll. */
export const SCROLL_EDGE = 80;

/** How often the page moves while it scrolls, in milliseconds. */
export const SCROLL_TICK_MS = 16;

/** The furthest it moves each time, which it does right at the edge. */
const SCROLL_STEP_MAX = 16;

/**
 * How far to scroll the page for a drag held at a height on the screen.
 *
 * It only ever brings the drop area into view. An area already on the screen stays where it is, or
 * it would slide out from under the pointer as the panel was about to land.
 *
 * An area cut off at that edge does move under the pointer until it all shows, even over a cell the
 * panel could land on. Holding the page still there would leave the cut off rows out of reach.
 *
 * @param y Where the pointer is, from the top of the screen.
 * @param height How tall the screen is.
 * @param area Where the top and the bottom of the drop area are, from the top of the screen.
 * @return Pixels to scroll by, below 0 for up, or 0 to stay put.
 */
export function edgeScroll(y: number, height: number, area: { top: number; bottom: number }): number {
  const step = (depth: number): number => Math.ceil(Math.min(1, depth / SCROLL_EDGE) * SCROLL_STEP_MAX);

  // a page only scrolls by whole pixels, so the last part of one left to go rounds up to one
  if (y < SCROLL_EDGE && area.top < 0) {
    return Math.max(Math.floor(area.top), -step(SCROLL_EDGE - y));
  }

  if (y > height - SCROLL_EDGE && area.bottom > height) {
    return Math.min(Math.ceil(area.bottom - height), step(y - (height - SCROLL_EDGE)));
  }

  return 0;
}

/**
 * Wires the drag onto the document and hands back the two entry points.
 *
 * The listeners are never removed. A pointer that leaves the element still has to finish its
 * drag, and the component lives as long as the config page does.
 *
 * @param spec What the face answers for its own drags.
 * @param doc The document to listen on. Defaults to the ambient one.
 * @return The starters to call from a pointerdown.
 */
export function createDrag<TPayload, TTarget>(
  spec: DragSpec<TPayload, TTarget>,
  doc: Document = document
): DragHandle<TPayload> {
  const threshold = spec.threshold === undefined ? DEFAULT_THRESHOLD : spec.threshold;

  // an armed press that has not travelled far enough yet
  let armed: { payload: TPayload } | null = null;
  // a drag actually under way
  let active: { payload: TPayload; ghost: HTMLElement } | null = null;
  // the finger that owns the press or the drag. a second finger on the screen sends its own
  // moves and releases, and following them would jump the ghost across and drop it there
  let owner: number | undefined;
  // where the pointer is, which the scroll reads between moves
  let at = { x: 0, y: 0 };
  // where it was pressed, and whether it has moved off there. a palette drag starts on the press, so
  // without this a tap on a panel near the top of the screen would scroll the page
  let pressed = { x: 0, y: 0 };
  let travelled = false;
  let scrolling: ReturnType<typeof setInterval> | null = null;

  /** Puts the ghost at the given point, anchored by its corner or centred under it, per the spec. */
  function place(ghost: HTMLElement, x: number, y: number): void {
    if (spec.anchor === 'pointer') {
      ghost.style.left = x + 'px';
      ghost.style.top = y + 'px';
      return;
    }

    const box = ghost.getBoundingClientRect();

    ghost.style.left = x - box.width / 2 + 'px';
    ghost.style.top = y - box.height / 2 + 'px';
  }

  /** Whether an event comes from some other finger than the one that owns the press or the drag. */
  function foreign(event: PointerEvent): boolean {
    return (armed !== null || active !== null) && event.pointerId !== owner;
  }

  /** Notes the finger a press came from and where it landed. */
  function press(event: PointerEvent): void {
    owner = event.pointerId;
    pressed = { x: event.clientX, y: event.clientY };
    travelled = false;
  }

  /** Whether a point is far enough from the press to not be a tap. */
  function isPastTap(x: number, y: number): boolean {
    return Math.abs(x - pressed.x) > threshold || Math.abs(y - pressed.y) > threshold;
  }

  /** Starts an active drag: builds the ghost, drops it onto the page, and places it at the pointer. */
  function begin(payload: TPayload, x: number, y: number): void {
    const ghost = spec.ghost(payload);

    doc.body.appendChild(ghost);
    active = { payload: payload, ghost: ghost };
    place(ghost, x, y);
    track(x, y);
  }

  /** Stops the page scrolling. */
  function stopScroll(): void {
    if (scrolling !== null) {
      clearInterval(scrolling);
      scrolling = null;
    }
  }

  /** How far the page has to scroll next for the drag under way, or 0 to stay put. */
  function scrollStep(): number {
    const view = doc.defaultView;

    return view && spec.area ? edgeScroll(at.y, view.innerHeight, spec.area.getBoundingClientRect()) : 0;
  }

  /**
   * Scrolls the page for as long as the drag is held near an edge with the drop area out of view.
   *
   * The pointer sends nothing while it is held still, so a timer does the scrolling. What is under
   * the pointer changes as the page moves, so each step looks again.
   */
  function scrollAtEdge(): void {
    if (!travelled || scrollStep() === 0) {
      stopScroll();
      return;
    }

    if (scrolling === null) {
      scrolling = setInterval(() => {
        (doc.defaultView as Window).scrollBy(0, scrollStep());
        track(at.x, at.y);
      }, SCROLL_TICK_MS);
    }
  }

  /** Move the ghost and light up whatever is under it. */
  function track(x: number, y: number): void {
    if (!active) {
      return;
    }

    at = { x: x, y: y };
    place(active.ghost, x, y);

    const target = spec.hitTest(x, y);
    const allowed = target !== null && spec.allows(active.payload, target);

    spec.highlight(active.payload, target, allowed);
    scrollAtEdge();
  }

  /** Ends whatever drag is active, removing the ghost and clearing the highlight. */
  function end(): void {
    stopScroll();

    if (active) {
      active.ghost.remove();
      active = null;
    }

    armed = null;
    spec.highlight(null, null, false);
  }

  /**
   * Ends a drag that was never released anywhere. Whatever was lifted is the face's to put back,
   * so it goes to cancel, or to dropOutside for a spec without one.
   */
  function abandon(): void {
    if (!armed && !active) {
      return;
    }

    const payload = active && active.payload;

    end();

    if (payload === null || payload === undefined) {
      return;
    }

    if (spec.cancel) {
      spec.cancel(payload);
      return;
    }

    spec.dropOutside(payload);
  }

  doc.addEventListener('pointermove', (event) => {
    if (foreign(event)) {
      return;
    }

    // an armed press only becomes a drag once it has clearly stopped being a tap
    if (armed) {
      if (isPastTap(event.clientX, event.clientY)) {
        const payload = armed.payload;

        armed = null;

        if (spec.lift) {
          spec.lift(payload);
        }

        begin(payload, event.clientX, event.clientY);
      }
    }

    if (active) {
      travelled = travelled || isPastTap(event.clientX, event.clientY);
      track(event.clientX, event.clientY);
      event.preventDefault();
    }
  });

  doc.addEventListener('pointerup', (event) => {
    if (foreign(event)) {
      return;
    }

    if (!active) {
      // a press that never travelled is a tap, so drop the arming and leave the model alone
      armed = null;
      return;
    }

    const payload = active.payload;
    const target = spec.hitTest(event.clientX, event.clientY);

    end();

    if (target !== null && spec.allows(payload, target)) {
      spec.drop(payload, target);
      return;
    }

    spec.dropOutside(payload);
  });

  doc.addEventListener('pointercancel', (event) => {
    if (foreign(event)) {
      return;
    }

    // a cancelled drag is not a drop
    abandon();
  });

  return {
    start(payload: TPayload, event: PointerEvent): void {
      abandon();
      press(event);
      begin(payload, event.clientX, event.clientY);
      event.preventDefault();
    },

    arm(payload: TPayload, event: PointerEvent): void {
      abandon();
      press(event);
      armed = { payload: payload };
      event.preventDefault();
    },
  };
}
