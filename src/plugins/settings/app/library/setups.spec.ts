/**
 * Specs for saved setups: the changes the Setups sheet makes, its view, the pill, and a setup's sharing.
 *
 * A setup change goes straight to the watch's Day, Night, or Quiet Time look, so a change that slips through
 * when it should be refused can leave the watch wearing an empty setup, and one that changes nothing still
 * takes an undo step that does nothing. What is worth pinning is each refusal, which job goes with a cleared
 * setup, that every setup a change does not touch stays the same object so an undo opens the right one, and
 * the words a wearer reads for a copy, a starter, and a paste that is not a code.
 */

import { describe, expect, test } from 'vitest';
import type { Row, Section } from '../rows/page';
import { ROLE_NONE } from './role-library';
import type { SavedSetup } from './setup-library';
import { SETUP_NOUN, applySetupChange, fullSetupName, pillWords, readSetupImport, setupName, setupRows, setupsView } from './setups';
import { entryShareWords } from './library-words';
import type { SetupChange, SetupRules, SetupsInput, SetupsPart } from './setups';

/** A made up look: a colour, and the panels it places. */
interface Look {
  colour: string;
  panels: string[];
}

/** A made up face's part: five setups and the three jobs. */
type Part = SetupsPart<SavedSetup<Look>>;

/** A look's code, its colour and panels split by a bar, such as `red|steps,battery`. */
function decode(code: string): Look | null {
  const [colour, panels] = code.split('|');

  return /^[a-z]+$/.test(colour) ? { colour, panels: panels ? panels.split(',') : [] } : null;
}

/** A made up face's setups, with a longer name for the Copy button and the colour on the pill. */
const RULES: SetupRules<Look> = {
  count: 5,
  nameMax: 12,
  decode,
  encode: (look) => look.colour + '|' + look.panels.join(','),
  faceName: 'Made Up Face',
  starters: [{ id: 'dawn', name: 'Dawn Start' }],
  starterLook: (id) => (id === 'dawn' ? { colour: 'pink', panels: [] } : null),
  copyLook: (look) => ({ ...look, panels: look.panels.slice() }),
  nameOf: (look) => look.colour.toUpperCase(),
  fullNameOf: (look) => look.colour.toUpperCase() + ' with ' + look.panels.length + ' panels',
  readPasted: decode,
  pillWords: (look) => look.colour,
};

/** A part with Bridge on Setup 1 by day, an unnamed blue look on Setup 2 at night, and the rest empty. */
function part(): Part {
  return {
    setups: [{ name: 'Bridge', look: { colour: 'red', panels: ['steps'] } }, { name: '', look: { colour: 'blue', panels: ['battery', 'steps'] } }, null, null, null],
    day: 0,
    night: 1,
    quiet: ROLE_NONE,
  };
}

/** One change made over the part. */
function apply(face: Part, change: SetupChange) {
  return applySetupChange(RULES, face, change);
}

/** The sheet's view over a part, with every change and action it sends written down. */
function viewOf(face: Part, open: number) {
  const sent: unknown[] = [];
  const input: SetupsInput<SavedSetup<Look>, Part> = { face, open, change: (change) => sent.push(change), dispatch: (action) => sent.push(action) };

  return { view: setupsView(RULES, input), sent };
}

describe('the setup changes', () => {
  /** The watch always wears a Day setup, so a Clear that reached it would leave the watch with nothing to wear. */
  test('refuses to clear the Day setup', () => {
    const face = part();

    const result = apply(face, { type: 'clearSetup', setup: 0 }).face;

    expect(result).toBe(face);
  });

  /** A cleared Night setup that kept its job would have the watch wear an empty setup tonight. */
  test('takes the Night job off a setup it clears', () => {
    const result = apply(part(), { type: 'clearSetup', setup: 1 });

    expect([result.face.setups[1], result.face.night, result.note]).toEqual([null, ROLE_NONE, 'Cleared the setup']);
  });

  /** An undo opens the setup it changed by finding the one that is a new object, so the others have to stay as they were. */
  test('keeps every setup a change does not touch as the same object', () => {
    const face = part();

    const result = apply(face, { type: 'start', setup: 2, starter: 'dawn' }).face;

    expect([result.setups[0] === face.setups[0], result.setups[1] === face.setups[1], result.setups[2] === face.setups[2]]).toEqual([true, true, false]);
  });

  /** A new look keeps the name the wearer gave the setup, and the toast names the starter it came from. */
  test('starts a setup over from a starter, keeping its name', () => {
    const result = apply(part(), { type: 'start', setup: 0, starter: 'dawn' });

    expect([result.face.setups[0], result.note]).toEqual([{ name: 'Bridge', look: { colour: 'pink', panels: [] } }, 'Started from Dawn Start']);
  });

  /** A starter id the face does not have would empty the look into nothing. */
  test('refuses a starter the face does not have', () => {
    const face = part();

    const result = apply(face, { type: 'start', setup: 0, starter: 'dusk' }).face;

    expect(result).toBe(face);
  });

  /** A copy sharing the original's panel list would change both setups on the next edit to either. */
  test('gives a copied setup its own copy of the look, named by the longer name', () => {
    const face = part();

    const result = apply(face, { type: 'copySetup', setup: 2, from: 1 });

    expect([result.face.setups[2]?.look, result.face.setups[2]?.look.panels === face.setups[1]?.look.panels, result.note]).toEqual([{ colour: 'blue', panels: ['battery', 'steps'] }, false, 'Copied from BLUE with 2 panels']);
  });

  /** Day with nothing in it would leave the watch with no look, while Night can go to none at all. */
  test('refuses Day to an empty setup and lets Night go to none', () => {
    const face = part();

    const result = [apply(face, { type: 'role', role: 'day', setup: 3 }).face === face, apply(face, { type: 'role', role: 'night', setup: ROLE_NONE }).face.night];

    expect(result).toEqual([true, ROLE_NONE]);
  });

  /**
   * Night or Quiet Time on an empty setup would have the watch wear nothing then, and the sheet would keep Name
   * and Clear live on a setup they cannot change.
   */
  test('refuses Night and Quiet Time to an empty setup', () => {
    const face = part();

    const result = [apply(face, { type: 'role', role: 'night', setup: 3 }).face === face, apply(face, { type: 'role', role: 'quiet', setup: 3 }).face === face];

    expect(result).toEqual([true, true]);
  });

  /** Giving a job to the setup that already does it would add an undo step that does nothing. */
  test('refuses a job given to the setup that has it', () => {
    const face = part();

    const result = apply(face, { type: 'role', role: 'night', setup: 1 }).face;

    expect(result).toBe(face);
  });

  /** A space typed after a name trims back to the same name, which would leave an undo step that does nothing. */
  test('trims a name, cuts it to the longest, and refuses one that trims back to the same', () => {
    const face = part();

    const result = [apply(face, { type: 'rename', setup: 0, name: '  Engineering Deck  ' }).face.setups[0]?.name, apply(face, { type: 'rename', setup: 0, name: 'Bridge ' }).face === face];

    expect(result).toEqual(['Engineering', true]);
  });

  /** A pasted code is read by the face's own reader when it has one, which corrects it the way the watch would draw it. */
  test('reads a pasted code by the face reader for a paste', () => {
    const rules = { ...RULES, readPasted: (code: string) => (code === 'mine' ? { colour: 'green', panels: [] } : null) };

    const result = applySetupChange(rules, part(), { type: 'importSetup', setup: 2, code: ' mine ' });

    expect([result.face.setups[2], result.note]).toEqual([{ name: '', look: { colour: 'green', panels: [] } }, 'Took the setup']);
  });
});

describe('the names', () => {
  /** An unnamed setup goes by its look, and an empty one by its number, so the pill never reads blank. */
  test('calls a setup by its own name, its look, or its number', () => {
    const face = part();

    const result = [setupName(RULES, face, 0), setupName(RULES, face, 1), setupName(RULES, face, 3)];

    expect(result).toEqual(['Bridge', 'BLUE', 'Setup 4']);
  });

  /**
   * Two unnamed setups on one look share the short name, so the full name has to give the longer one, while a
   * named setup keeps its own and an empty one its number.
   */
  test("gives an unnamed setup its look's longer name and leaves the others as they are", () => {
    const face = part();

    const result = [fullSetupName(RULES, face, 0), fullSetupName(RULES, face, 1), fullSetupName(RULES, face, 3)];

    expect(result).toEqual(['Bridge', 'BLUE with 2 panels', 'Setup 4']);
  });

  /** The jobs read first on the pill, then the face's words for the look, and a spare setup shows its look alone. */
  test("puts the jobs on the pill ahead of the face's words for the look", () => {
    const face = { ...part(), quiet: 0 };

    const result = [pillWords(RULES, face, 0), pillWords(RULES, { ...face, night: ROLE_NONE }, 1)];

    expect(result).toEqual([
      { name: 'Bridge', roles: 'Day, Quiet, red' },
      { name: 'BLUE', roles: 'blue' },
    ]);
  });
});

describe('the Setups sheet', () => {
  /** The Name box shows what an unnamed setup goes by, and Replace With offers the Day setup to copy. */
  test('offers the Day setup to copy and shows an unnamed setup by its look', () => {
    const result = viewOf(part(), 1).view;

    expect([result.placeholder, result.copyName]).toEqual(['BLUE', 'Bridge']);
  });

  /** The export opens in the sheet's place and comes back to it, holding the open setup's code. */
  test('opens the export with the open setup code and the sheet to come back to', () => {
    const sheet = viewOf(part(), 1);

    sheet.view.exportEntry();

    expect(sheet.sent).toEqual([{ type: 'sheet', sheet: 'setup-export', exportText: 'blue|battery,steps', back: 'setups' }]);
  });

  /** Opening a setup is page state, so it must not reach the model as a change and take an undo step. */
  test('opens a setup as page state rather than a change', () => {
    const sheet = viewOf(part(), 0);

    sheet.view.openEntry(3);

    expect(sheet.sent).toEqual([{ type: 'openSetup', setup: 3 }]);
  });
});

describe('sharing', () => {
  /** A paste that is not a code has to say so, or the sheet closes and the wearer thinks it went in. */
  test('turns away text that is not a setup code, naming the face', () => {
    const result = readSetupImport(RULES, part(), 2, 'Hello there');

    expect(result).toEqual({ change: null, words: 'The text is not a setup code exported from Made Up Face.' });
  });

  /** A setup's Plugin panels belong to the phone or the browser it was made in, and the export says which. */
  test('says where the plugin panels stay', () => {
    const result = [entryShareWords(SETUP_NOUN, false).out, entryShareWords(SETUP_NOUN, true).out];

    expect(result).toEqual([
      'Copy this code to keep the setup or share it. Plugin panels stay behind, since they belong to this phone.',
      'Copy this code to keep the setup or share it. Plugin panels stay behind, since they belong to this browser.',
    ]);
  });
});

describe('setupRows', () => {
  /** One row of the folded page. */
  const row = (type: string, key?: string): Row => ({ type, key, label: key || type });

  /** The night schedule sits with the jobs it decides, while the section's heading and its line are the sheet's own. */
  test('takes the settings rows from the Saved Setups section', () => {
    const sections: Section[] = [
      { id: 'clock', title: 'Clock', rows: [row('select', 'CLOCK')] },
      { id: 'saved-setups', title: 'Saved Setups', rows: [row('heading'), row('text'), row('select', 'NIGHT_MODE'), row('select', 'NIGHT_START')] },
    ];

    const result = setupRows(sections)?.rows.map((each) => each.key);

    expect(result).toEqual(['NIGHT_MODE', 'NIGHT_START']);
  });
});
