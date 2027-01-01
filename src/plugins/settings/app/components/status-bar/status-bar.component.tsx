/** The bar along the top: the face's pill, undo and redo, and whether the last change has saved. */

import type { ComponentChildren } from 'preact';
import { useStatusBar } from './status-bar.ts';
import './status-bar.component.scss';

/** What the line under the bar says when a save left the face's part out, around the reason. */
export interface RefusedWords {
  /** The line's bold start, such as "Layouts not saved." */
  lead: string;
  /** What the watch does meanwhile, after the reason. */
  tail: string;
}

interface Props {
  /** What sits at the bar's start, such as the face's library pill. */
  pill?: ComponentChildren;
  /** Whether an undo can run now. A face holding a draft outside the history rests it. */
  canUndo: boolean;
  /** Whether a redo can run now. */
  canRedo: boolean;
  refused: RefusedWords;
}

/**
 * The top bar under the title.
 *
 * @param props The face's pill, whether Undo and Redo can run now, and the words for a refused save.
 * @return The bar.
 */
export function StatusBar({ pill, canUndo, canRedo, refused }: Props) {
  const bar = useStatusBar(canUndo, canRedo);

  return (
    <>
      <div class="status-bar" data-part="status-bar">
        {pill}
        <button type="button" class="status-bar-icon" data-part="undo" aria-label="Undo" disabled={!bar.canUndo} onClick={bar.undo}>
          ↶
        </button>
        <button type="button" class="status-bar-icon" data-part="redo" aria-label="Redo" disabled={!bar.canRedo} onClick={bar.redo}>
          ↷
        </button>
        <span class={'status-bar-save is-' + bar.save.tone} data-part="save-state" data-tone={bar.save.tone} role="status" aria-live="polite">
          {bar.save.text}
          {bar.save.mark && <span aria-hidden="true"> {bar.save.mark}</span>}
        </span>
      </div>
      {/* a refused save leaves the watch on its last save, so the reason stays in view until there is room */}
      {bar.refused && (
        <p class="status-bar-alert is-danger" data-part="status-alert" data-tone="danger" role="alert">
          <span class="status-bar-alert-text">
            <strong>{refused.lead}</strong> {bar.refused}
            {' ' + refused.tail}
          </span>
        </p>
      )}
      {/* the save chip already says the save failed to a screen reader, so the strip only adds the way to try now */}
      {bar.offline && (
        <div class="status-bar-alert" data-part="status-alert" data-tone="warning">
          <span class="status-bar-alert-text">{bar.offlineLine}</span>
          <button type="button" class="status-bar-retry" data-part="button" onClick={bar.retry}>
            Retry
          </button>
        </div>
      )}
    </>
  );
}
