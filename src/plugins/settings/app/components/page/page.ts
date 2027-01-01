/**
 * The pages' logic: which page is on top, an entry in the browser's history for each step up from the page
 * the app opens on, so the phone's own back closes the top one as the back arrow does, where the focus goes as
 * pages come and go, and a check before a page pushed over the others closes, such as an editor, so a draft
 * that cannot be kept yet holds it open.
 */

import { useEffect, useRef } from 'preact/hooks';
import type { RefObject } from 'preact';
import type { ShellAction, ShellState } from '../../store/shell';
import { openSheets } from '../sheet/sheet-stack';

/**
 * Whether the top page may close now, keeping what it holds on the way. One that may not says why itself and
 * stays open. Either way the closing is left to the back.
 */
export type LeaveCheck = () => boolean;

/** The page on top of home: one of the bar's pages, a page pushed over them, or null for home. */
export type PageTop = string | null;

/**
 * The page on top. A page pushed over the others, such as an editor, covers the page it opened over.
 *
 * @param page The tab's page open over home.
 * @param cover The id of the page pushed over it, or null for none.
 * @return The page on top, or null for home.
 */
export function pageTop(page: string | null, cover: string | null): PageTop {
  return cover !== null ? cover : page;
}

/**
 * How many pages are open over the page the app opens on, home unless the face names a tab's page. Every
 * other page on the bottom bar, home among them, is one step over it, so a tab tap from one to another stays
 * at the same depth. A pushed page opened from its tab's page is a page over that one. Opened from home it
 * stands in its tab's place one step over home, so back goes straight home.
 *
 * @param page Whether a page other than the one the app opens on is open, home among them.
 * @param covered Whether a page is pushed over it.
 * @param overPage Whether the pushed page opened from its tab's page rather than home.
 * @param homeOver Whether home is a step over the page the app opens on, for a face that opens on a tab's page.
 * @return How many backs it takes to reach the page the app opens on.
 */
export function pageDepth(page: boolean, covered: boolean, overPage: boolean, homeOver = false): number {
  const under = page ? 1 : 0;

  if (!covered) {
    return under;
  }

  if (overPage) {
    return under + 1;
  }

  return homeOver ? 2 : 1;
}

/**
 * What a tap on a tab of the bottom bar does on a face with nothing of its own to close first. An open sheet
 * closes, then the tab's page opens. A tap on the tab already showing does nothing.
 *
 * @param state Where the wearer is.
 * @param to The tab's page, or null for home.
 * @return The actions to send, in order.
 */
export function tabActions<F, C>(state: Pick<ShellState<F, C>, 'page' | 'sheet'>, to: string | null): ShellAction<F, C>[] {
  const actions: ShellAction<F, C>[] = [];

  if (state.sheet) {
    actions.push({ type: 'sheet', sheet: null });
  }

  if (state.page !== to) {
    actions.push({ type: 'page', page: to });
  }

  return actions;
}

/**
 * The pages kept on the page once opened. Each holds its own scroll while it is hidden, so going back to it
 * lands where it was. A pushed page is left out, since it holds a draft, such as an editor's, and starts
 * afresh each time.
 *
 * @param kept The pages kept so far.
 * @param top The page on top now.
 * @param cover The id of the pushed page, or null for none.
 * @return The pages kept, with the top one added.
 */
export function keptPages(kept: string[], top: PageTop, cover: string | null = null): string[] {
  if (top === null || top === cover || kept.includes(top)) {
    return kept;
  }

  return [...kept, top];
}

/**
 * Moves the focus to the new top page's title as pages come and go, so a screen reader starts there. A tab's
 * page has no title of its own, so the page itself takes it. Back home the focus is left where it falls. It
 * never scrolls to do it, so home and each page stay where they were.
 *
 * @param top The page on top.
 */
export function usePageFocus(top: PageTop): void {
  useEffect(() => {
    if (top !== null) {
      (document.getElementById('page-title-' + top) || document.getElementById('page-' + top))?.focus({ preventScroll: true });
    }
  }, [top]);
}

/**
 * When this load of the page began, which tags its own history entries. A reload keeps the entries the last
 * load pushed while its count starts again at the page it opens on.
 */
const LOAD = Date.now();

/**
 * How deep a history entry is. An entry another load pushed counts as the page the app opens on, since its
 * pages went with that load. Read as its own depth, a reload's first sheet would push an entry as deep as the one under it, and
 * the back that should close the sheet would land on a depth already counted.
 */
function depthOf(state: unknown): number {
  const entry = state as { appPage?: unknown; appLoad?: unknown } | null;

  return entry && entry.appLoad === LOAD && typeof entry.appPage === 'number' ? entry.appPage : 0;
}

/**
 * Keeps the browser's history in step with the pages open. Each step deeper adds an entry that carries how
 * many deep it is, and the phone's back or the back arrow takes the top one off and closes it, unless the
 * leave check holds it open, in which case the entry goes back on. A sheet counts as one more, so the phone's
 * back closes a sheet before the page under it. A tab tap from one page to another stays at the same depth,
 * so it adds nothing. One closed from inside takes its entry off too, and the back that causes lands at a
 * depth already counted, so it closes nothing more. A back that closes a sheet into another, as an import's
 * back into the library sheet, leaves the depth where it was, so the entry it took goes back on.
 *
 * The sheets are counted as the effect runs rather than at the draw. The draw a back's close causes still
 * counts the sheet going away, so a depth taken from it would push an entry and take it straight off again,
 * and a quick second back could land in between.
 *
 * @param pages How many pages are open, leaving out the sheets.
 * @param closeTop Closes the top one.
 * @param leave The check for the top one, or null when nothing holds it.
 * @return The back arrow's action.
 */
export function usePageHistory(pages: number, closeTop: () => void, leave: RefObject<LeaveCheck | null>): () => void {
  const pushed = useRef(0);
  // the back arrow checks before it goes back, so the back it causes is not checked a second time
  const checked = useRef(false);
  const live = useRef(closeTop);

  live.current = closeTop;

  // home under a page never moves, so the browser putting back an old scroll on a back would only jump it
  useEffect(() => {
    history.scrollRestoration = 'manual';
  }, []);

  // this runs after every draw rather than on a change of depth, since a back that closes one sheet into
  // another takes an entry and leaves the depth the same. it only compares, so a draw that changes nothing
  // touches nothing
  useEffect(() => {
    const depth = pages + (openSheets() > 0 ? 1 : 0);

    while (pushed.current < depth) {
      pushed.current += 1;
      history.pushState({ appPage: pushed.current, appLoad: LOAD }, '');
    }

    if (pushed.current > depth) {
      const extra = pushed.current - depth;

      pushed.current = depth;
      history.go(-extra);
    }
  });

  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      const at = depthOf(event.state);
      const ownBack = at >= pushed.current;
      const arrow = checked.current;

      checked.current = false;

      if (ownBack) {
        return;
      }

      if (!arrow && leave.current && !leave.current()) {
        history.pushState({ appPage: pushed.current, appLoad: LOAD }, '');
        return;
      }

      pushed.current = at;
      live.current();
    };

    window.addEventListener('popstate', onPop);

    return () => window.removeEventListener('popstate', onPop);
  }, [leave]);

  return () => {
    if (leave.current && !leave.current()) {
      return;
    }

    checked.current = true;
    history.back();
  };
}
