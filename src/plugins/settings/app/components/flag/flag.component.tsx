/**
 * A header or border switch with its name beside it. A panel card, a placed panel's sheet, and the plugin editor
 * all draw this one, edge and all.
 */

import './flag.component.scss';

interface Props {
  /** What the control turns on, such as Header or Border. */
  name: string;
  /** The size or panel it belongs to, read out but not shown. */
  owner: string;
  on: boolean;
  onToggle: () => void;
}

/**
 * The switch with its name. Every one is the same width and at least a finger tall, so a column of them lines up.
 *
 * @param props What it turns on, whose it is, whether it is on, and what a tap does.
 * @return The switch.
 */
export function Flag({ name, owner, on, onToggle }: Props) {
  return (
    <button type="button" class="flag" data-part="flag" aria-pressed={on} onClick={onToggle}>
      <span class="flag-hidden">{owner} </span>
      <span class="flag-switch" data-part="flag-track" aria-hidden="true" />
      <span class="flag-name">{name}</span>
    </button>
  );
}

