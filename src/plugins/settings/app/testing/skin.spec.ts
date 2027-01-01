/**
 * Specs for the contrast check a face's skin spec calls.
 *
 * The check is the only thing standing between a skin and help text nobody can read on a phone in the sun,
 * so it has to pass the shell's own colours, fail a pair that falls short with the pair named, and check a
 * face's own pairs on top of the shell's.
 */

import { describe, expect, test } from 'vitest';
import { checkSkin, defaultTokens } from './skin';

describe('checkSkin', () => {
  /** A face with no skin of its own wears these, so a default that failed would fail every face. */
  test('passes the shell\'s own colours', () => {
    const result = checkSkin({});

    expect(result).toEqual([]);
  });

  /** Help on a card in a grey this close to the card is the unreadable small print the check exists for. */
  test('names a text pair under 4.5 to 1', () => {
    const result = checkSkin({ 'ink-muted': '#555555' });

    expect(result).toEqual(['ink-muted on page: 2.59 to 1, under 4.5 to 1', 'ink-muted on card: 2.39 to 1, under 4.5 to 1', 'ink-muted on panel: 2.22 to 1, under 4.5 to 1']);
  });

  /** A field's edge only has to stand out at 3 to 1, so a text minimum there would refuse a skin that reads fine. */
  test('holds a control edge to 3 to 1', () => {
    const result = checkSkin({ 'line-control': '#6a7380' });

    expect(result).toEqual([]);
  });

  /** A face's tab blocks are its own, so the shell's pairs alone would never catch black words on a dark block. */
  test('checks a face\'s own pair', () => {
    const result = checkSkin({}, [{ ink: '#000000', ground: '#5500aa' }]);

    expect(result).toEqual(['#000000 on #5500aa: 1.97 to 1, under 4.5 to 1']);
  });

  /** A token read wrongly out of the stylesheet would check every skin against the wrong ground. */
  test('reads the defaults out of the shell\'s stylesheet', () => {
    const result = defaultTokens();

    expect(result).toMatchObject({ page: '#0c0e11', card: '#15181d', accent: '#8ab4f8', 'line-control': '#757e8c' });
  });

  /**
   * The pages, the toast, and the builder's foot all keep clear of the bottom bar by its height token, so a
   * default that drifted from the bar the shell draws would hide a page's last card under it.
   */
  test('gives the tab bar its 58 px height and no gap between tabs', () => {
    const tokens = defaultTokens();

    const result = [tokens['tab-bar-height'], tokens['tab-gap']];

    expect(result).toEqual(['58px', '0px']);
  });
});
