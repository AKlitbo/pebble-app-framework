/**
 * Specs for the library with jobs that the library sheet and pill draw.
 *
 * The switcher's tags are how the wearer finds the night or the Quiet Time entry among numbered buttons, so a
 * tag on the wrong one sends them editing an entry the watch is not showing. Day cannot be switched off, which
 * keeps the watch from ever being left with no day look. The copy has to name an entry other than the open
 * one, and a saved library with a job pointing nowhere has to read back as one the watch can wear.
 */

import { describe, expect, test } from 'vitest';
import { ROLE_NONE, cleanName, copySource, jobsOf, readRoles, switcherOf } from './role-library';

const SETUP = { one: 'Setup', many: 'Setups' };

/** Five entries, each with its name and whether it holds anything. */
function entries(...held: boolean[]) {
  return held.map((holds) => ({ name: '', empty: !holds }));
}

describe('jobsOf', () => {
  /** Day switched off would leave the watch with no day look at all. */
  test('locks Day on the day entry only', () => {
    const roles = { day: 1, night: ROLE_NONE, quiet: ROLE_NONE };

    const result = [jobsOf(roles, 1)[0].locked, jobsOf(roles, 0)[0].locked];

    expect(result).toEqual([true, false]);
  });
});

describe('switcherOf', () => {
  /** An entry holding something with no job and no name is not empty, so calling it Empty would hide one the wearer built. */
  test('tags a jobless entry Empty or Spare by what it holds', () => {
    const roles = { day: 0, night: ROLE_NONE, quiet: ROLE_NONE };

    const result = switcherOf(roles, entries(true, true, false), SETUP, 0).map((item) => item.tags);

    expect(result).toEqual([['Day'], ['Spare'], ['Empty']]);
  });

  /** A screen reader hears the button's number first, so the face's noun has to lead the label. */
  test('reads out the noun and number, then the name and the jobs', () => {
    const roles = { day: 0, night: 1, quiet: ROLE_NONE };
    const list = [{ name: '', empty: false }, { name: 'Gym', empty: false }];

    const result = switcherOf(roles, list, SETUP, 0)[1].label;

    expect(result).toBe('Setup 2, Gym, Night');
  });
});

describe('copySource', () => {
  /** Copying the open entry onto itself would do nothing while it says it copied. */
  test('names the night entry while the day entry is open', () => {
    const roles = { day: 0, night: 2, quiet: ROLE_NONE };

    const result = copySource(roles, entries(true, false, true), 0);

    expect(result).toBe(2);
  });

  /** Copying an entry that holds nothing would only clear the open one. */
  test('offers nothing when the entry it would name holds nothing', () => {
    const roles = { day: 1, night: ROLE_NONE, quiet: ROLE_NONE };

    const result = copySource(roles, entries(true, false), 0);

    expect(result).toBeNull();
  });
});

describe('cleanName', () => {
  /** A space left at the end of a name cut to the limit would show on the watch as a name with a gap after it. */
  test('cuts to the limit and trims the ends', () => {
    const result = cleanName('  Gym Day  ', 4);

    expect(result).toBe('Gym');
  });
});

describe('readRoles', () => {
  /** A job naming an entry that is not there would tell the watch to wear a look nobody can see or edit. */
  test('repairs a job that points past the library', () => {
    const result = readRoles({ day: 9, night: '2', quiet: 'none' }, 5);

    expect(result).toEqual({ day: 0, night: 2, quiet: ROLE_NONE });
  });
});
