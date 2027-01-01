// @vitest-environment jsdom
/**
 * Specs for the shared palette chip drawings.
 *
 * A chip draws its markup straight into an SVG, so a drawing that does not parse shows as an empty chip on
 * every face that takes it. What is worth pinning is that each one parses and draws something.
 */

import { describe, expect, test } from 'vitest';
import { GROUP_ICONS } from './group-icons';

describe('GROUP_ICONS', () => {
  /** A drawing with a broken tag reads as nothing, so the chip shows its colour around an empty box. */
  test.each(Object.entries(GROUP_ICONS))('draws %s from markup that parses', (_name, icon) => {
    const parsed = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + icon.iconSvg + '</svg>', 'image/svg+xml');

    const result = [parsed.getElementsByTagName('parsererror').length, parsed.documentElement.children.length > 0];

    expect(result).toEqual([0, true]);
  });
});
