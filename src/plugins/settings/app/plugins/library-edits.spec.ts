/**
 * Specs for the library edits a face's model makes.
 *
 * Every face with Plugin panels saves, places, copies, and deletes them through these, so a slip here reaches
 * every face's wearers at once. The ones worth pinning are where the library and the watch could part without a
 * word: a complication's variations drawing two different bars for one reading, a placed panel changing size
 * under the looks laid out for it, a Save & Place that leaves a saved panel nobody placed, two panels following
 * one complication at one size and taking two watch numbers, a second copy on one look, a library past what the
 * store holds, and a deleted panel left on a look.
 */

import { describe, expect, test } from 'vitest';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { deletePanel, duplicatePanel, savePanel, savePlace, secondCopy, tilePanel } from './library-edits';
import { LIBRARY_FULL, placedLine } from './model';
import { FAKE_ALREADY, fakeApply, fakeFace, fakeLook } from './fake-face';
import type { FakeFace } from './fake-face';
import type { LibraryPanel } from './plugin-view';

/** A plain plugin panel with nothing picked. */
const PANEL: LibraryPanel = { id: 'p1', name: 'Home', size: '1x2', style: 'big', header: 'name', ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' } };

/** A variation of Complication 1 at a size, with a goal gauge or none. */
function variation(id: string, size: PanelDef['size'], gauge?: number): LibraryPanel {
  return { ...PANEL, id, size, header: 'field', complication: 1, ...(gauge === undefined ? {} : { gauges: [{ mode: 'goal' as const, goal: gauge }] }) };
}

/** A library holding as many panels as the store does. */
function fullLibrary(): LibraryPanel[] {
  return Array.from({ length: 48 }, (_, index) => ({ ...PANEL, id: 'p' + index }));
}

/** Why a placed panel keeps its size, as a face would say it. */
const KEEPS_SIZE = 'A placed panel keeps its size.';

describe('savePanel', () => {
  /** Every variation reads the one slot, so a goal set on one has to reach the rest or two sizes draw two bars for one reading. */
  test('hands a complication\'s gauge to every variation', () => {
    const library = [variation('p1', '1x2', 10), variation('p2', '2x2', 10), { ...PANEL, id: 'p3' }];

    const result = savePanel(library, [], variation('p1', '1x2', 80), () => KEEPS_SIZE).library?.map((panel) => panel.gauges);

    expect(result).toEqual([[{ mode: 'goal', goal: 80 }], [{ mode: 'goal', goal: 80 }], undefined]);
  });

  /** A gauge turned off on one variation has to go off on the rest, or the bar comes back at another size. */
  test('takes the gauge off every variation when the saved one has none', () => {
    const library = [variation('p1', '1x2', 10), variation('p2', '2x2', 10)];

    const result = savePanel(library, [], variation('p1', '1x2'), () => KEEPS_SIZE).library?.map((panel) => panel.gauges);

    expect(result).toEqual([undefined, undefined]);
  });

  /** A placed panel's looks are laid out at its size, so a size change would leave them the wrong shape on the watch. */
  test('turns away a new size for a placed panel with the face\'s line', () => {
    const result = savePanel([PANEL], [[], ['p1']], { ...PANEL, size: '2x2' }, () => KEEPS_SIZE);

    expect(result).toEqual({ library: null, note: KEEPS_SIZE });
  });

  /** A panel no look places has nothing laid out for it, so it can change size freely. */
  test('takes a new size for a panel no look places', () => {
    const result = savePanel([PANEL], [[], ['p2']], { ...PANEL, size: '2x2' }, () => KEEPS_SIZE).library?.[0].size;

    expect(result).toBe('2x2');
  });

  /** The library store holds 48 panels, so a 49th would be cut off the next time the page reads it back. */
  test('turns away a new panel once the library is full but saves over one it holds', () => {
    const library = fullLibrary();

    const result = [savePanel(library, [], { ...PANEL, id: 'new' }, () => KEEPS_SIZE), savePanel(library, [], { ...PANEL, id: 'p3', name: 'Garage' }, () => KEEPS_SIZE).library?.[3].name];

    expect(result).toEqual([{ library: null, note: LIBRARY_FULL }, 'Garage']);
  });
});

describe('savePlace', () => {
  /** One Undo has to take back the whole Save & Place, so a place that fails must not leave the saved panel behind. */
  test('leaves the part as it was when the place does not go on', () => {
    const face = fakeFace(fakeLook(['built-in', null], { 1: ['2x2'] }));

    const result = savePlace(face, (part) => fakeApply(part, { type: 'savePanel', panel: PANEL }), (saved) => fakeApply(saved, { type: 'place', layout: 0, tile: { kind: 'plugin', panel: 'p1' }, at: 1 }), 'placed');

    expect(result.face).toBe(face);
  });

  /** A save the library turns away has to say why, rather than trying the place over a panel it does not hold. */
  test('hands back the save\'s reason when the save is turned away', () => {
    const face = { ...fakeFace(), library: fullLibrary() };

    const result = savePlace(face, (part) => fakeApply(part, { type: 'savePanel', panel: { ...PANEL, id: 'new' } }), () => ({ face: fakeFace() }), 'placed');

    expect([result.face, result.note]).toEqual([face, LIBRARY_FULL]);
  });

  /** A panel placed from the Plugins tab lands away from the watch, so the toast has to say where it went. */
  test('saves and places with the line it was given', () => {
    const face = fakeFace();

    const result = fakeApply(face, { type: 'savePlace', panel: PANEL, layout: 1, at: 2 });

    expect([result.face.library.length, result.face.looks[1].spots[2].holds, result.note]).toEqual([1, 'p1', placedLine('Home', 'Look 2')]);
  });
});

describe('tilePanel', () => {
  /** Two panels following one complication at one size would take two of the sixteen watch numbers for one reading. */
  test('reuses the variation at the size, placed or not', () => {
    const library = [variation('p1', '1x2')];

    const result = tilePanel(library, { kind: 'complication', complication: 1, size: '1x2' });

    expect(result).toEqual({ panel: 'p1', library });
  });

  /** A variation made at a new size has to carry the gauge the others share, or it draws a different bar. */
  test('makes a variation at a new size with the shared gauge and the pick it was made for', () => {
    const madeFor = { category: 'phone', item: 'battery', index: 0, property: 'level', value: 'Phone: Battery' };

    const result = tilePanel([variation('p1', '1x2', 10)], { kind: 'complication', complication: 1, size: '2x2', madeFor });

    expect('panel' in result && result.library[1]).toMatchObject({ id: 'p2', size: '2x2', complication: 1, gauges: [{ mode: 'goal', goal: 10 }], madeFor });
  });

  /** A variation made into a full library would be cut off the next time the page reads it back. */
  test('turns away a new variation once the library is full', () => {
    const result = tilePanel(fullLibrary(), { kind: 'complication', complication: 1, size: '1x2' });

    expect(result).toEqual({ note: LIBRARY_FULL });
  });
});

describe('secondCopy', () => {
  /** Every variation reads the one slot, so a second variation on one look only shows the same reading twice. */
  test('counts another variation of a complication the look shows', () => {
    const library = [variation('p1', '1x2'), variation('p2', '2x2')];

    const result = [secondCopy(library, ['p1'], { kind: 'plugin', panel: 'p2' }), secondCopy(library, ['p1'], { kind: 'complication', complication: 1, size: '1x4' })];

    expect(result).toEqual(['complication', 'complication']);
  });

  /** A swap leaves the outgoing panel out, which is how the wearer trades one variation for another. */
  test('lets a variation on when the one it trades for is left out', () => {
    const result = secondCopy([variation('p1', '1x2'), variation('p2', '2x2')], [], { kind: 'plugin', panel: 'p2' });

    expect(result).toBeNull();
  });

  /** A tap on a panel's tile while it is already on the look placed a second copy reading the same slots. */
  test('counts the same panel on the look', () => {
    const result = secondCopy([PANEL], ['p1'], { kind: 'plugin', panel: 'p1' });

    expect(result).toBe('panel');
  });

  /** The rule is per look, so a made up face turns the second copy away on one look and takes it on the next. */
  test('holds only for the look the tile goes on', () => {
    const placed = fakeApply(fakeFace(), { type: 'add', layout: 0, tile: { kind: 'complication', complication: 1, size: '1x2' } }).face;

    const result = [fakeApply(placed, { type: 'add', layout: 0, tile: { kind: 'complication', complication: 1, size: '2x2' } }).note, fakeApply(placed, { type: 'add', layout: 1, tile: { kind: 'complication', complication: 1, size: '2x2' } }).face.looks[1].spots[0].holds];

    expect(result).toEqual([FAKE_ALREADY, 'p2']);
  });
});

describe('duplicatePanel', () => {
  /** A copy keeping the watch number would make two panels write over each other's slots on the watch. */
  test('makes a copy with a name of its own and no watch number', () => {
    const result = duplicatePanel([{ ...PANEL, number: 3 }], 'p1').library?.[1];

    expect(result).toEqual({ ...PANEL, id: 'p2', name: 'Home copy' });
  });

  /** A complication has one variation at each size, so a copy would be a second panel for the same reading. */
  test('turns away a copy of a complication', () => {
    const result = duplicatePanel([variation('p1', '1x2')], 'p1');

    expect(result).toEqual({ library: null });
  });

  /** The library store holds 48 panels, so a copy into a full one would be cut off on the next read. */
  test('turns away a copy once the library is full', () => {
    const result = duplicatePanel(fullLibrary(), 'p0');

    expect(result).toEqual({ library: null, note: LIBRARY_FULL });
  });
});

describe('deletePanel', () => {
  /** A look naming a deleted panel would send the watch a number with no record behind it. */
  test('leaves no look of a made up face holding the deleted panel', () => {
    const saved = fakeApply({ ...fakeFace(), night: 1 }, { type: 'savePanel', panel: PANEL }).face;
    const placed = [0, 1].reduce((face: FakeFace, layout) => fakeApply(face, { type: 'add', layout, tile: { kind: 'plugin', panel: 'p1' } }).face, saved);

    const result = fakeApply(placed, { type: 'deletePanel', id: 'p1' });

    expect([result.face.library, result.face.looks.map((look) => look.spots.filter((spot) => spot.holds !== null).length), result.note]).toEqual([[], [0, 0, 0], 'Deleted Home']);
  });

  /** A delete of a panel already gone has to change nothing, or it leaves an undo step that does nothing. */
  test('changes nothing for a panel the library lacks', () => {
    const result = deletePanel([PANEL], 'p9');

    expect(result).toEqual({ library: null });
  });
});
