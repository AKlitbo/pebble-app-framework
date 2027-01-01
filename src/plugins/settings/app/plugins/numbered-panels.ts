/**
 * The rules for a face whose looks name a library panel by its watch number: how a cell names its panel, how a
 * panel is numbered, taken off, and left out of a code that leaves this phone, and how the three Plugin panel
 * stores are read into the face's part and written back from one slot handout.
 *
 * A cell here is a number the face saves for one spot on a look, such as a grid cell's id or a slot's pick. A
 * cell holding a Plugin panel names it by its watch number, 1 to 16, and the face says how in its `PanelLists`.
 * Inside the page each library panel that sits anywhere keeps that number in `number`, so every rule the face's
 * own readouts follow, such as a swap or a copy between looks, moves a Plugin panel the same way. The save hands
 * the numbers out again and writes each cell from what it handed out, so the codes and READINGS_PANELS always
 * name the same panel.
 */

import { readReadingsPanels } from '../../../../ts/pkjs/wire';
import { assignmentFrom, panelSettings, panelsFromKept, readKeptPanels, readLibraryState } from '../../../../ts/readings/plugin-panels';
import type { PanelCatalogue, PanelDef, PanelSize, SlotAssignment } from '../../../../ts/readings/plugin-panels';
import { readText } from '../store/values';
import type { Settings } from '../store/values';
import type { FaceOutcome } from '../app.models';
import { deletePanel, duplicatePanel, savePanel } from './library-edits';
import { PANEL_NUMBERS, SAVE_REFUSED, newPanelId } from './model';
import type { LibraryPanel } from './plugin-view';
import { withControls } from './ports';
import type { LibraryChange, PanelControls } from './ports';

/** The library's key, which the watch never reads. */
export const LIBRARY_KEY = 'READINGS_PANEL_LIBRARY';

/** Where each placed reading sits, which the watch reads. */
export const PANELS_KEY = 'READINGS_PANELS';

/** The placed panels the watch keeps for a reinstall. */
export const KEPT_KEY = 'READINGS_PANELS_KEPT';

/** Every key the Plugin panel stores take. */
export const PANEL_KEYS: readonly string[] = [LIBRARY_KEY, PANELS_KEY, KEPT_KEY];

/** What these rules read from the face's part: its library and which looks do the Day, Night, and Quiet Time jobs. */
export interface NumberedFace {
  library: LibraryPanel[];
  day: number;
  night: number;
  quiet: number;
}

/** How a face's cells name library panels by watch number, and where its part keeps its lists of cells. */
export interface PanelLists<F> {
  /** The watch number a cell names, 1 to 16, or null for a cell holding one of the face's own readouts. */
  numberOf(cell: number): number | null;
  /** The cell naming a watch number in place of one holding a Plugin panel, such as at the same shape. */
  withNumber(cell: number, number: number): number;
  /** The size a cell holding a Plugin panel places it at, for a library rebuilt from what the watch kept. */
  sizeOf(cell: number): PanelSize;
  /** What a cell becomes when its panel is taken off, or when a save could not fit it. */
  removed: number;
  /** What a cell becomes when its panel cannot come along: in a code leaving this phone, or read with no library panel holding its number. */
  dropped: number;
  /**
   * The look controls a library rebuilt from the watch comes back at the defaults of, usually the ports' own
   * `controls`. Left out, a rebuilt panel keeps the look the watch kept.
   */
  controls?: PanelControls;
  /**
   * The part with every list it holds passed through a change, saved or only remembered while the page is open,
   * the looks first. The rules also read the lists through it, so a list left out here is neither checked nor
   * cleared. A number only a remembered list holds counts as taken, so a list brought back never names another
   * panel. A list the change hands back as it was can keep its owner as it was.
   */
  mapLists(face: F, change: (cells: number[]) => number[]): F;
  /**
   * The lists a save writes: one for each look in the plugin pages' order, an empty look as no cells, then any more
   * the watch keeps beside the looks, which the watch's kept panels hold too. Each is the very list `mapLists`
   * hands over, since a list `mapLists` gives that is not among these counts as only remembered.
   */
  saved(face: F): { looks: number[][]; more: number[][] };
  /** The part with every list `saved` gives passed through a change, as the codes write it. */
  mapSaved(face: F, change: (cells: number[]) => number[]): F;
}

/** What a save writes for Plugin panels, and the part with each saved list written under the numbers it handed out. */
export interface PanelsWritten<F> {
  /** The part with every Plugin panel's cells under the number the save handed out. */
  face: F;
  /** The three stores. Empty when the save was refused. */
  values: Settings;
  /** How many readings the placed panels take. */
  readings: number;
  /** Why the looks are left out, or null. */
  refused: string | null;
  /** Where the save put each reading, or null for a refused save. */
  assignment: SlotAssignment | null;
}

/**
 * The library changes that need no spot on a look: the plugin pages' save, delete, and copy, and a whole new
 * library, such as an import, with the line its toast says.
 */
export type NumberedLibraryChange = LibraryChange | { type: 'library'; library: LibraryPanel[]; note?: string };

/** The rules over one face's lists, which `numberedPanels` gives. */
export interface NumberedPanels<F extends NumberedFace> {
  /**
   * The library panel a cell stands for: the one holding the cell's watch number.
   *
   * @param library The library.
   * @param cell The cell.
   * @return The panel, or undefined for one of the face's own readouts or a number no panel holds.
   */
  panelOf(library: readonly LibraryPanel[], cell: number): LibraryPanel | undefined;
  /**
   * The library ids a list's cells place, each once, in cell order.
   *
   * @param library The library.
   * @param cells The cells.
   * @return The ids.
   */
  placedIn(library: readonly LibraryPanel[], cells: readonly number[]): string[];
  /**
   * Every saved list's placed Plugin panels by library id, as the plugin pages and the readings budget count them.
   * This is the face's `layouts` port.
   *
   * @param face The part.
   * @return One list of ids for each list `saved` gives, the looks first.
   */
  layoutIds(face: F): string[][];
  /**
   * The part with a library panel holding a watch number, ready to be placed. A panel that sits somewhere keeps its
   * number. One that sits nowhere keeps the number it was read with while no other panel holds it, so a panel placed
   * again on a reopened page reads the slots it had, and otherwise takes the lowest free one.
   *
   * @param face The part.
   * @param id The library panel's id.
   * @return The part and the panel's number, or null when every number is held by another panel.
   */
  numbered(face: F, id: string): { face: F; number: number } | null;
  /**
   * A list's cells with every Plugin panel dropped. A code going to another phone leaves them out, since its
   * numbers would name that phone's panels, and so does a code pasted in from one.
   *
   * @param cells The cells.
   * @return The cells, each Plugin panel as the face's `dropped`.
   */
  withoutPlugins(cells: readonly number[]): number[];
  /**
   * A list's cells with every Plugin panel whose number no library panel holds dropped, which is how the page reads a
   * list after the library was lost or one that came in from somewhere else. The watch would find no record to draw
   * for such a number either.
   *
   * @param cells The cells.
   * @param library The library.
   * @return The cells, the same list when nothing is dropped.
   */
  keptPlugins(cells: readonly number[], library: readonly LibraryPanel[]): number[];
  /**
   * The part with a library panel taken off every list it holds, remembered ones included, so no list names a number
   * the library is about to lose.
   *
   * @param face The part.
   * @param id The library panel's id.
   * @return The part.
   */
  offEverywhere(face: F, id: string): F;
  /**
   * The part with a library panel taken off only the lists the page remembers and never saves. A panel whose size
   * changes comes off them, since a move back would give it cells laid out for its old size.
   *
   * @param face The part.
   * @param id The library panel's id.
   * @return The part.
   */
  offRemembered(face: F, id: string): F;
  /**
   * A list's cells with each Plugin panel written under the number a save handed out. A panel the save handed no
   * number becomes the face's `removed`, which only happens to one the save could not fit.
   *
   * @param cells The cells.
   * @param library The library, with the numbers the page holds.
   * @param numbers The numbers the save handed out, by library id.
   * @return The cells.
   */
  listNumbered(cells: readonly number[], library: readonly LibraryPanel[], numbers: Record<string, number>): number[];
  /**
   * A list's cells with a library panel taken off, for a face taking it off one look.
   *
   * @param library The library.
   * @param cells The look's cells.
   * @param id The library panel's id.
   * @return The cells with the panel as the face's `removed`, and the panel, or null when the list does not hold it.
   */
  takeOff(library: readonly LibraryPanel[], cells: readonly number[], id: string): { cells: number[]; panel: LibraryPanel } | null;
  /**
   * Makes one of the library changes that need no spot, keeping every list's cells on the panel they name.
   *
   * A cell finds its panel by the number the page holds, so a saved panel keeps the library's number whatever the
   * editor's copy carries, and a whole new library keeps the number of each panel the page already has, with a
   * panel new to it coming in with none. A number brought in from another library never lands on one a placed
   * panel holds. A panel the change takes out of the library comes off every list first, while its number still
   * finds its cells. A panel that comes back at another size comes off the lists the page only remembers, since a
   * move back would give it cells laid out for its old size.
   *
   * @param face The part.
   * @param change The change.
   * @param sizeNote Why a placed panel keeps its size, for a save that would change it.
   * @return The part after it, or the same part with why it was turned away.
   */
  applyLibrary(face: F, change: NumberedLibraryChange, sizeNote: (panel: LibraryPanel) => string): FaceOutcome<F>;
  /**
   * The part with its Plugin panel library read in, and every list's Plugin panels checked against it.
   *
   * An empty library with placed panels the watch kept is a reinstall, or a phone that lost its settings and got the
   * watch's back, so the library is rebuilt from what the watch kept, at the defaults of the look controls the face
   * leaves out. Without that every placed panel would read as dropped and the first save would write it away. A cell
   * whose number no library panel holds then reads as dropped, since the watch has no record to draw for it either.
   *
   * @param face The part as the face read its looks, with any library.
   * @param values The settings the phone keeps.
   * @param catalogue The phone's plugins, which name a rebuilt panel.
   * @return The part with its library.
   */
  readPanels(face: F, values: Record<string, unknown>, catalogue: PanelCatalogue | null): F;
  /**
   * What one save writes for Plugin panels, from one slot handout.
   *
   * Every saved list counts, the looks with no job too, since a list names a panel only by its number. The numbers
   * the page holds go in first, so a placed panel keeps its number and the codes stay as they are, and the slots
   * start from the last save's, so a reading keeps its place on the watch. The saved lists are then written under the
   * numbers the handout settled on. With more readings than the watch has, the stores are left out and the save is
   * refused, so the watch keeps the last looks that fit.
   *
   * @param face The part.
   * @param last What the last save handed out, or null for none.
   * @return The stores, the count, and the part as the codes write it.
   */
  writePanels(face: F, last: SlotAssignment | null): PanelsWritten<F>;
}

/**
 * A library read back with an id of its own for every panel, and each watch number held by one panel at most. A
 * number past the watch's, or one two panels claim, is let go, and the panel waits for a new one when it is placed.
 * A cell naming a number past the watch's would make the watch refuse the whole code. A panel with no id, or one
 * another panel claimed first, gets an id no panel in the text has, since two panels under one id are placed,
 * taken off, and saved as one.
 */
function cleanLibrary(panels: readonly PanelDef[]): LibraryPanel[] {
  const library: LibraryPanel[] = [];
  const numbers = new Set<number>();
  const ids = new Set<string>();

  panels.forEach((panel) => {
    const own = panel.id !== undefined && panel.id !== '' && !ids.has(panel.id);
    const kept: LibraryPanel = own ? { ...panel } : { ...panel, id: newPanelId([...panels, ...library]) };

    ids.add(kept.id as string);
    const usable = Number.isInteger(kept.number) && (kept.number as number) >= 1 && (kept.number as number) <= PANEL_NUMBERS;

    // a number two panels claim belongs to the first
    if (kept.number !== undefined && (!usable || numbers.has(kept.number))) {
      delete kept.number;
    }

    if (kept.number !== undefined) {
      numbers.add(kept.number);
    }

    library.push(kept);
  });

  return library;
}

/** A library panel with its number let go, as one that sits nowhere gives it up to the panel taking it. */
function withoutNumber(panel: LibraryPanel): LibraryPanel {
  const rest = { ...panel };

  delete rest.number;
  return rest;
}

/** A panel with the number the library holds for its id, or none for a panel the library does not hold yet. */
function withPageNumber(library: readonly LibraryPanel[], panel: LibraryPanel): LibraryPanel {
  const held = library.find((each) => each.id === panel.id);
  const kept: LibraryPanel = { ...panel };

  delete kept.number;
  return held && held.number !== undefined ? { ...kept, number: held.number } : kept;
}

/** A list with each cell passed through a change, the same list when no cell changes. */
function mapCells(cells: readonly number[], change: (cell: number) => number): number[] {
  const next = cells.map(change);

  return next.some((cell, index) => cell !== cells[index]) ? next : (cells as number[]);
}

/**
 * Where the watch reads each placed reading from, as the last save left it, which the next save hands out from so
 * a reading keeps its slots and does not blink to dashes while the watch catches up.
 *
 * @param face The part as read, with its library.
 * @param values The settings the phone keeps.
 * @return The handout READINGS_PANELS describes.
 */
export function readHandout(face: Pick<NumberedFace, 'library'>, values: Record<string, unknown>): SlotAssignment {
  return assignmentFrom(face.library, readReadingsPanels(readText(values, PANELS_KEY, '')));
}

/**
 * The rules for a face whose looks name library panels by watch number, over the face's own lists.
 *
 * @param lists How the face's cells name a panel, and where its part keeps them.
 * @return The rules.
 */
export function numberedPanels<F extends NumberedFace>(lists: PanelLists<F>): NumberedPanels<F> {
  const panelOf = (library: readonly LibraryPanel[], cell: number): LibraryPanel | undefined => {
    const number = lists.numberOf(cell);

    return number === null ? undefined : library.find((panel) => panel.number === number);
  };

  const placedIn = (library: readonly LibraryPanel[], cells: readonly number[]): string[] => {
    const ids: string[] = [];

    cells.forEach((cell) => {
      const panel = panelOf(library, cell);

      if (panel && panel.id && !ids.includes(panel.id)) {
        ids.push(panel.id);
      }
    });

    return ids;
  };

  // every list the part holds, read through mapLists so the two never disagree on which lists there are
  const listsOf = (face: F): number[][] => {
    const found: number[][] = [];

    lists.mapLists(face, (cells) => {
      found.push(cells);
      return cells;
    });

    return found;
  };

  const layoutIds = (face: F): string[][] => {
    const saved = lists.saved(face);

    return [...saved.looks, ...saved.more].map((cells) => placedIn(face.library, cells));
  };

  // the watch numbers some list holds, saved or only remembered, with the panel holding each
  const numbersInUse = (face: F): Map<number, string> => {
    const used = new Map<number, string>();

    listsOf(face).forEach((cells) =>
      cells.forEach((cell) => {
        const panel = panelOf(face.library, cell);

        if (panel && panel.id && panel.number !== undefined) {
          used.set(panel.number, panel.id);
        }
      })
    );

    return used;
  };

  const numbered = (face: F, id: string): { face: F; number: number } | null => {
    const panel = face.library.find((each) => each.id === id);

    if (!panel) {
      return null;
    }

    const used = numbersInUse(face);

    if (panel.number !== undefined && (used.get(panel.number) === undefined || used.get(panel.number) === id)) {
      return { face, number: panel.number };
    }

    for (let number = 1; number <= PANEL_NUMBERS; number++) {
      if (!used.has(number)) {
        const library = face.library.map((each) => (each.id === id ? { ...each, number } : each.number === number ? withoutNumber(each) : each));

        return { face: { ...face, library }, number };
      }
    }

    return null;
  };

  const withoutPlugins = (cells: readonly number[]): number[] => cells.map((cell) => (lists.numberOf(cell) === null ? cell : lists.dropped));

  const keptPlugins = (cells: readonly number[], library: readonly LibraryPanel[]): number[] => mapCells(cells, (cell) => (lists.numberOf(cell) !== null && !panelOf(library, cell) ? lists.dropped : cell));

  const takenOff = (cells: number[], library: readonly LibraryPanel[], id: string): number[] => mapCells(cells, (cell) => (panelOf(library, cell)?.id === id ? lists.removed : cell));

  const offEverywhere = (face: F, id: string): F => lists.mapLists(face, (cells) => takenOff(cells, face.library, id));

  const offRemembered = (face: F, id: string): F => {
    const saved = lists.saved(face);
    const kept = new Set([...saved.looks, ...saved.more]);

    return lists.mapLists(face, (cells) => (kept.has(cells) ? cells : takenOff(cells, face.library, id)));
  };

  const listNumbered = (cells: readonly number[], library: readonly LibraryPanel[], numbers: Record<string, number>): number[] =>
    cells.map((cell) => {
      if (lists.numberOf(cell) === null) {
        return cell;
      }

      const panel = panelOf(library, cell);
      const number = panel && panel.id ? numbers[panel.id] : undefined;

      return number === undefined ? lists.removed : lists.withNumber(cell, number);
    });

  // each placed panel's size by its watch number, the first list to place a number deciding it
  const sizesByNumber = (face: F): Record<number, PanelSize> => {
    const sizes: Record<number, PanelSize> = {};

    listsOf(face).forEach((cells) =>
      cells.forEach((cell) => {
        const number = lists.numberOf(cell);

        if (number !== null && sizes[number] === undefined) {
          sizes[number] = lists.sizeOf(cell);
        }
      })
    );

    return sizes;
  };

  const readPanels = (face: F, values: Record<string, unknown>, catalogue: PanelCatalogue | null): F => {
    let library = cleanLibrary(readLibraryState(readText(values, LIBRARY_KEY, '')).panels);
    const kept = library.length === 0 ? readKeptPanels(readText(values, KEPT_KEY, '')) : [];

    if (kept.length > 0) {
      const made: PanelDef[] = [];

      library = panelsFromKept(kept, readReadingsPanels(readText(values, PANELS_KEY, '')), sizesByNumber(face), catalogue, () => {
        const id = newPanelId(made);

        made.push({ id } as PanelDef);
        return id;
      }).map((panel) => withControls(panel, lists.controls));
    }

    return lists.mapLists({ ...face, library }, (cells) => keptPlugins(cells, library));
  };

  const writePanels = (face: F, last: SlotAssignment | null): PanelsWritten<F> => {
    const ids = layoutIds(face);
    const looks = lists.saved(face).looks.length;
    // the lists past the looks are on the watch whichever look is on, so their panels go in the kept text beside the jobs'
    const watchIds = [...[face.day, face.night, face.quiet].filter((index) => index >= 0 && index < looks).map((index) => ids[index]), ...ids.slice(looks)];
    const before: SlotAssignment = { numbers: {}, slots: { ...(last ? last.slots : {}) }, sizes: { ...(last ? last.sizes : {}) }, used: 0, over: false, repacked: false };

    face.library.forEach((panel) => {
      if (panel.id && panel.number !== undefined) {
        before.numbers[panel.id] = panel.number;
      }
    });

    const settings = panelSettings(ids, watchIds, face.library, before);
    const readings = settings.assignment.used;

    if (settings.assignment.over) {
      return { face, values: {}, readings, refused: SAVE_REFUSED, assignment: null };
    }

    const numbers = settings.assignment.numbers;

    return {
      face: lists.mapSaved(face, (cells) => listNumbered(cells, face.library, numbers)),
      values: { [PANELS_KEY]: settings.readingsPanels, [KEPT_KEY]: settings.kept, [LIBRARY_KEY]: settings.libraryText },
      readings,
      refused: null,
      assignment: settings.assignment,
    };
  };

  const takeOff = (library: readonly LibraryPanel[], cells: readonly number[], id: string): { cells: number[]; panel: LibraryPanel } | null => {
    const panel = library.find((each) => each.id === id);

    if (!panel || !cells.some((cell) => panelOf(library, cell) === panel)) {
      return null;
    }

    return { cells: takenOff(cells as number[], library, id), panel };
  };

  const applyLibrary = (face: F, change: NumberedLibraryChange, sizeNote: (panel: LibraryPanel) => string): FaceOutcome<F> => {
    switch (change.type) {
      case 'savePanel': {
        const panel = withPageNumber(face.library, change.panel);
        const before = face.library.find((each) => each.id === panel.id);
        const saved = savePanel(face.library, layoutIds(face), panel, sizeNote);

        if (!saved.library) {
          return { face, note: saved.note };
        }

        const resized = before && before.size !== panel.size ? offRemembered(face, panel.id as string) : face;

        return { face: { ...resized, library: saved.library } };
      }

      case 'deletePanel': {
        const deleted = deletePanel(face.library, change.id);

        return deleted.library ? { face: { ...offEverywhere(face, change.id), library: deleted.library }, note: deleted.note } : { face };
      }

      case 'duplicatePanel': {
        const copied = duplicatePanel(face.library, change.id);

        return copied.library ? { face: { ...face, library: copied.library }, note: copied.note } : { face, note: copied.note };
      }

      case 'library': {
        const gone = face.library.filter((panel) => panel.id && !change.library.some((each) => each.id === panel.id));
        const resized = face.library.filter((panel) => panel.id && change.library.some((each) => each.id === panel.id && each.size !== panel.size));
        const off = gone.reduce((part, panel) => offEverywhere(part, panel.id as string), face);
        const kept = resized.reduce((part, panel) => offRemembered(part, panel.id as string), off);

        return { face: { ...kept, library: change.library.map((panel) => withPageNumber(face.library, panel)) }, note: change.note };
      }

      default:
        return { face };
    }
  };

  return { panelOf, placedIn, layoutIds, numbered, withoutPlugins, keptPlugins, offEverywhere, offRemembered, listNumbered, takeOff, applyLibrary, readPanels, writePanels };
}
