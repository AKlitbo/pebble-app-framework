/**
 * A header or border switch with its name beside it, and the quiet note that stands in for one a size never
 * draws. A panel card, a placed panel's sheet, and the plugin editor all draw this one, edge and all.
 */

import './flag.scss';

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
      <span class="flag-name" data-part="flag-name">{name}</span>
    </button>
  );
}

/**
 * A size the watch never heads, said quietly in the Header switch's place and at its width.
 *
 * @return The note.
 */
export function FlagNote() {
  return <span class="flag-note" data-part="flag-note">No header at this size</span>;
}
