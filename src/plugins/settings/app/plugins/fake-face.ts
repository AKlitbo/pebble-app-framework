/**
 * A made up face for the plugin pages' specs, so they run with no real face. Its looks are rows of spots, each
 * spot taking the sizes it lists and holding one panel, and its answers to the plugin pages are the plainest a
 * face could give. The specs pin the plugin pages over it, and a face's own specs pin its own answers.
 *
 * Nothing in the app imports it, so a face's page never bundles it.
 */

import { panelSettings } from '../../../../ts/readings/plugin-panels';
import type { PanelSize, SlotAssignment } from '../../../../ts/readings/plugin-panels';
import type { ShellChange } from '../store/doc';
import type { FaceModel, FaceOutcome, Written } from '../types';
import { deletePanel, duplicatePanel, savePanel, savePlace, secondCopy, tilePanel, tileSize } from './library-edits';
import { SAVE_REFUSED, placedLine } from './model';
import type { PluginRules } from './page-state';
import type { LibraryPanel, PanelTile } from './plugin-view';
import type { PanelControls, PickRow, PluginPorts } from './ports';

/** The four sizes, with the names the made up face gives them. */
export const FAKE_SIZES: { key: PanelSize; label: string }[] = [
  { key: '1x2', label: 'Small' },
  { key: '1x4', label: 'Wide' },
  { key: '2x2', label: 'Big' },
  { key: '2x4', label: 'Big Wide' },
];

/** Every size, for a spot that takes any. */
const ANY: PanelSize[] = ['1x2', '1x4', '2x2', '2x4'];

/** One spot on a look: the sizes it takes, and what it holds, a library id, a built-in panel, or nothing. */
export interface FakeSpot {
  sizes: PanelSize[];
  holds: string | null;
}

/** One look, with a name of its own or none. */
export interface FakeLook {
  name: string;
  spots: FakeSpot[];
}

/** The made up face's part of the Doc. */
export interface FakeFace {
  library: LibraryPanel[];
  looks: FakeLook[];
  day: number;
  night: number;
  quiet: number;
}

/** What a spot holds for a built-in panel, which the plugin pages never count. */
export const BUILT_IN = 'built-in';

/** Where the picker was opened: a spot, or the spot of a placed panel to swap, by its library id. */
export interface FakePickAt {
  spot: number;
  swap?: string;
}

/** The made up face's changes. */
export type FakeChange =
  | { type: 'savePanel'; panel: LibraryPanel }
  | { type: 'savePlace'; panel: LibraryPanel; layout: number; at: number }
  | { type: 'place'; layout: number; tile: PanelTile; at: number }
  | { type: 'add'; layout: number; tile: PanelTile; note?: string }
  | { type: 'remove'; layout: number; panel: string }
  | { type: 'deletePanel'; id: string }
  | { type: 'duplicatePanel'; id: string }
  | { type: 'library'; library: LibraryPanel[]; note: string };

/** Why a panel cannot go on for want of a free spot. */
export const FAKE_NO_ROOM = 'No room on the look.';

/** Why a look turns away a second copy of a panel or a complication. */
export const FAKE_ALREADY = 'Already on this look.';

/**
 * A look of spots, each taking every size unless the list says otherwise.
 *
 * @param holds What each spot holds, null for an empty one.
 * @param sizes The sizes a spot takes, by its place, for a spot that takes fewer than every size.
 * @return The look.
 */
export function fakeLook(holds: (string | null)[], sizes: Record<number, PanelSize[]> = {}): FakeLook {
  return { name: '', spots: holds.map((each, index) => ({ sizes: sizes[index] || ANY, holds: each })) };
}

/**
 * A made up face with three empty looks of four spots each, the first doing the Day job.
 *
 * @param day The first look, where it should hold something other than four empty spots.
 * @return The part.
 */
export function fakeFace(day: FakeLook = fakeLook([null, null, null, null])): FakeFace {
  return { library: [], looks: [day, fakeLook([null, null, null, null]), fakeLook([null, null, null, null])], day: 0, night: -1, quiet: -1 };
}

/** The library ids each look places. */
function layoutsOf(face: FakeFace): string[][] {
  return face.looks.map((look) => look.spots.map((spot) => spot.holds).filter((holds): holds is string => holds !== null && holds !== BUILT_IN));
}

/** What a look is called. */
function nameOf(face: FakeFace, index: number): string {
  return face.looks[index].name || 'Look ' + (index + 1);
}

/** The first spot on a look that takes a size and holds nothing, or null for none. */
function firstFree(look: FakeLook, size: PanelSize): number | null {
  const found = look.spots.findIndex((spot) => spot.holds === null && spot.sizes.includes(size));

  return found < 0 ? null : found;
}

/** A spot when it takes a size and holds nothing, or null. */
function freeAt(look: FakeLook, at: number, size: PanelSize): number | null {
  const spot = look.spots[at];

  return spot && spot.holds === null && spot.sizes.includes(size) ? at : null;
}

/** A copy of the part with one spot on one look holding something new. */
function withSpot(face: FakeFace, layout: number, at: number, holds: string | null): FakeFace {
  const looks = face.looks.map((look, index) => (index === layout ? { ...look, spots: look.spots.map((spot, each) => (each === at ? { ...spot, holds } : spot)) } : look));

  return { ...face, looks };
}

/** Why a placed panel keeps its size, which the made up face says no more about. */
const FAKE_SIZE_NOTE = 'A placed panel keeps its size.';

/** Puts a tile on a spot, making a complication's variation at the size when the library has none. */
function place(face: FakeFace, layout: number, tile: PanelTile, at: number): FaceOutcome<FakeFace> {
  const size = tileSize(face.library, tile);

  if (secondCopy(face.library, layoutsOf(face)[layout], tile)) {
    return { face, note: FAKE_ALREADY };
  }

  if (!size || freeAt(face.looks[layout], at, size) === null) {
    return { face };
  }

  const made = tilePanel(face.library, tile);

  if (!('panel' in made)) {
    return { face, note: made.note };
  }

  return { face: withSpot({ ...face, library: made.library }, layout, at, made.panel), placed: made.panel };
}

/**
 * Makes one of the made up face's changes over the plugin's library edits, the way a face's model would.
 *
 * @param face The part.
 * @param change The change.
 * @return The part after it, with the toast's line and what it placed.
 */
export function fakeApply(face: FakeFace, change: FakeChange): FaceOutcome<FakeFace> {
  switch (change.type) {
    case 'savePanel': {
      const saved = savePanel(face.library, layoutsOf(face), change.panel, () => FAKE_SIZE_NOTE);

      return saved.library ? { face: { ...face, library: saved.library } } : { face, note: saved.note };
    }

    case 'savePlace': {
      const save = (part: FakeFace) => fakeApply(part, { type: 'savePanel', panel: change.panel });
      const placeIt = (saved: FakeFace) => place(saved, change.layout, { kind: 'plugin', panel: change.panel.id as string }, change.at);

      return savePlace(face, save, placeIt, placedLine(change.panel.name, nameOf(face, change.layout)));
    }

    case 'place':
      return place(face, change.layout, change.tile, change.at);

    case 'add': {
      const size = tileSize(face.library, change.tile);
      const at = size ? firstFree(face.looks[change.layout], size) : null;

      if (at === null) {
        return { face, note: FAKE_NO_ROOM };
      }

      const outcome = place(face, change.layout, change.tile, at);

      return change.note && outcome.face !== face ? { ...outcome, note: change.note } : outcome;
    }

    case 'remove': {
      const at = face.looks[change.layout].spots.findIndex((spot) => spot.holds === change.panel);
      const panel = face.library.find((each) => each.id === change.panel);

      return at < 0 ? { face } : { face: withSpot(face, change.layout, at, null), note: 'Removed ' + (panel ? panel.name : 'the panel') };
    }

    // the library edit leaves the looks to the face, so the made up face empties every spot holding the panel
    case 'deletePanel': {
      const deleted = deletePanel(face.library, change.id);

      if (!deleted.library) {
        return { face };
      }

      const looks = face.looks.map((look) => ({ ...look, spots: look.spots.map((spot) => (spot.holds === change.id ? { ...spot, holds: null } : spot)) }));

      return { face: { ...face, looks, library: deleted.library }, note: deleted.note };
    }

    case 'duplicatePanel': {
      const copied = duplicatePanel(face.library, change.id);

      return copied.library ? { face: { ...face, library: copied.library }, note: copied.note } : { face, note: copied.note };
    }

    case 'library':
      return { face: { ...face, library: change.library }, note: change.note };
    default:
      return { face };
  }
}

/**
 * What a save of the made up face writes, as far as the plugin pages read it: the readings it takes, and why
 * it would be refused.
 *
 * @param face The part.
 * @param last What the last save handed out, or null.
 * @return What the save writes.
 */
export function fakeWrite(face: FakeFace, last: SlotAssignment | null = null): Written {
  const ids = layoutsOf(face);
  const watch = [face.day, face.night, face.quiet].filter((index) => index >= 0).map((index) => ids[index]);
  const before: SlotAssignment = { numbers: {}, slots: { ...(last ? last.slots : {}) }, sizes: { ...(last ? last.sizes : {}) }, used: 0, over: false, repacked: false };
  const assignment = panelSettings(ids, watch, face.library, before).assignment;

  return { values: {}, refused: assignment.over ? SAVE_REFUSED : null, readings: assignment.used, assignment: assignment.over ? null : assignment };
}

/** The changes whose toast offers Undo. */
const OFFERS_UNDO: FakeChange['type'][] = ['remove', 'deletePanel', 'library', 'savePlace', 'add'];

/** The made up face's model, as far as the shell's reducer reads it. */
export const FAKE_MODEL: Pick<FaceModel<FakeFace, FakeChange>, 'apply' | 'offersUndo' | 'givesWay' | 'keepsToast'> = {
  apply: (face, change) => fakeApply(face, change),
  offersUndo: (change) => OFFERS_UNDO.includes(change.type),
  givesWay: (change) => change.type === 'remove' || change.type === 'deletePanel' || change.type === 'library',
  keepsToast: () => true,
};

/** What the plugin page's half of the reducer asks of the made up face's changes. */
export const FAKE_RULES: PluginRules<FakeFace, FakeChange> = {
  library: (face) => face.library,
  deleted: (change: FakeChange | ShellChange) => (change.type === 'deletePanel' ? change.id : undefined),
  header: (change: FakeChange | ShellChange) => (change.type === 'savePanel' && change.panel.id ? { id: change.panel.id, header: change.panel.header } : undefined),
};

/**
 * The made up face's answers to the plugin pages, on a square watch or a round one.
 *
 * @param round Whether the watch is round.
 * @param controls The editor's look controls the face turns off, or undefined for every one shown.
 * @return The ports.
 */
export function fakePorts(round = false, controls?: PanelControls): PluginPorts<FakeFace, FakeChange, number, FakePickAt> {
  return {
    sizes: FAKE_SIZES,
    hasPanels: true,
    round,
    controls,
    chars: { label: "[A-Z0-9 /.'+:-]", digitGroup: ',' },
    panelPx: (size) => ({ width: size.endsWith('x4') ? 144 : 72, height: size.startsWith('2') ? 72 : 36 }),
    library: (face) => face.library,
    layouts: layoutsOf,
    layoutName: nameOf,
    jobs: (face) => ({ day: face.day, night: face.night, quiet: face.quiet }),
    firstSpot: (face, layout, size) => firstFree(face.looks[layout], size),
    spotFor: (face, layout, at, size) => freeAt(face.looks[layout], at, size),
    hasRoom: (face, layout, size) => firstFree(face.looks[layout], size) !== null,
    noRoom: () => FAKE_NO_ROOM,
    sizeNote: () => '',
    apply: fakeApply,
    write: (face, last) => fakeWrite(face, last),
    savePanel: (panel) => ({ type: 'savePanel', panel }),
    savePlace: (panel, layout, at) => ({ type: 'savePlace', panel, layout, at }),
    add: (layout, tile, note) => ({ type: 'add', layout, tile, note }),
    takeOff: (face, layout, panel) => (layoutsOf(face)[layout].includes(panel) ? { type: 'remove', layout, panel } : null),
    deletePanel: (id) => ({ type: 'deletePanel', id }),
    duplicatePanel: (id) => ({ type: 'duplicatePanel', id }),
    captionRoom: (_view, panel) => (panel.size.startsWith('2') ? 2 : 0),
    boxColours: () => ({ accent: '#ff5500', value: '#ffffff', icon: '#ffffff', sub: '#aaaaaa', background: '#000000' }),
    Preview: () => null,
    pickList: (_face, _layout, _at, catalogue) => {
      const rows: PickRow[] = catalogue.complications.map((each) => ({ key: 'c' + each.number, title: 'Complication ' + each.number, line: each.value, size: '1x2', tile: { kind: 'complication', complication: each.number, size: '1x2' } }));

      return { sections: [{ name: 'Complications', rows }], sizes: rows.length > 0 ? ['1x2'] : [] };
    },
    isSwap: (at) => Boolean(at.swap),
    pickSize: (_face, _layout, _at, sizes) => sizes[0] || null,
    pickChange: (at, layout, row) => (row.tile ? { type: 'place', layout, tile: row.tile as PanelTile, at: at.spot } : null),
    pickSpot: (face, layout, at, size) => (at.swap ? null : freeAt(face.looks[layout], at.spot, size)),
    pickPicture: () => null,
  };
}
