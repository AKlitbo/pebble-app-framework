/**
 * Specs for which way a ⋯ menu opens.
 *
 * A plugin card low on the Plugins tab sat its ⋯ just over the bottom bar, so a menu dropping from it opened
 * under the bar with its items out of reach. What is worth pinning is that it only rises when it has to.
 */

import { describe, expect, test } from 'vitest';
import { opensUp } from './more-menu.ts';

// the window between a 52 px top bar and a 58 px bottom bar on a 780 px tall phone
const ROOM = { top: 52, bottom: 722 };

describe('opensUp', () => {
  /** A menu that fits under its button drops there, which is where every other menu on the page opens. */
  test('drops under a button with room under it', () => {
    const result = opensUp({ top: 300, bottom: 344 }, 140, ROOM);

    expect(result).toBe(false);
  });

  /** The menu on the lowest card opened under the bottom bar, so its Remove could not be reached. */
  test('rises over a button near the bottom bar', () => {
    const result = opensUp({ top: 640, bottom: 684 }, 140, ROOM);

    expect(result).toBe(true);
  });

  /** On a short window neither side fits, so it takes the side with more room rather than flipping to less. */
  test('stays under the button when there is more room under it than over it', () => {
    const result = opensUp({ top: 100, bottom: 144 }, 300, { top: 52, bottom: 302 });

    expect(result).toBe(false);
  });
});
