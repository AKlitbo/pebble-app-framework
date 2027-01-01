/**
 * Saved setups for a face that keeps each look as a setup code under a name: the changes the Setups sheet
 * makes, the sheet's view over the library sheet, the pill's words, and a setup's sharing as its code.
 *
 * The face hands in its `SetupRules`, which say what a setup's look is and how its code reads and writes. It
 * keeps `SetupChange` among its own changes and sends each one to `applySetupChange`, so a setup change and
 * a change to the look inside it share one undo list. Everything here is plain, so a spec drives it with no
 * page. setup-sheets.tsx reads the store and hands it over.
 */

import type { Section } from '../rows/page';
import { ROW_TYPES } from '../rows/page';
import type { ShellAction } from '../store/shell';
import type { FaceOutcome } from '../types';
import { libraryNotes } from './library-words';
import type { OpenAction } from './open-setup';
import { ROLE_NONE, cleanName, copySource, roleTags } from './role-library';
import type { LibraryEntry, Noun, Role } from './role-library';
import type { SavedSetup, SetupCodes } from './setup-library';
import type { LibraryView, Starter } from './types';

/** What a library of setups calls an entry. */
export const SETUP_NOUN: Noun = { one: 'Setup', many: 'Setups' };

/** The sheet the Setups pill opens. */
export const SETUPS_SHEET = 'setups';

/** The sheet a setup's import opens in, in the Setups sheet's place. */
export const SETUP_IMPORT_SHEET = 'setup-import';

/** The sheet a setup's export opens in, in the Setups sheet's place. */
export const SETUP_EXPORT_SHEET = 'setup-export';

/**
 * The id readPage makes from a Saved Setups heading, the section whose rows, such as the night schedule, the
 * Setups sheet draws under Use For.
 */
export const SETUPS_SECTION = 'saved-setups';

/** One change the Setups sheet makes. Each names the setup it changes, which is the one open. */
export type SetupChange =
  | { type: 'rename'; setup: number; name: string }
  /** Gives a job to a setup, or ROLE_NONE to take Night or Quiet Time off every setup. */
  | { type: 'role'; role: Role; setup: number }
  /** Replaces a setup with one of the face's starters. */
  | { type: 'start'; setup: number; starter: string }
  /** Replaces a setup with a copy of another one's look. */
  | { type: 'copySetup'; setup: number; from: number }
  /** Empties a setup, and takes Night and Quiet Time off it. */
  | { type: 'clearSetup'; setup: number }
  /** Replaces a setup with the look a pasted setup code holds. */
  | { type: 'importSetup'; setup: number; code: string };

/** Every setup change by its type. */
const SETUP_CHANGES: readonly string[] = ['rename', 'role', 'start', 'copySetup', 'clearSetup', 'importSetup'];

/** The setup changes that replace or empty a setup, whose line offers Undo, for the face's `offersUndo`. */
export const SETUP_TAKES_AWAY: readonly SetupChange['type'][] = ['start', 'copySetup', 'clearSetup', 'importSetup'];

/** A face's part as the setups read it: the setups, empty ones as null, and the three jobs. `S` is one setup. */
export interface SetupsPart<S> {
  setups: readonly (S | null)[];
  day: number;
  night: number;
  quiet: number;
}

/** What a face's setups are, beside the codes the library reads and writes. `L` is the look a setup holds. */
export interface SetupRules<L> extends SetupCodes<L> {
  /** The face's name, for the line a text that is not one of its codes gets. */
  faceName: string;
  /** What Replace With offers under Start Fresh, after a copy of another setup. */
  starters: readonly Starter[];
  /** A starter's look, or null for an id that names none. */
  starterLook(id: string): L | null;
  /** A copy of a look the copy can change without changing the original. */
  copyLook(look: L): L;
  /** What a setup with no name of its own goes by, such as its look's, on the pill and in the Name box. */
  nameOf(look: L): string;
  /**
   * A longer name, for the Copy button and its toast, so two unnamed setups whose short names match read
   * apart. Left out, it is `nameOf`.
   */
  fullNameOf?(look: L): string;
  /** Words the pill adds after the jobs, such as the theme a setup wears. Left out, the pill shows the jobs alone. */
  pillWords?(look: L): string;
  /**
   * A pasted code read into its look, corrected as the watch would draw it, or null for text that does not
   * read. Left out, it is `decode`.
   */
  readPasted?(code: string): L | null;
  /** A look as the code its export hands over, such as one without this phone's own panels. Left out, it is `encode`. */
  exportCode?(look: L): string;
  /** Whether an export leaves the setup's Plugin panels behind, which its line then says. */
  leavesPanels?: boolean;
}

/**
 * Whether a change is one the Setups sheet makes, for a face's `apply` to hand to `applySetupChange`.
 *
 * @param change The change.
 * @return Whether it is a setup change.
 */
export function isSetupChange(change: { type: string }): change is SetupChange {
  return SETUP_CHANGES.includes(change.type);
}

/** Whether a number is a whole one from 0 up to the count. */
function inRange(value: number, count: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < count;
}

/** The part with one setup replaced, every other setup kept as the same object, so an undo finds the one it changed. */
function withSetup<S, F extends SetupsPart<S>>(face: F, index: number, setup: S | null): F {
  const setups = face.setups.slice();

  setups[index] = setup;
  return { ...face, setups };
}

/**
 * Gives a job to a setup. Day always needs a setup that holds a look, so it can only be handed to another
 * one. Night and Quiet Time can be handed to none. A job given to the setup that already does it is refused,
 * so it takes no undo step.
 */
function giveRole<S, F extends SetupsPart<S>>(face: F, role: Role, index: number): F | null {
  const holds = inRange(index, face.setups.length) && face.setups[index] !== null;

  if (face[role] === index) {
    return null;
  }

  if (role === 'day') {
    return holds ? { ...face, day: index } : null;
  }

  return holds || index === ROLE_NONE ? { ...face, [role]: index } : null;
}

/** The part after a setup change, or null when it is refused or changes nothing. */
function changed<L, S extends SavedSetup<L>, F extends SetupsPart<S>>(rules: SetupRules<L>, face: F, change: SetupChange): F | null {
  if (change.type === 'role') {
    return giveRole(face, change.role, change.setup);
  }

  if (!inRange(change.setup, face.setups.length)) {
    return null;
  }

  const setup = face.setups[change.setup];
  // a new look keeps the setup's own name, since the wearer named the setup and not the look in it
  const fresh = (look: L | null) => (look ? withSetup(face, change.setup, { name: setup ? setup.name : '', look } as S) : null);

  switch (change.type) {
    case 'start':
      return fresh(rules.starterLook(change.starter));

    case 'copySetup': {
      const from = inRange(change.from, face.setups.length) && change.from !== change.setup ? face.setups[change.from] : null;

      return fresh(from ? rules.copyLook(from.look) : null);
    }

    case 'importSetup': {
      const read = rules.readPasted || rules.decode;

      return fresh(typeof change.code === 'string' ? read(change.code.trim()) : null);
    }

    case 'clearSetup': {
      // the watch always wears a Day setup, so the job has to go to another one first
      if (!setup || change.setup === face.day) {
        return null;
      }

      const cleared = withSetup<S, F>(face, change.setup, null);

      cleared.night = face.night === change.setup ? ROLE_NONE : face.night;
      cleared.quiet = face.quiet === change.setup ? ROLE_NONE : face.quiet;
      return cleared;
    }

    case 'rename': {
      const name = cleanName(typeof change.name === 'string' ? change.name : '', rules.nameMax);

      // a name that trims back to the one it has, such as a space typed on the end, takes no undo step
      return setup && name !== setup.name ? withSetup(face, change.setup, { ...setup, name }) : null;
    }

    default:
      return null;
  }
}

/** The line a setup change that went in shows, naming what changed, or none for one that takes nothing away. */
function noteOf<L, S extends SavedSetup<L>>(rules: SetupRules<L>, face: SetupsPart<S>, change: SetupChange): string | undefined {
  const notes = libraryNotes(SETUP_NOUN);

  switch (change.type) {
    case 'start': {
      const starter = rules.starters.find((each) => each.id === change.starter);

      return starter ? notes.started(starter.name) : undefined;
    }

    case 'copySetup':
      return notes.copied(fullSetupName(rules, face, change.from));

    case 'clearSetup':
      return notes.cleared;

    case 'importSetup':
      return notes.took;

    default:
      return undefined;
  }
}

/**
 * Makes one setup change. A change that is refused, or that would leave the part as it was, hands the same part
 * back, so it takes no undo step.
 *
 * @param rules The face's setups.
 * @param face The face's part as it stands.
 * @param change The change.
 * @return The new part, or the same one, with the toast's line for a change that replaced or emptied a setup.
 */
export function applySetupChange<L, S extends SavedSetup<L>, F extends SetupsPart<S>>(rules: SetupRules<L>, face: F, change: SetupChange): FaceOutcome<F> {
  const next = changed<L, S, F>(rules, face, change);

  if (!next) {
    return { face };
  }

  const note = noteOf(rules, face, change);

  return note ? { face: next, note } : { face: next };
}

/**
 * The name a setup goes by: the one the wearer gave it, the one its look gives it, or its number for an
 * empty one, as Setup 3.
 *
 * @param rules The face's setups.
 * @param face The face's part.
 * @param index The setup.
 * @return The name.
 */
export function setupName<L, S extends SavedSetup<L>>(rules: SetupRules<L>, face: SetupsPart<S>, index: number): string {
  const setup = face.setups[index];

  return setup ? setup.name || rules.nameOf(setup.look) : SETUP_NOUN.one + ' ' + (index + 1);
}

/**
 * A setup's name in full: the one the wearer gave it, or its look's longer name, so two unnamed setups whose
 * short names match read apart. The Copy button and its toast use it, and a face's own lists can too.
 *
 * @param rules The face's setups.
 * @param face The face's part.
 * @param index The setup.
 * @return The name, the same as `setupName` for a named or empty setup or a face with no `fullNameOf`.
 */
export function fullSetupName<L, S extends SavedSetup<L>>(rules: SetupRules<L>, face: SetupsPart<S>, index: number): string {
  const setup = face.setups[index];

  return setup && !setup.name && rules.fullNameOf ? rules.fullNameOf(setup.look) : setupName(rules, face, index);
}

/**
 * The Setups pill's words: the open setup's name, then its jobs, and the face's words for its look after them,
 * such as "Bridge" over "Day, Night". The look's words come last, so the jobs read first.
 *
 * @param rules The face's setups.
 * @param face The face's part.
 * @param open The open setup.
 * @return The name, and the jobs and the look's words joined, empty for a spare setup with no words.
 */
export function pillWords<L, S extends SavedSetup<L>>(rules: SetupRules<L>, face: SetupsPart<S>, open: number): { name: string; roles: string } {
  const setup = face.setups[open];
  const words = setup && rules.pillWords ? [rules.pillWords(setup.look)] : [];

  return { name: setupName(rules, face, open), roles: [...roleTags(face, open), ...words].join(', ') };
}

/**
 * A pasted setup code, read onto the open setup. The change runs here first, so a text that does not read is
 * told so under the box rather than closing the sheet as if it went in.
 *
 * @param rules The face's setups.
 * @param face The face's part.
 * @param open The open setup.
 * @param text What the wearer pasted.
 * @return The change to make, or null for text that is not a code, and the line to show under the box.
 */
export function readSetupImport<L, S extends SavedSetup<L>, F extends SetupsPart<S>>(rules: SetupRules<L>, face: F, open: number, text: string): { change: SetupChange | null; words: string } {
  const change: SetupChange = { type: 'importSetup', setup: open, code: text.trim() };

  if (applySetupChange<L, S, F>(rules, face, change).face === face) {
    return { change: null, words: 'The text is not a setup code exported from ' + rules.faceName + '.' };
  }

  return { change, words: '' };
}

/**
 * The page's Saved Setups rows that are settings, such as the night schedule, which sit in the Setups sheet
 * with the jobs they decide. The section's headings and lines of text are left out.
 *
 * @param sections The folded page's sections.
 * @return The rows as a section, or undefined when there are none.
 */
export function setupRows(sections: readonly Section[]): Section | undefined {
  const section = sections.find((each) => each.id === SETUPS_SECTION);
  const rows = section ? section.rows.filter((row) => ROW_TYPES.includes(row.type) && row.type !== 'text' && row.type !== 'heading') : [];

  return section && rows.length > 0 ? { ...section, rows } : undefined;
}

/** What the Setups sheet reads and changes. */
export interface SetupsInput<S, F extends SetupsPart<S>> {
  face: F;
  open: number;
  /** The page's own rows under Use For, from `setupRows`. */
  rows?: Section;
  change: (change: SetupChange) => void;
  dispatch: (action: ShellAction<F, SetupChange> | OpenAction) => void;
}

/**
 * The Setups sheet as the library sheet draws it: the setups, the open one's name and jobs, the starters, and
 * what each control changes. Each control makes one change, so each is one undo step. An empty setup holds no
 * look to name or wear, and the watch always wears a Day setup, so the sheet holds back Name and Use For on an
 * empty setup, and Clear on the Day one, each with a line saying why.
 *
 * @param rules The face's setups.
 * @param input The face's part, the open setup, the rows under Use For, and the store's two ways to act.
 * @return The library's view.
 */
export function setupsView<L, S extends SavedSetup<L>, F extends SetupsPart<S>>(rules: SetupRules<L>, input: SetupsInput<S, F>): LibraryView {
  const { face, open, change, dispatch } = input;
  const setup = face.setups[open];
  const entries: LibraryEntry[] = face.setups.map((each) => ({ name: each ? each.name : '', empty: !each }));
  const source = copySource(face, entries, open);
  const exportCode = rules.exportCode || rules.encode;

  return {
    noun: SETUP_NOUN,
    entries,
    open,
    day: face.day,
    night: face.night,
    quiet: face.quiet,
    name: setup ? setup.name : '',
    // a setup with no name of its own goes by its look's, so the box shows that rather than its number
    placeholder: setup ? rules.nameOf(setup.look) : undefined,
    nameMax: rules.nameMax,
    rows: input.rows,
    starters: rules.starters.slice(),
    copyName: source === null ? null : fullSetupName(rules, face, source),
    emptyHoldsNothing: true,
    close: () => dispatch({ type: 'sheet', sheet: null }),
    // the sheet stays up, so the wearer can set up each setup in turn
    openEntry: (index) => dispatch({ type: 'openSetup', setup: index }),
    rename: (name) => change({ type: 'rename', setup: open, name }),
    setRole: (role, index) => change({ type: 'role', role, setup: index }),
    start: (id) => change({ type: 'start', setup: open, starter: id }),
    copy: () => {
      if (source !== null) {
        change({ type: 'copySetup', setup: open, from: source });
      }
    },
    clear: () => change({ type: 'clearSetup', setup: open }),
    // the setup's sharing opens in this sheet's place, and closing it comes back here
    exportEntry: () => {
      if (setup) {
        dispatch({ type: 'sheet', sheet: SETUP_EXPORT_SHEET, exportText: exportCode(setup.look), back: SETUPS_SHEET });
      }
    },
    importEntry: () => dispatch({ type: 'sheet', sheet: SETUP_IMPORT_SHEET, back: SETUPS_SHEET }),
  };
}

/**
 * What a setup's import and export sheet says. An export that leaves the setup's Plugin panels behind says so,
 * and names where they belong: this phone, or this browser on the settings site.
 *
 * @param rules The face's setups.
 * @param away Whether the page has no phone behind it.
 * @return The sheet's words.
 */
export function setupShareWords<L>(rules: Pick<SetupRules<L>, 'leavesPanels'>, away: boolean): { name: string; out: string; in: string } {
  const stays = rules.leavesPanels ? ' Plugin panels stay behind, since they belong to this ' + (away ? 'browser' : 'phone') + '.' : '';

  return {
    name: 'Setup',
    out: 'Copy this code to keep the setup or share it.' + stays,
    in: 'Paste a setup code to put it on the open setup in place of what is there. Undo brings the old one back.',
  };
}
