/**
 * The pieces the shell marks with `data-part`, which a face's skin styles. Class names stay private, so this
 * list is what a skin can rely on, and renaming a part is a framework major.
 */

/** Every part the shell draws, grouped by where it sits. */
export const PARTS = [
  // the title along the very top
  'title-area',
  'title-bar',
  'title-label',
  // the top bar under it
  'status-bar',
  'undo',
  'redo',
  'save-state',
  'library-pill',
  'library-name',
  'library-jobs',
  'library-caret',
  // the strip under the top bar while the watch is out of reach or a save was refused, with its tone as data-tone
  'status-alert',
  // the library sheet's tabs for each entry, and its Replace With groups
  'library-tab',
  'starter-heading',
  'starter-help',
  // the title over a block set into a card, such as the library sheet's Name, a picker sheet's group, or a plugin
  // editor section
  'set-in-title',
  // the frame, which is also home's column, the column each page draws in, and a pushed page's back button
  'app',
  'page-column',
  'page-back',
  // a section card and a pushed page's head
  'section',
  'section-head',
  'section-label',
  'section-badge',
  'card',
  'page-head',
  'page-label',
  // the bottom bar
  'tab-bar',
  'tab',
  'tab-number',
  'tab-icon',
  'tab-badge',
  // controls
  'button',
  'button-primary',
  'chip',
  'select',
  'text-field',
  'reset-button',
  'search-button',
  'switch',
  'switch-track',
  'switch-word',
  'more-button',
  'tick',
  'tick-box',
  // a settings row's own pieces, with the place a location row holds
  'row-name',
  'row-heading',
  'row-link',
  'picked-place',
  // the tile palette and picture cards, and the box under any strip of tabs
  'palette-sizes',
  'size-tab',
  'tab-box',
  'tile',
  'tile-name',
  'tile-picked',
  // a panel's size tabs and its Header and Border switches
  'size-tabs',
  'size-tabs-tab',
  'size-tabs-mark',
  'size-tabs-note',
  'flag',
  'flag-track',
  // the Plugins & Complications page's tabs, and the plugin editor's size chips, header text chips, and foot
  'area-tabs',
  'area-tabs-tab',
  'size-chip',
  'size-chip-key',
  'header-chip',
  'editor-foot',
  // the colour picker's tabs, and the picture cards
  'colour-tabs',
  'colour-tabs-tab',
  'picture-card',
  'picture-card-shot',
  'picture-card-name',
  // sheets and the toast
  'sheet',
  'sheet-head',
  'sheet-label',
  'sheet-close',
  'toast',
  'toast-button',
] as const;

/** One part's name. */
export type Part = (typeof PARTS)[number];
