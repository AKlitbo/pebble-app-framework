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

    expect(result).toEqual(['ink-muted on strip: 2.59 to 1, under 4.5 to 1', 'ink-muted on card: 2.39 to 1, under 4.5 to 1', 'ink-muted on panel: 2.22 to 1, under 4.5 to 1']);
  });

  /** No words sit on the page itself, so a mid-tone desktop behind the cards has to pass once the words that took its colour have their own and the accent stands out from it. */
  test('passes a mid-tone page with its own strip, block words, and accent', () => {
    const result = checkSkin({ page: '#008080', strip: '#0c0e11', 'on-warn': '#000000', 'on-danger': '#000000', accent: '#000080', 'on-accent': '#ffffff', 'accent-ink': '#8ab4f8' });

    expect(result).toEqual([]);
  });

  /** The page shows through the strip until a skin sets it, so a mid-tone page alone leaves the opening line and the alert strip hard to read. */
  test('checks the strip, which shows the page until set', () => {
    const result = checkSkin({ page: '#008080' }).filter((line) => line.startsWith('ink on'));

    expect(result).toEqual(['ink on strip: 4.41 to 1, under 4.5 to 1']);
  });

  /** A pushed page's header block sits on the page, so an accent too close to a mid-tone page leaves the block with no edge. */
  test('holds the accent to 3 to 1 on the page', () => {
    const result = checkSkin({ page: '#008080' }).filter((line) => line.startsWith('accent on'));

    expect(result).toEqual(['accent on page: 2.27 to 1, under 3 to 1']);
  });

  /** The save state's words on its amber block are their own token, so a skin with a light page still needs them dark. */
  test('checks the words on the warn and danger blocks', () => {
    const result = checkSkin({ 'on-warn': '#ffffff', 'on-danger': '#ffffff' });

    expect(result).toEqual(['on-warn on warn: 1.91 to 1, under 4.5 to 1', 'on-danger on danger-ink: 2.05 to 1, under 4.5 to 1']);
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
});
