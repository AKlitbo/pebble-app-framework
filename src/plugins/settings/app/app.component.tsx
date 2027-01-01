/**
 * The app's frame: the title and the top bar, the face's home page underneath with its watch, the tab
 * pages that open over it from the bar along the foot, a page pushed over those, the sheets, and the toast.
 * Nothing scrolls sideways.
 *
 * The frame knows nothing of what a face edits. The face hands over its home page, its tab pages, its sheets,
 * and its pill, and the frame lays them out and keeps the browser's back in step with them.
 */

import type { ComponentChildren, ComponentType, RefObject } from 'preact';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { useShell } from './context';
import type { ShellStore } from './context';
import { Page } from './components/page/page.component.tsx';
import { keptPages, pageDepth, pageTop, usePageFocus, usePageHistory } from './components/page/page.ts';
import type { LeaveCheck } from './components/page/page.ts';
import { Section } from './components/section/section.component.tsx';
import { closeTopSheet, openSheets, useSheetCount } from './components/sheet/sheet-stack';
import { StatusBar } from './components/status-bar/status-bar.component.tsx';
import { TabBar } from './components/tab-bar/tab-bar.component.tsx';
import type { Tab } from './components/tab-bar/tab-bar.models.ts';
import { Toast } from './components/toast/toast.component.tsx';
import { notSaved } from './library/library-words';
import type { Noun } from './library/role-library';
import type { ShellAction, ShellState } from './store/shell';
import { useWide } from './wide';
import './app.component.scss';

/** One tab's page, drawn once opened and kept under the others so it holds its own scroll. */
export interface PageDef {
  id: string;
  title: string;
  view: ComponentChildren;
}

/**
 * A page pushed over the tab pages, such as an editor. The bottom bar steps aside while it is up, since the
 * page has its own way out.
 */
export interface Cover<A> {
  id: string;
  title: string;
  view: ComponentChildren;
  /**
   * True when it opened from its tab's page, so back lands on that page. Opened from home it stands in its
   * tab's place, and back goes home.
   */
  overPage: boolean;
  /** What back sends to close it when it opened from its tab's page. */
  close: A;
}

/** The face's watch, which the frame keeps beside every page on a wide screen. */
export interface WatchDock {
  view: ComponentChildren;
  /** Whether the watch rides under the top bar on a phone while home scrolls. A face pins it only while usePinnable holds. */
  pinned: boolean;
  /** The card the watch sits in, which the face measures for the watch's size. */
  card: RefObject<HTMLDivElement>;
}

/** What a face hands the frame. */
export interface FrameProps<S, A> {
  /** The face's name, for the title bar. */
  name: string;
  /** Classes the face sets on the frame, such as one while something is dragged. */
  className?: string;
  /** What sits at the start of the top bar, such as the face's library pill. */
  pill?: ComponentChildren;
  /** What the face calls a look, for the line a save that left the face's part out gets. */
  noun: Noun;
  /**
   * Whether an undo or a redo can run now, the same rule the face's reducer steps by, which the bar's Undo and
   * Redo and the toast's Undo all read. A face holding a draft outside the history rests them, as a step under
   * the draft would change the Doc.
   */
  canStep(state: S, step: 'undo' | 'redo'): boolean;
  watch: WatchDock;
  /** The home page's cards beside the watch. */
  home: ComponentChildren;
  /** The bottom bar's tabs, in the order they show. */
  tabs: Tab[];
  /**
   * The tab's page the app opens on, for a face that opens on one rather than home. It sits at the bottom of
   * the history in home's place, so opening on it adds no history entry and back from home lands on it. The
   * face's start state opens on the same page. Left out, the app opens on home.
   */
  opensOn?: string;
  /** The tab pages, in the order they are drawn. */
  pages: PageDef[];
  cover?: Cover<A> | null;
  /** The pushed page's check before it closes, so a draft that cannot be kept yet holds it open. */
  leave?: RefObject<LeaveCheck | null>;
  /** What a tap on a tab sends, such as `pluginTabActions` for a face whose plugin editor closes first. */
  tabActions: (state: S, to: string | null) => (ShellAction<unknown, unknown> | A)[];
  /** The sheets by id, the one open drawn over everything. */
  sheets: Record<string, ComponentType>;
  /** The face's own sheets, which it opens from its own state, drawn before the open one. */
  layer?: ComponentChildren;
  /** What rides over everything, such as a panel being dragged. */
  overlay?: ComponentChildren;
}

/**
 * The frame, drawn from the shell's store.
 *
 * @param props What the face hands over.
 * @return The app.
 */
export function AppFrame<S extends ShellState<unknown, unknown>, A>(props: FrameProps<S, A>) {
  const store = useShell<unknown, unknown, S, A>() as ShellStore<unknown, unknown, S, A>;
  const { state, dispatch } = store;
  const { cover = null, watch } = props;
  const bars = useRef<HTMLDivElement>(null);
  const noLeave = useRef<LeaveCheck | null>(null);
  const leave = props.leave || noLeave;
  const opensOn = props.opensOn ?? null;
  // back closes the top page: a pushed page over its tab's page, back to that page, a pushed page standing in
  // its tab's place, back home, or a tab's page, back to the page the app opens on
  const closeTop = () => dispatch(cover && cover.overPage ? cover.close : { type: 'page', page: cover ? null : opensOn });

  // a sheet is one more step back, over home or over a page, so the phone's back closes it first. the colour
  // pickers a component opens on its own count too, so none is left up over a page going away. the count is
  // read again as each effect runs, and the hook here only draws the app again as one comes or goes
  useSheetCount();

  const closeAny = () => {
    if (!closeTopSheet()) {
      closeTop();
    }
  };
  // the pushed page's check only holds its own page, never a sheet open over it
  const check = useRef<LeaveCheck | null>(null);

  useEffect(() => {
    check.current = openSheets() > 0 ? null : leave.current;
  });

  const coverId = cover ? cover.id : null;
  const depth = pageDepth(state.page !== opensOn, cover !== null, Boolean(cover && cover.overPage), opensOn !== null);
  const top = pageTop(state.page, coverId);
  const back = usePageHistory(depth, closeAny, check);
  // each page stays on the page once opened, hidden while another is on top, so it keeps its own scroll
  const kept = useRef<string[]>([]);

  kept.current = keptPages(kept.current, top, coverId);
  usePageFocus(top);

  // a tab tap closes a pushed page like a back does, so a draft that cannot be kept yet holds it open
  const go = (page: string | null) => {
    if (cover && leave.current && !leave.current()) {
      return;
    }

    props.tabActions(state, page).forEach((action) => dispatch(action as ShellAction<unknown, unknown> | A));
  };

  // the pages and a pinned watch ride under the top bar, so the page keeps its height as it changes, such as
  // when the save line wraps. it measures before the first paint, so nothing rides at a height it then gives up
  useLayoutEffect(() => {
    const strip = bars.current;

    if (!strip) {
      return undefined;
    }

    const measure = () => document.documentElement.style.setProperty('--bars-only', strip.getBoundingClientRect().height + 'px');
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);

    measure();
    observer?.observe(strip);

    return () => observer?.disconnect();
  }, []);

  const wide = useWide();
  const SheetView = state.sheet ? props.sheets[state.sheet] : undefined;

  return (
    <div class={'app' + (cover ? ' has-cover' : '') + (props.className ? ' ' + props.className : '')} data-part="app">
      {/* the top bar stays over the pages too, so undo, the save state, and Retry are always in reach */}
      <div class="app-bars" ref={bars}>
        <AppTitle name={props.name} />
        <StatusBar pill={props.pill} canUndo={props.canStep(state, 'undo')} canRedo={props.canStep(state, 'redo')} refused={notSaved(props.noun)} />
      </div>
      {/* home, always underneath. a page over it leaves its scroll alone, so back lands where the wearer was.
          wide, the watch stays beside every page, so each half goes inert on its own */}
      <div class="app-main" inert={!wide && top !== null}>
        <main class="app-build">
          {/* the watch keeps one place on the page. the pin only makes its card stay in view. wide, the watch
              is always in view, and it takes taps beside every page but a pushed one */}
          <div class={'app-watch' + (watch.pinned ? ' is-pinned' : '')} ref={watch.card} inert={wide && cover !== null}>
            {watch.view}
          </div>
          {props.home}
        </main>
      </div>

      {props.pages
        .filter((page) => kept.current.includes(page.id))
        .map((page) => (
          <Page key={page.id} id={page.id} title={page.title} current={top === page.id}>
            {page.view}
          </Page>
        ))}
      {/* a pushed page covers its tab's page, or stands in that page's place when it opened from home */}
      {cover && (
        <Page id={cover.id} title={cover.title} current={top === cover.id} onBack={back}>
          {cover.view}
        </Page>
      )}

      {/* a pushed page has its own way out in the bottom bar's place, so the bar steps aside while it is open */}
      {!cover && <TabBar tabs={props.tabs} current={state.page} onGo={go} />}

      {props.layer}
      {SheetView && <SheetView key={state.sheet} />}
      <Toast undoWorks={state.history.past.length > 0 && props.canStep(state, 'undo')} />
      {props.overlay}
    </div>
  );
}

/**
 * The slim bar at the very top with the face's name, the page's one h1. The opening draws it too, so it stays
 * put when the app takes over, and there it stays out of what a screen reader reads.
 */
function AppTitle({ name, opening = false }: { name: string; opening?: boolean }) {
  return (
    <div class="app-title" data-part="title-area" aria-hidden={opening ? 'true' : undefined}>
      <h1 class="app-title-bar" data-part="title-bar">
        <span class="app-title-label" data-part="title-label">{name} Settings</span>
      </h1>
    </div>
  );
}

/** What the opening shows while the phone answers. */
interface OpeningProps {
  name: string;
  /** Set when the watch has not sent its settings, and called when the wearer asks to try again. */
  onRetry?: () => void;
}

/**
 * What shows while the phone answers: the title bar the app draws too, and one calm line under it. While
 * the watch has not sent its settings, a card in the line's place says so and asks again. The watch only
 * answers while it shows the face, so the card asks for that too.
 *
 * @param props The face's name for the title bar, and the retry when the watch has not answered.
 * @return The opening.
 */
export function AppOpening({ name, onRetry }: OpeningProps) {
  return (
    <div class="app-opening" data-part="page-column" role={onRetry ? undefined : 'status'}>
      <AppTitle name={name} opening />
      {onRetry ? (
        <div class="app-opening-cards">
          <Section id="waiting" title="Waiting for Your Watch">
            <p class="app-waiting-words" role="alert">
              Your watch hasn't sent its settings yet. Make sure it's connected to your phone and showing {name}, then try again.
            </p>
            <button type="button" class="app-waiting-retry" data-part="button-primary" onClick={onRetry}>
              Try Again
            </button>
          </Section>
        </div>
      ) : (
        <p class="app-opening-line">Opening your settings...</p>
      )}
    </div>
  );
}
