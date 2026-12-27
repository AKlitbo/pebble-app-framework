/**
 * Works out one Plugin panel field's bar and its OF caption from the field's gauge choice.
 *
 * Off blanks the bar. The plugin's bar is the one the reading already carries, along the plugin's
 * own range or a bare % along 0 to 100, and with a word picked writes the caption from the range's
 * top. A number sent as words, such as Charging 80%, carries none. A goal fills the value over the goal for
 * every word, so LEFT changes only the caption, as a battery reading fills its level beside OF 100% LEFT.
 *
 * The caption follows the usual goal panel, which draws two lines, the number and then its word,
 * with no unit. So the note goes as two parts either side of `READINGS_NOTE_BREAK`, such as
 * `OF 10'000` and `GOAL`, and the watch draws them as two lines, joins them, or leaves the word out on
 * a round panel. A unit of % rides on the number, as `OF 100%`, and no other unit goes in.
 *
 * Nothing here imports the readings driver.
 */

import { WIRE_CAPS } from '../pkjs/wire';
import type { FieldGauge } from '../readings/panel-records';
import { byteLength, fitReadingText, groupDigits, hasRange, isBarePercent } from './reading-text';
import type { ReadingText } from './reading-text';

/** How the face shapes the caption. */
export interface FieldGaugeOptions {
  /** Whether text is uppercased before it is fitted. */
  uppercase: boolean;
  /** The character a number's digits are grouped by, or empty for none. */
  digitGroup: string;
}

/** What a field's gauge gives its slot. */
export interface FieldGaugeResult {
  /** 0 to 100 along the bar, or null for none. */
  gauge: number | null;
  /** The caption's two parts either side of the note's break, or empty for none. */
  note: string;
}

/** The plugin's own bar with no word, which is what a field with no choice saved draws. */
const PLUGIN_BAR: FieldGauge = { mode: 'plugin' };

/** The word written under a goal. */
const WORDS: Record<string, string> = { goal: 'GOAL', limit: 'LIMIT', left: 'LEFT' };

/**
 * The characters a caption may hold. The watch draws captions in the system's own font, which holds
 * all of printable ASCII, so the caption is never fitted to a face's value font, whose set can be as
 * narrow as digits and would cut OF and the word down to letters. The break is kept out, since it
 * splits the caption in two.
 */
function captionChar(char: string): boolean {
  return char >= ' ' && char <= '~' && char.charCodeAt(0) !== WIRE_CAPS.READINGS_NOTE_BREAK;
}

/**
 * The word for a saved word's name, or empty for one that is not a word. A damaged save naming
 * something every object carries, such as constructor, would otherwise hand back a function.
 */
function wordFor(word: string): string {
  return Object.prototype.hasOwnProperty.call(WORDS, word) ? WORDS[word] : '';
}

/**
 * Writes a caption number with one decimal at most, and none when it is whole.
 *
 * @param value The number.
 * @return The text.
 */
function captionNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10 || 0;

  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * Writes the OF caption as its two parts. The word is never cut: when the caption runs past the note's
 * room, the % goes first, then the group marks, and a caption still too long goes empty rather than
 * showing a number cut short.
 *
 * @param top The number after OF.
 * @param percent Whether a % rides on the number.
 * @param word The word's name.
 * @param options The face's fonts.
 * @return The note, or empty when it cannot fit.
 */
function caption(top: number, percent: boolean, word: string, options: FieldGaugeOptions): string {
  const breakChar = String.fromCharCode(WIRE_CAPS.READINGS_NOTE_BREAK);
  const plain = captionNumber(top);
  const group = options.digitGroup && captionChar(options.digitGroup) ? options.digitGroup : '';
  const sign = percent ? '%' : '';
  const said = fitReadingText(wordFor(word), captionChar, WIRE_CAPS.READINGS_NOTE_MAX, options.uppercase);
  const tries = [groupDigits(plain, group) + sign, plain + sign, groupDigits(plain, group), plain];

  for (const number of tries) {
    const line = fitReadingText(`OF ${number}`, captionChar, WIRE_CAPS.READINGS_NOTE_MAX, options.uppercase);
    const note = said ? `${line}${breakChar}${said}` : line;

    if (byteLength(note) <= WIRE_CAPS.READINGS_NOTE_MAX) {
      return note;
    }
  }

  return '';
}

/**
 * Works out a field's bar and caption.
 *
 * A field whose reading is not a number, or not text or a number the watch shows, draws neither,
 * whatever its choice, so a sensor answering UNAVAILABLE as text never gets a bar.
 *
 * @param reading The field's reading from `readingOf`, with the plugin's number beside it.
 * @param gauge The field's choice, or undefined for the plugin's bar with no word.
 * @param options The face's fonts and grouping.
 * @return The gauge and the note.
 */
export function fieldGauge(reading: ReadingText, gauge: FieldGauge | null | undefined, options: FieldGaugeOptions): FieldGaugeResult {
  const choice = gauge && typeof gauge === 'object' ? gauge : PLUGIN_BAR;
  const number = reading.number;
  const shown = reading.kind === WIRE_CAPS.READINGS_KIND_NUMBER || reading.kind === WIRE_CAPS.READINGS_KIND_TEXT;

  if (!number || !shown || choice.mode === 'off') {
    return { gauge: choice.mode === 'off' || !shown ? null : reading.gauge, note: '' };
  }

  const percent = (number.unit || '').trim() === '%';

  if (choice.mode === 'goal') {
    const goal = typeof choice.goal === 'number' && choice.goal > 0 ? choice.goal : null;

    if (goal === null || !choice.word) {
      return { gauge: reading.gauge, note: '' };
    }

    return { gauge: Math.min(100, Math.max(0, Math.round((number.value / goal) * 100))), note: caption(goal, percent, choice.word, options) };
  }

  // the plugin's bar is the one readingOf gave, so a number sent as words, such as Charging 80%, draws
  // no bar on any face, complications included
  const bar = reading.gauge;

  // OF names the range's top only where the bar counts up from 0, since OF 100 over a bar that starts
  // at 20 would read as the wrong share
  const fromZero = isBarePercent(number) || (hasRange(number) && number.min === 0);

  if (!choice.word || bar === null || !fromZero) {
    return { gauge: bar, note: '' };
  }

  return { gauge: bar, note: caption(isBarePercent(number) ? 100 : (number.max as number), percent, choice.word, options) };
}

export default { fieldGauge };
