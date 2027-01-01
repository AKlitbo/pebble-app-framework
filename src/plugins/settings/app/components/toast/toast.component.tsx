/**
 * The line along the foot that says what a change did, with Undo for one that took something away, or a button
 * of its own for a line that offers one, such as Bring Back. A line that stays up until the wearer acts has a
 * close button. While a sheet is up the line keeps off it, as toastPlace says, and a plain line already up as
 * a sheet opens goes, as dropsForSheet says.
 */

import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { useShell } from '../../context';
import type { ShellState, Toast as ToastLine } from '../../store/shell';
import { openSheets, useSheetCount } from '../sheet/sheet-stack';
import { useWide } from '../../wide';
import { dropsForSheet, overSheet, toastPlace } from './toast.ts';
import './toast.component.scss';

interface Props {
  /** Whether Undo can run now. A face holding a draft outside the history rests it, as a step under the draft would change the Doc. */
  undoWorks: boolean;
}

/**
 * The toast region along the foot.
 *
 * @param props Whether the line's Undo can run now.
 * @return The region, drawn into the body.
 */
export function Toast({ undoWorks }: Props) {
  const { state, dispatch, change } = useShell<unknown, unknown, ShellState<unknown, unknown, ToastLine<unknown>>, never>();
  const sheets = useSheetCount();
  const region = useRef<HTMLDivElement>(null);
  const toast = state.toast;
  const wide = useWide();
  const place = toastPlace(Boolean(toast && toast.stays), sheets, wide);
  // the line and the sheet count as last seen, so a line already up is told apart from one the sheet came with.
  // the count is read live rather than as drawn, since a sheet joins after the draw that opens it. read as
  // drawn, a line made by the tap that opened the sheet would look older than the sheet and go at once
  const seen = useRef({ toast, sheets: openSheets() });

  useEffect(() => {
    const before = seen.current;
    const now = openSheets();

    seen.current = { toast, sheets: now };

    if (dropsForSheet(toast, before.toast, now, before.sheets)) {
      dispatch({ type: 'toast', text: null });
    }
  }, [toast, sheets]);

  // over a sheet the line sits by the newest one's top edge, which is the last in the body since each sheet
  // is drawn there as it opens. offsetTop is read rather than the drawn box, so the sheet's rise as it opens
  // never moves the line. the height is the sheet's backdrop's, the same box the region is placed in, since
  // an iPhone's innerHeight shrinks under the keyboard and the backdrop does not
  useLayoutEffect(() => {
    const node = region.current;
    const open = document.querySelectorAll<HTMLElement>('.sheet');
    const sheet = place === 'over-sheet' && open.length > 0 ? open[open.length - 1] : null;
    const backdrop = sheet ? sheet.offsetParent : null;

    if (!node) {
      return undefined;
    }

    const lift = () => {
      const close = sheet ? sheet.querySelector<HTMLElement>('.sheet-close') : null;
      const spot = sheet && backdrop ? overSheet(sheet.offsetTop, backdrop.clientHeight, backdrop.classList.contains('is-light'), close ? document.documentElement.clientWidth - close.getBoundingClientRect().left : 0) : { top: '', bottom: '', right: '' };

      node.style.top = spot.top;
      node.style.bottom = spot.bottom;
      node.style.paddingRight = spot.right;
    };

    lift();

    // a sheet that grows or shrinks on its own, or a turn of the phone, moves its top edge with no redraw here
    if (!sheet || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const watch = new ResizeObserver(lift);

    watch.observe(sheet);
    watch.observe(document.documentElement);

    return () => watch.disconnect();
  });

  // drawn into the body, outside what an open sheet makes inert, so Undo still works over a sheet
  return createPortal(
    <div class={'toast-region' + (place === 'under-sheet' ? ' is-under-sheet' : '')} role="status" aria-live="polite" ref={region}>
      {toast && place !== 'waiting' && (
        <div class="toast" data-part="toast">
          <span class="toast-text">{toast.text}</span>
          {toast.action && (
            <button type="button" class="toast-undo" data-part="toast-button" onClick={() => toast.action && change(toast.action.change)}>
              {toast.action.label}
            </button>
          )}
          {/* undo rests while a draft is open, such as an editor, so a change made in it only offers Undo if the draft
              closes while the line is still up */}
          {toast.undo && undoWorks && (
            <button type="button" class="toast-undo" data-part="toast-button" onClick={() => dispatch({ type: 'undo' })}>
              Undo
            </button>
          )}
          {/* a line that stays up has its own way to close */}
          {toast.stays && (
            <button type="button" class="toast-undo toast-close" aria-label="Close" onClick={() => dispatch({ type: 'toast', text: null })}>
              ✕
            </button>
          )}
        </div>
      )}
    </div>,
    document.body
  );
}
