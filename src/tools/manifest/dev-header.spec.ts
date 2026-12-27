/**
 * Specs for the C header a dev build compiles its harness from.
 *
 * The header is C written from JSON, so what is worth pinning is what the C would get wrong without a
 * word: text that has to land on the watch byte for byte, the slice of the settings table each step
 * reads, a heart rate curve that has to end on the latest minute, and a struct tm date the watch never
 * works out for itself. Each step's set of readings has to fall back from the step to the walk to the
 * fixture, or a store an earlier step seeded would stay on screen, and sets that come out the same have
 * to be written once, since each costs the watch memory. A header left behind by a dev build must not
 * survive a release build either.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { tempDir } from '../../ts/testing/temp-dir.ts';
import { DEV_HEADER, appliedSettings, cString, completeSteps, renderDevHeader, writeDevHeader, type HeaderFacts } from './dev-header.ts';
import { readDevHarness, switchesFor, type DevSwitches } from './dev-switches.ts';

const FILE = 'mosaic/paf.dev.config.json';

/** A face with the keys and defines the specs below seed. */
const FACTS: HeaderFacts = { face: 'gridlock', keys: ['APPEARANCE_THEME', 'LAYOUT', 'CLOCK_TIMEZONE_1'], defines: {}, thumbnails: [], bitmaps: [] };

/** The switches the file gives a face with no entry of its own. */
function switches(file: Record<string, unknown>): DevSwitches {
  return readDevHarness(file, FILE, () => ['gridlock']).unit;
}

describe('cString', () => {
  /** The watch's buffers hold UTF-8, so each byte has to land as written, and a hex escape would eat the digit after it. */
  test('writes a quote, a backslash, and each byte past ASCII as an escape', () => {
    const result = cString('Mom\'s "é" \\ 1');

    expect(result).toBe('"Mom\'s \\"\\303\\251\\" \\\\ 1"');
  });

  /** Two question marks can make a trigraph, which an older compiler turns into another character. */
  test('escapes a question mark', () => {
    const result = cString('??=');

    expect(result).toBe('"\\077\\077="');
  });
});

describe('renderDevHeader', () => {
  /** The catalogue reads each setting off its MESSAGE_KEY, and text goes in as a string for a face's own field. */
  test('writes each launch setting on its message key', () => {
    const result = renderDevHeader(switches({ settings: { APPEARANCE_THEME: 1, CLOCK_TIMEZONE_1: '0,Time Zone 1' } }), FACTS);

    expect(result).toContain('    { &MESSAGE_KEY_APPEARANCE_THEME, DEV_VALUE_NUMBER, 1, NULL },\n    { &MESSAGE_KEY_CLOCK_TIMEZONE_1, DEV_VALUE_TEXT, 0, "0,Time Zone 1" },\n');
    expect(result).toContain('#define DEV_CONFIG_DICT_SIZE 33\n');
  });

  /** A struct tm counts years from 1900 and months from 0, and the watch never works out the weekday itself. */
  test('writes a pinned date the way a struct tm counts it', () => {
    const result = renderDevHeader(switches({ date: '2026-07-13', clock: '10:42' }), FACTS);

    expect(result).toContain('static const DevDate s_dev_dates[] = {\n    { 126, 6, 13, 1, 193 }, // 2026-07-13\n};');
    expect(result).toContain('    { 642, 0, { DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE } }, // 10:42\n');
  });

  /** Each step reads its own slice of one settings table, so an offset one out applies the next step's settings. */
  test('gives each step of a step walk its slice of the settings table', () => {
    const file = { walk: 'presets', walks: { presets: { steps: [{ settings: { APPEARANCE_THEME: 1 }, layout: '1,0,0,4,1' }, { layout: '2,0,0,2,2' }, { settings: { APPEARANCE_THEME: 3 } }] } } };

    const result = renderDevHeader(switches(file), FACTS);

    expect(result).toContain('static const DevStep s_dev_steps[] = {\n    { 0, 1, "1,0,0,4,1", 0 },\n    { 1, 1, "2,0,0,2,2", 0 },\n    { 2, 1, "2,0,0,2,2", 0 },\n};');
  });

  /** A face that shows no layout defines no dev_show_layout, so a call built in anyway stops its build at the link. */
  test('builds the layout call only for a walk with a step that has a layout', () => {
    const laid = { walk: 'presets', walks: { presets: { steps: [{ layout: 'a' }, { layout: 'b' }] } } };
    const plain = { settings: { APPEARANCE_THEME: 0 }, walk: 'themes2', walks: { themes2: { steps: [{ settings: { APPEARANCE_THEME: 1 } }, { settings: { APPEARANCE_THEME: 2 } }] } } };

    const result = [renderDevHeader(switches(laid), FACTS), renderDevHeader(switches(plain), FACTS)];

    expect(result[0]).toContain('#define DEV_CONFIG_WALK_LAYOUTS 1\n');
    expect(result[1]).not.toContain('DEV_CONFIG_WALK_LAYOUTS');
  });

  /** The store keeps the last hour newest last, so a shorter curve has to be the latest minutes, not the earliest. */
  test('pads a short heart rate curve at the front', () => {
    const result = renderDevHeader(switches({ stores: { health: { hrHistory: [90, 91] } } }), FACTS);

    expect(result).toContain(`static const uint8_t s_dev_hr_history_0[60] = { ${'0, '.repeat(58)}90, 91 };`);
  });

  /**
   * A crypto quote carries its places, and a slot written without them reads its price a hundred
   * million times too big, or 0.00 for a coin under a cent.
   */
  test('writes each crypto quote with its places', () => {
    const facts: HeaderFacts = { ...FACTS, keys: [...FACTS.keys, 'CRYPTO_STRIP', 'CRYPTO_REQUEST'] };

    const result = renderDevHeader(switches({ stores: { crypto: [{ symbol: 'SHIB', price: 0.00001234, change: -1.5 }] } }), facts);

    expect(result).toContain('#define DEV_CONFIG_SEEDS_CRYPTO 1\n');
    expect(result).toContain('            { .symbol = "SHIB", .price_cents = 1234, .change_pct = -150, .ok = true, .places = 8 },\n');
  });

  /**
   * A complication slot is written with its kind as the watch's own constant, no gauge as the marker
   * rather than 0, and a time slot's place against the pinned clock. A wrong constant or a 0 gauge
   * compiles clean and draws a dash or an empty bar, and a lost place reads as 1970.
   */
  test('writes a reading slot with its kind, no gauge, and its time', () => {
    const facts: HeaderFacts = { ...FACTS, keys: [...FACTS.keys, 'READINGS_STRIP', 'READINGS_REQUEST'] };

    const result = renderDevHeader(switches({ stores: { readings: [{ kind: 'time', label: 'STARTS AT', at: '18:40', inDays: 1 }] } }), facts);

    expect(result).toContain('{ .epoch = 0, .kind = READINGS_KIND_TIMESTAMP, .gauge = READINGS_NO_GAUGE, .name = "", .label = "STARTS AT", .value = "", .unit = "" },');
    expect(result).toContain('.at_minute = { 1120, -1, -1, -1, -1 },');
    expect(result).toContain('.in_days = { 1, 0, 0, 0, 0 },');
  });

  /** A panel walk's ids are the face's C names, so the header has to include where they come from. */
  test('includes the panels header ahead of a panel walk\'s table', () => {
    const file = {
      walk: 'new',
      walks: { new: { panels: { '1x2': ['phone-battery'] } } },
      panels: { include: 'engine/catalog.h', sizes: { '1x2': { id: 'MSIZE_1x2', crop: { left: 4, top: 94, width: 94, height: 40 } } }, ids: { 'phone-battery': 'MOD_SYSTEM_PHONE_BATTERY' } },
    };

    const result = renderDevHeader(switches(file), FACTS);

    expect(result).toContain('#include "engine/catalog.h"\n#define DEV_CONFIG_WALK_PANELS 1\n#define DEV_CONFIG_WALK_COUNT ARRAY_LENGTH(s_dev_panels)\nstatic const DevPanel s_dev_panels[] = {\n    { MOD_SYSTEM_PHONE_BATTERY, MSIZE_1x2 }, // phone-battery-1x2\n};');
  });

  /** The switches for a walk of a clock only gabbro draws and, when asked, a heart rate only emery does. */
  function splitWalk(panels: string[]): DevSwitches {
    return switches({
      walk: 'new',
      walks: { new: { panels: { '1x2': panels } } },
      panels: {
        sizes: { '1x2': { id: 0, crop: { left: 4, top: 94, width: 94, height: 40 } } },
        ids: { 'stacked-clock': 20, 'heart-rate': 7 },
        leftOut: { emery: ['stacked-clock'], gabbro: ['heart-rate'] },
      },
    });
  }

  /** One header builds for both watches, so a row with no guard steps a watch to a panel it draws nothing for. */
  test('guards a panel out of the watch that leaves it out', () => {
    const result = renderDevHeader(splitWalk(['stacked-clock', 'heart-rate']), FACTS);

    expect(result).toContain('= {\n#if !defined(PBL_PLATFORM_EMERY)\n    { 20, 0 }, // stacked-clock-1x2\n#endif\n#if !defined(PBL_PLATFORM_GABBRO)\n    { 7, 0 }, // heart-rate-1x2\n#endif\n};');
  });

  /** A table left with no rows has a count of 0, and the walk's remainder by it stops the watch's build. */
  test('builds no walk on a watch that leaves out every panel of it', () => {
    const result = renderDevHeader(splitWalk(['stacked-clock']), FACTS);

    expect(result).toContain('#if !defined(PBL_PLATFORM_EMERY)\n#define DEV_CONFIG_WALK_PANELS 1\n');
    expect(result).toContain('#endif\n};\n#endif\n');
  });

  /** A setting on a key the face lacks would stop the C on an undeclared MESSAGE_KEY with nothing to say where it came from. */
  test('refuses a step setting on a key the face does not declare', () => {
    const file = { walk: 'presets', walks: { presets: { steps: [{ settings: { APPEARANCE_ANALOG_STYLE: 1 } }, { layout: '2,0,0,2,2' }] } } };

    const call = () => renderDevHeader(switches(file), FACTS);

    expect(call).toThrow("sets gridlock's walks.presets.steps[0].settings.APPEARANCE_ANALOG_STYLE, which gridlock does not declare");
  });

  /** The watch dates each HRV reading back from the pinned clock, so a face's earlier clock would put the top's log in the future. */
  test('refuses an HRV log past the clock a face pins', () => {
    const file = { clock: '20:42', stores: { health: { hrvLog: [{ from: '20:00', ms: [40] }] } }, faces: { gridlock: { clock: '10:09' } } };
    const face = switchesFor(readDevHarness(file, FILE, () => ['gridlock']), 'gridlock');

    const call = () => renderDevHeader(face, { ...FACTS, defines: { HEALTH_HRV: 1 } });

    expect(call).toThrow("pins gridlock's clock at 10:09, but its HRV log has a reading at 20:00");
  });

  /** A panel walk with no panels block has no ids to show and no crops to cut. */
  test('refuses a panel walk with no panels block', () => {
    const call = () => renderDevHeader(switches({ walk: 'new', walks: { new: { panels: 'all' } } }), FACTS);

    expect(call).toThrow("walks gridlock's new through panels, but has no panels block");
  });
});

describe('step readings', () => {
  /** A face with the weather keys and a scene setting, so a walk can seed weather and step a scene. */
  const SCENES: HeaderFacts = { ...FACTS, keys: [...FACTS.keys, 'APPEARANCE_SCENE', 'WEATHER_TEMPERATURE'] };

  /** The rows of the table of readings sets, which the watch picks a screen's clock and seeds from. */
  function readingRows(header: string): string[] {
    const table = /static const DevReadings s_dev_readings\[\] = \{\n([\s\S]*?)\n\};/.exec(header);

    return table ? table[1].split('\n').map((row) => row.trim()) : [];
  }

  /**
   * A step that left a store out would keep whatever the step before it seeded, so it has to fall back
   * to the walk's, and a store nobody names to the fixture, to draw the same screen from any step.
   */
  test('gives a step its own clock and stores over the walk\'s, and the fixture for a store none names', () => {
    const file = {
      walk: 'shots',
      walks: { shots: { clock: '10:42', stores: { weather: { temp: 21 } }, steps: [{ settings: { APPEARANCE_THEME: 0 } }, { clock: '23:10', stores: { weather: { temp: 3 }, system: { battery: 15 } } }] } },
    };
    const picked = switchesFor(readDevHarness(file, FILE, () => ['gridlock']), 'gridlock');

    const result = readingRows(renderDevHeader(picked, SCENES));

    expect(result).toEqual([
      '{ 642, DEV_NONE, { 0, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE } }, // 10:42',
      '{ 1390, DEV_NONE, { 1, DEV_NONE, 0, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE, DEV_NONE } }, // 23:10',
    ]);
  });

  /** Every set of readings costs the watch memory, so steps that show the same readings share one. */
  test('writes a set of readings once however many steps show it', () => {
    const shot = { clock: '08:05', stores: { system: { battery: 80 } } };
    const file = { walk: 'shots', walks: { shots: { steps: [{ ...shot, settings: { APPEARANCE_THEME: 0 } }, { ...shot, settings: { APPEARANCE_THEME: 1 } }, { settings: { APPEARANCE_THEME: 2 } }] } } };

    const result = renderDevHeader(switches(file), SCENES);

    expect(readingRows(result)).toHaveLength(2);
    expect(result).toContain('static const DevStep s_dev_steps[] = {\n    { 0, 1, NULL, 1 },\n    { 1, 1, NULL, 1 },\n    { 2, 1, NULL, 0 },\n};');
  });

  /**
   * each multiplies the screens without multiplying the table, so 16 shots through 11 scenes cost the
   * watch 16 steps and 11 values. The dictionary has to hold a step's settings and the value together.
   */
  test('writes each step and each value once, and counts every pairing as a screen', () => {
    const file = { walk: 'previews', walks: { previews: { each: { APPEARANCE_SCENE: [0, 1, 2] }, steps: [{ settings: { APPEARANCE_THEME: 0 } }, { settings: { APPEARANCE_THEME: 1 } }] } } };

    const result = renderDevHeader(switches(file), SCENES);

    expect(result).toContain('#define DEV_CONFIG_WALK_COUNT 6\n');
    expect(result).toContain('#define DEV_CONFIG_EACH_COUNT 3\nstatic const DevSetting s_dev_each[] = {\n    { &MESSAGE_KEY_APPEARANCE_SCENE, DEV_VALUE_NUMBER, 0, NULL },\n    { &MESSAGE_KEY_APPEARANCE_SCENE, DEV_VALUE_NUMBER, 1, NULL },\n    { &MESSAGE_KEY_APPEARANCE_SCENE, DEV_VALUE_NUMBER, 2, NULL },\n};');
    expect(result).toContain('#define DEV_CONFIG_DICT_SIZE 23\n');
  });
});

describe('appliedSettings', () => {
  /** A value each steps through goes through the catalogue like any setting, so the page check has to see it. */
  test('hands each value each steps through to the settings page check', () => {
    const file = { walk: 'previews', walks: { previews: { each: { APPEARANCE_SCENE: [0, 11] }, steps: [{ layout: 'a' }] } } };

    const result = appliedSettings(switches(file));

    expect(result.slice(-2)).toEqual([
      { where: 'walks.previews.each', settings: { APPEARANCE_SCENE: 0 } },
      { where: 'walks.previews.each', settings: { APPEARANCE_SCENE: 11 } },
    ]);
  });
});

describe('completeSteps', () => {
  /** A step that only set its own settings left the last step's behind, so the walk never came back to its first screen. */
  test('gives every step every setting the walk touches, from the launch settings where it sets none', () => {
    const steps = [
      { settings: { LAYOUT_NIGHT_START: 42, LAYOUT_NIGHT_MODE: 2 }, layout: 'day' },
      { settings: { LAYOUT_NIGHT_START: 41, APPEARANCE_THEME: 3 }, layout: null },
    ];

    const result = completeSteps(steps, { APPEARANCE_THEME: 1 }, 'gridlock', 'night');

    expect(result).toEqual([
      { settings: { LAYOUT_NIGHT_START: 42, LAYOUT_NIGHT_MODE: 2, APPEARANCE_THEME: 1 }, layout: 'day' },
      { settings: { LAYOUT_NIGHT_START: 41, LAYOUT_NIGHT_MODE: 2, APPEARANCE_THEME: 3 }, layout: 'day' },
    ]);
  });

  /** The watch's own saved value is not known to the build, so a key set only by a later step has nothing to go back to. */
  test('refuses a key only a later step sets', () => {
    const steps = [{ settings: {}, layout: 'a' }, { settings: { APPEARANCE_THEME: 3 }, layout: 'b' }];

    const call = () => completeSteps(steps, {}, 'gridlock', 'presets');

    expect(call).toThrow("walks gridlock's presets through APPEARANCE_THEME, which neither its settings nor the walk's first step sets");
  });

  /** A layout only later steps set would stay on screen when the walk comes back round to the first. */
  test('refuses a first step with no layout when a later one has one', () => {
    const steps = [{ settings: { APPEARANCE_THEME: 1 }, layout: null }, { settings: {}, layout: 'b' }];

    const call = () => completeSteps(steps, {}, 'gridlock', 'presets');

    expect(call).toThrow('but its first step has none');
  });
});

describe('writeDevHeader', () => {
  /** The release build leaves dev mode off, and a header an earlier dev build left would sit there unread but stale. */
  test('takes the header away for a build without --dev', () => {
    const sandbox = tempDir('dev-header-');

    writeDevHeader(sandbox, '#pragma once\n');

    writeDevHeader(sandbox, null);

    expect(fs.existsSync(path.join(sandbox, DEV_HEADER))).toBe(false);
  });
});
