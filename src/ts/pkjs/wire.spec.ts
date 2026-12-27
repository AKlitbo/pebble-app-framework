/**
 * Specs for the AppMessage wire packing.
 *
 * These byte layouts are a contract with the C decoders, so the field order, the
 * little-endian widths, the no-reading marker value, and the store-buffer caps are
 * pinned here: a swapped or dropped byte reads the wrong value on the watch. The UTF-8 count and cut
 * are pinned too, since they decide whether a name fits its field.
 */

import { describe, test, expect } from 'vitest';
import wire, { byteLength, cutToBytes, WIRE_CAPS } from './wire';
import type { PanelPlace } from './wire';

describe('packForecastHourly', () => {
  /** The header is [count][baseHour][stepHours] and each column [code][tempLow][tempHigh], so a swapped byte reads the wrong hour or temp on the watch. */
  test('packs the header and then each column as code and little-endian temp', () => {
    const result = wire.packForecastHourly({
      baseHour: 9, stepHours: 2, cols: [{ code: 6, temp: 300 }, { code: 1, temp: 14 }],
    });

    // 300 = 0x012C -> low 0x2C high 0x01
    expect(result).toEqual([2, 9, 2, 6, 0x2c, 0x01, 1, 14, 0]);
  });

  /** A negative temp must ship as two's-complement or the watch reads a huge positive number. */
  test('encodes a negative temperature as two-complement bytes', () => {
    const bytes = wire.packForecastHourly({
      baseHour: 0, stepHours: 2, cols: [{ code: 0, temp: -5 }],
    });

    // -5 -> 0xFFFB
    expect(bytes.slice(3)).toEqual([0, 0xfb, 0xff]);
  });

  /** A missing reading must ride as the -1000 marker value so the watch shows a gap, not a 0. */
  test('packs a null temp as the no-reading sentinel', () => {
    const bytes = wire.packForecastHourly({
      baseHour: 0, stepHours: 2, cols: [{ code: 0, temp: null }],
    });

    // -1000 -> 0xFC18
    expect(bytes.slice(3)).toEqual([0, 0x18, 0xfc]);
  });

  /** A wild temp must saturate, or it wraps to a plausible looking wrong reading (99999 -> -31073). */
  test('clamps a temperature past the field to the top of the range', () => {
    const bytes = wire.packForecastHourly({
      baseHour: 0, stepHours: 2, cols: [{ code: 0, temp: 99999 }],
    });

    // 32767 -> 0x7FFF
    expect(bytes.slice(3)).toEqual([0, 0xff, 0x7f]);
  });

  /** A wild negative temp must saturate at the floor, or it wraps to a plausible warm reading. */
  test('clamps a temperature past the bottom of the field to the low of the range', () => {
    const bytes = wire.packForecastHourly({
      baseHour: 0, stepHours: 2, cols: [{ code: 0, temp: -99999 }],
    });

    // -32768 -> 0x8000 little-endian
    expect(bytes.slice(3)).toEqual([0, 0x00, 0x80]);
  });

  /** A missing or empty strip must yield null, or a zero-column payload ships and blanks a row that should keep its placeholder. */
  test.each([
    ['a missing strip', null],
    ['an empty strip', { baseHour: 0, stepHours: 2, cols: [] }],
  ])('returns null for %s', (_label, strip) => {
    const result = wire.packForecastHourly(strip);

    expect(result).toBeNull();
  });

  /** More columns than the watch holds must slice to the cap, or the count byte overstates the strip. */
  test('caps the columns at the watch capacity', () => {
    const tenCols = [];

    for (let i = 0; i < 10; i++) {
      tenCols.push({ code: 0, temp: 10 });
    }

    const bytes = wire.packForecastHourly({ baseHour: 0, stepHours: 2, cols: tenCols });

    // count byte pinned to 8 and the body carries exactly 8 three-byte columns
    expect(bytes[0]).toBe(8);
    expect(bytes.length).toBe(3 + 8 * 3);
  });
});

describe('packForecastDaily', () => {
  /** The header [count][baseWeekday] and per-column [code][max][min] is the C decoder's contract. */
  test('writes the count and base weekday then each column high and low', () => {
    const bytes = wire.packForecastDaily({
      baseWeekday: 6, cols: [{ code: 0, tempMax: 25, tempMin: 15 }],
    });

    expect(bytes.slice(0, 2)).toEqual([1, 6]);
    // 25 -> 0x19 0x00 then 15 -> 0x0F 0x00
    expect(bytes.slice(2)).toEqual([0, 0x19, 0x00, 0x0f, 0x00]);
  });

  /** A missing or empty strip must yield null, or a zero-day payload ships and blanks a row that should keep its placeholder. */
  test.each([
    ['a missing strip', null],
    ['an empty strip', { baseWeekday: 0, cols: [] }],
  ])('returns null for %s', (_label, strip) => {
    const result = wire.packForecastDaily(strip);

    expect(result).toBeNull();
  });

  /** More columns than the watch holds must slice to the cap, or the count byte overstates the strip. */
  test('caps the columns at the watch capacity', () => {
    const tenCols = [];

    for (let i = 0; i < 10; i++) {
      tenCols.push({ code: 0, tempMax: 20, tempMin: 10 });
    }

    const bytes = wire.packForecastDaily({ baseWeekday: 0, cols: tenCols });

    // count byte pinned to 8 and the body carries exactly 8 five-byte columns
    expect(bytes[0]).toBe(8);
    expect(bytes.length).toBe(2 + 8 * 5);
  });
});

describe('packStockStrip', () => {
  const okSlot = { ok: true, symbol: 'AAPL', price: 261.74, changePercent: 0.47 };

  /** The percent rides as signed hundredths, so a fall must ship as two's-complement not a huge value. */
  test('encodes a negative percent as two-complement hundredths', () => {
    const bytes = wire.packStockStrip([{ ok: true, symbol: 'TSLA', price: 100, changePercent: -2.1 }]);

    // -210 hundredths -> 0xFF2E little-endian at offset 6..8
    expect(bytes.slice(6, 8)).toEqual([0x2e, 0xff]);
  });

  /** A failed slot must carry its status text with ok = 0 so the watch can show "RATE LIMIT". */
  test('packs a failed slot status text with ok zero', () => {
    const bytes = wire.packStockStrip([{ ok: false, symbol: '', status: 'RATE LIMIT', price: 0, changePercent: 0 }]);

    expect(bytes[1]).toBe(0);
    // status rides in the symbol field so its length leads the text
    expect(bytes[8]).toBe('RATE LIMIT'.length);
  });

  /** A missing list must yield null so nothing is sent and the panel keeps its placeholder. */
  test('returns null for a missing list', () => {
    const result = wire.packStockStrip(null);

    expect(result).toBeNull();
  });

  /** A cleared watchlist has to reach the watch as a zero count, or the removed quotes stay on it for good. */
  test('packs an empty list as a zero count', () => {
    const result = wire.packStockStrip([]);

    expect(result).toEqual([0]);
  });

  /**
   * A hole must still pack a record or the count outruns the records behind it and the C decoder
   * throws the whole strip away, losing the good quotes along with the missing ones. The hole itself
   * reads as a failed slot, so the watch shows a placeholder rather than a stale price.
   */
  test('packs a sparse slot as a failed quote so the count still matches the records', () => {
    const sparse = new Array(3);

    sparse[0] = okSlot;
    sparse[2] = { ok: true, symbol: 'F', price: 11.92, changePercent: 2.15 };

    const bytes = wire.packStockStrip(sparse);

    // count says 3 so three records must follow: ok + price(4) + pct(2) + len + label each
    expect(bytes[0]).toBe(3);
    const lengths = ['AAPL'.length, 0, 'F'.length];
    let offset = 1;

    for (const labelLength of lengths) {
      expect(bytes.length).toBeGreaterThanOrEqual(offset + 8 + labelLength);
      expect(bytes[offset + 7]).toBe(labelLength);
      offset += 8 + labelLength;
    }

    expect(bytes.length).toBe(offset);

    // the hole sits after count(1) + the first record (8 + 4 label bytes), and packs ok 0, price 0,
    // and no label
    expect(bytes.slice(13, 21)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });
});

describe('packStockStrip with places', () => {
  /**
   * The stock strip goes out without places, and the watch reads it without them. A stray places byte
   * would shift every field after ok and turn each price into noise.
   */
  test('packs a strip without places byte for byte as the stock strip', () => {
    const result = wire.packStockStrip([{ ok: true, symbol: 'AAPL', price: 261.74, changePercent: 0.47 }]);

    expect(result).toEqual([1, 1, 0x3e, 0x66, 0x00, 0x00, 47, 0, 4, 65, 65, 80, 76]);
  });

  /** A coin worth a fraction of a cent rides at 8 places, so the watch can show more than 0.00. */
  test('packs a sub-cent price with its places after ok', () => {
    const result = wire.packStockStrip([{ ok: true, symbol: 'SHIB', price: 0.00001234, changePercent: -1.5 }], true);

    // 1234 at 8 places = 0x04D2, then -150 hundredths = 0xFF6A
    expect(result).toEqual([1, 1, 8, 0xd2, 0x04, 0x00, 0x00, 0x6a, 0xff, 4, 83, 72, 73, 66]);
  });
});

describe('placesFor', () => {
  /** Anything of a dollar or more reads in cents, the same as a stock. */
  test.each([1, 261.74, 98123.45])('gives %s 2 places', (price) => {
    const result = wire.placesFor(price);

    expect(result).toBe(2);
  });

  /** A failed quote carries a price of 0, which has nothing past cents to keep. */
  test('gives 0 2 places', () => {
    const result = wire.placesFor(0);

    expect(result).toBe(2);
  });

  /**
   * A price too big for its places to fit the int32 drops places rather than being clamped, which
   * would show a wrong price on the watch.
   */
  test('gives a price too big for cents fewer places', () => {
    const result = wire.placesFor(30000000);

    expect(result).toBe(1);
  });
});

describe('packCalendarStrip epoch range', () => {
  /**
   * A feed can carry an open-ended DTEND centuries out. Keeping only the low four bytes of it
   * lands the end back in 1969, before the start, and every duration drawn from the pair goes
   * negative.
   */
  test('clamps a far-future end epoch instead of wrapping it negative', () => {
    const farFuture = 253402300799; // 9999-12-31, past what an int32 can carry
    const bytes = wire.packCalendarStrip([
      { title: 'Open ended', location: '', startEpoch: 1800000000, endEpoch: farFuture, allDay: false },
    ]);

    // the end rides at offset 5 (count 1 + start 4) and must saturate at INT32_MAX
    const end = bytes.slice(5, 9);

    expect(end).toEqual([0xff, 0xff, 0xff, 0x7f]);
  });
});

describe('packCalendarStrip', () => {
  const event = { title: 'Standup', location: 'Room 2', startEpoch: 1000000, endEpoch: 1003600, allDay: false };

  /** The count leads the strip and the start rides as a little-endian epoch, the C decoder's contract. */
  test('writes the count then the start epoch as little-endian bytes', () => {
    const bytes = wire.packCalendarStrip([event]);

    // count 1 then 1000000 = 0x0F4240 little-endian
    expect(bytes[0]).toBe(1);
    expect(bytes.slice(1, 5)).toEqual([0x40, 0x42, 0x0f, 0x00]);
  });

  /** The all-day bit tells the watch to show a date with no time, so it must ride in the flags byte. */
  test('sets the all-day flag bit', () => {
    const bytes = wire.packCalendarStrip([{ ...event, allDay: true }]);

    // flags sit after count(1) + start(4) + end(4)
    expect(bytes[9]).toBe(1);
  });

  /** An over-long title or location must be capped to the store's buffers or the wire overruns them. */
  test('caps the title and location to the store buffer lengths', () => {
    const bytes = wire.packCalendarStrip([{
      ...event,
      title: 'x'.repeat(40),
      location: 'y'.repeat(40),
    }]);

    // titleLen sits after count(1) + start(4) + end(4) + flags(1)
    const titleLen = bytes[10];
    const locLen = bytes[10 + 1 + titleLen];

    expect(titleLen).toBe(24);
    expect(locLen).toBe(16);
  });

  /**
   * The watch's fonts hold only printable ASCII, and a title has 24 letters, so each character with no
   * ASCII form costs one question mark and no more. Anything else shows the wrong letters, or uses up
   * the end of the title.
   */
  test.each([
    // masked down to seven bits, the accented letter read as Riunion
    ['an accented letter as the letter', 'R\u00E9union', 'Reunion'],
    // the low bytes drew as random letters, and one that was zero cut the title short
    ['each character with no ASCII form as one mark', '午前会議', '????'],
    // a syllable split into three letters, so a mixed title lost its tail
    ['a Hangul syllable as one mark', '한 Standup', '? Standup'],
    // JS stores an emoji as two halves, so it came out as two marks
    ['an emoji as one mark', '\u{1F382} Birthday', '? Birthday'],
    ['a family emoji glued from several as one mark', '\u{1F468}\u200D\u{1F469}\u200D\u{1F467} Dinner', '? Dinner'],
    ['a skin tone and a variation selector as nothing', '\u{1F44B}\u{1F3FD}\u2764\uFE0F Hi', '?? Hi'],
    // Scotland's flag carries six hidden tag letters, and each came out as a mark of its own
    ['a flag spelled with tags as one mark', '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F} Trip', '? Trip'],
    ['a keycap as its digit', '1\uFE0F\u20E3 on 1', '1 on 1'],
    ['a flag of two letters as one mark', '\u{1F1E8}\u{1F1E6} Day', '? Day'],
  ])('writes %s', (_label, title, expected) => {
    const bytes = wire.packCalendarStrip([{ ...event, title, location: '' }]);

    // the title's length sits after count(1) + start(4) + end(4) + flags(1), and the title after it
    const result = String.fromCharCode(...bytes.slice(11, 11 + bytes[10]));

    expect(result).toBe(expected);
  });

  /** A title longer than the buffer in characters with no ASCII form must still be capped, or the wire overruns the store. */
  test('caps a title of characters with no ASCII form at the buffer', () => {
    const bytes = wire.packCalendarStrip([{ ...event, title: '한'.repeat(40), location: '' }]);

    expect(bytes[10]).toBe(24);
  });

  /** More events than the strip can hold must be capped so the wire never overruns the store. */
  test('caps the event list at the strip size', () => {
    const many = Array.from({ length: 8 }, () => event);

    const bytes = wire.packCalendarStrip(many);

    expect(bytes[0]).toBe(6);
  });

  /** A missing list must yield null so nothing is sent and the panel keeps its placeholder. */
  test('returns null for a missing list', () => {
    const result = wire.packCalendarStrip(null);

    expect(result).toBeNull();
  });

  /** A calendar with nothing coming up has to reach the watch as a zero count, or deleted events stay on the agenda for good. */
  test('packs an empty list as a zero count', () => {
    const result = wire.packCalendarStrip([]);

    expect(result).toEqual([0]);
  });
});

describe('packMusicArt', () => {
  /** The watch reads the header, then the palette, then the rows, so any other order draws noise. */
  test('lays out the size, the colour count, the palette, and the rows in that order', () => {
    const result = wire.packMusicArt({ width: 2, height: 2, palette: [0xc0, 0xff], pixels: [0x01, 0x10] });

    expect(result).toEqual([2, 2, 2, 0xc0, 0xff, 0x01, 0x10]);
  });

  /** A bridge can drop a tuple holding nothing, so no art has to go as a header the watch reads as none. */
  test.each([['null', null], ['nothing', undefined]])('packs %s as a width and height of 0', (_label, art) => {
    const result = wire.packMusicArt(art);

    expect(result).toEqual([0, 0, 0]);
  });
});

describe('packReadingsStrip', () => {
  const BATTERY = { kind: WIRE_CAPS.READINGS_KIND_NUMBER, name: 'PHONE', label: 'BATTERY LEVEL', value: '74', unit: '%', gauge: 74, epoch: 0 };

  /**
   * The watch walks these bytes field by field, so this is the same message its spec in
   * readings_wire.spec.c decodes. A field out of place would show one reading's text in another's spot.
   */
  test('lays out the kind, gauge, epoch, and each text in that order', () => {
    const result = wire.packReadingsStrip([BATTERY]);

    expect(result).toEqual([
      1,
      WIRE_CAPS.READINGS_KIND_NUMBER, 74, 0, 0, 0, 0,
      5, ...'PHONE'.split('').map((c) => c.charCodeAt(0)),
      13, ...'BATTERY LEVEL'.split('').map((c) => c.charCodeAt(0)),
      2, ...'74'.split('').map((c) => c.charCodeAt(0)),
      1, '%'.charCodeAt(0),
      0,
    ]);
  });

  /**
   * The note goes after the unit with its own length byte, matching the watch spec's GOAL_THEN_DOOR.
   * A slot without one still sends a zero length, or the watch reads the next slot's kind from a note.
   */
  test('packs each slot\'s note after its unit, an empty one as its length byte alone', () => {
    const steps = { ...BATTERY, name: '', label: 'STEPS', value: '8423', unit: '', gauge: 84, note: "OF 10'000|GOAL" };
    const door = { ...BATTERY, kind: WIRE_CAPS.READINGS_KIND_TEXT, name: '', label: 'DOOR', value: 'OPEN', unit: '', gauge: null };
    const text = (value: string) => value.split('').map((c) => c.charCodeAt(0));

    const result = wire.packReadingsStrip([steps, door]);

    expect(result).toEqual([
      2,
      WIRE_CAPS.READINGS_KIND_NUMBER, 84, 0, 0, 0, 0,
      0, 5, ...text('STEPS'), 4, ...text('8423'), 0, 14, ...text("OF 10'000|GOAL"),
      WIRE_CAPS.READINGS_KIND_TEXT, WIRE_CAPS.READINGS_NO_GAUGE, 0, 0, 0, 0,
      0, 4, ...text('DOOR'), 4, ...text('OPEN'), 0, 0,
    ]);
  });

  /** The next event's start goes as its epoch, little-endian, so the watch can write it as a time. */
  test('packs a timestamp as its epoch, little-endian', () => {
    const result = wire.packReadingsStrip([{ ...BATTERY, kind: WIRE_CAPS.READINGS_KIND_TIMESTAMP, gauge: null, value: '', epoch: 1764000000 }]);

    expect(result?.slice(3, 7)).toEqual([0x00, 0x81, 0x24, 0x69]);
  });

  /** A degree sign goes as its two UTF-8 bytes, or a face that draws one would show 21?C. */
  test('packs a degree sign in the unit as its UTF-8 bytes', () => {
    const result = wire.packReadingsStrip([{ ...BATTERY, name: '', label: '', value: '21', unit: '°C' }]);

    expect(result?.slice(-5, -1)).toEqual([3, 0xc2, 0xb0, 0x43]);
  });

  /** A label longer than the watch's field is cut to it, so the watch never cuts mid-walk. */
  test('cuts a long label to the watch field', () => {
    const result = wire.packReadingsStrip([{ ...BATTERY, name: '', label: 'A VERY LONG PROPERTY NAME' }]);

    expect(result?.[8]).toBe(WIRE_CAPS.READINGS_LABEL_MAX);
  });

  /**
   * More readings than slots are cut to the slots, count and bytes both, so the count matches what
   * follows and the message never outgrows the inbox a face sized for five slots.
   */
  test('keeps no more slots than the strip carries', () => {
    const result = wire.packReadingsStrip(new Array(WIRE_CAPS.READINGS_SLOTS_MAX + 2).fill(BATTERY));

    expect(result?.[0]).toBe(16);
    expect(result).toHaveLength(513);
  });
});

describe('packReadingIcon', () => {
  /** The watch reads the slot, then the tint flag, then a bitmap in the art layout, the same message its spec decodes. */
  test('lays out the slot, the tint flag, then the bitmap', () => {
    const result = wire.packReadingIcon(2, { width: 2, height: 2, palette: [0x00, 0xff], pixels: [0x01, 0x10] }, true);

    expect(result).toEqual([2, 1, 2, 2, 2, 0x00, 0xff, 0x01, 0x10]);
  });

  /** The watch refuses an icon past the cap and keeps the last one, so an oversized icon has to clear the slot instead. */
  test('packs an icon past the cap as the clear marker', () => {
    const side = WIRE_CAPS.READINGS_ICON_SIDE_MAX + 8;

    const result = wire.packReadingIcon(1, { width: side, height: side, palette: [0xff], pixels: new Array(Math.ceil(side / 2) * side).fill(0) }, true);

    expect(result).toEqual([1, 1, 0, 0, 0]);
  });

  /** No bitmap has to clear the slot, or a pick that lost its icon would keep showing the old one. */
  test('packs no bitmap as the clear marker', () => {
    const result = wire.packReadingIcon(3, null, false);

    expect(result).toEqual([3, 0, 0, 0, 0]);
  });
});

describe('readReadingsAsk', () => {
  /**
   * The watch packs sixteen slots, the width, then the height, the same number its spec pins. A slip
   * reads a height as a width, and a mask cut to eight bits leaves a panel in slot 15 never asked for.
   */
  test('reads sixteen slots, then the width, then the height', () => {
    const result = wire.readReadingsAsk(0x130e8003);

    expect(result).toEqual({ mask: 0x8003, width: 14, height: 19, fresh: false });
  });

  /**
   * The watch sets the width's top bit when it may be missing what the phone sent, the same number its
   * spec pins. Read as part of the width, a fresh ask would read as no icon size, and a missed flag
   * leaves a launched watch without its icons.
   */
  test('reads the fresh flag apart from the width', () => {
    const result = wire.readReadingsAsk(0x138e8003);

    expect(result).toEqual({ mask: 0x8003, width: 14, height: 19, fresh: true });
  });

  /** The phone keeps the ask across a restart of its code by packing it, so the pack has to write the layout the watch sends. */
  test('packs an ask in the layout the watch sends', () => {
    const result = wire.packReadingsAsk({ mask: 0x8003, width: 14, height: 19, fresh: false });

    expect(result).toBe(0x130e8003);
  });
});

describe('packReadingsPanels', () => {
  /** The watch reads these records at fixed offsets, the same text its spec pins, so a slip reads one panel's slot as another's. */
  test('packs a plugin panel, a complication panel, and free numbers in the layout the watch reads', () => {
    const plugin = { fields: 3, complication: 0, firstSlot: 10, style: 'rows', header: 'own', colours: { accent: 0xf0, value: 0xff, icon: 0xc0, sub: 0, background: 0xd6 } } as const;
    const follows = { fields: 1, complication: 5, firstSlot: 4, style: 'big', header: 'field', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 } } as const;

    const result = wire.packReadingsPanels([plugin, follows]);

    expect(result).toBe(`3AROw_A.We4BF.....${'-'.repeat(9 * 14)}`);
  });

  /**
   * A borderless panel packs its style in lower case, the same text the watch's spec reads as borderless,
   * so the wearer's border choice reaches the watch without a character of its own.
   */
  test('packs a borderless panel with its style in lower case', () => {
    const panel = { fields: 2, complication: 0, firstSlot: 10, style: 'big', header: 'name', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 }, border: false } as const;

    const result = wire.packReadingsPanels([panel]);

    expect(result.slice(0, 9)).toBe('2AbN.....');
  });

  /**
   * A damaged library entry whose style is a name every object inherits, such as constructor, packs as
   * free. Matching it would throw on a borderless one and stop every panel record reaching the watch.
   */
  test('packs a panel whose style is an inherited name as free', () => {
    const panel = { fields: 1, complication: 0, firstSlot: 0, style: 'constructor', header: 'name', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 }, border: false } as unknown as PanelPlace;

    const result = wire.packReadingsPanels([panel]);

    expect(result.slice(0, 9)).toBe('-'.repeat(9));
  });

  /** A panel whose fields would run past the last slot packs as free, so the watch never reads a slot that is not there. */
  test('packs a panel running past the last slot as free', () => {
    const panel = { fields: 2, complication: 0, firstSlot: 15, style: 'big', header: 'name', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 } } as const;

    const result = wire.packReadingsPanels([panel]);

    expect(result.slice(0, 9)).toBe('-'.repeat(9));
  });
});

describe('readReadingsPanels', () => {
  /** The phone fills each slot from these records, so a colour read from the wrong place would paint another channel. */
  test('reads each of a panel\'s five colours back from its record', () => {
    const text = `3AROw_A.W${'-'.repeat(9 * 15)}`;

    const result = wire.readReadingsPanels(text)[0];

    expect(result?.colours).toEqual({ accent: 0xf0, value: 0xff, icon: 0xc0, sub: 0, background: 0xd6 });
  });

  /** A colour character outside base64url, such as the `+` of plain base64, reads the record as free, as the watch reads it. */
  test('reads a record with a bad colour character as free', () => {
    const text = `1ABN..+..${'-'.repeat(9 * 15)}`;

    const result = wire.readReadingsPanels(text)[0];

    expect(result).toBeNull();
  });

  /**
   * A setting saved with six character records is shorter. Read as nine character records, two
   * neighbouring panels would read as one with colours made of their characters, and every later panel
   * would land on the wrong watch number.
   */
  test('reads a text of the six character records as nothing placed', () => {
    const text = `a0BF00a1BF00${'------'.repeat(14)}`;

    const result = wire.readReadingsPanels(text).filter((place) => place !== null);

    expect(result).toEqual([]);
  });
});

describe('panel colours', () => {
  /**
   * Black, white, a mid colour, and the theme, each as the one character a record carries. Black has to
   * stay apart from the theme, or a panel set to black would draw in the face's own colours.
   */
  test.each([
    { name: 'black', byte: 0xc0, char: 'A' },
    { name: 'white', byte: 0xff, char: '_' },
    { name: 'a mid blue', byte: 0xd6, char: 'W' },
    { name: 'the theme', byte: 0, char: '.' },
  ])('writes $name as $char', ({ byte, char }) => {
    const result = wire.packPanelColour(byte);

    expect(result).toBe(char);
  });

  /** The watch reads these back as opaque colours, so a character read without its alpha bits would draw as clear. */
  test.each([
    { name: 'black', byte: 0xc0, char: 'A' },
    { name: 'white', byte: 0xff, char: '_' },
    { name: 'a mid blue', byte: 0xd6, char: 'W' },
    { name: 'the theme', byte: 0, char: '.' },
  ])('reads $char as $name', ({ byte, char }) => {
    const result = wire.readPanelColour(char);

    expect(result).toBe(byte);
  });

  /** A character that is no colour reads as null, so a record holding one reads as free rather than as black. */
  test('reads a character that is no colour as null', () => {
    const result = wire.readPanelColour('+');

    expect(result).toBeNull();
  });
});

describe('fitText', () => {
  /** Holds lowercase letters, digits, and an accented e, the way a face's font set might. */
  const LETTERS_AND_E_ACUTE = (char: string): boolean => char === 'é' || /^[a-z0-9]$/.test(char);

  /**
   * A character the font holds goes as it is, one it does not folds to a plain form it does hold, and
   * one with no such form drops. Folding everything would lose an accent the font can draw, and keeping
   * everything would draw boxes.
   */
  test('keeps what the set holds, folds what it does not, and drops what has no plain form', () => {
    const result = wire.fitText('é²✈', LETTERS_AND_E_ACUTE, undefined, '');

    expect(result).toBe('é2');
  });

  /** A minus some phones write for a negative has no fold of its own, and dropping it turns -5 into 5. */
  test('folds a Unicode minus to a hyphen', () => {
    const result = wire.fitText('\u22125', (char) => /^[ -~]$/.test(char));

    expect(result).toBe('-5');
  });

  /** Half of an emoji left by a broken string would go as bytes that are not UTF-8, which the watch draws as nothing. */
  test('drops half of a pair of surrogates', () => {
    const result = wire.fitText('a\ud83db', () => true, undefined, '');

    expect(result).toBe('ab');
  });

  /** A cap in bytes falls inside the two bytes of a degree sign, and half of one is not text on the watch. */
  test('cuts on a character boundary, never inside one', () => {
    const result = wire.fitText('21°C', () => true, 3);

    expect(result).toBe('21');
  });
});

describe('byteLength', () => {
  /**
   * The watch's fields count UTF-8 bytes, so a degree sign or an emoji that counted as one would let a
   * name past its field and refuse the whole panel. A lone surrogate counts as the three bytes it goes
   * as, rather than throwing.
   */
  test.each([
    ['plain ASCII', 'Steps', 5],
    ['a two byte sign', '21°', 4],
    ['a three byte sign', '€5', 4],
    ['an emoji', 'a\u{1F600}', 5],
    ['a lone surrogate', 'a\ud83d', 4],
  ])('counts %s', (_name, text, expected) => {
    const result = byteLength(text);

    expect(result).toBe(expected);
  });
});

describe('cutToBytes', () => {
  /** A cut through the middle of a character would send the watch a broken byte that draws as a box. */
  test('stops before a character that would not fit whole', () => {
    const result = cutToBytes('ab\u{1F600}c', 5);

    expect(result).toBe('ab');
  });

  /** A text that fits comes back as it was, so a short name is never trimmed. */
  test('keeps a text that fits', () => {
    const result = cutToBytes('21°', 4);

    expect(result).toBe('21°');
  });
});
