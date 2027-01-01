/**
 * The words the library sheet and a face's library changes share, keyed by what the face calls an entry, so
 * every face's sheet and toasts read alike.
 */

import type { Noun } from './role-library';

/**
 * Why the open entry's name and jobs wait, for a face whose empty entry holds nothing to name or wear.
 *
 * @param noun What the face calls an entry.
 * @return The line.
 */
export function fillFirst(noun: Noun): string {
  return 'This ' + noun.one.toLowerCase() + ' is empty. Pick what to start it from under Replace With first.';
}

/**
 * Why Clear waits on the entry doing the Day job, for a face whose watch cannot wear an empty Day entry.
 *
 * @param noun What the face calls an entry.
 * @return The line.
 */
export function dayNotCleared(noun: Noun): string {
  const one = noun.one.toLowerCase();

  return 'The watch always wears a Day ' + one + '. Give Day to another ' + one + ' before clearing this one.';
}

/**
 * Why the Day job cannot be switched off on the entry doing it.
 *
 * @param noun What the face calls an entry.
 * @return The line.
 */
export function dayStays(noun: Noun): string {
  const one = noun.one.toLowerCase();

  return 'The watch always has a Day ' + one + '. Give Day to another ' + one + ' to move it.';
}

/** The toast lines for a library's changes, so a face's toasts name what changed. */
export interface LibraryNotes {
  /** After a starter replaced the entry, naming the starter. */
  started(name: string): string;
  /** After a copy replaced the entry, naming the entry it came from. */
  copied(name: string): string;
  /** After a panel came off, naming it. */
  removed(name: string): string;
  /** After a panel took another's place, naming the one that came in. */
  swapped(name: string): string;
  /** After Clear emptied the entry. */
  cleared: string;
  /** After an import replaced the entry. */
  took: string;
}

/**
 * The toast lines for a library's changes, such as "Started from Weather" or "Cleared the layout".
 *
 * @param noun What the face calls an entry.
 * @return The lines.
 */
export function libraryNotes(noun: Noun): LibraryNotes {
  const one = noun.one.toLowerCase();

  return {
    started: (name) => 'Started from ' + name,
    copied: (name) => 'Copied from ' + name,
    removed: (name) => 'Removed ' + name,
    swapped: (name) => 'Swapped in ' + name,
    cleared: 'Cleared the ' + one,
    took: 'Took the ' + one,
  };
}

/**
 * What one entry's import and export sheets say, such as "Copy this code to keep the setup or share it." An
 * entry's code leaves its Plugin panels behind, so the export says so and names where they belong: this phone, or
 * this browser on the settings site.
 *
 * @param noun What the face calls an entry.
 * @param away Whether the page has no phone behind it.
 * @return The sheet's words.
 */
export function entryShareWords(noun: Noun, away: boolean): { name: string; out: string; in: string } {
  const one = noun.one.toLowerCase();

  return {
    name: noun.one,
    out: 'Copy this code to keep the ' + one + ' or share it. Plugin panels stay behind, since they belong to this ' + (away ? 'browser' : 'phone') + '.',
    in: 'Paste a ' + one + ' code to put it on the open ' + one + ' in place of what is there. Undo brings the old one back.',
  };
}

/**
 * The line under the top bar when a save left the face's looks out, around the reason, such as "Layouts not
 * saved." and "The watch keeps its last saved layouts until then."
 *
 * @param noun What the face calls a look.
 * @return The line's bold start, and what the watch does meanwhile.
 */
export function notSaved(noun: Noun): { lead: string; tail: string } {
  return { lead: noun.many + ' not saved.', tail: 'The watch keeps its last saved ' + noun.many.toLowerCase() + ' until then.' };
}

/**
 * The line saying why Export waits, or empty when it can go, such as "Export waits until your layouts can save."
 * ahead of the reason.
 *
 * A refused save leaves the face's own part out of what it writes, so a backup made then would carry none of it.
 *
 * @param noun What the face calls a look.
 * @param refused Why the save was refused, or null when it went in.
 * @return The line.
 */
export function exportWaits(noun: Noun, refused: string | null): string {
  return refused ? 'Export waits until your ' + noun.many.toLowerCase() + ' can save. ' + refused : '';
}
