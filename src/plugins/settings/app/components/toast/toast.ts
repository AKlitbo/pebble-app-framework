/**
 * Where the toast line sits. It rides at the foot over the bottom bar, but a sheet rising from the foot would
 * have the line over its own switches, where a tap lands on the line and the switch never flips.
 */

/** At the foot, over the sheet, under a wide screen's dialog, or held back until the sheets close. */
export type ToastPlace = 'foot' | 'over-sheet' | 'under-sheet' | 'waiting';

/** How far the line sits above a sheet's top edge, the page's $space-2. */
export const SHEET_GAP = 8;

/** The line's least height, the stylesheet's min-height, which a sheet has to leave over its top edge to have it there. */
const TOAST_HEIGHT = 48;

/**
 * Where a line goes while this many sheets are up.
 *
 * A line that says what a change did rises over the sheet, as overSheet places it, so its Undo stays in reach
 * without covering the sheet's controls. On a wide screen the sheet is a dialog in the middle of the column, and a tall one's top
 * edge reaches the top bar, so the line drops to the foot under the dialog instead, in the room the dialog
 * leaves there. A line that stays up until the wearer acts, such as the opening Bring Back, is not about the
 * sheet, and over its edge it would sit on the watch for as long as the sheet is up, so it waits and comes
 * back once the sheets close.
 *
 * @param stays Whether the line stays up until the wearer acts.
 * @param sheets How many sheets are up.
 * @param wide Whether the window has the wide layout.
 * @return Where it goes.
 */
export function toastPlace(stays: boolean, sheets: number, wide = false): ToastPlace {
  if (sheets === 0) {
    return 'foot';
  }

  if (stays) {
    return 'waiting';
  }

  return wide ? 'under-sheet' : 'over-sheet';
}

/**
 * Where a line over a phone's sheet sits, as the region's top and bottom.
 *
 * Over a full sheet the line rides just above its top edge, on the dimmed page. Over the short sheet a placed
 * panel opens, Build lifts the panel to just above that edge, so a line there would cover the panel being
 * edited. It sits over the sheet's own top instead, on the title bar, clear of the switches under it, and
 * stops short of the bar's ✕ so a tap there still closes the sheet. A full sheet on a short window, such as a
 * phone on its side, reaches almost to the top, which leaves no room over its edge, so the line sits on its
 * title bar the same way.
 *
 * @param sheetTop Where the newest sheet's top edge sits in its backdrop.
 * @param backdropHeight The backdrop's height, the same box the region is placed in.
 * @param light Whether the newest sheet is the short one that keeps the watch in view.
 * @param closeRoom How far the sheet's ✕ reaches in from the screen's right edge, in px.
 * @return The region's top, bottom, and right padding, each in px or empty for the stylesheet's own.
 */
export function overSheet(sheetTop: number, backdropHeight: number, light: boolean, closeRoom = 0): { top: string; bottom: string; right: string } {
  if (light || sheetTop < TOAST_HEIGHT + 2 * SHEET_GAP) {
    return { top: sheetTop + SHEET_GAP + 'px', bottom: 'auto', right: closeRoom + SHEET_GAP + 'px' };
  }

  return { top: '', bottom: backdropHeight - sheetTop + SHEET_GAP + 'px', right: '' };
}

/**
 * Whether a line goes as a sheet opens. A plain line that was already up when the sheet opened says nothing
 * about the sheet and only rides over its title, so it goes. A line with Undo or a button of its own stays, since
 * that button is the only way back, and so does one that stays until the wearer acts, which waits on its own.
 * A line that came with the sheet, such as one the tap that opened it made, is new and stays.
 *
 * @param toast The line up now, or null for none.
 * @param before The line that was up the last time the sheets were counted, or null for none.
 * @param sheets How many sheets are up now.
 * @param sheetsBefore How many sheets were up the last time they were counted.
 * @return True to take the line down.
 */
export function dropsForSheet(toast: { undo: boolean; action?: unknown; stays?: boolean } | null, before: unknown, sheets: number, sheetsBefore: number): boolean {
  return toast !== null && toast === before && sheets > sheetsBefore && dropsForMenu(toast);
}

/**
 * Whether a line goes as a ⋯ menu opens. A menu low on the page opens over the foot, where the line sits on its
 * last item, such as Delete, until it fades. A plain line goes, as it does for a sheet. One with Undo or a button
 * of its own stays, since that button is the only way back, and so does one that stays until the wearer acts.
 *
 * @param toast The line up now, or null for none.
 * @return True to take the line down.
 */
export function dropsForMenu(toast: { undo: boolean; action?: unknown; stays?: boolean } | null): boolean {
  return toast !== null && !toast.undo && !toast.action && !toast.stays;
}
