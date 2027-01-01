/**
 * Wire packing for the AppMessage strips.
 *
 * Turns the parsed weather forecast, stock, calendar, now playing, and plugin reading structures
 * into the byte layouts the watch decodes. The field order and widths here are a contract
 * with the C side: change one and the matching decoder has to change too.
 */

import type { HourlyStrip, DailyStrip } from '../weather/util';
import type { StockQuote } from '../stock/util';
import type { CalendarEvent } from '../calendar/ical';

/**
 * Every cap and marker value the two sides of a strip have to agree on.
 *
 * The watch reads these back out of `c/core/wire/wire_caps.g.h`, which `npm run build:conditions`
 * writes from this table. They are the numbers a decode is bounds-checked against, so a pair that
 * drifted would truncate a strip or refuse a whole message with nothing to show for it.
 *
 * A text cap here counts characters. The C side gets that plus one, because its buffer has to hold
 * a terminator as well.
 */
export const WIRE_CAPS = {
  /** How many columns a forecast strip can carry. The watch re-clamps the count anyway, so slicing
   *  here just keeps the count byte honest and the packer in step with the other two. */
  FORECAST_COLS_MAX: 8,
  /** How many tickers the watchlist strip can carry. */
  STOCK_SLOTS_MAX: 4,
  /** How wide a watchlist label is, in characters. */
  STOCK_LABEL_MAX: 11,
  /**
   * The most decimal places a quote's price can carry on a strip with places. Ten to the eighth is as
   * far as a price under a dollar goes and still fits the int32 the watch reads it into.
   */
  STOCK_PLACES_MAX: 8,
  /** How many events the agenda strip can carry. */
  CALENDAR_SLOTS_MAX: 6,
  /** How long an event title can be, in characters. */
  CALENDAR_TITLE_MAX: 24,
  /** How long an event location can be, in characters. */
  CALENDAR_LOC_MAX: 16,
  /** How long a now playing title or artist can be, in characters. */
  MUSIC_TEXT_MAX: 32,
  /** How wide or tall now playing art can be, in pixels, so the largest still fits a watch's inbox. */
  MUSIC_ART_SIDE_MAX: 100,
  /** How many colours now playing art's palette can hold, which is all a 4-bit pixel can name. */
  MUSIC_ART_COLOURS_MAX: 16,
  /**
   * How many plugin readings the readings strip can carry: the complications a face's Plugin panels
   * follow and the plugin fields they show share them, so a face shows at most this many readings.
   */
  READINGS_SLOTS_MAX: 16,
  /** How many complications the Pebble app keeps: the slots of a face without Plugin panels, and the complications a Plugin panel can follow. */
  READINGS_COMPLICATIONS: 5,
  /** How many Plugin panels a face can place, one watch number each. Each takes at least one reading. */
  READINGS_PANELS_MAX: 16,
  /**
   * How long the `READINGS_PANELS` text is: nine characters for each Plugin panel's watch number. It can
   * only grow in a later release, since the watch keeps it on key 249 and a blob longer than the
   * struct it then reads into is refused, which resets the wearer's saved choices once.
   */
  READINGS_PANELS_TEXT_MAX: 144,
  /** How long the text the watch keeps its placed Plugin panels in can be, in UTF-8 bytes. */
  READINGS_KEPT_MAX: 1023,
  /** How long a reading's instance name can be, in UTF-8 bytes, such as a weather place or a Plugin panel's own header text. */
  READINGS_NAME_MAX: 16,
  /** How long a reading's label can be, in UTF-8 bytes, its property's name made readable. */
  READINGS_LABEL_MAX: 16,
  /** How long a reading's value can be, in UTF-8 bytes, room for a weather condition such as PARTLY CLOUDY. */
  READINGS_VALUE_MAX: 16,
  /** How long a reading's unit can be, in UTF-8 bytes, room for one such as L/100KM. */
  READINGS_UNIT_MAX: 10,
  /**
   * How long a reading's note can be, in UTF-8 bytes with its break: the goal caption a Plugin panel
   * draws under a number, room for `OF 999'999'999`, the break, and `LIMIT`.
   */
  READINGS_NOTE_MAX: 20,
  /** The character a note's two parts sit either side of, `|`, so the watch can draw them as two lines or drop the word. */
  READINGS_NOTE_BREAK: 124,
  /** How wide or tall a reading's icon can be, in pixels. A face asks for its own size up to this. */
  READINGS_ICON_SIDE_MAX: 32,
  /**
   * Set in the watch's readings ask when it may be missing readings or icons the phone already sent,
   * such as after a launch, so the phone sends everything again. It is the top bit of the width's byte,
   * which a side of at most `READINGS_ICON_SIDE_MAX` never reaches.
   */
  READINGS_ASK_FRESH: 0x800000,
  /** A reading with no range ships this in place of its gauge, so the watch draws no bar. */
  READINGS_NO_GAUGE: 255,
  /** A slot with no pick in it. */
  READINGS_KIND_EMPTY: 0,
  /** A reading shown as its text. */
  READINGS_KIND_TEXT: 1,
  /** A reading that is a number, with its unit beside it and a gauge when it has a range. */
  READINGS_KIND_NUMBER: 2,
  /** A moment, sent as its epoch, which the watch writes as a time or a weekday when it draws. */
  READINGS_KIND_TIMESTAMP: 3,
  /** A yes or no reading, sent as ON or OFF. */
  READINGS_KIND_BOOLEAN: 4,
  /** A pick whose source waits on a permission the wearer has not given yet. */
  READINGS_KIND_WAITING: 5,
  /** A pick the phone cannot read because the Pebble app has its plugins turned off. */
  READINGS_KIND_NO_PLUGIN: 6,
  /** A pick nothing on the phone can serve or the face can draw. The highest kind, so the watch reads any kind past it as this one. */
  READINGS_KIND_UNAVAILABLE: 7,
  /** A forecast column with no reading ships this marker so the watch draws a placeholder. */
  FORECAST_NO_TEMP: -1000,
  /** The phone's battery level for no reading, such as before the plugin's first update. */
  PHONE_NO_LEVEL: -1,
  /**
   * Sent in place of a plugin reading while nothing on the phone serves it, so the watch can tell a
   * missing plugin from a reading still to come. The phone's battery carries it as its level, and now
   * playing as its playing flag.
   */
  NO_PLUGIN_MARKER: -2,
  /** A settings request for the watch's whole snapshot, to seed the settings page from. */
  SETTINGS_REQUEST_FULL: 1,
  /** A settings request for only whether the watch booted with nothing saved. */
  SETTINGS_REQUEST_FRESH: 2,
} as const;

const FORECAST_COLS_MAX = WIRE_CAPS.FORECAST_COLS_MAX;
const STOCK_SLOTS_MAX = WIRE_CAPS.STOCK_SLOTS_MAX;
const CALENDAR_SLOTS_MAX = WIRE_CAPS.CALENDAR_SLOTS_MAX;
const CALENDAR_TITLE_MAX = WIRE_CAPS.CALENDAR_TITLE_MAX;
const CALENDAR_LOC_MAX = WIRE_CAPS.CALENDAR_LOC_MAX;
const STOCK_LABEL_MAX = WIRE_CAPS.STOCK_LABEL_MAX;
const STOCK_PLACES_MAX = WIRE_CAPS.STOCK_PLACES_MAX;
const FORECAST_NO_TEMP = WIRE_CAPS.FORECAST_NO_TEMP;

/**
 * Clamps a number to the signed range of a little-endian field, rounded first.
 * A price or percent that overflows its field would wrap to a wild wrong value.
 */
function clampInt(value: number, bits: number): number {
  const limit = Math.pow(2, bits - 1);
  let rounded = Math.round(Number(value) || 0);

  if (rounded > limit - 1) {
    rounded = limit - 1;
  }

  if (rounded < -limit) {
    rounded = -limit;
  }

  return rounded;
}

/**
 * Encodes a signed value as two little-endian bytes. A missing reading rides as
 * the FORECAST_NO_TEMP marker so the watch draws a placeholder. The reading is clamped
 * because a provider handing back something wild would otherwise wrap to a plausible
 * looking wrong temperature rather than saturate.
 */
function int16Bytes(value: number | null | undefined): number[] {
  const reading = (value === null || value === undefined) ? FORECAST_NO_TEMP : clampInt(value, 16);
  const wrapped = reading < 0 ? reading + 0x10000 : reading;

  return [wrapped & 0xff, (wrapped >> 8) & 0xff];
}

/**
 * Whether a code point only shapes the one before it: an accent, a joiner, a variation selector, a
 * skin tone, a keycap, or one of the tag letters that spell out a flag such as Scotland's.
 */
function isModifier(code: number): boolean {
  return (code >= 0x0300 && code <= 0x036f) || code === 0x200d || (code >= 0xfe00 && code <= 0xfe0f) ||
    (code >= 0x1f3fb && code <= 0x1f3ff) || code === 0x20e3 || (code >= 0xe0020 && code <= 0xe007f);
}

/** Tells whether the watch can draw one character, passed as a string of one code point. */
export type CharTest = (char: string) => boolean;

// characters with no fold of their own that read as a plain one. a minus some phones write for a
// negative number would otherwise drop and turn -5 into 5. the micro sign folds to a Greek letter,
// so it goes as the u that units are written with when there is no micro sign
const PLAIN_FORMS: Record<string, string> = {
  '\u2212': '-',
  '\u2013': '-',
  '\u2014': '-',
  '\u00b5': 'u',
  '\u03bc': 'u',
};

/** Printable ASCII, the one set every watch font carries. */
function isPrintableAscii(char: string): boolean {
  return /^[\x20-\x7e]$/.test(char);
}

/**
 * The UTF-8 bytes a text takes, which is how the watch's fields count. A lone surrogate a plugin sent
 * counts as the three bytes it goes as.
 *
 * @param text The text to measure.
 * @return Its length in UTF-8 bytes.
 */
export function byteLength(text: string): number {
  let length = 0;

  for (let i = 0; i < text.length;) {
    const code = text.codePointAt(i) as number;

    i += code > 0xffff ? 2 : 1;
    length += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }

  return length;
}

/**
 * The plainer form of a character the watch cannot draw, or an empty string when it has none.
 *
 * A few characters have a plain form by hand. The rest go through NFKD, which splits a letter from
 * its accent and turns a superscript or a full-width letter into its plain form, and the accents are
 * dropped.
 */
function foldChar(char: string): string {
  return PLAIN_FORMS[char] ?? char.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Fits text to what the watch can draw, in the room a field has.
 *
 * Each character is read on its own. One the watch can draw goes as it is. One it cannot is folded,
 * so Reunion spelled with an accent goes over as Reunion, and `²` as `2`. One with no fold it can
 * draw becomes `missing`.
 *
 * The walk goes by code point, so an emoji is one character rather than the two halves JS stores
 * it as. The pieces that only shape the character before them are dropped, and so is whatever a
 * joiner glues on, so a family emoji built from several people is still one character. A flag
 * is a pair of letters that reads as one, and goes over as one too. The fields on the watch are short,
 * from 11 characters for a stock label to 24 for an event title, so each extra mark would cost the
 * text a real letter.
 *
 * @param text The text to fit.
 * @param keeps Whether the watch can draw a character.
 * @param max How many UTF-8 bytes the field on the watch holds. Left out, the result runs on. The
 *   text is cut on a character boundary, so a character is never split in half.
 * @param missing What a character with no drawable form becomes, such as `?`, or an empty string to drop it.
 * @return The fitted text, no longer than max in UTF-8 bytes.
 */
function fitText(text: string, keeps: CharTest, max?: number, missing = '?'): string {
  const limit = max === undefined ? Infinity : max;
  let out = '';
  let used = 0;
  let joined = false;
  let flagOpen = false;

  for (let i = 0; i < text.length && used < limit;) {
    const code = text.codePointAt(i) as number;

    i += code > 0xffff ? 2 : 1;

    if (isModifier(code)) {
      joined = code === 0x200d;
      continue;
    }

    if (joined) {
      joined = false;
      continue; // glued onto the one before, so already counted
    }

    const isFlagHalf = code >= 0x1f1e6 && code <= 0x1f1ff;

    if (isFlagHalf && flagOpen) {
      flagOpen = false;
      continue;
    }

    flagOpen = isFlagHalf;

    const char = String.fromCodePoint(code);
    let piece = missing;

    // half of a pair JS stores a character outside the basic plane in, left alone by a broken string,
    // is no character at all, and written out it would not be UTF-8, which the watch draws as nothing
    const isLoneHalf = code >= 0xd800 && code <= 0xdfff;

    if (isLoneHalf) {
      piece = missing;
    } else if (keeps(char)) {
      piece = char;
    } else {
      const folded = foldChar(char);

      if (folded !== '' && Array.from(folded).every(keeps)) {
        piece = folded;
      }
    }

    // a fold of several characters is cut to the room left, a character at a time
    for (const part of Array.from(piece)) {
      const size = byteLength(part);

      if (used + size > limit) {
        return out;
      }

      out += part;
      used += size;
    }
  }

  return out;
}

/**
 * Flattens text to printable ASCII, which every watch font carries a glyph for. Anything with no
 * ASCII form becomes one question mark.
 *
 * @param text The text to flatten.
 * @param max How many characters the field on the watch holds. Left out, the result runs on.
 * @return The flattened text, no longer than max.
 */
function toAscii(text: string, max?: number): string {
  return fitText(text, isPrintableAscii, max);
}

/** Encodes text as UTF-8 bytes. PebbleKit JS has no TextEncoder on every phone, so it is done here. */
function utf8Bytes(text: string): number[] {
  const bytes: number[] = [];

  for (let i = 0; i < text.length;) {
    const code = text.codePointAt(i) as number;

    i += code > 0xffff ? 2 : 1;

    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }

  return bytes;
}

/**
 * Cuts a text to a number of UTF-8 bytes, on a character's edge.
 *
 * @param text The text to cut.
 * @param max The most bytes it can take.
 * @return The longest start of the text that fits.
 */
export function cutToBytes(text: string, max: number): string {
  let kept = '';
  let bytes = 0;

  for (const char of text) {
    const size = byteLength(char);

    if (bytes + size > max) {
      break;
    }

    kept += char;
    bytes += size;
  }

  return kept;
}

/** Anything but a control character, for text that was already fitted to the face's fonts. */
function isNotControl(char: string): boolean {
  const code = char.codePointAt(0) as number;

  return code >= 0x20 && code !== 0x7f && !(code >= 0x80 && code < 0xa0);
}

/**
 * Pushes a length byte then the text as UTF-8, cut to the field's bytes on a character boundary. A
 * reading's text was already fitted to the face's fonts, so only control characters are dropped here.
 */
function pushUtf8(bytes: number[], text: string, max: number): void {
  const encoded = utf8Bytes(fitText(text, isNotControl, max, ''));

  bytes.push(encoded.length, ...encoded);
}

/**
 * Pushes a length byte then the text as 7-bit ASCII, which is how every string field on the
 * wire is laid out. The text is capped to the field's length on the watch before it goes out.
 */
function pushAscii(bytes: number[], text: string, max: number): void {
  const ascii = toAscii(text, max);

  bytes.push(ascii.length);

  for (let i = 0; i < ascii.length; i++) {
    bytes.push(ascii.charCodeAt(i));
  }
}

/**
 * Encodes a signed integer as little-endian bytes. Uses division rather than bit
 * shifts so a 32-bit value does not trip JS's signed shift operators.
 */
function leBytes(value: number, byteCount: number): number[] {
  let wrapped = value < 0 ? value + Math.pow(2, byteCount * 8) : value;
  const out = [];

  for (let i = 0; i < byteCount; i++) {
    out.push(wrapped % 256);
    wrapped = Math.floor(wrapped / 256);
  }

  return out;
}

/**
 * Packs the hourly forecast strip into the wire bytes the watch decodes.
 * Layout: [count][baseHour][stepHours] then per column [code][tempLow][tempHigh].
 *
 * @param hourly The parsed hourly forecast, or null or undefined when there is none.
 * @return The packed wire bytes, or null when there is nothing to pack.
 */
function packForecastHourly(hourly: HourlyStrip | null | undefined): number[] | null {
  if (!hourly || !hourly.cols || !hourly.cols.length) {
    return null;
  }

  const cols = hourly.cols.slice(0, FORECAST_COLS_MAX);
  const bytes = [cols.length, hourly.baseHour & 0xff, hourly.stepHours & 0xff];

  cols.forEach((col) => {
    bytes.push(col.code & 0xff, ...int16Bytes(col.temp));
  });
  return bytes;
}

/**
 * Packs the 7-day forecast strip into the wire bytes the watch decodes.
 * Layout: [count][baseWeekday] then per column [code][maxLow][maxHigh][minLow][minHigh].
 *
 * @param daily The parsed daily forecast, or null or undefined when there is none.
 * @return The packed wire bytes, or null when there is nothing to pack.
 */
function packForecastDaily(daily: DailyStrip | null | undefined): number[] | null {
  if (!daily || !daily.cols || !daily.cols.length) {
    return null;
  }

  const cols = daily.cols.slice(0, FORECAST_COLS_MAX);
  const bytes = [cols.length, daily.baseWeekday & 0xff];

  cols.forEach((col) => {
    bytes.push(col.code & 0xff, ...int16Bytes(col.tempMax), ...int16Bytes(col.tempMin));
  });
  return bytes;
}

/** The places every stock quote carries, and a quote of a dollar or more on a strip with places. */
const CENTS_PLACES = 2;

/** The biggest value the watch's int32 price can hold. */
const INT32_MAX = 2147483647;

/**
 * How many decimal places a price goes over the wire with, on a strip with places.
 *
 * A price of a dollar or more, and a price of 0, goes at 2. A price under a dollar goes at
 * `STOCK_PLACES_MAX`, so a coin worth a fraction of a cent keeps its digits. Either way the places
 * drop until the scaled price fits the int32 the watch reads it into, so a price past 21474836.47
 * goes at fewer than 2 rather than being clamped to a wrong number.
 *
 * @param price The price as the quote holds it.
 * @return The places, from 0 to `STOCK_PLACES_MAX`.
 */
export function placesFor(price: number): number {
  const size = Math.abs(Number(price) || 0);
  let places = size >= 1 || size === 0 ? CENTS_PLACES : STOCK_PLACES_MAX;

  while (places > 0 && Math.round(size * Math.pow(10, places)) > INT32_MAX) {
    places--;
  }

  return places;
}

/**
 * Packs the watchlist quotes into the wire bytes the watch decodes.
 * Layout: [count] then per slot [ok][price int32 LE cents][pct int16 LE
 * hundredths][symLen][sym bytes]. A failed slot carries its short status text.
 *
 * A strip with places, such as the crypto strip, carries one more byte in each slot right after ok,
 * the decimal places its price is scaled by, from `placesFor`. Without them every price goes in cents,
 * which is how the stock strip goes.
 *
 * An empty list packs to a zero count, which is how the watch learns its watchlist was cleared.
 *
 * @param results The quotes to pack, in slot order, or null when there is no list at all.
 * @param withPlaces True for a strip whose slots carry their places. Left out, prices go in cents.
 * @return The packed wire bytes, or null when there is no list at all.
 */
function packStockStrip(results: Array<Pick<StockQuote, 'ok' | 'price' | 'changePercent' | 'symbol' | 'status'>> | null, withPlaces = false): number[] | null {
  if (!results) {
    return null;
  }

  const slots = results.slice(0, STOCK_SLOTS_MAX);
  const bytes = [slots.length];

  // the loop walks every index so an array hole still packs as a failed slot. a skipped slot
  // would leave the count byte above the number of records behind it and the watch bails out of
  // the whole strip and keeps its stale one
  for (let slot = 0; slot < slots.length; slot++) {
    const result = slots[slot];
    const ok = result && result.ok ? 1 : 0;
    const price = (result && result.price) || 0;
    const places = withPlaces ? placesFor(price) : CENTS_PLACES;
    // clampInt already rounds so pass the raw scaled value straight through
    const scaledPrice = clampInt(price * Math.pow(10, places), 32);
    const pctHundredths = clampInt((result && result.changePercent || 0) * 100, 16);
    // a good slot carries its ticker while a failed one carries its status text so the
    // watch has something to show. cap to what the store's symbol buffer holds
    const label = String((result && (result.ok ? result.symbol : result.status)) || '').toUpperCase();

    bytes.push(ok);

    if (withPlaces) {
      bytes.push(places);
    }

    bytes.push(...leBytes(scaledPrice, 4));
    bytes.push(...leBytes(pctHundredths, 2));
    pushAscii(bytes, label, STOCK_LABEL_MAX);
  }

  return bytes;
}

/**
 * Packs upcoming calendar events into the wire bytes the watch decodes.
 * Layout: [count] then per event [startEpoch int32 LE][endEpoch int32 LE][flags bit0=allDay]
 * [titleLen][title bytes][locLen][loc bytes]. Absolute epochs so the watch keeps it fresh.
 *
 * An empty list packs to a zero count, which is how the watch learns its agenda was cleared.
 *
 * @param events The upcoming events to pack, in slot order, or null when there is no list at all.
 * @return The packed wire bytes, or null when there is no list at all.
 */
function packCalendarStrip(events: CalendarEvent[] | null): number[] | null {
  if (!events) {
    return null;
  }

  const slots = events.slice(0, CALENDAR_SLOTS_MAX);
  const bytes = [slots.length];

  slots.forEach((event) => {
    const title = String(event.title || '');
    const location = String(event.location || '');

    // clamp both epochs into the int32 the watch reads them back as. a feed can carry an
    // open-ended DTEND far past 2038, and the low four bytes of that land back in 1969, which
    // puts the end before the start and every duration it feeds goes negative
    bytes.push(...leBytes(clampInt(event.startEpoch, 32), 4));
    bytes.push(...leBytes(clampInt(event.endEpoch, 32), 4));
    bytes.push(event.allDay ? 1 : 0);

    pushAscii(bytes, title, CALENDAR_TITLE_MAX);
    pushAscii(bytes, location, CALENDAR_LOC_MAX);
  });

  return bytes;
}

/** The three bytes in front of a bitmap: its width, its height, and how many colours its palette holds. */
export const MUSIC_ART_HEADER = 3;

/**
 * A bitmap as the packer takes it, the same as `MusicArtwork` in plugin-sources/types.ts and what
 * `image()` and `icon()` read. It is written out here since the build's tools load this file, and
 * that one reaches the phone's globals.
 */
export interface PackableArt {
  width: number;
  height: number;
  palette: number[];
  pixels: number[];
}

/**
 * Lays out a bitmap for the watch, or the marker for none.
 *
 * The layout is [width][height][colours] then the palette, one GColor8 byte per colour, then the
 * pixels as the watch's own 4-bit colour-table bitmap holds them, two to a byte with the even x in the
 * high nibble and each row padded to a whole byte. None goes as a width and height of 0, rather than
 * an empty array, since a bridge can drop a tuple with nothing in it. The bitmap was checked when it
 * was read, so this only lays it out.
 */
function packBitmap(art: PackableArt | null | undefined): number[] {
  if (!art) {
    return [0, 0, 0];
  }

  return [art.width, art.height, art.palette.length, ...art.palette, ...art.pixels];
}

/**
 * Packs now playing art for the watch, or the marker that clears it, in `packBitmap`'s layout.
 *
 * @param art The art, or null for none.
 * @return The bytes for `MUSIC_ARTWORK`.
 */
function packMusicArt(art: PackableArt | null | undefined): number[] {
  return packBitmap(art);
}

/** One plugin reading as the packer takes it, already turned into text and a gauge for the watch. */
export interface PackableReading {
  /** One of the `READINGS_KIND_` values. */
  kind: number;
  /**
   * The instance's name, such as a weather place, a Plugin panel's header text, or empty. A complication
   * on a face without Plugin panels carries its pick's category here, such as PHONE.
   */
  name: string;
  /** The property's name made readable, such as BATTERY LEVEL. */
  label: string;
  /** The reading as text. Empty for a timestamp, which the watch writes from the epoch. */
  value: string;
  /** The unit beside a number, such as % or BPM, or empty. */
  unit: string;
  /** 0 to 100 along the reading's range, or null when it has none. */
  gauge: number | null;
  /** The moment, in epoch seconds, for a timestamp. 0 otherwise. */
  epoch: number;
  /**
   * The goal caption a Plugin panel draws under a number, its two parts either side of
   * `READINGS_NOTE_BREAK`, such as `OF 10'000|GOAL`. Left out or empty for none.
   */
  note?: string;
}

/**
 * Packs the plugin readings into the wire bytes the watch decodes.
 *
 * Layout: [count] then per slot, in slot order, [kind][gauge][epoch int32 LE] then the name, the
 * label, the value, the unit, and the note, each a length byte and its UTF-8. A reading with no range
 * ships `READINGS_NO_GAUGE`, and any other gauge is held to 0 to 100. Each text is cut to its field's
 * bytes on a character boundary. The texts go as they come, apart from control characters, so a `°`
 * the face can draw reaches it. The caller fits them to the face's fonts first, the value and unit
 * through `readingOf`, the name and label through `fitReadingText`, and the note through
 * `fieldGauge`, since anything left unfitted goes as it is. Every slot carries the note's length byte,
 * so one layout serves every face, and a face without Plugin panels steps past it.
 *
 * @param slots The readings in slot order, or null when there are none to send.
 * @return The packed wire bytes, or null when there is nothing to send.
 */
function packReadingsStrip(slots: PackableReading[] | null | undefined): number[] | null {
  if (!slots) {
    return null;
  }

  const kept = slots.slice(0, WIRE_CAPS.READINGS_SLOTS_MAX);
  const bytes = [kept.length];

  for (let index = 0; index < kept.length; index++) {
    const slot = kept[index];
    const gauge = slot && typeof slot.gauge === 'number' && Number.isFinite(slot.gauge) ? Math.min(100, Math.max(0, Math.round(slot.gauge))) : WIRE_CAPS.READINGS_NO_GAUGE;

    bytes.push(slot ? slot.kind & 0xff : WIRE_CAPS.READINGS_KIND_EMPTY, gauge);
    bytes.push(...leBytes(clampInt(slot ? slot.epoch : 0, 32), 4));
    pushUtf8(bytes, String((slot && slot.name) || ''), WIRE_CAPS.READINGS_NAME_MAX);
    pushUtf8(bytes, String((slot && slot.label) || ''), WIRE_CAPS.READINGS_LABEL_MAX);
    pushUtf8(bytes, String((slot && slot.value) || ''), WIRE_CAPS.READINGS_VALUE_MAX);
    pushUtf8(bytes, String((slot && slot.unit) || ''), WIRE_CAPS.READINGS_UNIT_MAX);
    pushUtf8(bytes, String((slot && slot.note) || ''), WIRE_CAPS.READINGS_NOTE_MAX);
  }

  return bytes;
}

/**
 * Packs one slot's icon for the watch, or the marker that clears it.
 *
 * Layout: [slot][flags] then the bitmap in `packBitmap`'s layout. Bit 0 of the flags is set for an
 * icon the watch tints to the panel, and clear for a colour image it draws as sent. No bitmap clears
 * the slot's icon, which is how the watch learns a pick changed to one with none.
 *
 * A plugin only answers at about the size asked for, so a bitmap past `READINGS_ICON_SIDE_MAX` goes
 * as the clear marker. The watch would refuse it and keep the last pick's icon beside the new reading.
 *
 * @param slot The slot, 0 to `READINGS_SLOTS_MAX` - 1.
 * @param bitmap The icon or image, or null for none.
 * @param tint Whether it is an icon to tint rather than a colour image.
 * @return The bytes for `READINGS_ICON`.
 */
function packReadingIcon(slot: number, bitmap: PackableArt | null | undefined, tint: boolean): number[] {
  const fits = bitmap && bitmap.width <= WIRE_CAPS.READINGS_ICON_SIDE_MAX && bitmap.height <= WIRE_CAPS.READINGS_ICON_SIDE_MAX;

  return [slot & 0xff, tint ? 1 : 0, ...packBitmap(fits ? bitmap : null)];
}

/** What the watch asks for its readings: the slots it shows, and the size it draws an icon at, 0 by 0 for none said. */
export interface ReadingsAsk {
  mask: number;
  width: number;
  height: number;
  /** True when the watch may be missing what the phone sent, so everything goes again. */
  fresh: boolean;
}

/**
 * Reads the watch's `READINGS_REQUEST`, which `readings_wire_ask` packs on the watch.
 *
 * Layout: the mask in bits 0 to 15, the icon's width in bits 16 to 22, `READINGS_ASK_FRESH` in bit 23,
 * and the icon's height in bits 24 to 31. Bits past `READINGS_SLOTS_MAX` in the mask are dropped, and so
 * is a side past `READINGS_ICON_SIDE_MAX`, which reads as 0, the same as a size the watch did not say.
 *
 * @param ask The ask's value off the message.
 * @return The ask, or null for a value that is not a whole number from 0 up.
 */
function readReadingsAsk(ask: unknown): ReadingsAsk | null {
  const packed = Number(ask);

  if (ask === null || ask === undefined || ask === '' || !Number.isInteger(packed) || packed < 0) {
    return null;
  }

  // division rather than shifts, since the height sits in the top byte and a shift would read the
  // value as a signed 32 bit number
  const byte = (shift: number) => Math.floor(packed / 2 ** shift) % 256;
  const fits = (side: number) => (side <= WIRE_CAPS.READINGS_ICON_SIDE_MAX ? side : 0);
  const slots = 2 ** WIRE_CAPS.READINGS_SLOTS_MAX;

  return {
    mask: packed % 65536 % slots,
    // the width's byte shares its top bit with the fresh flag
    width: fits(byte(16) % 128),
    height: fits(byte(24)),
    fresh: Math.floor(packed / WIRE_CAPS.READINGS_ASK_FRESH) % 2 === 1,
  };
}

/**
 * Packs an ask back into the number `readReadingsAsk` reads, in the watch's layout, so a kept ask
 * reads back the same.
 *
 * @param ask The ask.
 * @return The packed ask.
 */
function packReadingsAsk(ask: ReadingsAsk): number {
  const fresh = ask.fresh ? WIRE_CAPS.READINGS_ASK_FRESH : 0;

  return (ask.mask % 65536) + (ask.width % 128) * 2 ** 16 + fresh + (ask.height % 256) * 2 ** 24;
}

/** Where one placed Plugin panel reads from and how it draws, for `packReadingsPanels`. */
export interface PanelPlace {
  /** How many fields it shows, 1 to 3. A panel following a complication shows 1. */
  fields: number;
  /** The complication it follows, 1 to `READINGS_COMPLICATIONS`, or 0 for a panel showing plugin fields. */
  complication: number;
  /** The slot of its first field. The rest follow it. */
  firstSlot: number;
  /** Big draws the first field large, Rows one row for each. */
  style: 'big' | 'rows';
  /** What its header shows. */
  header: 'name' | 'field' | 'own' | 'off';
  /** Its five colours, each a GColor8's argb byte, or 0 for a colour that keeps the face's theme. */
  colours: PanelColourBytes;
  /** Whether it draws its border. Left out reads as drawn. */
  border?: boolean;
}

/** A Plugin panel's five colours as bytes, in the order its record carries them. */
export interface PanelColourBytes {
  /** The header block, border, and bar. */
  accent: number;
  /** The reading. */
  value: number;
  /** The icon. */
  icon: number;
  /** The caption line. */
  sub: number;
  /** The fill behind the panel, which a face can paint or leave to its own background. */
  background: number;
}

/** The colour channels, in the order a record carries them and `readings_panels.h` reads them. */
export const PANEL_COLOUR_CHANNELS = ['accent', 'value', 'icon', 'sub', 'background'] as const;

/** The characters a base64url digit can be, in order. A panel colour is the digit of its six colour bits. */
export const BASE64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** The character a panel colour that keeps the face's theme rides as. */
const PANEL_THEME_CHAR = '.';

/** The characters in one Plugin panel's record. */
const PANEL_RECORD = 9;

/** Where a record's colours start. */
const PANEL_COLOURS_AT = 4;

/**
 * Writes one panel colour as the one character a `READINGS_PANELS` record carries: the base64url digit
 * of its six colour bits, or `.` for the theme. The alpha bits are left off, since every colour a panel
 * can take is opaque.
 *
 * @param byte A GColor8's argb byte, or 0 for the theme.
 * @return The character.
 */
export function packPanelColour(byte: number): string {
  const bits = Number.isInteger(byte) ? byte & 0xff : 0;

  return bits === 0 ? PANEL_THEME_CHAR : BASE64URL[bits & 0x3f];
}

/**
 * Reads one colour character of a `READINGS_PANELS` record back, as `readings_panels_read` reads it on
 * the watch.
 *
 * @param char The character.
 * @return The opaque GColor8's argb byte, 0 for `.`, or null for a character that is not a colour.
 */
export function readPanelColour(char: string): number | null {
  if (char === PANEL_THEME_CHAR) {
    return 0;
  }

  const index = typeof char === 'string' && char.length === 1 ? BASE64URL.indexOf(char) : -1;

  return index < 0 ? null : 0xc0 | index;
}

/** The characters a style and a header ride as, in the order `readings_panels.h` reads them. */
const PANEL_STYLE_CODES = { big: 'B', rows: 'R' } as const;
const PANEL_HEADER_CODES = { name: 'N', field: 'F', own: 'O', off: '-' } as const;

/**
 * Packs where each placed Plugin panel reads from, as the `READINGS_PANELS` text that
 * `readings_panels_read` reads on the watch.
 *
 * Layout: `READINGS_PANELS_MAX` records of nine characters, one for each watch number: `1` to `3` for
 * that many plugin fields or `a` to `e` to follow complication 1 to 5, the first slot as a hex digit,
 * the style in lower case for a panel drawn without its border, the header, and the five colours as
 * one `packPanelColour` character each, accent, value, icon, subtitle, and background, or nine `-` for
 * a free number. A record past the array given, or one whose fields would run past the last slot, packs
 * as free, so the watch never reads slots that are not there.
 *
 * @param panels One for each watch number, MOD_PLUGIN_1 first, null for a free one.
 * @return The text, `READINGS_PANELS_TEXT_MAX` characters long.
 */
export function packReadingsPanels(panels: readonly (PanelPlace | null)[]): string {
  const hex = (value: number, digits: number) => value.toString(16).toUpperCase().padStart(digits, '0');
  let text = '';

  for (let index = 0; index < WIRE_CAPS.READINGS_PANELS_MAX; index++) {
    const place = panels[index];
    const follows = place !== null && place !== undefined && Number.isInteger(place.complication) && place.complication >= 1 && place.complication <= WIRE_CAPS.READINGS_COMPLICATIONS;
    const fields = follows ? 1 : place?.fields;
    const fits = place && (follows || place.complication === 0) && Number.isInteger(fields) && fields !== undefined && fields >= 1 && fields <= 3 &&
      Number.isInteger(place.firstSlot) && place.firstSlot >= 0 && place.firstSlot + fields <= WIRE_CAPS.READINGS_SLOTS_MAX &&
      // own keys only, since `in` would also take a name every object inherits, such as constructor
      Object.prototype.hasOwnProperty.call(PANEL_STYLE_CODES, place.style) && Object.prototype.hasOwnProperty.call(PANEL_HEADER_CODES, place.header);
    const what = follows ? String.fromCharCode(0x60 + place.complication) : String(fields);

    // the style's case carries the border, so it costs no character of its own
    const style = fits && place.border === false ? PANEL_STYLE_CODES[place.style].toLowerCase() : fits ? PANEL_STYLE_CODES[place.style] : '';

    const colours = fits ? PANEL_COLOUR_CHANNELS.map((channel) => packPanelColour(place.colours?.[channel] || 0)).join('') : '';

    text += fits ? `${what}${hex(place.firstSlot, 1)}${style}${PANEL_HEADER_CODES[place.header]}${colours}` : '-'.repeat(PANEL_RECORD);
  }

  return text;
}

/**
 * Reads the `READINGS_PANELS` text back, as `readings_panels_read` reads it on the watch, so the phone
 * fills each slot the watch draws from. A text of any length other than `READINGS_PANELS_TEXT_MAX`
 * reads as nothing placed, since a setting saved with a shorter record would read as records of this
 * length with every panel on the wrong watch number.
 *
 * @param text The text as the settings page saved it, or anything else for none.
 * @return One entry for each watch number, MOD_PLUGIN_1 first, null for a free one or one that does
 *   not read clean.
 */
export function readReadingsPanels(text: unknown): (PanelPlace | null)[] {
  const source = typeof text === 'string' && text.length === WIRE_CAPS.READINGS_PANELS_TEXT_MAX ? text : '';
  const styles: Record<string, PanelPlace['style']> = { B: 'big', R: 'rows', b: 'big', r: 'rows' };
  const headers: Record<string, PanelPlace['header']> = { N: 'name', F: 'field', O: 'own', '-': 'off' };
  const places: (PanelPlace | null)[] = [];

  for (let index = 0; index < WIRE_CAPS.READINGS_PANELS_MAX; index++) {
    const record = source.slice(index * PANEL_RECORD, (index + 1) * PANEL_RECORD);
    const what = record[0] || '';
    const follows = what >= 'a' && what < String.fromCharCode(0x61 + WIRE_CAPS.READINGS_COMPLICATIONS);
    const fields = follows ? 1 : Number(what);
    const first = parseInt(record[1] || '', 16);
    const bytes = PANEL_COLOUR_CHANNELS.map((channel, at) => readPanelColour(record[PANEL_COLOURS_AT + at] || ''));
    const style = styles[record[2] || ''];
    const header = headers[record[3] || ''];
    const fits = record.length === PANEL_RECORD && /^[0-9A-Fa-f]$/.test(record[1]) && bytes.every((byte) => byte !== null) &&
      Number.isInteger(fields) && fields >= 1 && fields <= 3 && first + fields <= WIRE_CAPS.READINGS_SLOTS_MAX && style && header;

    const border = record[2] === 'B' || record[2] === 'R';

    const byteAt = (at: number) => bytes[at] || 0;
    const colours = { accent: byteAt(0), value: byteAt(1), icon: byteAt(2), sub: byteAt(3), background: byteAt(4) };

    places.push(fits ? { fields, complication: follows ? what.charCodeAt(0) - 0x60 : 0, firstSlot: first, style, header, colours, border } : null);
  }

  return places;
}

export default {
  packForecastHourly,
  packForecastDaily,
  packStockStrip,
  placesFor,
  packCalendarStrip,
  packMusicArt,
  packReadingsStrip,
  packReadingIcon,
  readReadingsAsk,
  packReadingsAsk,
  packReadingsPanels,
  readReadingsPanels,
  packPanelColour,
  readPanelColour,
  toAscii,
  fitText,
  STOCK_SLOTS_MAX,
};
