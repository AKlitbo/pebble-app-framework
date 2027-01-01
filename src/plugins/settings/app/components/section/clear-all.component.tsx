/**
 * Clear All, for the header of the section a face adds panels in: one button that empties every spot on the open
 * look as one change, which the face's model makes and words with `libraryNotes`' `clearedAll`, so its toast
 * offers Undo on every face.
 */

import './section.component.scss';

interface Props {
  /** True while the open look has nothing on it to clear. */
  disabled: boolean;
  /** Makes the face's own change that empties the open look. */
  onClear: () => void;
}

/**
 * The Clear All button, to put in a `Section`'s `action`.
 *
 * @param props Whether there is anything to clear, and the face's change.
 * @return The button.
 */
export function ClearAll({ disabled, onClear }: Props) {
  return (
    <button type="button" class="section-clear-all" data-part="button" disabled={disabled} onClick={onClear}>
      Clear All
    </button>
  );
}
