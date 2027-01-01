/**
 * The wide layout's switch. A window at least 900 by 600, such as a computer or a tablet on its side, keeps
 * the watch in a column on the left with the page beside it. A phone, even on its side, keeps the phone
 * layout.
 *
 * The wide query lives only here. The stylesheets key off the `is-desk` class `followWide` puts on `<html>`, so
 * nothing has to be kept in step with it.
 */

import { useEffect, useState } from 'preact/hooks';

/** The window size the wide layout starts at. 900 fits the watch column beside three palette tiles across. */
export const WIDE_QUERY = '(min-width: 900px) and (min-height: 600px)';

/**
 * A window too short for what rides over the page, such as a phone on its side. Under 500 px a pinned watch
 * or a stuck preview would leave almost nothing of the page in view. The stylesheets' `short` and `tall`
 * rules use the same edge.
 */
export const SHORT_QUERY = '(max-height: 499.98px)';

/**
 * A short window wide enough for two columns, such as a phone on its side. The colour picker sets its example
 * beside the swatches there, and shrinks the example to fit the column. The stylesheets' `short-wide` rule uses
 * the same query.
 */
export const SHORT_WIDE_QUERY = '(max-height: 499.98px) and (min-width: 600px)';

/**
 * Whether the window is wide enough for the wide layout now.
 *
 * @return True for the wide layout.
 */
export function isWide(): boolean {
  return window.matchMedia(WIDE_QUERY).matches;
}

/**
 * Marks `<html>` with `is-desk` while the window is wide, and keeps it marked as the window changes size.
 * The class goes on the root since the sheets and the toast are drawn outside the app.
 */
export function followWide(): void {
  const mark = () => document.documentElement.classList.toggle('is-desk', isWide());

  mark();
  window.addEventListener('resize', mark);
}

/**
 * Whether the window matches a media query, drawn again as the window changes size.
 *
 * @param query The media query.
 * @return True while it matches.
 */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const check = () => setMatches(window.matchMedia(query).matches);

    window.addEventListener('resize', check);
    check();

    return () => window.removeEventListener('resize', check);
  }, [query]);

  return matches;
}

/**
 * Whether the window is wide, drawn again as the window changes size.
 *
 * @return True for the wide layout.
 */
export function useWide(): boolean {
  return useMedia(WIDE_QUERY);
}

/**
 * Whether the watch can ride pinned now, drawn again as the window changes size. A wide window keeps the watch
 * beside the page, and a short one, such as a phone on its side, scrolls the card with the page, so only a phone
 * tall enough pins. A face shows its pin only while this holds, so the pin never reads Pinned over a watch that
 * scrolls away, and it draws the watch at its unpinned size otherwise.
 *
 * @return True on a phone tall enough for the pinned watch.
 */
export function usePinnable(): boolean {
  const wide = useWide();
  const short = useMedia(SHORT_QUERY);

  return !wide && !short;
}
