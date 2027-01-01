/**
 * What the plugin editor, the Plugins & Complications page, and the picker ask of the face they sit in. A face
 * with Plugin panels answers through these ports, so none of the plugin pages reads the face's own Doc, its layouts,
 * or its pictures.
 *
 * The face keeps the page state the plugin pages read, such as which panel the editor has open, in its own store
 * with the fields and the reducer half in page-state.ts, and answers the actions they send, so its undo list and
 * its other pages see every change the plugin pages make.
 */

import { createContext } from 'preact';
import type { ComponentChild, ComponentType } from 'preact';
import { useContext } from 'preact/hooks';
import type { Host } from '../host/host.models';
import type { Noun } from '../library/role-library';
import type { Written } from '../app.models';
import { THEME_COLOURS } from '../../../../ts/readings/plugin-panels';
import type { PanelCatalogue, PanelColours, PanelDef, PanelSize, SlotAssignment } from '../../../../ts/readings/plugin-panels';
import type { LibraryPanel, PanelTile, PanelView, ReadingChars } from './plugin-view';
import type { PluginPageState, PluginToast } from './page-state';

/**
 * The fields of a face's part the plugin pages read for themselves: the Plugin panel library, and which look does
 * the Day, Night, and Quiet Time jobs, -1 for none.
 */
export interface PluginFace {
  library: LibraryPanel[];
  day: number;
  night: number;
  quiet: number;
}

/**
 * The library changes the plugin pages make themselves: saving a panel into the library, deleting one from the
 * library and from every look, and copying one. A face's change list includes these, and its model answers them,
 * as with `savePanel`, `deletePanel`, and `duplicatePanel` from `library-edits.ts`.
 */
export type LibraryChange = { type: 'savePanel'; panel: LibraryPanel } | { type: 'deletePanel'; id: string } | { type: 'duplicatePanel'; id: string };

/** Which tab the Plugins & Complications page shows. */
export type AreaTab = 'complications' | 'plugins';

/** The id of the page the Plugins & Complications page and the plugin editor sit on. */
export const PLUGINS_PAGE = 'plugins';

/** A plugin panel's five channels as css, each the colour the face draws it in. */
export interface BoxColours {
  accent: string;
  value: string;
  icon: string;
  sub: string;
  background: string;
}

/** The channels for a face that gives no `boxColours`: each in the words' own colour, with nothing behind. */
export const PLAIN_COLOURS: BoxColours = { accent: 'currentColor', value: 'currentColor', icon: 'currentColor', sub: 'currentColor', background: 'transparent' };

/** One row of the picker, as the picker's sheet draws it. The face's own rows carry more, such as their spot. */
export interface PickRow {
  key: string;
  title: string;
  /** A second line, such as what a complication shows, or empty. */
  line: string;
  size: PanelSize;
  /** What a tap places, or null when it is held back. */
  tile: unknown;
  /** Why it is held back: already on the layout, no readings left, or the library is full. */
  reason?: string;
}

/** Which of the plugin editor's look controls a face offers. Each one left out is offered. */
export interface PanelControls {
  /**
   * The Header switch with its Source Name, Reading, and Custom choices. `'text'` offers only a Label part, Auto
   * or Custom with its text field, for a face that always draws a label and never a header to switch off.
   */
  header?: boolean | 'text';
  /** The Border switch. */
  border?: boolean;
  /** The Colours strip and its colour picker. */
  colours?: boolean;
  /** The Style choices, Big Value and Rows. */
  style?: boolean;
  /** The Gauges part, each field's bar and goal. */
  gauges?: boolean;
}

/** The picker's rows under each group, and the sizes that have any. */
export interface PickList<R extends PickRow = PickRow> {
  sections: { name: string; rows: R[] }[];
  sizes: PanelSize[];
}

/**
 * The picker sheet's answers, for a face that lists `PickSheet` as its `pick` sheet. A face that draws its own
 * picker leaves them out.
 *
 * `F` is the face's part of the Doc, `C` one of its changes, and `P` where the picker was opened.
 */
export interface PickerPorts<F, C, P> {
  /** Whether the picker was opened from a placed panel's Swap. */
  isSwap(at: P): boolean;
  /** The size the picker opens on, from the sizes with rows. */
  pickSize(face: F, layout: number, at: P, sizes: PanelSize[]): PanelSize | null;
  /** The change a tap on a picker row sends, or null for a row held back. */
  pickChange(at: P, layout: number, row: PickRow): C | null;
  /** The picture a picker row draws. */
  pickPicture(row: PickRow): ComponentChild;
}

/**
 * The page state the plugin pages read, which the face keeps in its own store.
 *
 * `S` is where a panel goes on a look, as the face counts places. `P` is where the picker was opened, which can
 * be a placed panel to swap.
 */
export interface PluginPage<S, P> {
  /** The look being edited, by its place in the face's list. */
  open: number;
  /** The plugin panel open in the editor, by its library id or a new panel's editing id. */
  editing: string | null;
  /** The open spot a new plugin panel was started from, which its Save & Place fills, or null for none. */
  editAt: S | null;
  /** Where the picker sheet was opened, or where it opens with nothing picked yet. */
  pickAt: P;
  areaTab: AreaTab;
  /** The plugin panel card that wears a tint after its editor closes. */
  focusPanel: string | null;
  /** The header each library panel had before its header went off on this visit, by its library id. */
  headerBefore: Record<string, PanelDef['header']>;
  /** The complication variation a delete took while the editor stayed open, whose Undo opens it again. */
  editorUndo: string | undefined;
}

/** The actions the plugin pages send, which the face's store answers with the shell's. */
export type PluginAction<S, C = unknown> =
  /** One of the face's changes with the line its toast says, for a change whose model says nothing. */
  | { type: 'change'; change: C | LibraryChange; note: string }
  | { type: 'edit'; id: string | null; /** For a new plugin panel, the open spot it was started from. */ at?: S }
  | { type: 'areaTab'; tab: AreaTab; focus?: string }
  /** Closes the picker. back takes a swap's picker back onto the sheet of the panel it was swapping. */
  | { type: 'pick'; at: null; back?: boolean }
  | { type: 'toast'; text: string | null }
  | { type: 'sheet'; sheet: string | null; exportText?: string }
  | { type: 'page'; page: string | null };

/**
 * The face's answers to the plugin pages, as plain functions over its part of the Doc where it can, so specs run
 * them with no page.
 *
 * `F` is the face's part of the Doc, which holds the library and the jobs as `PluginFace` names them, `C` one of
 * its changes, which include every `LibraryChange`, `S` where a panel goes on a look, and `P` where the picker was
 * opened.
 */
export interface PluginPorts<F extends PluginFace, C, S, P> {
  /**
   * The sizes a panel comes in, in the order the face's tabs show them, with the name the face gives each. `span`
   * is the grid the page writes beside the name, for a face whose size keys do not match the cells a panel covers
   * on its screen. Left out, it is the key's own grid, such as 1×2.
   */
  sizes: { key: PanelSize; label: string; span?: string }[];
  /** Whether the watch is round, where a panel draws fewer caption lines. */
  round: boolean;
  /** The characters the face's fonts hold, which a reading's words are fitted to. */
  chars: ReadingChars;
  /**
   * A panel's box on the watch at a size, in the watch's pixels, under the face's part as it stands and on the
   * open look, for a face whose boxes follow a setting or a look.
   */
  panelPx(size: PanelSize, face: F, layout: number): { width: number; height: number };
  /**
   * The editor's look controls the face offers, each one shown unless set to false. A face that draws every
   * Plugin panel in its own look turns them off, and the editor keeps each one left out at its default.
   */
  controls?: PanelControls;

  /** Every look's placed Plugin panels by library id, in the face's order of looks. */
  layouts(face: F): string[][];
  /**
   * What the face calls a look, such as `{ one: 'Setup', many: 'Setups' }`, for the words the pages write about a
   * look. Left out, a look is a Layout.
   */
  noun?: Noun;
  /**
   * A look's name in the pages' words, such as Night or Layout 2. The ✓ On badge, the card lines, and the placed
   * toast all use it, so it is the same short name the face's pill shows. A face on saved setups passes `setupName`.
   */
  layoutName(face: F, index: number): string;

  /** The first spot a size fits on a look, which is where a tap places a panel, or null for none. */
  firstSpot(face: F, layout: number, size: PanelSize): S | null;
  /** Where a panel of a size goes for a spot the wearer tapped, or null when it does not fit there. */
  spotFor(face: F, layout: number, at: S, size: PanelSize): S | null;
  /** Why a panel at a size cannot go on for want of a free spot. */
  noRoom(size: PanelSize): string;
  /** What the editor says about a placed panel's size, since a placed panel changes size on the watch. */
  sizeNote(face: F, panel: PanelDef): string;

  /** Makes one change, the way the store will, so the editor can see what Done would keep. */
  apply(face: F, change: C | LibraryChange): { face: F; note?: string };
  /** What a save of the part would take from the watch's readings, and why it would be refused, or null. */
  write(face: F, last?: SlotAssignment | null): { readings: number; refused: string | null };
  /** The change that saves a new panel and places it at a spot, as one undo step. */
  savePlace(panel: LibraryPanel, layout: number, at: S): C;
  /** The change that places a panel or a complication at the first free spot, with the toast's line. */
  add(layout: number, tile: PanelTile, note: string): C;
  /** The change that takes a library panel off one look, or null when the look does not place it. */
  takeOff(face: F, layout: number, panel: string): C | null;

  /**
   * How many fields after the first the face draws, for a panel at its size and style: the caption lines under Big
   * Value's value, or the lines after the first in Rows. A face whose Rows gives every field a line answers Rows
   * with every field after the first, or the editor tags the rest Not Shown.
   */
  captionRoom(view: PanelView, panel: PanelDef): number;
  /**
   * A panel's channels as the face draws them under a look's theme. The editor asks only while it shows the Style
   * choices or the Colours strip. Left out, it is `PLAIN_COLOURS`.
   */
  boxColours?(face: F, layout: number, colours: PanelColours): BoxColours;
  /** The face's own drawing of a panel in the open look's theme, at a size in px. */
  Preview: ComponentType<{ panel: PanelDef; width: number; height: number }>;

  /** The picker's rows for where it was opened. */
  pickList(face: F, layout: number, at: P, catalogue: PanelCatalogue, written: Written): PickList;
  /** The spot the picker's New Plugin Panel Here starts a panel of a size from, or null for a swap or no fit. */
  pickSpot(face: F, layout: number, at: P, size: PanelSize): S | null;
  /** The picker sheet's own answers, which `PickSheet` needs and a face with its own picker leaves out. */
  picker?: PickerPorts<F, C, P>;
}

/**
 * The picker sheet's answers from the face's ports.
 *
 * @param ports The face's answers.
 * @return The picker's answers.
 */
export function pickerOf<F extends PluginFace, C, S, P>(ports: PluginPorts<F, C, S, P>): PickerPorts<F, C, P> {
  if (!ports.picker) {
    throw new Error('PickSheet needs picker on the face\'s PluginPorts');
  }

  return ports.picker;
}

/** What the plugin pages read from the face's store. */
export interface PluginStore<F extends PluginFace = PluginFace, C = unknown, S = unknown, P = unknown> {
  ports: PluginPorts<F, C, S, P>;
  /** The face's part of the Doc as it stands. */
  face: F;
  page: PluginPage<S, P>;
  host: Host;
  catalogue: PanelCatalogue;
  /** Where the last save the phone took put each reading, which the next save hands out from. */
  assignment: SlotAssignment;
  /** What the Doc writes, worked out once per change, which the readings bar reads. */
  written: Written;
  /** Reads one plugin afresh and keeps the catalogue it hands back. */
  readPlugin(uuid: string): Promise<void>;
  dispatch(action: PluginAction<S, C>): void;
  /** Makes one of the face's changes as one undo step. */
  change(change: C | LibraryChange): void;
}

/**
 * The part of a face's shell store `pluginStoreOf` reads: the Doc, the page state with the plugin pages' fields,
 * and what the shell keeps for every face.
 */
export interface PluginShell<F extends PluginFace, C, S, P> {
  doc: { face: F };
  state: PluginPageState<NoInfer<S>, NoInfer<P>> & { open: number; toast: Pick<PluginToast<unknown>, 'editorUndo'> | null };
  host: Host;
  catalogue: PanelCatalogue;
  assignment: SlotAssignment;
  written: Written;
  readPlugin: (uuid: string) => Promise<void>;
  dispatch: (action: PluginAction<NoInfer<S>, NoInfer<C>>) => void;
  change: (change: NoInfer<C> | LibraryChange) => void;
}

/**
 * What the plugin pages read, from a face's shell store, for a face that keeps the plugin pages' fields in its page
 * state beside `open`.
 *
 * @param store The shell's store as it stands, such as `useShell()` gives.
 * @param ports The face's answers.
 * @param noPick Where the picker counts as opened while no picker is open. Keep it one object, so the rows the
 *   pages work out from it stay put.
 * @return The plugin pages' store.
 */
export function pluginStoreOf<F extends PluginFace, C, S, P>(store: PluginShell<F, C, S, P>, ports: PluginPorts<F, C, S, P>, noPick: NoInfer<P>): PluginStore<F, C, S, P> {
  const { state } = store;

  return {
    ports,
    face: store.doc.face,
    page: {
      open: state.open,
      editing: state.editing,
      editAt: state.editAt,
      pickAt: state.pickAt ?? noPick,
      areaTab: state.areaTab,
      focusPanel: state.focusPanel,
      headerBefore: state.headerBefore,
      editorUndo: state.toast ? state.toast.editorUndo : undefined,
    },
    host: store.host,
    catalogue: store.catalogue,
    assignment: store.assignment,
    written: store.written,
    readPlugin: store.readPlugin,
    dispatch: store.dispatch,
    change: store.change,
  };
}

const PluginsContext = createContext<PluginStore | null>(null);

/** Puts a face's answers on the page for the plugin pages under it. */
export const PluginsProvider = PluginsContext.Provider;

/**
 * The face's answers to the plugin pages, from anywhere under the provider.
 *
 * @return The store.
 */
export function usePlugins(): PluginStore {
  const store = useContext(PluginsContext);

  if (!store) {
    throw new Error('usePlugins outside the PluginsProvider');
  }

  return store;
}

/** What a Plugin panel is called when the face gives no noun of its own for it. */
export const PANEL_NOUN: Noun = { one: 'Panel', many: 'Panels' };

/** What a look is called when the face gives no noun. */
const LOOK_NOUN: Noun = { one: 'Layout', many: 'Layouts' };

/**
 * The words a picker row held back as already on the open look says, such as `on this layout`.
 *
 * @param ports The face's answers, for its noun.
 * @return The words.
 */
export function onThisLook(ports: Pick<PluginPorts<PluginFace, unknown, unknown, unknown>, 'noun'>): string {
  return 'on this ' + (ports.noun || LOOK_NOUN).one.toLowerCase();
}

/**
 * The header a library panel's Header On gives it: the one it has, or the one it had before it went off on
 * this visit, or for a panel with nothing kept, the field for a complication and the name for the rest.
 *
 * @param page The page state, for the headers before.
 * @param panel The library panel.
 * @return The header to save.
 */
export function headerBack(page: Pick<PluginPage<unknown, unknown>, 'headerBefore'>, panel: PanelDef): PanelDef['header'] {
  if (panel.header !== 'off') {
    return panel.header;
  }

  // with nothing kept, as after a reload, a panel gets the header a new one of its kind starts with
  return (panel.id && page.headerBefore[panel.id]) || startHeader(panel);
}

/**
 * The header a new panel of a kind starts with: the field for a complication, since its instance is often a place,
 * and the name for the rest. It is also what a Label part's Auto gives.
 *
 * @param panel The panel.
 * @return The header.
 */
export function startHeader(panel: PanelDef): PanelDef['header'] {
  return panel.complication !== undefined ? 'field' : 'name';
}

/**
 * Which of the editor's look controls a face shows, each one shown unless its ports turn it off.
 *
 * @param controls The face's controls, from its ports.
 * @return Whether each control shows, with the header `'text'` for the Label part alone.
 */
export function shownControls(controls: PanelControls | undefined): Required<PanelControls> {
  return {
    header: controls?.header === 'text' ? 'text' : controls?.header !== false,
    border: controls?.border !== false,
    colours: controls?.colours !== false,
    style: controls?.style !== false,
    gauges: controls?.gauges !== false,
  };
}

/**
 * A panel with the look of each control a face turns off put back to what a new panel starts with: the header
 * a new one of its kind has with no text of its own, the border on, every colour the theme's, Big Value, and
 * no gauges of its own, so each field draws the plugin's bar. A face offering only the label text keeps a
 * custom header and its text, and any other header goes back to the one a new panel has. The editor
 * opens its draft through this. A face that turns a control off passes every panel it brings in through it too,
 * such as an import or panels rebuilt from the watch, so a panel from a face that offers the control comes in at
 * the defaults.
 *
 * @param panel The panel.
 * @param controls The face's controls, from its ports.
 * @return The panel itself when nothing changes, or a copy with those fields at their defaults.
 */
export function withControls<T extends PanelDef>(panel: T, controls: PanelControls | undefined): T {
  const shown = shownControls(controls);
  const header = startHeader(panel);
  const next: T = { ...panel };
  let changed = false;

  // with only the label text on offer, a custom header keeps its text and any other goes back to Auto
  const kept = shown.header === true || (shown.header === 'text' && panel.header === 'own');

  if (!kept && (panel.header !== header || panel.ownText !== '')) {
    next.header = header;
    next.ownText = '';
    changed = true;
  }

  if (!shown.border && panel.border === false) {
    next.border = true;
    changed = true;
  }

  if (!shown.colours && (Object.keys(THEME_COLOURS) as (keyof PanelColours)[]).some((channel) => panel.colours[channel] !== 'theme')) {
    next.colours = { ...THEME_COLOURS };
    changed = true;
  }

  if (!shown.style && panel.style !== 'big') {
    next.style = 'big';
    changed = true;
  }

  if (!shown.gauges && panel.gauges !== undefined) {
    delete next.gauges;
    changed = true;
  }

  return changed ? next : panel;
}
