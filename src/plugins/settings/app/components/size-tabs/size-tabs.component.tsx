/**
 * A strip of size tabs over the box that shows the size picked, such as a panel card's sizes or a complication's
 * in the plugin editor. Each tab carries the face's name for the size and a short line under it.
 */

import './size-tabs.component.scss';

/** One size tab. */
export interface SizeTab {
  label: string;
  /** A short line under the size, such as its grid, or none. */
  mark?: string;
  /** A note after the mark, such as On Watch, which the strip sets after a dot and never breaks. */
  note?: string;
  /** Whether the mark is said quietly, as for a size the watch is not showing. */
  quiet?: boolean;
}

/**
 * A size tab named the way a palette names a size: the face's name for it, with its grid under it and a note
 * such as On Watch beside the grid. Every strip that builds its tabs with it names one size one way.
 *
 * @param name The face's name for the size, such as Small.
 * @param grid The size as the grid it takes, such as 1×2.
 * @param note A short note beside the grid, such as On Watch, or none.
 * @param quiet Whether the line under the name is said quietly.
 * @return The tab.
 */
export function sizeTab(name: string, grid: string, note: string | undefined, quiet: boolean): SizeTab {
  return { label: name, mark: grid, note, quiet };
}

interface Props {
  /** The page id the tabs hang their own ids off. */
  id: string;
  /** The panel's name, read out with the tabs. */
  name: string;
  tabs: SizeTab[];
  /** The tab picked, by its place in the list. */
  at: number;
  /** Picks a tab, and hands back false for a pick that was turned away, which leaves the focus where it is. */
  onPick: (index: number) => boolean | void;
  /** The id of what the tabs show, or none for tabs that change the whole view. */
  controls?: string;
}

/**
 * A strip of size tabs. The arrow keys move along them, as a screen reader expects of a tab strip.
 *
 * @param props The tabs, the one picked, and what a tap does.
 * @return The strip.
 */
export function SizeTabs({ id, name, tabs, at, onPick, controls }: Props) {
  const tabId = (index: number) => id + '-size-' + index;

  const onTabKey = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

    if (step === 0) {
      return;
    }

    event.preventDefault();

    const next = (at + step + tabs.length) % tabs.length;

    if (onPick(next) !== false) {
      document.getElementById(tabId(next))?.focus({ preventScroll: true });
    }
  };

  return (
    <div class="size-tabs" data-part="size-tabs" role="tablist" aria-label={name + ' sizes'}>
      {tabs.map((tab, index) => (
        <button key={index} type="button" role="tab" class="size-tabs-tab" data-part="size-tabs-tab" id={tabId(index)} aria-selected={index === at} aria-controls={controls} tabIndex={index === at ? 0 : -1} onClick={() => onPick(index)} onKeyDown={onTabKey}>
          <span>{tab.label}</span>
          {(tab.mark || tab.note) && (
            <span class={'size-tabs-mark' + (tab.quiet ? ' is-quiet' : '')} data-part="size-tabs-mark">
              {tab.mark}
              {/* the note keeps its dot and its words together, so a narrow tab breaks the line only at the space before it */}
              {tab.mark && tab.note && ' '}
              {tab.note && (
                <span class="size-tabs-note" data-part="size-tabs-note">
                  {tab.note}
                </span>
              )}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
