/** What a face hands the shared library sheet and pill. */

import type { Section } from '../rows/page';
import type { LibraryEntry, Noun, Role, Roles } from './role-library';

/** One choice Replace With offers. */
export interface Starter {
  id: string;
  name: string;
}

/** The library as the sheet draws it, and what each of its controls does. */
export interface LibraryView extends Roles {
  /** What the face calls an entry, such as { one: 'Setup', many: 'Setups' }. */
  noun: Noun;
  /** One line for each entry: its name, or empty for one still called by its number, and whether it holds anything. */
  entries: LibraryEntry[];
  /** The entry open in the builder. */
  open: number;
  /** The open entry's name as the wearer typed it, which the Name box shows. */
  name: string;
  /**
   * What the Name box shows while the open entry has no name, such as a name the face makes up for it. Left
   * out, it reads as the noun and the entry's number, as Setup 2.
   */
  placeholder?: string;
  nameMax: number;
  /** The page's own rows that sit under Use For, such as the night schedule. */
  rows?: Section;
  /** What Replace With offers under Start Fresh, after a copy of another entry. */
  starters: Starter[];
  /** The name of the entry Replace With offers to copy, or null for none. */
  copyName: string | null;
  /**
   * Set for a face whose empty entry holds nothing to name or wear, and whose watch cannot wear an empty Day
   * entry. The sheet then holds back Name and Use For on an empty entry, and Clear on the Day entry, each
   * with a line saying why. Left out, an empty entry can still be named and given jobs.
   */
  emptyHoldsNothing?: boolean;
  close(): void;
  /** Opens an entry in the builder, with the sheet left up. */
  openEntry(index: number): void;
  rename(name: string): void;
  /** Gives a job to an entry, or ROLE_NONE for none. */
  setRole(role: Role, index: number): void;
  start(starter: string): void;
  copy(): void;
  clear(): void;
  /** Opens the open entry's export, in the sheet's place. */
  exportEntry(): void;
  /** Opens a paste for the open entry, in the sheet's place. */
  importEntry(): void;
}
