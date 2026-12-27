/**
 * Turns one plugin property into what a Complication slot carries: its kind, the value as text, the
 * unit, the gauge, and the time.
 *
 * A property can come in several shapes at once, and the Pebble app's own plugins send a text beside
 * most of their numbers. The order the shapes are tried in decides what the wearer sees, so it follows
 * what reads best from each:
 *
 * 1. A timestamp. A calendar start's text beside it is always 24-hour HH:MM with no day, so the watch
 *    writes the time itself in the wearer's own style, and as a weekday once it is days away.
 * 2. A number with a range. Its text beside it would hide the gauge, and UV's text drops the decimal.
 * 3. The short text. Beside a number with no range the plugin's own text reads better, such as
 *    $187.34. When it ends with the unit the plugin sent beside the number, the text is only the
 *    number and its unit, so the number goes as a number with its unit in its own field. 21 mi beside
 *    21.2 miles goes as 21.2 and MI, keeping the decimal the plugin's text rounded away, and the face
 *    draws the unit as it draws any number's.
 * 4. A number with no range.
 * 5. A yes or no, as ON or OFF.
 * 6. The long text, cut to the value's room.
 *
 * Every text is fitted to the characters the face says its fonts hold. A number's own digits are not,
 * since dropping a point would change the reading rather than hide a letter.
 */

import { flag, numeric, textShape, timestamp } from '../plugin-shapes/shapes';
import type { NumericReading } from '../plugin-shapes/shapes';
import type { CharTest, PackableReading } from '../pkjs/wire';
import wire, { WIRE_CAPS } from '../pkjs/wire';
import type { SourceProperty } from './types';

/** What `readingOf` gives a slot. The name and the label come from the pick, so they are left out. */
export type ReadingText = Omit<PackableReading, 'name' | 'label'>;

/** How a face's fonts shape the text of a reading. */
export interface ReadingTextOptions {
  /** The characters the value and unit fonts hold, from `charSet`. Left out means printable ASCII. */
  valueChars?: CharTest;
  /** Whether text is uppercased before it is fitted. On unless a face turns it off. */
  uppercase?: boolean;
}

// a number this large or more cannot fit the value, and toFixed would write it in exponent form
const NUMBER_LIMIT = 1e12;

// a number written out and nothing else, with a sign, digit groups, and a decimal point or comma,
// so a text with a word beside the number never counts as one
const ONLY_A_NUMBER = /^[-+\u2212]?[\d.,\s]*\d[\d.,\s]*$/;

// the digits after a number's last point or comma, which is how much detail the text shows
const SHOWN_TAIL = /[.,](\d+)$/;

/** Printable ASCII, the set a face gets when it names none or names one that does not compile. */
function printableAscii(char: string): boolean {
  return /^[\x20-\x7e]$/.test(char);
}

/**
 * Turns a character set written like a font's `characterRegex` into a test for one character.
 *
 * The pattern is compiled once and anchored, so `A|BC` matches A alone and never BC. A pattern that
 * does not compile falls back to printable ASCII, so a typo shows plain text rather than nothing. A
 * character outside the basic plane is tested as its two halves, so it fails and folds or drops.
 *
 * @param pattern The set, such as `[A-Z0-9 /.'+:-]`, or undefined for printable ASCII.
 * @param onBad Called with the pattern when it does not compile, so the caller can say so.
 * @return The test.
 */
export function charSet(pattern: string | undefined, onBad?: (pattern: string) => void): CharTest {
  if (!pattern) {
    return printableAscii;
  }

  try {
    const matcher = new RegExp('^(?:' + pattern + ')$');

    return (char) => matcher.test(char);
  } catch {
    onBad?.(pattern);
    return printableAscii;
  }
}

/**
 * Fits a reading's text to the face's fonts and its field.
 *
 * The micro sign becomes u first, since uppercasing would turn it into a Greek capital no font holds.
 * Spaces left doubled by a dropped character close up, and the ends are trimmed.
 *
 * @param text The text as the plugin sent it.
 * @param keeps The characters the field's font holds.
 * @param max The field's room in UTF-8 bytes.
 * @param uppercase Whether to uppercase it first.
 * @return The fitted text, which can be empty when nothing in it could be drawn.
 */
export function fitReadingText(text: string, keeps: CharTest, max: number, uppercase: boolean): string {
  const plain = text.replace(/[\u00b5\u03bc]/g, 'u');
  const cased = uppercase ? plain.toUpperCase() : plain;

  return wire.fitText(cased, keeps, max, '').replace(/ {2,}/g, ' ').trim();
}

/**
 * Writes a number with one decimal at most, and none when it is whole.
 *
 * @param value The number.
 * @return The text, or undefined for a number too large to fit.
 */
function numberText(value: number): string | undefined {
  if (Math.abs(value) >= NUMBER_LIMIT) {
    return undefined;
  }

  // a value that rounds to nothing reads 0 rather than -0
  const rounded = Math.round(value * 10) / 10 || 0;

  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Whether a number came with a range a gauge can be drawn against. */
function hasRange(number: NumericReading): boolean {
  return number.min !== undefined && number.max !== undefined && number.max > number.min;
}

/**
 * How far along its range a number is, from 0 to 100. A number outside its range reads as an empty or
 * a full bar rather than none.
 */
function gaugeOf(number: NumericReading): number | null {
  if (!hasRange(number)) {
    return null;
  }

  const along = (number.value - (number.min as number)) / ((number.max as number) - (number.min as number));

  return Math.min(100, Math.max(0, Math.round(along * 100)));
}

/** A slot nothing can be read from, which the watch draws as a dash. */
function unavailable(): ReadingText {
  return { kind: WIRE_CAPS.READINGS_KIND_UNAVAILABLE, value: '', unit: '', gauge: null, epoch: 0 };
}

/** A slot holding a number, with its unit fitted and its gauge when it has a range. */
function numberSlot(number: NumericReading, keeps: CharTest, uppercase: boolean): ReadingText {
  const value = numberText(number.value);

  if (value === undefined) {
    return unavailable();
  }

  return {
    kind: WIRE_CAPS.READINGS_KIND_NUMBER,
    value,
    unit: fitReadingText(number.unit ?? '', keeps, WIRE_CAPS.READINGS_UNIT_MAX, uppercase),
    gauge: gaugeOf(number),
    epoch: 0,
  };
}

/**
 * A slot holding the plugin's own text. A text that is only a number and the unit sent beside it is
 * that number written out, so it goes as the number, which keeps a decimal the text rounded away. A
 * text with words in it, such as Charging 80% or NW 12 km/h, stays whole, since the words are part of
 * the reading.
 */
function textSlot(text: string, number: NumericReading | undefined, keeps: CharTest, uppercase: boolean): ReadingText {
  const whole = text.trim();
  const unit = number?.unit?.trim();

  const shown = number && unit && whole.endsWith(unit) ? whole.slice(0, whole.length - unit.length).trim() : '';

  if (number && ONLY_A_NUMBER.test(shown)) {
    const slot = numberSlot(number, keeps, uppercase);

    // a text showing more digits after its point than the number keeps goes as the plugin wrote it,
    // so 187,34 € keeps its cents and 0.00001234 BTC never reads 0. a thousands group such as 1,234
    // goes as written too, which is right whichever it is. it only goes when every character of it
    // can be drawn, since a dropped comma would turn 187,34 into 18734
    const tail = SHOWN_TAIL.exec(shown);
    const kept = (numberText(number.value) || '').split('.')[1] || '';
    const fitted = fitReadingText(shown, keeps, WIRE_CAPS.READINGS_VALUE_MAX, uppercase);

    if (tail && tail[1].length > kept.length && slot.kind === WIRE_CAPS.READINGS_KIND_NUMBER && fitted === shown) {
      slot.value = fitted;
    }

    return slot;
  }

  const value = fitReadingText(whole, keeps, WIRE_CAPS.READINGS_VALUE_MAX, uppercase);

  // only the value decides whether there is anything to show
  if (value === '') {
    return unavailable();
  }

  return { kind: WIRE_CAPS.READINGS_KIND_TEXT, value, unit: '', gauge: null, epoch: 0 };
}

/**
 * Turns one property into what its Complication slot carries, taking the first shape that reads in
 * the order the file header sets out.
 *
 * @param property The property off the pick's instance, which may be missing.
 * @param options The face's character set and whether to uppercase.
 * @return The slot without its name and label. Unavailable when no shape reads, or the text it read
 *   holds nothing the face can draw.
 */
export function readingOf(property: SourceProperty | undefined, options: ReadingTextOptions = {}): ReadingText {
  const keeps = options.valueChars ?? printableAscii;
  const uppercase = options.uppercase !== false;

  const epoch = timestamp(property);

  if (epoch !== undefined) {
    return { kind: WIRE_CAPS.READINGS_KIND_TIMESTAMP, value: '', unit: '', gauge: null, epoch };
  }

  const number = numeric(property);

  if (number && hasRange(number)) {
    return numberSlot(number, keeps, uppercase);
  }

  const short = textShape(property, 'shortText');

  if (short !== undefined) {
    return textSlot(short, number, keeps, uppercase);
  }

  if (number) {
    return numberSlot(number, keeps, uppercase);
  }

  const yes = flag(property);

  if (yes !== undefined) {
    return { kind: WIRE_CAPS.READINGS_KIND_BOOLEAN, value: yes ? 'ON' : 'OFF', unit: '', gauge: null, epoch: 0 };
  }

  const long = textShape(property, 'longText');

  return long !== undefined ? textSlot(long, undefined, keeps, uppercase) : unavailable();
}

export default { readingOf, charSet, fitReadingText };
