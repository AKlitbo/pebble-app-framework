/**
 * A library of saved setups, each a setup code and an optional name, and which rows the Day, Night, and Quiet
 * Time jobs name. What a setup holds and how its code is written belong to the face, which hands them in as
 * `SetupCodes`. Everything else, the saved shape, its repair on read, and the codes each job sends, is here.
 *
 * The library rides one message key as JSON. The watch never reads it, so the codes the Night and Quiet Time
 * jobs name also go out on keys of their own, which the watch does read.
 *
 * Version 1 holds the rows and the Night and Quiet Time rows. Version 2 is version 1 with the Day row added,
 * so a page that reads only version 1 still reads the rows and both jobs of a version 2 library, and drops the
 * Day row.
 */

import { ROLE_NONE, cleanName, clampIndex } from './role-library';

/** The version a library without a Day row is saved as. */
export const LIBRARY_VERSION = 1;

/** The version that names the Day row too. */
export const LIBRARY_VERSION_DAY = 2;

/**
 * The code a job with no setup sends. The watch keeps what it had when a key arrives empty, so an empty string
 * would leave the last setup on the watch, and a marker that never reads as a setup clears it. A setup code
 * starts with a digit, so a dash never reads as one, even for a face whose code is a single number.
 */
export const NO_SETUP = '-';

/** One saved row: its code, and the name the wearer gave it, or an empty name for one called by its look. */
export interface SetupEntry {
  name: string;
  code: string;
}

/** The library as it is saved: a row for each setup, empty rows as null, and the Night and Quiet Time rows. */
export interface SetupLibrary {
  v: number;
  setups: (SetupEntry | null)[];
  night: number;
  quiet: number;
}

/** What a face's setups are, as the library needs to know them. `L` is the look a setup holds. */
export interface SetupCodes<L> {
  /** How many rows the library keeps. */
  count: number;
  /** The longest name a wearer can give a setup. */
  nameMax: number;
  /** Reads a code into its look, or null for a code that does not read. */
  decode(code: string): L | null;
  /** Writes a look as its code. */
  encode(look: L): string;
}

/** One setup as a face's part holds it: the name the wearer gave it, or empty, and its look. */
export interface SavedSetup<L> {
  name: string;
  look: L;
}

/** The fields of a face's part the library reads: its setups, empty ones as null, and the three jobs. */
export interface SetupJobs<L> {
  setups: readonly (SavedSetup<L> | null)[];
  day: number;
  night: number;
  quiet: number;
}

/**
 * A library with every row empty and no job named.
 *
 * @param count How many rows it keeps.
 * @return The library.
 */
export function emptyLibrary(count: number): SetupLibrary {
  const setups: (SetupEntry | null)[] = [];

  while (setups.length < count) {
    setups.push(null);
  }

  return { v: LIBRARY_VERSION, setups, night: ROLE_NONE, quiet: ROLE_NONE };
}

/**
 * A job's row, kept only when it is a row number that holds a setup.
 *
 * @param value The saved row, as a number or its text.
 * @param setups The library's rows.
 * @return The row, or ROLE_NONE.
 */
export function setupRow(value: unknown, setups: readonly (unknown | null)[]): number {
  const row = clampIndex(value, ROLE_NONE, setups.length);

  return row !== ROLE_NONE && setups[row] ? row : ROLE_NONE;
}

/** The saved text as an object, or an empty one when it is missing or does not parse. */
function parsed(raw: string | null | undefined): Record<string, unknown> {
  let value: unknown;

  try {
    value = JSON.parse(raw || '');
  } catch (error) {
    value = null;
  }

  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

/**
 * Reads the library back from its saved text, repairing anything wrong.
 *
 * A first run, a value never saved, and a damaged one all land here, so this never throws. A row whose code
 * does not read is emptied, a name is cut to its limit, and a job naming an empty row goes back to none. A
 * library from a later version is read the same way, keeping what it understands.
 *
 * @param raw The saved text.
 * @param codes The face's setups.
 * @return The library, always with `codes.count` rows.
 */
function readLibrary<L>(raw: string | null | undefined, codes: SetupCodes<L>): SetupLibrary {
  const saved = parsed(raw);
  const library = emptyLibrary(codes.count);
  const rows: unknown[] = Array.isArray(saved.setups) ? saved.setups : [];

  for (let row = 0; row < codes.count; row++) {
    const entry = rows[row] as Partial<Record<keyof SetupEntry, unknown>> | null | undefined;

    if (entry && typeof entry === 'object' && typeof entry.code === 'string' && codes.decode(entry.code) !== null) {
      library.setups[row] = { name: typeof entry.name === 'string' ? cleanName(entry.name, codes.nameMax) : '', code: entry.code };
    }
  }

  library.night = setupRow(saved.night, library.setups);
  library.quiet = setupRow(saved.quiet, library.setups);
  return library;
}

/**
 * The Day row a version 2 library names.
 *
 * A version 1 library has none. So does a version 2 one that a version 1 page read and wrote back, since it
 * keeps only what version 1 holds, and one whose Day row is empty or out of range.
 *
 * @param raw The saved text.
 * @param library The library as `readLibrary` read it from the same text.
 * @return The Day row, or ROLE_NONE when the text names no row that holds a setup.
 */
function readDay(raw: string | null | undefined, library: SetupLibrary): number {
  const saved = parsed(raw);

  return saved.v === LIBRARY_VERSION_DAY ? setupRow(saved.day, library.setups) : ROLE_NONE;
}

/**
 * The library as version 2 saves it, with the Day row after the rows and version 1's fields under their own
 * names.
 *
 * @param library The library.
 * @param day The Day row.
 * @return Its JSON.
 */
export function writeLibraryWithDay(library: SetupLibrary, day: number): string {
  return JSON.stringify({ v: LIBRARY_VERSION_DAY, setups: library.setups, day, night: library.night, quiet: library.quiet });
}

/**
 * Brings back rows for the setups the watch still wears when the library itself was lost.
 *
 * The library lives only in the phone's saved settings. A phone that loses them gets the Night and Quiet Time
 * codes back from the watch, but an empty library. Saving that would send the marker for none and clear both
 * from the watch, so an empty library with either code on its key first gets a row for each, named again. A
 * library with any row in it is left alone.
 *
 * @param library The library as read.
 * @param night The Night job's code as the watch holds it.
 * @param quiet The Quiet Time job's code.
 * @param codes The face's setups.
 * @return The library, with the rows brought back when it was empty.
 */
function rebuildFromCodes<L>(library: SetupLibrary, night: string, quiet: string, codes: SetupCodes<L>): SetupLibrary {
  const empty = library.setups.every((entry) => !entry);

  if (!empty) {
    return library;
  }

  const rebuilt = emptyLibrary(codes.count);
  let next = 0;

  if (codes.decode(night) !== null) {
    rebuilt.setups[next] = { name: '', code: night };
    rebuilt.night = next;
    next++;
  }

  if (codes.decode(quiet) !== null) {
    // the same look for both jobs keeps one row rather than two copies of it
    if (rebuilt.night !== ROLE_NONE && quiet === night) {
      rebuilt.quiet = rebuilt.night;
    } else {
      rebuilt.setups[next] = { name: '', code: quiet };
      rebuilt.quiet = next;
    }
  }

  return rebuilt;
}

/**
 * The library's rows as a face's part holds them, each code read into its look.
 *
 * @param library The library, as `readLibrary` left it.
 * @param codes The face's setups.
 * @return One setup a row, null for an empty one.
 */
function setupsOf<L>(library: SetupLibrary, codes: SetupCodes<L>): (SavedSetup<L> | null)[] {
  return library.setups.map((entry) => {
    const look = entry ? codes.decode(entry.code) : null;

    return entry && look !== null ? { name: entry.name, look } : null;
  });
}

/** A face's setups and jobs as `readSetups` reads them from the saved library. */
export interface ReadSetups<L> {
  /** One setup a row, null for an empty one. */
  setups: (SavedSetup<L> | null)[];
  /** The Day row a version 2 library names, or ROLE_NONE. A library brought back from the codes names none. */
  day: number;
  night: number;
  quiet: number;
}

/**
 * Reads a face's setups and the rows its jobs name from the saved library, repairing anything wrong, and brings
 * back a row for each job's code the watch still wears when the library itself was lost.
 *
 * A first run, a value never saved, and a damaged one all land here, so this never throws. A row whose code does
 * not read is emptied, a name is cut to its limit, and a job naming an empty row goes back to none. A library from
 * a later version is read the same way, keeping what it understands. The Day row is the one a version 2 library
 * names. A version 1 library names none, and neither does a version 2 one a version 1 page wrote back.
 *
 * @param raw The saved text.
 * @param night The Night job's code as the watch holds it.
 * @param quiet The Quiet Time job's code.
 * @param codes The face's setups.
 * @return The setups, always `codes.count` of them, and the rows the jobs name.
 */
export function readSetups<L>(raw: string | null | undefined, night: string, quiet: string, codes: SetupCodes<L>): ReadSetups<L> {
  const read = readLibrary(raw, codes);
  const library = rebuildFromCodes(read, night, quiet, codes);

  return { setups: setupsOf(library, codes), day: readDay(raw, read), night: library.night, quiet: library.quiet };
}

/**
 * The code the watch wears for a job, from a face's part: the setup the job names, or the marker for none.
 *
 * @param part The face's setups and jobs.
 * @param index The job's setup, or ROLE_NONE.
 * @param codes The face's setups.
 * @return The code, or NO_SETUP.
 */
export function jobCode<L>(part: SetupJobs<L>, index: number, codes: SetupCodes<L>): string {
  const setup = index >= 0 && index < part.setups.length ? part.setups[index] : null;

  return setup ? codes.encode(setup.look) : NO_SETUP;
}

/**
 * A face's part as the library's version 2 text, with the Day row named.
 *
 * @param part The face's setups and jobs.
 * @param codes The face's setups.
 * @return Its JSON.
 */
export function libraryText<L>(part: SetupJobs<L>, codes: SetupCodes<L>): string {
  const library = emptyLibrary(codes.count);

  library.setups = part.setups.map((setup): SetupEntry | null => (setup ? { name: setup.name, code: codes.encode(setup.look) } : null));
  library.night = part.night;
  library.quiet = part.quiet;
  return writeLibraryWithDay(library, part.day);
}

/** A face's setups and jobs with the Day setup found, and the setup the day look had to go over. */
export interface DaySetups<L> extends ReadSetups<L> {
  /** The setup the day look was written over because every setup was full, or ROLE_NONE. */
  replaced: number;
}

/**
 * The setup the day look goes into when no setup holds it: the first empty one, or else the last one with no
 * other job. A library always has a setup with no job when it keeps more than its two other jobs, so the last
 * setup is only the answer when every setup holds one.
 */
function roomFor<L>(setups: readonly (SavedSetup<L> | null)[], night: number, quiet: number): { index: number; over: boolean } {
  const empty = setups.indexOf(null);

  if (empty >= 0) {
    return { index: empty, over: false };
  }

  for (let index = setups.length - 1; index >= 0; index--) {
    if (index !== night && index !== quiet) {
      return { index, over: true };
    }
  }

  return { index: setups.length - 1, over: true };
}

/**
 * Finds the Day setup for the look the watch wears by day, which the face reads from its ordinary keys. Those keys
 * are what the watch is wearing, so they always win: the Day setup is the one holding that look, whatever the
 * library says.
 *
 * The Day row the library names keeps the job while it holds the look, and otherwise the first setup that holds it
 * takes it, so a setup can hold Day and Night at once. A named Day row that went out of step with the keys, as
 * after a backup that brought only some of them, takes their look in its own place when it does no other job. With
 * none of those, the look goes into the first empty setup, which is the first setup for a wearer coming from a page
 * with no library. Only with every setup full does it go over the last one with no job, so a saved look is the one
 * thing that can be lost and the watch's day look never is.
 *
 * @param read The setups and jobs as `readSetups` read them. It is not changed.
 * @param look The look the watch wears by day.
 * @param sameLook Whether two looks draw the same, such as a mirror saved as a switch against one saved in the pick.
 * @return The setups with the Day setup named, and which setup the look went over.
 */
export function placeDayLook<L>(read: ReadSetups<L>, look: L, sameLook: (one: L, other: L) => boolean): DaySetups<L> {
  const setups = read.setups.slice();
  const holdsDay = (index: number): boolean => {
    const setup = index === ROLE_NONE ? null : setups[index];

    return Boolean(setup && sameLook(setup.look, look));
  };
  let day = holdsDay(read.day) ? read.day : setups.findIndex((_setup, index) => holdsDay(index));
  let replaced = ROLE_NONE;

  if (day === ROLE_NONE && read.day !== ROLE_NONE && read.day !== read.night && read.day !== read.quiet) {
    const kept = setups[read.day];

    setups[read.day] = { name: kept ? kept.name : '', look };
    day = read.day;
  }

  if (day === ROLE_NONE) {
    const room = roomFor(setups, read.night, read.quiet);

    setups[room.index] = { name: '', look };
    day = room.index;
    replaced = room.over ? room.index : ROLE_NONE;
  }

  return { setups, day, night: read.night, quiet: read.quiet, replaced };
}
