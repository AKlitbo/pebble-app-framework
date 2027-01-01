/**
 * Specs for the rules of a face whose looks name library panels by watch number.
 *
 * A cell names a panel only by its number, so a number handed to two panels, or one a list still holds after its
 * panel went, puts the wrong panel on the watch. What is worth pinning is when a number is held, what a cell becomes
 * as its panel leaves or cannot come along, a reinstall bringing the library back from what the watch kept, and a
 * save writing each list under the numbers it handed out.
 */

import { describe, expect, test } from 'vitest';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { KEPT_KEY, LIBRARY_KEY, PANELS_KEY, numberedPanels } from './numbered-panels';
import type { PanelLists } from './numbered-panels';
import type { LibraryPanel } from './plugin-view';

/** A made up face: five looks of cells, one more list the watch keeps beside them, and one the page only remembers. */
interface Toy {
  looks: number[][];
  spare: number[];
  remembered: number[];
  library: LibraryPanel[];
  day: number;
  night: number;
  quiet: number;
}

// a cell from 100 up names watch number cell - 99 at 1x2, one from 200 up names cell - 199 at 2x2, -1 is a spot a
// panel was taken off, and 0 is the face's default
const FIRST = 100;
const TALL = 200;
const OFF = -1;
const DEFAULT = 0;

const LISTS: PanelLists<Toy> = {
  numberOf: (cell) => (cell >= TALL ? cell - TALL + 1 : cell >= FIRST ? cell - FIRST + 1 : null),
  withNumber: (cell, number) => (cell >= TALL ? TALL : FIRST) + number - 1,
  sizeOf: (cell) => (cell >= TALL ? '2x2' : '1x2'),
  removed: OFF,
  dropped: DEFAULT,
  controls: { border: false },
  mapLists: (face, change) => ({ ...face, looks: face.looks.map(change), spare: change(face.spare), remembered: change(face.remembered) }),
  saved: (face) => ({ looks: face.looks, more: [face.spare] }),
  mapSaved: (face, change) => ({ ...face, looks: face.looks.map(change), spare: change(face.spare) }),
};

const RULES = numberedPanels(LISTS);

/** A plugin panel reading one field, with the number given or none. */
function panel(id: string, number?: number): LibraryPanel {
  const made: LibraryPanel = {
    id,
    name: 'Panel ' + id,
    size: '1x2',
    style: 'big',
    header: 'name',
    ownText: '',
    colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' },
    from: { plugin: { uuid: '8a3f4c2e-1d5b-4e7a-9c0f-2b6d8e4a1c3f', name: 'Hub' }, source: 'home/sensors', instance: { id: 'a', label: 'A' }, fields: ['temperature'] },
  };

  return number === undefined ? made : { ...made, number };
}

/** The toy face with the looks and the library given. */
function toy(looks: number[][], library: LibraryPanel[], remembered: number[] = [], spare: number[] = []): Toy {
  return { looks: [...looks, ...Array.from({ length: 5 - looks.length }, () => [])], spare, remembered, library, day: 0, night: -1, quiet: -1 };
}

describe('numbered', () => {
  /** A placed panel that took a new number would move every cell naming it onto another panel's records. */
  test('keeps the number of a panel that sits somewhere', () => {
    const face = toy([[FIRST + 2]], [panel('p1', 3)]);

    const result = RULES.numbered(face, 'p1')?.number;

    expect(result).toBe(3);
  });

  /** A number a remembered list holds is in use, or moving back to that list would bring in the new panel. */
  test('passes over a number only a remembered list holds', () => {
    const face = toy([[]], [panel('p1', 1), panel('p2')], [FIRST]);

    const result = RULES.numbered(face, 'p2')?.number;

    expect(result).toBe(2);
  });

  /** A panel sitting nowhere gives its number up, so the panel taking it is the only one holding it. */
  test('takes the number off a panel that sits nowhere', () => {
    const face = toy([[]], [panel('p1', 1), panel('p2')]);

    const result = RULES.numbered(face, 'p2')?.face.library.map((each) => each.number);

    expect(result).toEqual([undefined, 1]);
  });
});

describe('cells leaving', () => {
  /** A delete that left one list naming the panel's number would show the next panel to take it there. */
  test('takes a panel off every list, the remembered one too', () => {
    const face = toy([[FIRST, 5], [FIRST]], [panel('p1', 1)], [FIRST]);

    const result = RULES.offEverywhere(face, 'p1');

    expect([result.looks[0], result.looks[1], result.remembered]).toEqual([[OFF, 5], [OFF], [OFF]]);
  });

  /** A face that keeps each look's object when nothing on it changed has to get the same list back to do so. */
  test('hands back a list the panel is not on as the same list', () => {
    const face = toy([[FIRST], [5]], [panel('p1', 1)]);

    const result = RULES.offEverywhere(face, 'p1').looks[1];

    expect(result).toBe(face.looks[1]);
  });

  /** A panel whose size changes has to leave the lists only the page remembers, or a move back lays it out at its old size. */
  test('takes a panel off only the remembered lists', () => {
    const face = toy([[FIRST]], [panel('p1', 1)], [FIRST], [FIRST]);

    const result = RULES.offRemembered(face, 'p1');

    expect([result.looks[0], result.spare, result.remembered]).toEqual([[FIRST], [FIRST], [OFF]]);
  });

  /** A code leaving this phone names this phone's panels by number, so another phone would show its own panels there. */
  test('drops every Plugin panel from a code leaving the phone', () => {
    const result = RULES.withoutPlugins([FIRST, 5, FIRST + 3]);

    expect(result).toEqual([DEFAULT, 5, DEFAULT]);
  });
});

describe('readPanels', () => {
  /** A number past the watch's made the watch refuse the whole code, and a number two panels claim shows one panel as the other. */
  test('lets go of a number past the watch and a second claim on one', () => {
    const library = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [panel('p1', 1), panel('p2', 1), panel('p3', 17)] });

    const result = RULES.readPanels(toy([[]], []), { [LIBRARY_KEY]: library }, null).library.map((each) => each.number);

    expect(result).toEqual([1, undefined, undefined]);
  });

  /** Two panels under one id are placed, taken off, and saved as one, so a panel the text gives no id could be lost on the next save. */
  test('gives a panel with no id, or one already claimed, an id no panel has', () => {
    const library = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [{ ...panel('x'), id: undefined }, panel('p1'), panel('p1')] });

    const result = RULES.readPanels(toy([[]], []), { [LIBRARY_KEY]: library }, null).library.map((each) => each.id);

    expect(result).toEqual(['p2', 'p1', 'p3']);
  });

  /** A cell whose number no panel holds draws nothing on the watch, so the page reading it as a panel would save a ghost. */
  test('drops a cell whose number no library panel holds', () => {
    const library = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [panel('p1', 1)] });

    const result = RULES.readPanels(toy([[FIRST, FIRST + 4]], []), { [LIBRARY_KEY]: library }, null).looks[0];

    expect(result).toEqual([FIRST, DEFAULT]);
  });

  /**
   * A reinstall leaves the phone with no library and the watch with its placed panels. The page has to rebuild them,
   * or every placed panel reads as gone and the first save writes it away, and a look the face leaves out comes back
   * at its default.
   */
  test('rebuilds the library from what the watch kept, at the defaults of the controls the face leaves out', () => {
    const before = toy([[TALL]], [{ ...panel('p1', 1), size: '2x2', border: false }]);
    const written = RULES.writePanels(before, null);
    const values = { [PANELS_KEY]: written.values[PANELS_KEY], [KEPT_KEY]: written.values[KEPT_KEY] };

    const result = RULES.readPanels(toy([[TALL]], []), values, null);

    expect([result.looks[0], result.library.map((each) => [each.number, each.size, each.border])]).toEqual([[TALL], [[1, '2x2', true]]]);
  });
});

describe('writePanels', () => {
  /** The codes and READINGS_PANELS have to name the same panel, so each cell takes the number the save handed out at its own size. */
  test('writes a cell under the number the save handed out, and one it handed none as taken off', () => {
    const library = [panel('p1', 7), panel('p2')];

    const result = RULES.listNumbered([FIRST + 6, TALL + 6, FIRST + 1, 5], library, { p1: 4 });

    expect(result).toEqual([FIRST + 3, TALL + 3, OFF, 5]);
  });

  /**
   * The list past the looks is on the watch whichever look is on. A save that left it out handed its panel no number,
   * so the panel was written away from it.
   */
  test('numbers and writes the list past the looks too', () => {
    const face = toy([[]], [panel('p1', 3)], [], [FIRST + 2]);

    const result = RULES.writePanels(face, null);

    expect([RULES.layoutIds(face)[5], result.face.spare[0] - FIRST + 1]).toEqual([['p1'], result.assignment?.numbers.p1]);
  });

  /** A save past what the watch holds would leave a panel with no record, so it is refused and the watch keeps the last that fit. */
  test('refuses a save placing more panels than the watch has numbers for', () => {
    const many: LibraryPanel[] = Array.from({ length: 17 }, (_, index) => ({ ...panel('p' + (index + 1), index + 1), from: { ...(panel('x').from as NonNullable<PanelDef['from']>), instance: { id: 'i' + index, label: 'I' } } }));
    const face = toy([many.slice(0, 16).map((_, index) => FIRST + index), [FIRST + 16]], many);

    const result = RULES.writePanels(face, null);

    expect([result.refused !== null, result.values, result.face]).toEqual([true, {}, face]);
  });
});

describe('applyLibrary', () => {
  const keepsSize = () => 'A placed panel keeps its size.';

  /** The editor's copy can carry a stale number, and saving it would move the panel's cells onto another panel's records. */
  test('saves a panel under the number the page holds, not the editor copy\'s', () => {
    const face = toy([[FIRST + 1]], [panel('p1', 2)]);

    const result = RULES.applyLibrary(face, { type: 'savePanel', panel: { ...panel('p1', 7), name: 'Garage' } }, keepsSize);

    expect(result.face.library).toEqual([{ ...panel('p1', 2), name: 'Garage' }]);
  });

  /** A delete that left a cell naming the panel's number would show the next panel to take it there. */
  test('takes a deleted panel off every list while its number still finds its cells', () => {
    const face = toy([[FIRST, 5]], [panel('p1', 1)], [FIRST]);

    const result = RULES.applyLibrary(face, { type: 'deletePanel', id: 'p1' }, keepsSize);

    expect([result.face.looks[0], result.face.remembered, result.face.library, result.note]).toEqual([[OFF, 5], [OFF], [], 'Deleted Panel p1']);
  });

  /** An import brings numbers from another phone, and one landing on a placed panel's number would put it in that panel's cells. */
  test('keeps the page\'s numbers for a whole new library and drops the ones it brings', () => {
    const face = toy([[FIRST]], [panel('p1', 1), panel('gone', 2)], [], [FIRST + 1]);

    const result = RULES.applyLibrary(face, { type: 'library', library: [panel('p1', 5), panel('new', 1)], note: 'Took 1 panel' }, keepsSize);

    expect([result.face.library.map((each) => each.number), result.face.spare, result.note]).toEqual([[1, undefined], [OFF], 'Took 1 panel']);
  });

  /** A panel coming back at another size would be laid out at its old size by a move back to a remembered list. */
  test('takes a panel the new library resizes off the remembered lists only', () => {
    const face = toy([[FIRST]], [panel('p1', 1)], [FIRST]);

    const result = RULES.applyLibrary(face, { type: 'library', library: [{ ...panel('p1', 1), size: '2x2' }] }, keepsSize);

    expect([result.face.looks[0], result.face.remembered]).toEqual([[FIRST], [OFF]]);
  });
});

describe('takeOff', () => {
  /** A look that does not hold the panel takes no undo step, so the face has to hear there is nothing to take. */
  test('says nothing came off a look that does not hold the panel', () => {
    const result = RULES.takeOff([panel('p1', 1)], [FIRST + 1, 5], 'p1');

    expect(result).toBeNull();
  });

  /** Every cell naming the panel has to go, or a big panel's start cell left behind still draws it. */
  test('takes every cell naming the panel off the look', () => {
    const result = RULES.takeOff([panel('p1', 1)], [FIRST, 5, FIRST], 'p1');

    expect(result?.cells).toEqual([OFF, 5, OFF]);
  });
});
