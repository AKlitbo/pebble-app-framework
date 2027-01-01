/**
 * Specs for the Plugins & Complications page's logic.
 *
 * The page places a plugin panel straight onto the open layout, so its Place button has to hold back what
 * the store or the watch would turn away. The complications tab has to keep every variation the wearer
 * made, placed or not, and warn on one whose pick changed in the Pebble app since it was made, on its row and on
 * its size, while it has its own header text or a goal that the new pick leaves wrong. Each row opens at the size the watch shows, and each size shows its variation or the one a change
 * would make. Place goes on at the size in one tap and comes back off with one Undo. A face that shows fewer
 * readings than the watch keeps counts the bar and every tile against its own budget. The words about a look
 * follow the face's noun, and a face with one look and no jobs speaks of the watch.
 */

import { describe, expect, test } from 'vitest';
import type { PanelCatalogue, PanelDef } from '../../../../../ts/readings/plugin-panels';
import type { Written } from '../../types';
import { placedLine } from '../model';
import { cardSummary, complicationRows, meterOf, placeComplication, placePanel, rowLine, rowSize, sizeMark, warningOf, whereOf } from './plugin-area.ts';
import { stampChange, restamped, stampedTile } from '../plugin-view';
import { draftFor, newEditId, saveOf } from '../editor/plugin-editor.ts';
import { BUILT_IN, FAKE_NO_ROOM, fakeApply, fakeFace, fakeLook, fakePorts, fakeWrite } from '../fake-face';
import type { FakeFace, FakeLook } from '../fake-face';
import { fakeReduce, fakeState } from '../fake-store.tsx';
import { lookName, onThisLook } from '../ports';

/** The made up face's answers, which the page's logic asks. */
const PORTS = fakePorts();

/** The made up face's store as the page's logic reads it. */
function area(store: { doc: FakeFace; catalogue: PanelCatalogue; written: Written }) {
  return { ports: PORTS, face: store.doc, catalogue: store.catalogue, written: store.written };
}

/** A Day look with every spot taken by a built-in panel. */
const FULL = fakeLook([BUILT_IN, BUILT_IN, BUILT_IN, BUILT_IN]);

/** A catalogue with the first few complications picked in the Pebble app. */
function picked(count: number): PanelCatalogue {
  return {
    plugins: [],
    copy: {},
    complications: [1, 2, 3, 4, 5].map((number) => ({ number, label: 'Complication ' + number, value: number <= count ? 'Phone: Battery ' + number : '', reading: '' })),
  };
}

/** The store for a made up face whose Day look is the one given, using this many readings. */
function storeWith(look: FakeLook | null, readings: number, catalogue = picked(4)) {
  const doc = fakeFace(look || undefined);

  return { doc, catalogue, written: { ...fakeWrite(doc), readings } };
}

/** A Doc with one variation of Complication 2 at Small, placed on the day layout. */
function withVariation() {
  const start = storeWith(null, 0);
  const doc = fakeApply(start.doc, { type: 'add', layout: 0, tile: { kind: 'complication', complication: 2, size: '1x2' } }).face;

  return { ...start, doc };
}

describe('meterOf', () => {
  /** Thirteen readings still leaves room, and an amber bar there would cry wolf on every page with a few panels. */
  test('stays calm at thirteen with a pip lit for each reading', () => {
    const result = meterOf(13, false);

    expect(result).toEqual({ line: '13 of 16 plugin readings used.', level: 'calm', lit: 13, pips: 16 });
  });

  /** Two readings left has to read as a warning, or the wearer only finds out when a tile greys. */
  test('turns amber with what is left at fourteen', () => {
    const result = meterOf(14, false);

    expect(result).toEqual({ line: '14 of 16 plugin readings used. 2 left.', level: 'near', lit: 14, pips: 16 });
  });

  /** A full bar has to say why the next one is held back, since the greyed buttons only show it one by one. */
  test('turns red with the reason at sixteen', () => {
    const result = meterOf(16, false);

    expect(result).toEqual({ line: '16 of 16 plugin readings used. Remove a reading to add another.', level: 'full', lit: 16, pips: 16 });
  });

  /** A refused save can take more readings than the watch has, and a seventeenth pip would spill out of the bar. */
  test('lights no more pips than the watch has past sixteen', () => {
    const result = meterOf(19, true).lit;

    expect(result).toBe(16);
  });

  /** A refused save keeps the watch on its last layouts, so the bar has to say so even under sixteen. */
  test('turns red when the save was refused', () => {
    const result = meterOf(12, true);

    expect([result.level, result.line]).toEqual(['full', '12 of 16 plugin readings used. Too many readings to save. Remove a reading or a plugin panel.']);
  });
});

describe('placePanel', () => {
  /** A Place that taps through to a toast saying no room is worse than a greyed button that says why. */
  test('holds back a panel when the layout has no room', () => {
    const full = storeWith(FULL, 0);

    const result = placePanel(area(full), 0, { ...(draftFor(newEditId('1x2'), []) as PanelDef), id: 'p1' });

    expect(result).toEqual({ tile: null, reason: FAKE_NO_ROOM });
  });
});

describe('complicationRows', () => {
  /** The tab always shows the five, so one missing would leave the wearer unable to reach its variations. */
  test('lists all five complications in order, picked or not', () => {
    const result = complicationRows(area(storeWith(null, 0, picked(2))), 0).map((row) => [row.number, row.picked]);

    expect(result).toEqual([
      [1, true],
      [2, true],
      [3, false],
      [4, false],
      [5, false],
    ]);
  });

  /** A picked complication with no variation still needs every size to look at, or the wearer cannot see how it would look before making one. */
  test('gives a picked complication a tab at each size with nothing kept yet', () => {
    const result = complicationRows(area(storeWith(null, 0, picked(1))), 0)[0].sizes.map((each) => [each.size, each.variation, each.panel.complication]);

    expect(result).toEqual([
      ['1x2', null, 1],
      ['1x4', null, 1],
      ['2x2', null, 1],
      ['2x4', null, 1],
    ]);
  });

  /** The tab with a variation shows that variation and says it is on the watch, so a look change lands on the panel the watch draws. */
  test('marks the size with a variation and the size on the watch', () => {
    const result = complicationRows(area(withVariation()), 0)[1].sizes.map((each) => [each.size, each.variation !== null, each.onWatch]);

    expect(result).toEqual([
      ['1x2', true, true],
      ['1x4', false, false],
      ['2x2', false, false],
      ['2x4', false, false],
    ]);
  });

  /** Delete takes a variation off every layout, so the tab on the watch has to say where else it sits. */
  test('says where else the size on the watch sits', () => {
    const start = withVariation();
    const id = start.doc.library[0].id as string;
    const doc = fakeApply({ ...start.doc, night: 1 }, { type: 'place', layout: 1, tile: { kind: 'plugin', panel: id }, at: 0 }).face;

    const result = complicationRows(area({ ...start, doc }), 0)[1].sizes.map((each) => each.where);

    expect(result).toEqual(['on Night', '', '', '']);
  });

  /** A new variation kept from the editor has to show under its complication, unplaced, rather than land on the watch. */
  test('lists a variation added from the editor as not placed', () => {
    const start = storeWith(null, 0);
    const draft = draftFor(newEditId('2x2', 3), start.doc.library) as PanelDef;
    const doc = saveOf(PORTS, start.doc, draft, []).next;

    const result = complicationRows(area({ ...start, doc }), 0)[2].variations.map((each) => [each.size, each.where]);

    expect(result).toEqual([['2×2', 'not placed']]);
  });

  /** Taking a variation off the last layout must not lose its look, or placing it again starts over. */
  test('keeps a variation taken off its last layout', () => {
    const store = withVariation();
    const doc = fakeApply(store.doc, { type: 'remove', layout: 0, panel: store.doc.library[0].id as string }).face;

    const result = complicationRows(area({ ...store, doc }), 0)[1].variations.map((each) => [each.size, each.where]);

    expect(result).toEqual([['1×2', 'not placed']]);
  });

  /** Delete is the one way a variation goes, and it has to take the panel off the watch with it. */
  test('drops a deleted variation from the card and the layout', () => {
    const store = withVariation();
    const doc = fakeApply(store.doc, { type: 'deletePanel', id: store.doc.library[0].id as string }).face;

    const result = [complicationRows(area({ ...store, doc }), 0)[1].variations.length, PORTS.layouts(doc)[0].length];

    expect(result).toEqual([0, 0]);
  });

  /** A second variation at a size, as an import can bring in, filled a library slot that nothing on the page could open or delete. */
  test('lists a variation no size shows under its picked complication', () => {
    const store = withVariation();
    const twin = { ...store.doc.library[0], id: 'p9' };
    const doc = fakeApply(store.doc, { type: 'library', library: [...store.doc.library, twin], note: '' }).face;

    const result = complicationRows(area({ ...store, doc }), 0)[1].extra.map((each) => each.panel.id);

    expect(result).toEqual(['p9']);
  });

  /** A complication unassigned in the Pebble app still has its variations in the library and on layouts, and its card is the only place to delete them. */
  test('lists the variations of a complication left unassigned', () => {
    const store = withVariation();

    const result = complicationRows(area({ ...store, catalogue: picked(1) }), 0)[1];

    expect([result.picked, result.variations.map((each) => each.size)]).toEqual([false, ['1×2']]);
  });
});

describe('whereOf', () => {
  /** A layout with no job is still on the watch's list, so the wearer needs its name to find the panel. */
  test('names a layout with no job by its name', () => {
    const start = storeWith(null, 0);
    const doc = fakeApply(start.doc, { type: 'add', layout: 2, tile: { kind: 'complication', complication: 1, size: '1x2' } }).face;

    const result = whereOf(PORTS, doc, doc.library[0].id as string);

    expect(result).toBe('on Look 3');
  });
});

describe('cardSummary', () => {
  /** A plugin panel following nothing yet, as the editor's New Panel makes it. */
  const HOME: PanelDef = { ...(draftFor(newEditId('1x2'), []) as PanelDef), id: 'p1', name: 'Home' };

  /** The card's line said on Day right before the badge saying it is on the open layout, the same place twice. */
  test('leaves the open layout to the badge and names only where else the panel sits', () => {
    const doc = fakeApply({ ...fakeFace(), night: 1 }, { type: 'savePanel', panel: HOME }).face;
    const onDay = fakeApply(doc, { type: 'place', layout: 0, tile: { kind: 'plugin', panel: 'p1' }, at: 0 }).face;
    const onBoth = fakeApply(onDay, { type: 'place', layout: 1, tile: { kind: 'plugin', panel: 'p1' }, at: 0 }).face;

    const result = [cardSummary(PORTS, onDay, HOME, 0), cardSummary(PORTS, onBoth, HOME, 0)];

    expect(result).toEqual(['1×2 · 1 field', '1×2 · 1 field · on Night']);
  });
});

describe('a pick changed under a variation', () => {
  const BATTERY = { category: 'phone', item: 'battery', index: 0, property: 'level' };
  const STEPS = { category: 'health', item: 'today', index: 0, property: 'steps' };

  /** Complication 1 picked as the battery or the steps, as the Pebble app sets it. */
  function pickedAs(pick: typeof BATTERY, value: string): PanelCatalogue {
    return { plugins: [], copy: {}, complications: [{ number: 1, label: 'Complication 1', value, pick, reading: '' }] };
  }

  /** Complication 1 placed on the day layout by a tap while it shows the battery, with a goal set on it. */
  function placedOnBattery() {
    const catalogue = pickedAs(BATTERY, 'Phone: Battery');
    const start = storeWith(null, 0, catalogue);
    const placed = fakeApply(start.doc, { type: 'add', layout: 0, tile: stampedTile(catalogue, 1, '1x2') }).face;
    const panel = placed.library[0];
    const doc = fakeApply(placed, { type: 'savePanel', panel: { ...panel, gauges: [{ mode: 'goal', goal: 80, word: 'goal' }] } }).face;

    return { ...start, doc };
  }

  /** A panel a tap makes has to remember its pick, or a later change of pick in the Pebble app goes unnoticed. */
  test('stamps a panel a tile makes with the pick it shows', () => {
    const result = placedOnBattery().doc.library[0].madeFor;

    expect(result).toEqual({ ...BATTERY, value: 'Phone: Battery' });
  });

  /** The whole point: a pick changed in the Pebble app since the panel was made warns on the variation, naming what to check. */
  test('warns once the pick changed since the variation was made', () => {
    const steps = pickedAs(STEPS, 'Health: Steps');
    const doc = placedOnBattery().doc;
    const panel = complicationRows(area({ doc, catalogue: steps, written: fakeWrite(doc) }), doc.day)[0].variations[0].panel;

    const result = warningOf({ ...panel, header: 'own' }, steps);

    expect(result).toBe('Made for Phone: Battery, now showing Health: Steps. Check its header text. Check its goal.');
  });

  /** A bar from the plugin follows the new reading on its own, so only a goal set for the old one needs checking. */
  test('leaves the goal out of the warning for a variation without one', () => {
    const result = warningOf({ ...placedOnBattery().doc.library[0], header: 'own', gauges: [{ mode: 'plugin' }] }, pickedAs(STEPS, 'Health: Steps'));

    expect(result).toBe('Made for Phone: Battery, now showing Health: Steps. Check its header text.');
  });

  /** With no text or goal of its own a variation shows the new pick as it should, so a sign there could never be cleared by looking. */
  test('says nothing on a variation with neither its own header text nor a goal', () => {
    const result = warningOf({ ...placedOnBattery().doc.library[0], header: 'field', gauges: [{ mode: 'plugin' }] }, pickedAs(STEPS, 'Health: Steps'));

    expect(result).toBe('');
  });

  /** Each variation warns until it is saved, so saving one must not clear the warning on another. */
  test('keeps the warning on a variation not saved since the pick changed', () => {
    const steps = pickedAs(STEPS, 'Health: Steps');
    const start = placedOnBattery();
    const draft = draftFor(newEditId('2x2', 1), start.doc.library, start.catalogue) as PanelDef;
    const two = saveOf(PORTS, start.doc, draft, []).next;
    const saved = saveOf(PORTS, two, restamped(two.library[0], steps), []).next;

    const result = saved.library.map((panel) => stampChange(panel, steps));

    expect(result).toEqual([null, { was: 'Phone: Battery', now: 'Health: Steps' }]);
  });
});

describe('placeComplication', () => {
  /** Place sits under a size tab, so it has to put the complication on at that size and no other. */
  test('places at the size its tab shows', () => {
    const store = storeWith(null, 0);

    const result = placeComplication(area(store), 0, 2, '2x2').tile;

    expect(result).toEqual(stampedTile(store.catalogue, 2, '2x2'));
  });

  /** A Place that does nothing on a full watch reads as broken, so the card says why instead. */
  test('says why on a watch with no room', () => {
    const store = storeWith(FULL, 0);

    const result = placeComplication(area(store), 0, 2, '1x2');

    expect(result).toEqual({ tile: null, reason: FAKE_NO_ROOM });
  });
});

describe('rowSize', () => {
  /** The row is what the wearer taps to change the complication on the watch, so it has to open at the size the watch shows. */
  test('opens at the size the open layout shows before a styled one', () => {
    const start = storeWith(null, 0);
    const placed = fakeApply(start.doc, { type: 'add', layout: 0, tile: { kind: 'complication', complication: 2, size: '2x2' } }).face;
    const doc = saveOf(PORTS, placed, draftFor(newEditId('1x2', 2), placed.library) as PanelDef, []).next;

    const result = rowSize(complicationRows(area({ ...start, doc }), 0)[1]).size;

    expect(result).toBe('2x2');
  });

  /** Off the open layout the row would otherwise picture a size the wearer never styled while a styled one waits further along. */
  test('opens at the first styled size while the open layout shows none', () => {
    const start = storeWith(null, 0);
    const doc = saveOf(PORTS, start.doc, draftFor(newEditId('1x4', 2), start.doc.library) as PanelDef, []).next;

    const result = rowSize(complicationRows(area({ ...start, doc }), 0)[1]).size;

    expect(result).toBe('1x4');
  });
});

describe('rowLine and sizeMark', () => {
  /** Complication 1 placed by a tap while it shows the battery with its own header text, then read again once the Pebble app picks the steps. */
  function changedPick() {
    const battery = { category: 'phone', item: 'battery', index: 0, property: 'level' };
    const steps = { category: 'health', item: 'today', index: 0, property: 'steps' };
    const was: PanelCatalogue = { plugins: [], copy: {}, complications: [{ number: 1, label: 'Complication 1', value: 'Phone: Battery', pick: battery, reading: '' }] };
    const now: PanelCatalogue = { plugins: [], copy: {}, complications: [{ number: 1, label: 'Complication 1', value: 'Health: Steps', pick: steps, reading: '' }] };
    const start = storeWith(null, 0, was);
    const placed = fakeApply(start.doc, { type: 'add', layout: 0, tile: stampedTile(was, 1, '1x2') }).face;
    const doc = fakeApply(placed, { type: 'savePanel', panel: { ...placed.library[0], header: 'own', ownText: 'BATT' } }).face;

    return complicationRows(area({ ...start, doc, catalogue: now }), 0)[0];
  }

  /** The row is all the tab shows, so without the sign a changed pick is only found by opening every complication. */
  test('leads the row with a warning sign once a pick changed', () => {
    const result = rowLine(changedPick());

    expect(result).toBe('⚠\u00a0Health: Steps');
  });

  /** The size tabs have to say which size the warning is on, or the wearer taps through every size to find it. */
  test('marks the size whose pick changed', () => {
    const result = changedPick().sizes.map(sizeMark);

    expect(result).toEqual(['⚠ On Watch', undefined, undefined, undefined]);
  });
});

describe('Place on the Plugins page', () => {
  /** The watch is out of view on this page, so without a toast a stray Place goes on with no way back but finding it. */
  test('names what went on with Undo, and one Undo takes it off', () => {
    const start = fakeState(fakeFace());
    const tile = stampedTile(picked(4), 2, '1x2');
    const placed = fakeReduce(start, { type: 'change', change: { type: 'add', layout: 0, tile, note: placedLine('Complication 2', PORTS.layoutName(start.history.now.face, 0)) } });

    const result = [placed.toast, PORTS.layouts(fakeReduce(placed, { type: 'undo' }).history.now.face)[0].length];

    expect(result).toEqual([{ text: 'Placed Complication 2 on Look 1', undo: true }, 0]);
  });
});

describe('a face with its own readings budget', () => {
  /** The made up face showing four readings at most, as a face with four slots does. */
  const FOUR = { ...fakePorts(), readings: 4 };

  /** A plugin panel with one field, not placed yet. */
  const ONE: PanelDef = { ...(draftFor(newEditId('1x2'), []) as PanelDef), id: 'p1', name: 'Den', from: { plugin: { uuid: 'u', name: 'Home' }, source: 'home/sensors', instance: { id: 'a', label: 'A' }, fields: ['temperature'] } };

  /** A face that shows four readings read "of 16" and let a fifth panel go on, which the watch had no slot to draw. */
  test('counts the bar and holds back a tile against the face budget', () => {
    const store = storeWith(null, 4);

    const result = [meterOf(3, false, 4), placePanel({ ...area(store), ports: FOUR }, 0, ONE).reason, placePanel(area(store), 0, ONE).reason];

    expect(result).toEqual([{ line: '3 of 4 plugin readings used. 1 left.', level: 'near', lit: 3, pips: 4 }, 'Remove a reading to add another.', undefined]);
  });
});

describe('a face with one look or its own noun', () => {
  /** The made up face's answers with no names of its own for its looks and no jobs. */
  const PLAIN = { ...fakePorts(), layoutName: undefined, jobs: undefined };

  /** The same, calling its looks Setups. */
  const SETUPS = { ...PLAIN, noun: { one: 'Setup', many: 'Setups' } };

  /** A plugin panel in the library. */
  const DEN: PanelDef = { ...(draftFor(newEditId('1x2'), []) as PanelDef), id: 'p1', name: 'Den' };

  /** A face with one look read "On Layout 1", and a face of setups read "on Day and Layout 3" for jobs it does not have. */
  test('names a look by the face noun, or as the watch for a face with one look', () => {
    const one: FakeFace = { ...fakeFace(), library: [DEN], looks: [fakeLook(['p1', null, null, null])] };
    const three: FakeFace = { ...fakeFace(), library: [DEN], looks: [fakeLook([null, null]), fakeLook(['p1', null]), fakeLook([null, null])] };

    const result = [lookName(PLAIN, one, 0), onThisLook(PLAIN, one), whereOf(SETUPS, three, 'p1'), onThisLook(SETUPS, three), lookName(PORTS, three, 1)];

    expect(result).toEqual(['the Watch', 'on the watch', 'on Setup 2', 'on this setup', 'Look 2']);
  });
});
