/**
 * Looks up a module's real panel screenshot. Thumbnails come in keyed by the
 * module's label then by size, so every builder resolves a shot the same way.
 *
 * This is a Clay builder piece. esbuild bundles it into a component's
 * initialize, which runs in the config webview, so it sticks to browser APIs.
 */

import type { ThumbSets, Thumbs } from '../types';

/**
 * The screenshot for a label at one size, or null when there is none.
 *
 * @param thumbs The screenshots, keyed by label then by size.
 * @param label The module's label.
 * @param size The size to look up.
 * @return The screenshot for that label and size, or null when there is none.
 */
export function thumbByLabel(thumbs: Thumbs, label: string, size: string): string | null {
  const byModule = thumbs[label];

  return (byModule && byModule[size]) || null;
}

/**
 * The screenshots to draw while one set is picked, with the main ones filling every gap.
 *
 * A set only carries the pictures that differ, so each label and size the set has wins and the rest
 * come from the main screenshots. No set name, or one the face has no set for, gives the main
 * screenshots back as they are. A builder keeps what this returns and looks pictures up in it with
 * thumbByLabel the same as before.
 *
 * @param thumbs The main screenshots, from module-thumbnails.g.js.
 * @param sets The extra sets, from module-thumbnail-sets.g.js, or nothing when the face has none.
 * @param name The set to show, or null for the main screenshots.
 * @return The screenshots to draw, keyed by label then by size.
 */
export function withSet(thumbs: Thumbs, sets: ThumbSets | undefined, name: string | null): Thumbs {
  // own keys only, so a name such as toString that every object answers to finds no set
  const set = name !== null && sets && Object.prototype.hasOwnProperty.call(sets, name) ? sets[name] : null;

  if (!set) {
    return thumbs;
  }

  const merged: Thumbs = {};

  Object.keys(thumbs).forEach(function (label) {
    merged[label] = Object.assign({}, thumbs[label]);
  });
  Object.keys(set).forEach(function (label) {
    merged[label] = Object.assign(merged[label] || {}, set[label]);
  });

  return merged;
}
