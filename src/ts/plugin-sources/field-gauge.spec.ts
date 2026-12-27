/**
 * Specs for a Plugin panel field's bar and OF caption.
 *
 * The caption copies the usual goal panel, OF and the number on one line and the word on the
 * next, so what is worth pinning is the bar each choice draws, the caption's two parts, what gives
 * when the caption runs long, and that a field which is not a number never gets either.
 */

import { describe, test, expect } from 'vitest';
import { fieldGauge } from './field-gauge';
import { charSet, readingOf } from './reading-text';
import type { SourceProperty } from './types';

/** Uppercased, with ' to group by. */
const OPTIONS = { uppercase: true, digitGroup: "'" };

/** The reading a property gives, as the driver hands it on, fitted to printable ASCII. */
function reading(property: Record<string, unknown>) {
  return readingOf(property as SourceProperty, { valueChars: charSet(undefined), digitGroup: "'" });
}

describe('fieldGauge', () => {
  /** A wearer who turned the bar off still seeing it would read the choice as broken. */
  test('blanks a ranged reading\'s bar when the field is off', () => {
    const battery = reading({ numericValue: { value: 74, min: 0, max: 100, unit: '%' } });

    const result = fieldGauge(battery, { mode: 'off' }, OPTIONS);

    expect(result.gauge).toBeNull();
  });

  /** A value past its goal has to draw a full bar, or the bar runs past its frame. */
  test('holds a goal past the value\'s reach at a full bar', () => {
    const steps = reading({ numericValue: { value: 12500, unit: 'steps' } });

    const result = fieldGauge(steps, { mode: 'goal', goal: 10000, word: 'goal' }, OPTIONS);

    expect(result.gauge).toBe(100);
  });

  /** The caption is the number and its word on two lines with the face's grouping and no unit, or it disagrees with the value over it. */
  test('writes a goal\'s caption as OF and the grouped goal, then the word', () => {
    const steps = reading({ numericValue: { value: 8423, unit: 'steps' } });

    const result = fieldGauge(steps, { mode: 'goal', goal: 10000, word: 'goal' }, OPTIONS);

    expect(result.note).toBe("OF 10'000|GOAL");
  });

  /** A percentage goal keeps its % in the value font even on a face whose header font has none. */
  test('keeps a percentage goal\'s % in the caption', () => {
    const level = reading({ numericValue: { value: 40, unit: '%' } });

    const result = fieldGauge(level, { mode: 'goal', goal: 90, word: 'left' }, OPTIONS);

    expect(result.note).toBe('OF 90%|LEFT');
  });

  /** A long caption drops its group marks before the word is cut, so it never reads OF 99'999'999'99. */
  test('drops the group marks of a long caption and keeps the word whole', () => {
    const power = reading({ numericValue: { value: 5, min: 0, max: 99999999999 } });

    const result = fieldGauge(power, { mode: 'plugin', word: 'limit' }, OPTIONS);

    expect(result.note).toBe('OF 99999999999|LIMIT');
  });

  /** A sensor answering UNAVAILABLE as text has no number, and a bar for it would claim a reading it never gave. */
  test('gives a field answering text no bar and no caption', () => {
    const door = reading({ shortText: { text: 'UNAVAILABLE' } });

    const result = fieldGauge(door, { mode: 'goal', goal: 10, word: 'goal' }, OPTIONS);

    expect(result).toEqual({ gauge: null, note: '' });
  });

  /** A damaged save naming a word every object carries, such as constructor, threw and stopped every strip. */
  test('writes no caption for a saved word that is not a word', () => {
    const steps = reading({ numericValue: { value: 8423, unit: 'steps' } });

    const result = fieldGauge(steps, { mode: 'goal', goal: 10000, word: 'constructor' as 'goal' }, OPTIONS);

    expect(result.note).toBe('OF 10\'000');
  });

  /** A plugin battery with LEFT has to read OF 100% LEFT like the face's own battery panel. */
  test('writes the plugin\'s top as the caption when the plugin\'s bar has a word', () => {
    const battery = reading({ numericValue: { value: 74, min: 0, max: 100, unit: '%' } });

    const result = fieldGauge(battery, { mode: 'plugin', word: 'left' }, OPTIONS);

    expect(result).toEqual({ gauge: 74, note: 'OF 100%|LEFT' });
  });

  /** A number sent as words, such as Charging 80%, draws no bar, so a complication showing it must not gain one. */
  test('gives a percentage sent as words no bar on the plugin\'s bar', () => {
    const battery = reading({ numericValue: { value: 80, unit: '%' }, shortText: { text: 'Charging 80%' } });

    const result = fieldGauge(battery, undefined, OPTIONS);

    expect(result.gauge).toBeNull();
  });

  /** OF 100 over a bar that starts at 20 reads as the wrong share, so that range keeps its bar and drops the caption. */
  test('keeps the bar and writes no caption for a range that does not start at 0', () => {
    const humidity = reading({ numericValue: { value: 60, min: 20, max: 100 } });

    const result = fieldGauge(humidity, { mode: 'plugin', word: 'limit' }, OPTIONS);

    expect(result).toEqual({ gauge: 50, note: '' });
  });
});
