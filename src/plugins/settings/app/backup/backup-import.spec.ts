/**
 * Specs for the full backup's export, read, and import, over a small face of its own.
 *
 * A backup is the wearer's only way to carry everything to another phone or back after a reset, so an import has
 * to change only the groups the wearer ticked, and one onto the settings it came from has to change nothing. A
 * paste that is no backup, one from another face or a newer page, or one past the most a backup holds is turned
 * away whole, since half an import is worse than none. A value its row cannot hold is left out with a note, and
 * what belongs to this phone never goes out or comes back in. A face that leaves out the read or the write gets
 * its model's, so those defaults are pinned too.
 */

import { describe, expect, test } from 'vitest';
import type { ClayConfigItem } from '../../../../ts/clay/types';
import { readPage } from '../rows/page';
import { makeShellReducer, startShell } from '../store/shell';
import type { ShellState, Toast } from '../store/shell';
import type { Doc } from '../store/doc';
import type { FaceModel } from '../app.models';
import { BACKUP_BYTES_MAX, BACKUP_FORMAT, NOT_A_BACKUP, PANELS_NOT_A_BACKUP, applyImport, backupWith, exportBackup, planImport, readBackup, startTicked, takesFresh } from './backup';
import type { BackupApp, BackupFile, BackupFrom, BackupModel } from './backup';

/** The toy face's part: a list of words, saved as one key. */
interface Words {
  words: string[];
}

const APP: BackupApp = { uuid: '11111111-1111-4111-8111-111111111111', name: 'Toy' };

/**
 * A Clock section with a select, a toggle, a number box, a short text box, and a select whose choices sit in
 * groups, and a Words section the face files.
 */
const PAGE = readPage(
  [
    {
      type: 'section',
      items: [
        { type: 'heading', defaultValue: 'Clock' },
        { type: 'select', messageKey: 'CLOCK_FORMAT', defaultValue: '24', options: [{ label: '12 Hour', value: '12' }, { label: '24 Hour', value: '24' }] },
        { type: 'toggle', messageKey: 'CLOCK_VIBE', defaultValue: false },
        { type: 'input', messageKey: 'GOAL', defaultValue: '10', attributes: { type: 'number', min: 0, max: 99 } },
        { type: 'input', messageKey: 'NOTE', defaultValue: '', attributes: { maxlength: 5 } },
        { type: 'toggle', messageKey: 'PIN', defaultValue: false },
        {
          type: 'select',
          messageKey: 'READOUT',
          defaultValue: 'steps',
          options: [
            { label: 'Health', value: [{ label: 'Steps', value: 'steps' }, { label: 'Sleep', value: 'sleep' }] },
            { label: 'Weather', value: [{ label: 'Wind', value: 'wind' }] },
          ],
        },
      ],
    },
    { type: 'section', items: [{ type: 'heading', defaultValue: 'Words' }, { type: 'toggle', messageKey: 'WORDS_LOUD', defaultValue: false }] },
  ] as ClayConfigItem[],
  'emery'
);

/** The toy face's model. A saved list ending in a bang opens with a line saying the bang was dropped. */
const MODEL: FaceModel<Words, never> = {
  read: (values) => {
    const text = typeof values.WORDS === 'string' ? values.WORDS : '';
    const words = text === '' ? [] : text.replace(/!$/, '').split(',');

    return { face: { words }, toast: text.endsWith('!') ? { text: 'The bang was dropped.', undo: false } : null };
  },
  write: (face) => ({ values: { WORDS: face.words.join(',') }, refused: null, readings: 0, assignment: null }),
  apply: (face) => ({ face }),
  offersUndo: () => false,
};

/** The toy face's backup: a Words group and the pin left out, with the read and the write left to the model. */
const OWN: BackupModel<Words> = {
  groups: [{ id: 'words', label: 'Words', keys: ['WORDS'], sections: ['words'], line: (read) => read.words.length + ' words.', take: (_part, read) => read }],
  local: ['PIN'],
  holds: 'every word and setting',
  noun: { one: 'Word', many: 'Words' },
};

/** The toy face's backup with its Words group holding the Plugin panel library, whose looks are the words. */
const WITH_LIBRARY = backupWith({ ...OWN, groups: [{ ...OWN.groups[0], library: { looks: 'WORDS' } }] }, MODEL);

const BACKUP = backupWith(OWN, MODEL);

/** A Doc with the settings and words given, every other setting at its default. */
function docOf(settings: Record<string, string | number | boolean>, words: string[]): Doc<Words> {
  return { settings: { CLOCK_FORMAT: '24', CLOCK_VIBE: false, GOAL: '10', NOTE: '', PIN: false, WORDS_LOUD: false, READOUT: 'steps', ...settings }, face: { words } };
}

/** What a save writes for a Doc. */
function valuesOf(doc: Doc<Words>) {
  return BACKUP.write(doc, null);
}

/** A worked Doc: a 12 hour clock, the buzz on, the pin set, and two words. */
const WORKED = docOf({ CLOCK_FORMAT: '12', CLOCK_VIBE: true, PIN: true }, ['red', 'blue']);

/** A backup's text, made from a Doc, with one part of the file changed. */
function backupText(doc: Doc<Words> = WORKED, change: (file: Record<string, unknown>) => void = () => undefined, from?: BackupFrom): string {
  const file = JSON.parse(exportBackup(BACKUP, { app: APP, page: PAGE, platform: 'emery', values: valuesOf(doc), from }));

  change(file);

  return JSON.stringify(file);
}

/** Reads a backup's text, as the wearer pasting it would, and throws on a refusal. */
function readFile(text: string): BackupFile {
  const result = readBackup(BACKUP, text, APP, BACKUP_BYTES_MAX);

  if (!result.file) {
    throw new Error(result.error);
  }

  return result.file;
}

/** Imports a backup's text onto a Doc with the groups given ticked. */
function imported(onto: Doc<Words>, text: string, picked: string[]): Doc<Words> {
  const plan = planImport(BACKUP, { page: PAGE, platform: 'emery', doc: onto, values: valuesOf(onto) }, readFile(text));

  return applyImport(BACKUP, PAGE, onto, plan, picked);
}

describe('readBackup', () => {
  /** A stray paste such as a layout string must never be read as a backup and wipe the page. */
  test.each([
    ['not JSON', 'Work,0,0,2,2;'],
    ['another format', JSON.stringify({ format: 'pebble-other-text', version: 1, groups: {} })],
    ['no version', JSON.stringify({ format: BACKUP_FORMAT, app: APP, groups: {} })],
  ])('refuses %s as not a backup', (_name, text) => {
    const result = readBackup(BACKUP, text, APP, BACKUP_BYTES_MAX).error;

    expect(result).toBe(NOT_A_BACKUP);
  });

  /** A newer page can write keys or shapes this one misreads, so the wearer is told to update instead. */
  test('refuses a newer format and says to update', () => {
    const text = backupText(WORKED, (file) => {
      file.version = 2;
    });

    const result = readBackup(BACKUP, text, APP, BACKUP_BYTES_MAX).error;

    expect(result).toBe('This backup was made by a newer Toy. Update Toy on your phone, then import it again.');
  });

  /** Plugin panels pasted where a backup goes were only told they were not a backup, with no word of where they do go. */
  test('points plugin panels to where they go on a face whose backup holds the library', () => {
    const panels = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [] });

    const result = [readBackup(WITH_LIBRARY, panels, APP, BACKUP_BYTES_MAX).error, readBackup(BACKUP, panels, APP, BACKUP_BYTES_MAX).error];

    expect(result).toEqual([PANELS_NOT_A_BACKUP, NOT_A_BACKUP]);
  });

  /** Looks name their Plugin panels by watch number, so looks that came without their library would name this phone's panels. */
  test("refuses a library group's looks that came without their library, in the face's noun", () => {
    const result = readBackup(WITH_LIBRARY, backupText(), APP, BACKUP_BYTES_MAX).error;

    expect(result).toBe('The words in this backup came without their plugin panels, so nothing was imported. Export a fresh backup and paste that.');
  });

  /** Another face's settings would come in as nonsense, and a test build under the same name has to be told apart from it. */
  test('refuses another face by name, and another build of this one in words that tell them apart', () => {
    const other = backupText(WORKED, (file) => {
      file.app = { uuid: '22222222-2222-4222-8222-222222222222', name: 'Other' };
    });
    const build = backupText(WORKED, (file) => {
      file.app = { uuid: '22222222-2222-4222-8222-222222222222', name: 'Toy' };
    });

    const result = [other, build].map((text) => readBackup(BACKUP, text, APP, BACKUP_BYTES_MAX).error);

    expect(result).toEqual([
      'This backup is from Other, not Toy. Import it in the settings of the watchface it came from.',
      'This backup is from a different build of Toy, so nothing was imported. Make a backup in this build and import that.',
    ]);
  });

  /** A 6 MB paste read like any backup, so the page sat busy reading and planning a text no backup could be. */
  test('refuses a text past the most a backup holds', () => {
    const text = backupText(WORKED, (file) => {
      file.padding = 'x'.repeat(BACKUP_BYTES_MAX);
    });

    const result = readBackup(BACKUP, text, APP, BACKUP_BYTES_MAX).error;

    expect(result).toBe('This text runs past 128 KB, more than any backup holds, so nothing was imported. Copy the backup again and paste only that.');
  });
});

describe('picking groups', () => {
  /** A wearer taking only another phone's settings must keep their own words, and the other way round. */
  test('changes only the groups ticked', () => {
    const fresh = docOf({}, []);

    const result = [imported(fresh, backupText(), ['settings']), imported(fresh, backupText(), ['words'])].map((doc) => [doc.settings.CLOCK_FORMAT, doc.face.words]);

    expect(result).toEqual([
      ['12', []],
      ['24', ['red', 'blue']],
    ]);
  });

  /** A backup pasted onto the settings it came from must change nothing, so it pushes no undo step and sends no save. */
  test('hands back the same Doc when imported onto the settings it was made from', () => {
    const result = imported(WORKED, backupText(), ['words', 'settings']);

    expect(result).toBe(WORKED);
  });

  /**
   * A backup's values went in unchecked. A choice a select does not offer, a toggle given text, or a number past
   * its box was saved and sent to the watch, and the rows showed blank. Each is left out with a note saying how
   * many, text past a box's maxlength is cut to it, and the rest of the group goes in.
   */
  test('leaves out what its row cannot hold and takes the rest of the group', () => {
    const text = backupText(WORKED, (file) => {
      const settings = (file.groups as Record<string, Record<string, unknown>>).settings;

      settings.CLOCK_FORMAT = 'zz';
      settings.CLOCK_VIBE = 'loud';
      settings.GOAL = 500;
      settings.NOTE = 'abcdefgh';
    });
    const onto = docOf({}, []);
    const plan = planImport(BACKUP, { page: PAGE, platform: 'emery', doc: onto, values: valuesOf(onto) }, readFile(text));

    const result = applyImport(BACKUP, PAGE, onto, plan, ['settings']);

    expect([result.settings.CLOCK_FORMAT, result.settings.CLOCK_VIBE, result.settings.GOAL, result.settings.NOTE, plan.notes]).toEqual([
      '24',
      false,
      '10',
      'abcde',
      ['3 values in this backup are not ones this page takes, so they were left out and those settings stay as they are.'],
    ]);
  });

  /**
   * A select's choices inside a group were not looked for, so a backup made on this very page said a grouped
   * choice was not one this page takes, left it out, and kept the old one.
   */
  test('takes a choice from inside a select\'s group with no note', () => {
    const text = backupText(docOf({ READOUT: 'wind' }, []));
    const onto = docOf({}, []);
    const plan = planImport(BACKUP, { page: PAGE, platform: 'emery', doc: onto, values: valuesOf(onto) }, readFile(text));

    const result = applyImport(BACKUP, PAGE, onto, plan, ['settings']);

    expect([result.settings.READOUT, plan.notes]).toEqual(['wind', []]);
  });
});

describe('what a backup leaves out', () => {
  /** The pin belongs to this phone, so a backup carrying it would set it on every phone the backup reaches. */
  test('never writes a local key, and never takes one from a backup', () => {
    const text = backupText();
    const sneaky = backupText(docOf({}, []), (file) => {
      (file.groups as Record<string, Record<string, unknown>>).settings.PIN = true;
    });

    const result = [text.includes('PIN'), imported(docOf({}, []), sneaky, ['settings']).settings.PIN];

    expect(result).toEqual([false, false]);
  });

  /**
   * A pick stamp names a complication's pick on this phone. A backup restored on another phone kept it, so every
   * complication panel there warned that its pick had changed.
   */
  test('takes each pick stamp off the Plugin panel library', () => {
    const stamp = { category: 'phone', item: 'battery', index: 0, property: 'level', value: 'Phone: Battery' };
    const library = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [{ id: 'p1', name: 'Complication 1', complication: 1, madeFor: stamp }, null] });
    const model: BackupModel<Words> = { ...OWN, groups: [{ ...OWN.groups[0], keys: ['WORDS', 'READINGS_PANEL_LIBRARY'] }] };

    const result = JSON.parse(JSON.parse(exportBackup(model, { app: APP, page: PAGE, platform: 'emery', values: { WORDS: 'red', READINGS_PANEL_LIBRARY: library } })).groups.words.READINGS_PANEL_LIBRARY).panels;

    expect(result).toEqual([{ id: 'p1', name: 'Complication 1', complication: 1 }, null]);
  });

  /**
   * A backup's looks name its own library's watch numbers, and this phone's handout can give those numbers to other
   * panels. The library group's read starts with no handout, and taking it starts a fresh one.
   */
  test("reads a library group without this phone's readings handout, and takes it fresh", () => {
    const seen: Record<string, unknown>[] = [];
    const model = backupWith({ ...OWN, groups: [{ ...OWN.groups[0], library: { looks: 'WORDS' } }], read: (values) => (seen.push(values), { doc: docOf({}, []), notes: {} }) }, MODEL);
    const library = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [] });
    const text = exportBackup(model, { app: APP, page: PAGE, platform: 'emery', values: { WORDS: 'red', READINGS_PANEL_LIBRARY: library } });
    const read = readBackup(model, text, APP, BACKUP_BYTES_MAX);
    const onto = docOf({}, []);

    planImport(model, { page: PAGE, platform: 'emery', doc: onto, values: { READINGS_PANELS: '1,2', READINGS_PANELS_KEPT: 'x' } }, read.file as BackupFile);
    const result = [seen[0].READINGS_PANELS, seen[0].READINGS_PANELS_KEPT, takesFresh(model, ['words']), takesFresh(BACKUP, ['words'])];

    expect(result).toEqual(['', '', true, false]);
  });
});

describe('startTicked', () => {
  /** The ticks the summary starts with for a backup made in a browser, on the phone, or before it said where. */
  function ticked(from: BackupFrom | undefined): string[] {
    const text = backupText(WORKED, (file) => {
      if (from === undefined) {
        delete file.from;
      }
    }, from);
    const onto = docOf({}, []);

    return startTicked(planImport(BACKUP, { page: PAGE, platform: 'emery', doc: onto, values: valuesOf(onto) }, readFile(text)));
  }

  /** The site's places, units, and sources are its own, so a design brought over must not reset the phone's. */
  test('starts a backup from the settings site with Settings unticked, and any other with every group', () => {
    const result = [ticked('browser'), ticked('phone'), ticked(undefined)];

    expect(result).toEqual([['words'], ['words', 'settings'], ['words', 'settings']]);
  });
});

describe('backupWith', () => {
  /** A face that leaves out the read would import nothing of its own part, and one whose read drops its line hides why. */
  test("reads a backup with the face's model, its opening line under the first group", () => {
    const onto = docOf({}, []);
    const text = backupText(WORKED, (file) => {
      (file.groups as Record<string, Record<string, unknown>>).words.WORDS = 'red,blue!';
    });

    const result = planImport(BACKUP, { page: PAGE, platform: 'emery', doc: onto, values: valuesOf(onto) }, readFile(text));

    expect([result.read.face.words, result.read.settings.CLOCK_FORMAT, result.notes]).toEqual([['red', 'blue'], '12', ['The bang was dropped.']]);
  });

  /** A face's own read wins, or a face that keeps only part of what it reads would lose that care. */
  test("keeps a face's own read", () => {
    const own = backupWith({ ...OWN, read: () => ({ doc: docOf({}, ['own']), notes: {} }) }, MODEL);

    const result = own.read({}, PAGE, 'emery', null).doc.face.words;

    expect(result).toEqual(['own']);
  });
});

describe('the import in the store', () => {
  type State = ShellState<Words, never>;

  const reduce = makeShellReducer<Words, never, Toast<never>, State, never>(MODEL, { reduce: (state) => state });

  /** One Apply has to come back with one Undo, or the wearer steps through half an import. */
  test('is one undo step, with a toast offering Undo', () => {
    const start = startShell<Words, never, Toast<never>>(docOf({}, []));
    const next = imported(start.history.now, backupText(), ['words', 'settings']);
    const state = reduce(start, { type: 'importBackup', doc: next, note: 'Imported Words and Settings', fresh: false });

    const result = [state.history.now === next, state.toast, reduce(state, { type: 'undo' }).history.now === start.history.now];

    expect(result).toEqual([true, { text: 'Imported Words and Settings', undo: true }, true]);
  });

  /** An import that changes nothing must leave no undo step and no toast offering to undo nothing. */
  test('leaves the store alone for an import that hands back the same Doc', () => {
    const start = startShell<Words, never, Toast<never>>(WORKED);

    const result = reduce(start, { type: 'importBackup', doc: WORKED, note: 'Imported Settings', fresh: false });

    expect(result).toBe(start);
  });
});
