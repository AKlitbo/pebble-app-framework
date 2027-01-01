/**
 * Specs for the night schedule rows.
 *
 * The rows save numbers the watch reads as a `NightSchedMode` and two half-hour steps, so a value moved by one
 * swaps the night look at the wrong time or never. Which rows show matters too, since the clocks mean nothing
 * while Never is picked. The shared words name the face's looks by its noun, the way the rest of its page does.
 */

import { describe, expect, test } from 'vitest';
import { HALF_HOURS, nightScheduleRows } from './night-schedule-rows';
import type { NightScheduleSetup } from './night-schedule-rows';

/** A face's keys and defaults. */
const SETUP: NightScheduleSetup = {
  keys: { mode: 'NIGHT_MODE', start: 'NIGHT_START', end: 'NIGHT_END' },
  defaults: { mode: 0, start: 42, end: 14 },
};

describe('HALF_HOURS', () => {
  /** The watch multiplies the step by 30, so a label one step off shows a time the watch does not keep. */
  test('labels each step with the time the watch reads it as', () => {
    const result = [HALF_HOURS.length, HALF_HOURS[0], HALF_HOURS[19], HALF_HOURS[42], HALF_HOURS[47]];

    expect(result).toEqual([48, { label: '00:00', value: 0 }, { label: '09:30', value: 19 }, { label: '21:00', value: 42 }, { label: '23:30', value: 47 }]);
  });
});

describe('nightScheduleRows', () => {
  /** The mode's values are the watch's own, so Never has to save 0 and the custom times 2. */
  test('offers the modes with the numbers the watch reads', () => {
    const [mode] = nightScheduleRows(SETUP);

    const result = mode.options;

    expect(result).toEqual([
      { label: 'Never', value: 0 },
      { label: 'At Sunset & Sunrise', value: 1 },
      { label: 'At Custom Times', value: 2 },
    ]);
  });

  /** A night look that swapped in before the wearer said when would surprise them, so a face that gives no defaults starts on Never from 21:00 to 07:00. */
  test('starts on Never from 21:00 to 07:00 when the face gives no defaults', () => {
    const rows = nightScheduleRows({ keys: SETUP.keys });

    const result = rows.map((row) => row.defaultValue);

    expect(result).toEqual([0, 42, 14]);
  });

  /** The clocks set nothing while Never is picked, so showing them then asks a question that does nothing. */
  test('shows the clocks only off Never', () => {
    const [mode, start, end] = nightScheduleRows(SETUP);

    const result = [mode.visibleWhen, start.visibleWhen, end.visibleWhen];

    expect(result).toEqual([undefined, { key: 'NIGHT_MODE', in: [1, 2] }, { key: 'NIGHT_MODE', in: [1, 2] }]);
  });
});

describe('nightScheduleRows words', () => {
  /** Each face worded the row its own way, so the same switch read as Night Comes on one face and Swap Day & Night on another. */
  test("words the rows with the face's noun", () => {
    const rows = nightScheduleRows({ ...SETUP, noun: { one: 'Setup', many: 'Setups' } });

    const result = rows.map((row) => [row.label, row.description]);

    expect([rows[0].options?.[0], result]).toEqual([
      { label: 'Never', value: 0 },
      [
        ['Swap Day & Night Setups', 'Switches between your Day and Night setups on its own. At Sunset & Sunrise uses your weather source, and the Night Starts and Night Ends times until it has them.'],
        ['Night Starts', 'When to switch to the Night setup. At Sunset & Sunrise uses it too, until the watch has a sunset time.'],
        ['Night Ends', 'When to return to the Day setup. At Sunset & Sunrise uses it too, until the watch has a sunrise time.'],
      ],
    ]);
  });
});
