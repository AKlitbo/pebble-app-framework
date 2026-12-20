/**
 * Specs for the C weather-icon table generator.
 *
 * buildIconsTable is a pure codegen transform: vocabulary in, C source out.
 * A row out of place or a wrong fallback ships a watchface that compiles to the
 * wrong icon (or fails to compile), so the generated shape is pinned here.
 *
 * buildWxCond is the same kind of transform for the condition enum, and wx_cond.spec.c runs the header
 * it writes. What is left to pin here is a token the watch could never look up.
 *
 * The last two groups check the shipped vocabulary and the committed headers instead of the transform.
 * The order of the vocabulary is the wire code the watch decodes. Three things read the headers
 * straight from the source tree and none of them run this generator, so a stale commit is
 * invisible until a watch reads a different list from the phone.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, test, expect } from 'vitest';
import { buildIconsTable, buildWxCond, GENERATED } from './build-conditions';
import vocabulary from '../src/ts/weather/conditions.ts';
import type { ConditionEntry, ConditionFallback } from '../src/ts/weather/conditions.ts';

/** A fallback on a resource no shipped row uses, so a hard-coded one in the generator shows. */
const FALLBACK: ConditionFallback = { resource: 'WI_CUSTOM', labelLong: 'Unknown' };

/** One row, labels defaulted so a case only spells out the fields it is about. */
function row(token: string, resource: string, nightResource?: string): ConditionEntry {
  return { token: token, resource: resource, nightResource: nightResource, labelLong: token };
}

// the forecast wire code is the token's position in conditions.ts, so this order is the contract
// the generated C switch is built against. spelled out literally rather than read back off
// conditions.ts, because a list worked out from the same array it is checking moves with any
// reorder and can never fail on the drift it is here to catch
const WIRE_ORDER = ['CLEAR', 'PCLDY', 'CLDY', 'FOGGY', 'DRZL', 'FZDZ', 'RAIN', 'FZRN', 'SNOW', 'SHWR', 'SNSH', 'STRM'];

/** The code an unrecognized token falls back to, pinned as the wire value the watch decodes. */
const UNKNOWN_WIRE_CODE = 255;

describe('buildIconsTable', () => {
  /**
   * A token mapped to the wrong resource silently shows the wrong icon. The wire carries "<token>_NIGHT"
   * after dark, so the night icon has to sit second in its row or the moon shows by day, and a row with
   * no night icon has to hold the fallback there. Left empty it would read as resource 0.
   */
  test('writes the fallback, and a row of day and night icons for each token', () => {
    const result = buildIconsTable({
      fallback: FALLBACK,
      conditions: [row('RAIN', 'WI_RAIN', 'WI_NIGHT_RAIN'), row('DUST', 'WI_DUST')],
    });

    expect(result.slice(result.indexOf('#include'))).toBe([
      '#include "weather/wx_cond.g.h"',
      '',
      '/// The icon for a token the list does not hold, or for none at all',
      '#define WX_ICON_UNKNOWN RESOURCE_ID_ICON_WI_CUSTOM',
      '',
      "/// Each condition's icon by day and then after dark, indexed by its WxCond",
      'static const uint16_t s_wx_icons[WX_COND_COUNT][2] = {',
      '    [WX_COND_RAIN] = {RESOURCE_ID_ICON_WI_RAIN, RESOURCE_ID_ICON_WI_NIGHT_RAIN},',
      '    [WX_COND_DUST] = {RESOURCE_ID_ICON_WI_DUST, WX_ICON_UNKNOWN},',
      '};',
      '',
    ].join('\n'));
  });
});

describe('buildWxCond', () => {
  /** The watch strips the night ending before it looks a token up, so a token ending in it could never be found. */
  test('refuses a token that ends in the night ending', () => {
    const vocabularyWithNight = { fallback: FALLBACK, conditions: [row('CLEAR', 'WI_NA'), row('CLEAR_NIGHT', 'WI_NA')] };

    const build = () => buildWxCond(vocabularyWithNight, UNKNOWN_WIRE_CODE, '_NIGHT');

    expect(build).toThrow(/ends in _NIGHT/);
  });
});

describe('codeFor', () => {
  /**
   * The forecast wire code is the position in this list, so a token out of place draws the wrong icon on
   * every column. A watch built against an older vocabulary decodes by position too, so inserting or
   * dropping a token renumbers every code after it and draws the wrong sky. Adding one at the end is
   * safe, and the pinned list above is what has to be reviewed to say so.
   */
  test('ships exactly the pinned tokens, in the pinned order', () => {
    const result = vocabulary.conditions.map((entry) => entry.token);

    expect(result).toEqual(WIRE_ORDER);
  });

  /** The forecast shows day glyphs, so a night token must map to the same code as its day form. */
  test('strips the night marker before looking up the code', () => {
    const result = vocabulary.codeFor('RAIN_NIGHT');

    expect(result).toBe(6);
  });

  /** An unknown or empty token must land on UNKNOWN_CODE so the watch draws WI_NA, not a random icon. */
  test.each([['ZZZ'], ['']])('returns UNKNOWN_CODE for an unrecognized or empty token (%s)', (token) => {
    const result = vocabulary.codeFor(token);

    expect(result).toBe(UNKNOWN_WIRE_CODE);
  });
});

describe('the committed headers', () => {
  /**
   * The generated headers are committed because the host C suite compiles `c/core` with plain gcc,
   * Doxygen documents them on a fresh checkout, and an editor resolves the includes from them. None
   * of those run the generator, so an edit to the vocabulary or to WIRE_CAPS that is committed
   * without `npm run build:conditions` leaves the watch bounds-checking against numbers the phone
   * no longer packs to.
   */
  test.each(GENERATED.map((header) => [path.basename(header.out), header] as const))(
    '%s matches what the generator writes now',
    (_name, header) => {
      const result = fs.readFileSync(header.out, 'utf8');

      expect(result).toBe(header.build());
    }
  );
});
