/**
 * Wire packing for the AppMessage strips.
 *
 * Turns the parsed weather forecast, stock, and calendar structures into the
 * byte layouts the watch decodes. The field order and widths here are a contract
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
  /** The version both served frame messages open with. */
  FRAME_WIRE_VERSION: 1,
  /**
   * A served frame chunk starts on a multiple of this, which is also the most one persist value
   * holds, so each chunk lands on whole persist values.
   */
  FRAME_CHUNK_UNIT: 256,
  /** How many frames one request from the watch asks for. */
  FRAME_WANT_MAX: 3,
  /** How many chunk units one kept frame can take, so 8 KB at most. */
  FRAME_SLOT_UNITS: 32,
  /** The flag the phone sets on a chunk with no bytes, for a frame it does not have. */
  FRAME_NOT_AVAILABLE: 1,
  /**
   * The platforms a request can name, by their place in this list. A served face keeps one table of
   * frames for each platform it builds for, and the watch says which one it is.
   */
  FRAME_PLATFORMS: ['aplite', 'basalt', 'chalk', 'diorite', 'emery', 'flint', 'gabbro'],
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

/**
 * Flattens text to printable ASCII, which is all the watch fonts carry a glyph for.
 *
 * Each character is read on its own. NFD splits a letter from its accent, so dropping the accent
 * leaves the plain letter behind and Reunion spelled with one goes over as Reunion. Anything else
 * ASCII has no room for becomes one question mark.
 *
 * The walk goes by code point, so an emoji is one character rather than the two halves JS stores
 * it as. The pieces that only shape the character before them are dropped, and so is whatever a
 * joiner glues on, so a family emoji built from several people is still one question mark. A flag
 * is a pair of letters that reads as one, and goes over as one too. The fields on the watch are short,
 * from 11 characters for a stock label to 24 for an event title, so each extra mark would cost the
 * text a real letter.
 *
 * @param text The text to flatten.
 * @param max How many characters the field on the watch holds. Left out, the result runs on.
 * @return The flattened text, no longer than max.
 */
function toAscii(text: string, max?: number): string {
  const limit = max === undefined ? Infinity : max;
  let out = '';
  let joined = false;
  let flagOpen = false;

  for (let i = 0; i < text.length && out.length < limit;) {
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

    // an accented letter splits into the letter and its accent, and only the letter is kept
    const plain = String.fromCodePoint(code).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    out += /^[\x20-\x7e]+$/.test(plain) ? plain.slice(0, limit - out.length) : '?';
  }

  return out;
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

/** The three bytes in front of now playing art: its width, its height, and how many colours its palette holds. */
export const MUSIC_ART_HEADER = 3;

/**
 * Now playing art as the packer takes it, the same as `MusicArtwork` in plugin-sources/types.ts. It is
 * written out here since the build's tools load this file, and that one reaches the phone's globals.
 */
export interface PackableArt {
  width: number;
  height: number;
  palette: number[];
  pixels: number[];
}

/**
 * Packs now playing art for the watch, or the marker that clears it.
 *
 * The layout is [width][height][colours] then the palette, one GColor8 byte per colour, then the
 * pixels as the watch's own 4-bit palettized bitmap holds them, two to a byte with the even x in the
 * high nibble and each row padded to a whole byte. No art goes as a width and height of 0, rather
 * than an empty array, since a bridge can drop a tuple with nothing in it. The art was checked when
 * it was read, so this only lays it out.
 *
 * @param art The art, or null for none.
 * @return The bytes for `MUSIC_ARTWORK`.
 */
function packMusicArt(art: PackableArt | null | undefined): number[] {
  if (!art) {
    return [0, 0, 0];
  }

  return [art.width, art.height, art.palette.length, ...art.palette, ...art.pixels];
}

export default {
  packForecastHourly,
  packForecastDaily,
  packStockStrip,
  placesFor,
  packCalendarStrip,
  packMusicArt,
  toAscii,
  STOCK_SLOTS_MAX,
};
