/**
 * Specs for turning a plugin property into a Complication slot.
 *
 * The Pebble app's own plugins send a text beside most numbers and beside a calendar start, so the
 * order the shapes are tried in decides whether a gauge draws, whether UV keeps its decimal, and
 * whether an event days away reads like one today. The text rules decide whether a reading shows in
 * the face's fonts or as boxes and blanks. Both are pinned here with the shapes those plugins send.
 */

import { describe, test, expect } from 'vitest';
import { charSet, fitReadingText, readingOf } from './reading-text';
import { WIRE_CAPS } from '../pkjs/wire';
import type { SourceProperty } from './types';

/** A set for value fonts that hold printable ASCII and a degree sign. */
const ASCII_AND_DEGREE = charSet('[ -~°]');

describe('readingOf', () => {
  /**
   * Each row is a property shaped as a built-in plugin sends it, and the shape that has to win. A
   * calendar start's text is 24-hour with no day, battery and UV send a rounded text beside a ranged
   * number, and now playing's text reads better than ON.
   */
  test.each([
    ['a timestamp over the text beside it', { timestamp: { value: 1766450400 }, shortText: { text: '18:00' } }, WIRE_CAPS.READINGS_KIND_TIMESTAMP, ''],
    ['a ranged number over the text beside it', { numericValue: { value: 3.2, min: 0, max: 11 }, shortText: { text: '3' } }, WIRE_CAPS.READINGS_KIND_NUMBER, '3.2'],
    ['the text over a number with no range', { numericValue: { value: 187.34 }, shortText: { text: '$187.34' } }, WIRE_CAPS.READINGS_KIND_TEXT, '$187.34'],
    ['the text over a yes or no', { boolean: { value: true }, shortText: { text: 'Playing' } }, WIRE_CAPS.READINGS_KIND_TEXT, 'PLAYING'],
  ])('takes %s', (_name, property, kind, value) => {
    const result = readingOf(property as SourceProperty);

    expect(result.kind).toBe(kind);
    expect(result.value).toBe(value);
  });

  /**
   * A text ending with the plugin's own unit is just the number written out, so it splits into the
   * number and its unit. The number keeps the decimal the text rounded away, since 21.2 miles is not 21.
   */
  test('splits a text ending with the plugin unit into the number and its unit', () => {
    const property = { numericValue: { value: 21.2, unit: '°C' }, shortText: { text: '21°C' } };

    const result = readingOf(property, { valueChars: ASCII_AND_DEGREE });

    expect(result).toMatchObject({ kind: WIRE_CAPS.READINGS_KIND_NUMBER, value: '21.2', unit: '°C' });
  });

  /** A text showing more decimals than one keeps them, so a price keeps its cents and a tiny amount never reads 0. */
  test.each([
    ['187,34 €', 187.34, '€', '187,34'],
    ['0.00001234 BTC', 0.00001234, 'BTC', '0.00001234'],
  ])('keeps the decimals %s shows', (text, value, unit, shown) => {
    const property = { numericValue: { value, unit }, shortText: { text } };

    const result = readingOf(property, { valueChars: charSet('[ -~€]') });

    expect(result).toMatchObject({ kind: WIRE_CAPS.READINGS_KIND_NUMBER, value: shown, unit: unit.toUpperCase() });
  });

  /** A decimal comma the font cannot draw would drop out and turn 187,34 into 18734, so the number goes instead. */
  test('writes the number when the text has a character the font cannot draw', () => {
    const property = { numericValue: { value: 187.34, unit: '€' }, shortText: { text: '187,34 €' } };

    const result = readingOf(property, { valueChars: charSet('[A-Z0-9 /.+:€-]') });

    expect(result.value).toBe('187.3');
  });

  /**
   * A text that says more than the number keeps its words, so a charging battery or a wind direction
   * is not cut down to the bare number.
   */
  test.each([
    ['Charging 80%', '%', 'CHARGING 80%'],
    ['NW 12 km/h', 'km/h', 'NW 12 KM/H'],
  ])('keeps %s whole', (text, unit, value) => {
    const property = { numericValue: { value: 80, unit }, shortText: { text } };

    const result = readingOf(property);

    expect(result).toMatchObject({ kind: WIRE_CAPS.READINGS_KIND_TEXT, value, unit: '' });
  });

  /** A range needs both ends, or the bar would be drawn against a bottom nobody gave. */
  test('gives no gauge to a number with only a top', () => {
    const result = readingOf({ numericValue: { value: 40, max: 100 } });

    expect(result.gauge).toBeNull();
  });

  /** A reading past its own range fills the bar rather than drawing none or one past its end. */
  test('holds a gauge to 100 for a reading past its range', () => {
    const result = readingOf({ numericValue: { value: 120, min: 0, max: 100 } });

    expect(result.gauge).toBe(100);
  });

  /** 21.2 miles is not the same reading as 21, and a whole number never shows a stray .0. */
  test.each([
    [21.37, '21.4'],
    [74, '74'],
    [9.96, '10'],
    [-0.04, '0'],
  ])('writes %s as %s', (value, text) => {
    const result = readingOf({ numericValue: { value } });

    expect(result.value).toBe(text);
  });

  /** A unit is folded rather than dropped, so a wearer watching air quality still sees what it is in. */
  test('folds a unit the fonts cannot draw rather than dropping it', () => {
    const result = readingOf({ numericValue: { value: 12, unit: 'µg/m³' } });

    expect(result.unit).toBe('UG/M3');
  });

  /** A text with nothing the face can draw shows a dash, not a blank panel. */
  test('marks a text that fits to nothing as unavailable', () => {
    const result = readingOf({ shortText: { text: '東京' } });

    expect(result.kind).toBe(WIRE_CAPS.READINGS_KIND_UNAVAILABLE);
  });

  /** A property in no shape a panel can draw shows a dash rather than an empty reading. */
  test('marks a property with no readable shape as unavailable', () => {
    const result = readingOf({ image: { pixels: 'AA==' } } as SourceProperty);

    expect(result.kind).toBe(WIRE_CAPS.READINGS_KIND_UNAVAILABLE);
  });
});

describe('fitReadingText', () => {
  /** Uppercasing comes first, or Battery through an uppercase-only set would read B. */
  test('uppercases before an uppercase-only set, then folds the accent', () => {
    const result = fitReadingText('Café', charSet("[A-Z0-9 /.'+:-]"), WIRE_CAPS.READINGS_LABEL_MAX, true);

    expect(result).toBe('CAFE');
  });

  /** A face that draws in lower case keeps it, with its own set deciding what shows. */
  test('keeps the case when uppercasing is off', () => {
    const result = fitReadingText('Café', charSet('[A-Za-z ]'), WIRE_CAPS.READINGS_LABEL_MAX, false);

    expect(result).toBe('Cafe');
  });
});

describe('charSet', () => {
  /** A set that does not compile falls back to plain text, so a typo shows a reading rather than nothing. */
  test('falls back to printable ASCII for a set that does not compile', () => {
    const keeps = charSet('[A-Z');

    const result = keeps('a');

    expect(result).toBe(true);
  });
});

describe('readingOf numbers for a gauge', () => {
  /** A plugin battery level sent as a bare % with no range would never draw its bar. */
  test('gives a bare percentage a gauge from 0 to 100', () => {
    const property = { numericValue: { value: 80, unit: '%' } } as SourceProperty;

    const result = readingOf(property);

    expect(result.gauge).toBe(80);
  });

  /** The value has to group the way the goal under it does, or 8423 sits over OF 10'000. */
  test('groups a number the phone writes when the face asks', () => {
    const property = { numericValue: { value: 8423 } } as SourceProperty;

    const result = readingOf(property, { digitGroup: "'" });

    expect(result.value).toBe("8'423");
  });

  /** A grouped number past the value's room would be cut and read as another number, so it goes ungrouped. */
  test('writes a number ungrouped when the grouped form runs past the value', () => {
    const property = { numericValue: { value: 123456789012.5 } } as SourceProperty;

    const result = readingOf(property, { digitGroup: "'" });

    expect(result.value).toBe('123456789012.5');
  });
});
