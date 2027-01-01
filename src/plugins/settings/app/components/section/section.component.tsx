/**
 * The card every page is built from, always open, under its header bar: the name in a solid block,
 * then the bar running to its edge, the body, and a footer row when there is one.
 */

import type { ComponentChildren } from 'preact';
import './section.component.scss';

interface Props {
  id: string;
  title: string;
  /** A short status at the right of the header, such as which layout the section edits. Words go here. */
  status?: string;
  /**
   * A control at the right of the header, such as the watch's pin, kept clear of what is under it. It makes
   * the header a target tall with an accent edged box at its end, so it only ever holds a button.
   */
  action?: ComponentChildren;
  /** A row along the card's foot behind a rule, such as a count and its button. */
  foot?: ComponentChildren;
  children: ComponentChildren;
}

/**
 * A card with its accent header bar, its body, and an optional row along its foot.
 *
 * @param props Its id, title, status, header action, foot, and what it holds.
 * @return The card.
 */
export function Section({ id, title, status, action, foot, children }: Props) {
  return (
    <section class="section" data-part="section" id={'section-' + id} aria-labelledby={'section-title-' + id}>
      <div class={'section-head' + (action ? ' has-action' : '')}>
        <h2 class="section-header" data-part="section-head" id={'section-title-' + id}>
          <span class="section-title" data-part="section-label">{title}</span>
          {status && <span class="section-status" data-part="section-badge">{status}</span>}
        </h2>
        {action && <div class="section-action">{action}</div>}
      </div>
      <div class="section-body">{children}</div>
      {foot && <div class="section-foot">{foot}</div>}
    </section>
  );
}
