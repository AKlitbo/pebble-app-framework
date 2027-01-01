/**
 * Specs for the night schedule rows.
 *
 * The rows save numbers the watch reads as a `NightSchedMode` and two half-hour steps, so a value moved by one
 * swaps the night look at the wrong time or never. Which rows show matters too: the clocks mean nothing while
 * Never is picked, and a face that turns night off elsewhere needs every row to wait on that.
 */

import { describe, expect, test } from 'vitest';
import { HALF_HOURS, nightScheduleRows } from './night-schedule-rows';
import type { NightScheduleSetup } from './night-schedule-rows';

/** A face's keys and words, with a Never choice. */
const SETUP: NightScheduleSetup = {
  keys: { mode: 'NIGHT_MODE', start: 'NIGHT_START', end: 'NIGHT_END' },
  labels: { mode: 'Swap Looks', start: 'Night Starts', end: 'Night Ends' },
  help: { mode: 'When the night look takes over.', start: 'When night starts.', end: 'When night ends.' },
  modes: { never: 'Never', sun: 'At Sunset & Sunrise', custom: 'At Custom Times' },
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

  /** The clocks set nothing while Never is picked, so showing them then asks a question that does nothing. */
  test('shows the clocks only off Never', () => {
    const [mode, start, end] = nightScheduleRows(SETUP);

    const result = [mode.visibleWhen, start.visibleWhen, end.visibleWhen];

    expect(result).toEqual([undefined, { key: 'NIGHT_MODE', in: [1, 2] }, { key: 'NIGHT_MODE', in: [1, 2] }]);
  });

  /** A face whose night look is off while no entry holds the job offers no Never, and every row waits on that job. */
  test('hangs every row on the face\'s own condition when it offers no Never', () => {
    const picked = { key: 'NIGHT_ENTRY', notIn: ['0'] };
    const rows = nightScheduleRows({ ...SETUP, modes: { sun: 'At Sunset & Sunrise', custom: 'At Custom Times' }, defaults: { mode: 1, start: 36, end: 12 }, visibleWhen: picked });

    const result = rows.map((row) => [row.messageKey, row.defaultValue, row.visibleWhen]);

    expect([rows[0].options?.length, result]).toEqual([
      2,
      [
        ['NIGHT_MODE', 1, picked],
        ['NIGHT_START', 36, picked],
        ['NIGHT_END', 12, picked],
      ],
    ]);
  });

  /** With Never and a condition of the face's own, a clock that dropped either would show when it does nothing. */
  test('holds the clocks to both conditions', () => {
    const picked = { key: 'NIGHT_ENTRY', notIn: ['0'] };
    const [, start] = nightScheduleRows({ ...SETUP, visibleWhen: picked });

    const result = start.visibleWhen;

    expect(result).toEqual([picked, { key: 'NIGHT_MODE', in: [1, 2] }]);
  });
});
