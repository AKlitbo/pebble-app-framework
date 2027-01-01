/**
 * A named library with jobs: a count of entries, a name for each, and which entry does the Day, Night, and
 * Quiet Time jobs on the watch. Each face keeps its own saved format and what an entry holds, so everything
 * here works from the plain facts the sheet and the pill draw.
 */

/** A job an entry can do. Day always has one. The others can be left with none. */
export type Role = 'day' | 'night' | 'quiet';

/** What a job reads as when no entry does it. */
export const ROLE_NONE = -1;

/** Which entry does each job, ROLE_NONE for none. */
export interface Roles {
  day: number;
  night: number;
  quiet: number;
}

/** What a face calls an entry, such as { one: 'Layout', many: 'Layouts' }. */
export interface Noun {
  one: string;
  many: string;
}

/** One entry as the switcher reads it. */
export interface LibraryEntry {
  /** The name the wearer gave it, or empty for one still called by its number. */
  name: string;
  /**
   * Whether it has nothing in it yet, such as a layout with no panels on it. A name or a job it keeps does not
   * count, so a named layout emptied panel by panel is still empty here.
   */
  empty: boolean;
}

/** One job an entry can do, and whether the open entry does it. */
export interface Job {
  role: Role;
  label: string;
  on: boolean;
  /** Whether it cannot be switched off, for the day job, which always needs an entry. */
  locked: boolean;
}

/** One button in the switcher along the sheet's top. */
export interface SwitcherItem {
  index: number;
  /** The name the wearer gave it, or empty for one still called by its number. */
  name: string;
  /** The jobs it does, such as Day and Night, or Empty or Spare for an entry with no job and no name. */
  tags: string[];
  /** What a screen reader says, its number first since the button shows the number. */
  label: string;
  open: boolean;
}

/**
 * The short tags for the jobs an entry does, in the order the watch steps through them.
 *
 * @param roles Which entry does each job.
 * @param index The entry.
 * @return The tags, empty for a spare entry.
 */
export function roleTags(roles: Roles, index: number): string[] {
  const tags: string[] = [];

  if (roles.day === index) {
    tags.push('Day');
  }

  if (roles.night === index) {
    tags.push('Night');
  }

  if (roles.quiet === index) {
    tags.push('Quiet');
  }

  return tags;
}

/**
 * The jobs the sheet offers for an entry.
 *
 * @param roles Which entry does each job.
 * @param index The entry.
 * @return The jobs, Day first.
 */
export function jobsOf(roles: Roles, index: number): Job[] {
  return [
    { role: 'day', label: 'Day', on: roles.day === index, locked: roles.day === index },
    { role: 'night', label: 'Night', on: roles.night === index, locked: false },
    { role: 'quiet', label: 'Quiet Time', on: roles.quiet === index, locked: false },
  ];
}

/**
 * The switcher's buttons, one an entry with its number, the name the wearer gave it, and the jobs it does.
 *
 * @param roles Which entry does each job.
 * @param entries Each entry's name and whether it holds anything.
 * @param noun What the face calls an entry.
 * @param open The entry being edited.
 * @return One item an entry, in order.
 */
export function switcherOf(roles: Roles, entries: LibraryEntry[], noun: Noun, open: number): SwitcherItem[] {
  return entries.map((entry, index) => {
    const number = noun.one + ' ' + (index + 1);
    const tags = roleTags(roles, index);
    // an entry with no job and no name says whether it holds anything, so every button carries a word under
    // its number. a named one is told apart by its name
    const shown = tags.length > 0 || entry.name ? tags : [entry.empty ? 'Empty' : 'Spare'];
    const label = [number, entry.name, ...shown].filter(Boolean).join(', ');

    return { index, name: entry.name, tags: shown, label, open: index === open };
  });
}

/**
 * Whether an entry holds nothing at all: nothing in it, no name, and no job. Such an entry has nothing to name,
 * hand a job, or clear yet. An empty entry that keeps a name or a job still holds those, so the wearer can rename
 * it, take its job away, or clear it.
 *
 * @param roles Which entry does each job.
 * @param entries Each entry's name and whether it has anything in it.
 * @param index The entry.
 * @return True for an entry with nothing in it, no name, and no job.
 */
export function holdsNothing(roles: Roles, entries: LibraryEntry[], index: number): boolean {
  const entry = entries[index];

  return entry.empty && !entry.name && roleTags(roles, index).length === 0;
}

/**
 * The entry the Replace With card offers to copy from: the day entry, or the night entry while the day entry
 * is the one open. One holding nothing is left out, since copying it would only clear the entry.
 *
 * @param roles Which entry does each job.
 * @param entries Each entry's name and whether it holds anything.
 * @param open The entry being edited.
 * @return The entry to copy from, or null when there is none worth offering.
 */
export function copySource(roles: Roles, entries: LibraryEntry[], open: number): number | null {
  const source = roles.day === open ? roles.night : roles.day;

  return source !== ROLE_NONE && source !== open && !entries[source].empty ? source : null;
}

/**
 * A typed name as a library keeps it, with no space at either end and cut to the limit.
 *
 * @param name What the wearer typed.
 * @param most The longest a name can be.
 * @return The name to keep, empty for a blank one.
 */
export function cleanName(name: string, most: number): string {
  return name.trim().slice(0, most).trim();
}

/**
 * An index that is a real entry, or the fallback.
 *
 * A fraction names no entry, and looking one up reads nothing, so it falls back too. Text is read up to its
 * first character that is not a digit, so "1abc" reads as 1, a real entry.
 *
 * @param value The saved index, as a number or its text.
 * @param fallback What a missing, out of range, or fractional index reads as.
 * @param count How many entries the library holds.
 * @return The index.
 */
export function clampIndex(value: unknown, fallback: number, count: number): number {
  const index = typeof value === 'number' ? value : parseInt(String(value), 10);

  if (!Number.isInteger(index) || index < 0 || index >= count) {
    return fallback;
  }

  return index;
}

/**
 * The jobs as a saved library names them, repaired: Day falls back to the first entry, and a Night or Quiet
 * Time that names no real entry falls back to none.
 *
 * @param saved The saved jobs, any of them missing or out of range.
 * @param count How many entries the library holds.
 * @return The jobs.
 */
export function readRoles(saved: Partial<Record<Role, unknown>>, count: number): Roles {
  return { day: clampIndex(saved.day, 0, count), night: clampIndex(saved.night, ROLE_NONE, count), quiet: clampIndex(saved.quiet, ROLE_NONE, count) };
}
