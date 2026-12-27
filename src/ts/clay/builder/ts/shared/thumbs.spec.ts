/**
 * Specs for the module screenshot lookup.
 *
 * Two levels of index with nothing guarding either one, called for every cell
 * a builder draws. A module the thumbnail pass skipped has no entry at all,
 * so the miss path is the one that decides between an emoji fallback and a
 * builder that throws before it renders anything. withSet lays a set over the main pictures, and the
 * fallback to the main picture is what lets a set carry only the pictures that differ.
 */

import { describe, test, expect } from 'vitest';
import { thumbByLabel, withSet } from './thumbs';

const thumbs = {
  'Battery': { '1x2': 'data:battery-1x2', '2x2': 'data:battery-2x2' },
  'Weather': { '1x2': '' },
  'Steps': { '1x2': 'data:steps-1x2' },
};

describe('thumbByLabel', () => {
  /** A module the thumbnail pass skipped has no entry, and indexing into it would throw before the builder draws a single cell. */
  test('returns null for a label with no shots at all', () => {
    const result = thumbByLabel(thumbs, 'Stocks', '1x2');

    expect(result).toBeNull();
  });

  /** An empty data url is falsy but not null, and setting img.src to it reloads the config page into the cell. */
  test('returns null rather than the empty string for a blank entry', () => {
    const result = thumbByLabel(thumbs, 'Weather', '1x2');

    expect(result).toBeNull();
  });
});

describe('withSet', () => {
  const sets = { night: { 'Battery': { '1x2': 'data:battery-night' }, 'Moon': { '1x2': 'data:moon-night' } } };

  /** The set's picture is the reason to switch, so drawing the main one instead shows the wrong style. */
  test('takes the set picture where the set has one', () => {
    const result = withSet(thumbs, sets, 'night');

    expect(thumbByLabel(result, 'Battery', '1x2')).toBe('data:battery-night');
    expect(thumbByLabel(result, 'Moon', '1x2')).toBe('data:moon-night');
  });

  /** A set carries only what differs, so a size or a panel it leaves out has to fall back to the main picture rather than an emoji. */
  test('falls back to the main picture for a size or a panel the set leaves out', () => {
    const result = withSet(thumbs, sets, 'night');

    expect(thumbByLabel(result, 'Battery', '2x2')).toBe('data:battery-2x2');
    expect(thumbByLabel(result, 'Steps', '1x2')).toBe('data:steps-1x2');
  });

  /** Switching back to the main set must show the main pictures, and laying a set over them must not change them. */
  test('gives the main pictures back untouched for no set, an unknown set, or a name only objects carry', () => {
    withSet(thumbs, sets, 'night');

    const result = [withSet(thumbs, sets, null), withSet(thumbs, sets, 'dawn'), withSet(thumbs, sets, 'toString'), withSet(thumbs, undefined, 'night')];

    expect(result.every((one) => one === thumbs)).toBe(true);
    expect(thumbs.Battery['1x2']).toBe('data:battery-1x2');
  });
});
