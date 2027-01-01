// @vitest-environment jsdom
/**
 * Specs for the tile palette's kind chips and its strip of sizes.
 *
 * A chip lays out its drawing or emoji, its label, and its count in a row with a gap between them, so a slot
 * drawn with nothing in it still takes a gap and pushes the label off centre. What is worth pinning is that a
 * chip with neither a drawing nor an emoji leaves the slot off, while one with an emoji keeps it, and that a
 * face with no sizes gets no strip.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test } from 'vitest';
import { TilePalette } from './tile-palette.component.tsx';
import type { PaletteChip, PaletteSize } from './tile-palette.component.tsx';

/** Draws a palette with the chips, the sizes, and no tiles, and hands back each chip's button. */
function chipsOf(chips: PaletteChip[], sizes: PaletteSize[] = [{ key: 'small', label: 'Small' }]): HTMLElement[] {
  const props = {
    sizes,
    size: 'small',
    pickSize: () => undefined,
    chips,
    chip: chips[0].name,
    pickChip: () => undefined,
    noRoom: null as string | null,
    wide: false,
    aspect: '1',
    tiles: [] as never[],
    empty: 'Nothing here',
    view: () => ({ key: '', title: '', spoken: '', picture: null, placed: false, noRoom: false }),
    onPress: () => undefined,
    onActivate: () => undefined,
    status: { text: '' },
  };

  act(() => render(h(TilePalette<never>, props), document.body));

  return [...document.querySelectorAll<HTMLElement>('.palette-chip')];
}

afterEach(() => {
  render(null, document.body);
  document.body.innerHTML = '';
});

describe('TilePalette chips', () => {
  /** An empty icon slot still takes the chip's gap, which drew the label about 2px off centre. */
  test('leaves the icon slot off a chip with no drawing and no emoji', () => {
    const [chip] = chipsOf([{ name: 'Health', label: 'Health' }]);

    const result = chip.querySelectorAll('[aria-hidden="true"]').length;

    expect(result).toBe(0);
  });

  /** A chip with only an emoji would lose its icon if the slot were left off along with the empty one. */
  test('keeps the icon slot on a chip with only an emoji', () => {
    const [chip] = chipsOf([{ name: 'Health', label: 'Health', icon: '❤️' }]);

    const result = chip.querySelector('[aria-hidden="true"]')?.textContent;

    expect(result).toBe('❤️');
  });
});

describe('TilePalette sizes', () => {
  /** A face whose panels come in one size passes no sizes, and the empty strip was still a group a screen reader stopped on. */
  test('draws no strip of sizes for a face with none', () => {
    chipsOf([{ name: 'Health', label: 'Health' }], []);

    const result = document.querySelector('[data-part="palette-sizes"]');

    expect(result).toBeNull();
  });
});
