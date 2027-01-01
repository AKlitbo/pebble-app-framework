/**
 * Specs for the library of saved setups, over a made up face whose look is a colour and a shape.
 *
 * The library is the only copy of a wearer's saved setups, and the Night and Quiet Time codes the watch wears
 * come out of it. What is worth pinning is that a damaged or missing library never throws or keeps a job
 * naming nothing, that a job with no setup sends the marker for none, that a library lost on the phone comes
 * back from the codes the watch still holds rather than clearing them, and that version 2 adds the Day row
 * without a version 1 page losing the rows or the jobs. Finding the Day setup has to keep the look the watch
 * wears by day whatever the library says, and lose at most one saved look doing it.
 */

import { describe, expect, test } from 'vitest';
import { ROLE_NONE } from './role-library';
import type { ReadSetups, SetupCodes, SetupJobs } from './setup-library';
import { NO_SETUP, jobCode, libraryText, placeDayLook, readSetups, writeLibraryWithDay } from './setup-library';

/** The made up face's look. */
interface Look {
  colour: number;
  shape: number;
}

/** The made up face's codes: a colour under 4 and a shape under 3, as "2,1". */
const CODES: SetupCodes<Look> = {
  count: 5,
  nameMax: 12,
  decode(code) {
    const parts = code.split(',');
    const colour = Number(parts[0]);
    const shape = Number(parts[1]);

    if (parts.length !== 2 || !Number.isInteger(colour) || !Number.isInteger(shape) || colour < 0 || colour >= 4 || shape < 0 || shape >= 3) {
      return null;
    }

    return { colour, shape };
  },
  encode: (look) => look.colour + ',' + look.shape,
};

// a red circle and a blue square
const RED = '1,0';
const BLUE = '2,2';

/** A made up face whose whole look is one theme under 5, so its code is a single number such as "3". */
const THEMES: SetupCodes<number> = {
  count: 5,
  nameMax: 12,
  decode: (code) => (/^[0-4]$/.test(code) ? Number(code) : null),
  encode: (theme) => String(theme),
};

/** Reads a saved library with no job codes on the watch, as a page that kept its library does. */
function read(raw: string, codes: SetupCodes<Look> = CODES) {
  return readSetups(raw, NO_SETUP, NO_SETUP, codes);
}

describe('readSetups', () => {
  /** A first run has no saved library, and the page still needs a row for each setup to draw. */
  test('reads nothing saved as empty rows with no jobs', () => {
    const result = read('');

    expect(result).toEqual({ setups: [null, null, null, null, null], day: ROLE_NONE, night: ROLE_NONE, quiet: ROLE_NONE });
  });

  /** A damaged value must not stop the settings page building. */
  test('reads text that is not JSON as an empty library', () => {
    const result = read('{"setups": [');

    expect(result.setups.length).toBe(5);
  });

  /** A setups value that is not a list is dropped rather than read as rows. */
  test('reads a setups value that is not a list as empty rows', () => {
    const result = read('{"setups": "1,0", "night": 0}');

    expect([result.setups[0], result.night]).toEqual([null, ROLE_NONE]);
  });

  /** A Night job naming an empty row would send nothing while the page said otherwise. */
  test('takes a job off a row that holds no setup', () => {
    const result = read(JSON.stringify({ v: 1, setups: [null, { name: '', code: RED }], night: 0, quiet: 1 }));

    expect([result.night, result.quiet]).toEqual([ROLE_NONE, 1]);
  });

  /** A job saved as text still names its row, as an older page could leave it. */
  test('reads a job saved as text', () => {
    const result = read(JSON.stringify({ v: 1, setups: [{ name: '', code: RED }, { name: '', code: BLUE }], night: '1' }));

    expect(result.night).toBe(1);
  });

  /** A row whose code does not read would load half a look, so it is emptied. */
  test('empties a row whose code does not read', () => {
    const result = read(JSON.stringify({ v: 1, setups: [{ name: 'Broken', code: '7,0' }, { name: '', code: BLUE }] }));

    expect(result.setups[0]).toBeNull();
  });

  /** A row holding numbers where text belongs must not throw while the page builds. */
  test('empties a row whose code is not text, and drops a name that is not text', () => {
    const result = read(JSON.stringify({ v: 1, setups: [{ name: 'Day', code: 21 }, { name: 7, code: RED }] }));

    expect([result.setups[0], result.setups[1]]).toEqual([null, { name: '', look: { colour: 1, shape: 0 } }]);
  });

  /** A name past the limit would overflow the watch's inbox on the next save. */
  test("cuts a name to the face's limit", () => {
    const result = read(JSON.stringify({ v: 1, setups: [{ name: '  Evening walk home  ', code: RED }] }));

    expect(result.setups[0]).toEqual({ name: 'Evening walk', look: { colour: 1, shape: 0 } });
  });

  /** A library saved by a later version still gives back the rows this one understands. */
  test('reads a later version for the rows it understands', () => {
    const result = read(JSON.stringify({ v: 9, setups: [{ name: 'Night', code: RED, extra: true }], night: 0 }));

    expect([result.setups[0], result.night]).toEqual([{ name: 'Night', look: { colour: 1, shape: 0 } }, 0]);
  });

  /** A row whose look did not read would reach the page as a setup with nothing in it. */
  test('reads each row into its look and leaves empty rows empty', () => {
    const result = read(JSON.stringify({ v: 1, setups: [{ name: 'Walk', code: RED }, null, { name: '', code: BLUE }] }));

    expect(result.setups).toEqual([{ name: 'Walk', look: { colour: 1, shape: 0 } }, null, { name: '', look: { colour: 2, shape: 2 } }, null, null]);
  });
});

describe('a library lost on the phone', () => {
  /**
   * The phone lost its saved settings, so the library is empty, but the watch sent its Night and Quiet Time
   * codes back. Saving the empty library would clear both from the watch.
   */
  test('brings back a row for each code the watch still wears', () => {
    const result = readSetups('', RED, BLUE, CODES);

    expect(result).toEqual({ setups: [{ name: '', look: { colour: 1, shape: 0 } }, { name: '', look: { colour: 2, shape: 2 } }, null, null, null], day: ROLE_NONE, night: 0, quiet: 1 });
  });

  /** Quiet Time alone comes back in the first row, with Night left on none. */
  test('brings back Quiet Time alone into the first row', () => {
    const result = readSetups('', NO_SETUP, BLUE, CODES);

    expect([result.setups[0], result.night, result.quiet]).toEqual([{ name: '', look: { colour: 2, shape: 2 } }, ROLE_NONE, 0]);
  });

  /** The same look for both jobs comes back as one row, not two copies of it. */
  test('keeps one row when both jobs wear the same look', () => {
    const result = readSetups('', RED, RED, CODES);

    expect([result.setups[1], result.night, result.quiet]).toEqual([null, 0, 0]);
  });

  /** A library with a row in it is the wearer's own, so the codes never change it. */
  test('leaves a library with any row alone', () => {
    const raw = JSON.stringify({ v: 1, setups: [null, null, { name: 'Day', code: BLUE }] });

    const result = readSetups(raw, RED, NO_SETUP, CODES);

    expect(result).toEqual(read(raw));
  });

  /** A fresh install sends the marker for none for both, which brings back nothing. */
  test('brings back nothing from the no setup marker', () => {
    const result = readSetups('', NO_SETUP, NO_SETUP, CODES);

    expect(result.setups).toEqual([null, null, null, null, null]);
  });

  /**
   * A face whose code is one number reads any digit as a theme. A marker made of a digit would bring a fresh
   * install back with a Night and a Quiet Time setup the wearer never made, and the watch would wear it after dark.
   */
  test('brings back nothing from the no setup marker for a code of one number', () => {
    const result = readSetups('', NO_SETUP, NO_SETUP, THEMES);

    expect(result.setups).toEqual([null, null, null, null, null]);
  });
});

describe('the Day row', () => {
  /** A version 1 library has no Day row, and reading one in would give Day to a row that never had it. */
  test('reads no Day row from a version 1 library', () => {
    const result = read(JSON.stringify({ v: 1, setups: [{ name: '', code: BLUE }, null, null, null, null], day: 0, night: -1, quiet: -1 })).day;

    expect(result).toBe(ROLE_NONE);
  });

  /** A version 2 library names its Day row, which keeps the job while it still matches the watch. */
  test('reads the Day row a version 2 library names', () => {
    const result = read(JSON.stringify({ v: 2, setups: [{ name: '', code: BLUE }, { name: '', code: RED }, null, null, null], day: 1, night: -1, quiet: -1 })).day;

    expect(result).toBe(1);
  });

  /** A Day row that is empty or past the rows names no look, so the face has to find Day again. */
  test.each([[3], [9], ['1x']])('reads a Day row of %j that holds no setup as none', (day) => {
    const result = read(JSON.stringify({ v: 2, setups: [{ name: '', code: BLUE }, null, null, null, null], day, night: -1, quiet: -1 })).day;

    expect(result).toBe(ROLE_NONE);
  });
});

describe('writeLibraryWithDay', () => {
  /** A version 1 page reads the rows and both jobs of what this writes, so version 1's fields keep their names. */
  test("writes version 2 with the Day row beside version 1's fields", () => {
    const library = { v: 1, setups: [{ name: 'Walk', code: RED }, null, null, null, null], night: 0, quiet: -1 };

    const result = writeLibraryWithDay(library, 0);

    expect(result).toBe('{"v":2,"setups":[{"name":"Walk","code":"1,0"},null,null,null,null],"day":0,"night":0,"quiet":-1}');
  });

  /** After a downgrade a version 1 page reads a version 2 library as it always did, rows and jobs intact. */
  test('reads back with its rows and jobs, as a version 1 page does', () => {
    const library = { v: 1, setups: [{ name: 'Walk', code: RED }, { name: '', code: BLUE }, null, null, null], night: 1, quiet: 0 };

    const result = read(writeLibraryWithDay(library, 0));

    expect(result).toEqual({ ...read(JSON.stringify(library)), day: 0 });
  });
});

describe('a face\'s part', () => {
  /** The part a page opens with: a named red circle by day, a blue square at night, the rest empty. */
  const PART: SetupJobs<Look> = {
    setups: [{ name: 'Walk', look: { colour: 1, shape: 0 } }, { name: '', look: { colour: 2, shape: 2 } }, null, null, null],
    day: 0,
    night: 1,
    quiet: ROLE_NONE,
  };

  /** The Night key is what the watch wears after dark, so it has to be the code of the setup Night names. */
  test('gives the code a job wears, and the marker for a job with none', () => {
    const result = [jobCode(PART, PART.night, CODES), jobCode(PART, PART.quiet, CODES)];

    expect(result).toEqual([BLUE, '-']);
  });

  /** A save that changed the text by itself would send the watch a change the wearer never made. */
  test('writes the part as version 2 and reads it back the same', () => {
    const text = libraryText(PART, CODES);

    const result = [text, read(text)];

    expect(result).toEqual(['{"v":2,"setups":[{"name":"Walk","code":"1,0"},{"name":"","code":"2,2"},null,null,null],"day":0,"night":1,"quiet":-1}', { setups: PART.setups, day: 0, night: 1, quiet: ROLE_NONE }]);
  });
});

describe('placeDayLook', () => {
  const red: Look = { colour: 1, shape: 0 };
  const blue: Look = { colour: 2, shape: 2 };
  const green: Look = { colour: 3, shape: 1 };
  const same = (one: Look, other: Look) => one.colour === other.colour && one.shape === other.shape;

  /** Setups read back with the jobs given, the rows as looks or null for an empty one. */
  function setups(looks: (Look | null)[], jobs: Partial<Pick<ReadSetups<Look>, 'day' | 'night' | 'quiet'>> = {}): ReadSetups<Look> {
    return { setups: looks.map((look) => (look ? { name: '', look } : null)), day: ROLE_NONE, night: ROLE_NONE, quiet: ROLE_NONE, ...jobs };
  }

  /** Two setups can hold the same look, and the one the library names keeps Day rather than the first that matches. */
  test('keeps the Day row the library names while it holds the look', () => {
    const result = placeDayLook(setups([red, red, null, null, null], { day: 1 }), red, same);

    expect([result.day, result.replaced]).toEqual([1, ROLE_NONE]);
  });

  /** A backup that brought only some of the ordinary keys leaves the Day row out of step, and it takes their look in its own place. */
  test('writes the look over a Day row that went out of step and does no other job', () => {
    const result = placeDayLook(setups([blue, null, null, null, null], { day: 0 }), red, same);

    expect([result.day, result.setups[0]?.look, result.setups[1]]).toEqual([0, red, null]);
  });

  /** An out of step Day row that is also Night keeps the Night look, so the day look goes into a row of its own. */
  test('puts the look in the first empty setup when the Day row also does Night', () => {
    const result = placeDayLook(setups([blue, null, null, null, null], { day: 0, night: 0 }), red, same);

    expect([result.day, result.setups[0]?.look, result.setups[1]?.look]).toEqual([1, blue, red]);
  });

  /** With every setup full the watch's day look still wins, going over the last setup that does no other job. */
  test('goes over the last setup with no job when every setup is full', () => {
    const result = placeDayLook(setups([blue, blue, blue, blue, green], { night: 4 }), red, same);

    expect([result.day, result.replaced, result.setups[3]?.look, result.setups[4]?.look]).toEqual([3, 3, red, green]);
  });
});
