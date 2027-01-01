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
  // the library sheet's Replace With groups
  'starter-heading',
  'starter-help',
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
  'colour-swatch',
  'reset-button',
  'search-button',
  'switch',
  'switch-track',
  'switch-word',
  // a settings row's own pieces
  'row-name',
  'row-heading',
  'row-link',
  // the tile palette and picture cards
  'palette-sizes',
  'size-tab',
  'tile',
  'tile-name',
  'tile-picked',
  // a panel's size tabs and its Header and Border switches
  'size-tabs',
  'size-tabs-tab',
  'size-tabs-mark',
  'flag',
  'flag-track',
  'flag-name',
  'flag-note',
  // the Plugins & Complications page's tabs, and the plugin editor's size chips and header text chips
  'area-tabs',
  'area-tabs-tab',
  'size-chip',
  'size-chip-key',
  'header-chip',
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
