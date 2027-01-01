/**
 * Reads the walks a unit's paf.dev.config.json lays out as lists, and the panels block a panel walk
 * and the thumbnails tool read, and works out the steps the watch taps through.
 *
 * A walk in `walks` is one of two kinds. A panel walk names panels by size, or `"all"`, and the watch
 * shows one panel a step through the face's `dev_show_panel` hook:
 *
 *     { "panels": { "1x2": ["phone-battery", "battery-battery"], "2x2": ["phone-battery"] } }
 *
 * A step walk lists screens, each with the settings it applies through the settings catalogue, a
 * layout the face's `dev_show_layout` hook shows, and a clock, a date, and readings of its own, each one
 * optional:
 *
 *     { "steps": [{ "settings": { "APPEARANCE_THEME": 0 }, "layout": "2,0,0,2,2;12,0,2,2,1", "clock": "08:05" }] }
 *
 * A step walk can also take `each`, one setting and the values to step it through. Every step is then
 * shown once at each value, so a walk of 16 steps through 11 values taps through 176 screens:
 *
 *     { "each": { "APPEARANCE_SCENE": [0, 1, 2] }, "steps": [{ "settings": { "APPEARANCE_THEME": 0 } }] }
 *
 * The panels block says what each panel and size is to the face's C, and where a size sits on the
 * screen for the thumbnails tool to crop it:
 *
 *     { "include": "panels.h", "sizes": { "1x2": { "id": "SIZE_SMALL", "crop": { "left": 0, "top": 100, "width": 100, "height": 40 } } },
 *       "ids": { "phone-battery": "MOD_SYSTEM_PHONE_BATTERY", "heart-rate": "MOD_HEALTH_HR" },
 *       "leftOut": { "gabbro": ["heart-rate"] } }
 *
 * An id is a whole number or a C name, and the header named by `include` is where the C names come from.
 * A panel's name is its thumbnail's, so `phone-battery` at `1x2` is `phone-battery-1x2.png`.
 *
 * `pictures` names the folder under the face that holds those thumbnails, `resources/thumbnails` unless
 * the block says otherwise, such as `"pictures": "resources/emery/vibrant"`. A walk of all the panels
 * steps through it, and the thumbnails tool writes there.
 *
 * `leftOut` lists, by watch, the panels the face does not draw there. A panel walk skips them on that
 * watch, since each would show an empty screen, and a shoot would write it over a good picture.
 *
 * A panel walk can also take `variants`, screens shown back to back for every panel, each by a name
 * with the settings it applies, an id for the face's `dev_show_variant` hook, and the panels it skips,
 * each one optional:
 *
 *     { "panels": "all", "variants": { "day": { "settings": { "APPEARANCE_THEME": 1 } }, "bare": { "id": "SHOT_BARE", "skip": ["clock-1x4"] } } }
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir } from '../shared/faces.ts';
import { PEBBLE_PLATFORMS } from '../shared/pebble.ts';
import { ToolError } from '../shared/tool-error.ts';
import { isObject } from '../shared/values.ts';
import { onlyKnown, sets, type Where } from './dev-fields.ts';
import { readSettings, type DevValue } from './dev-settings.ts';

/**
 * The clock, date, settings, and stores a walk or a step sets for itself, as the file writes them, with
 * where they sit for a message. dev-switches.ts reads them over the face's own once the walk is picked.
 */
export type WalkScene = { block: Record<string, unknown>; file: string; owner: string };

/** One screen of a step walk. */
export type DevStep = {
  /** The settings it applies, by message key. */
  settings: Record<string, DevValue>;
  /** The layout the face's dev_show_layout hook shows, or null to leave the layout as it is. */
  layout: string | null;
  /** The clock, date, and stores it sets for itself, or null to take the walk's. */
  scene: WalkScene | null;
};

/** The one setting a step walk steps through at every step, with its values in order. */
export type DevEach = { key: string; values: DevValue[] };

/** One way a panel walk shows each panel, as the file writes it. */
export type DevVariant = {
  /** Its name, which the thumbnails tool names its folder after. */
  name: string;
  /** The settings it applies, by message key. */
  settings: Record<string, DevValue>;
  /** What it hands the face's dev_show_variant hook, or null to leave the hook out. */
  id: string | null;
  /** The panels it skips, by thumbnail name, such as `clock-1x4`. */
  skip: string[];
};

/** A walk the config lays out, with the scene it sets for itself, or null for none. */
export type DevWalk =
  | { kind: 'panels'; panels: 'all' | Record<string, string[]>; variants: DevVariant[]; scene: WalkScene | null }
  | { kind: 'steps'; steps: DevStep[]; each: DevEach | null; scene: WalkScene | null };

/** What a walk can set for itself beside its panels or steps, which stand in for the face's while it is picked. */
export const SCENE_KEYS = ['clock', 'date', 'settings', 'stores'];

/** What a step can set for itself beside its settings and its layout, which stand in for the walk's on that step. */
export const STEP_SCENE_KEYS = ['clock', 'date', 'stores'];

/** What a step takes, each one optional. */
const STEP_KEYS = ['settings', 'layout', ...STEP_SCENE_KEYS];

/** Where one size sits on the screen when the face shows a panel of it on its own. */
export type CropRect = { left: number; top: number; width: number; height: number };

/** One panel size: what the face's C calls it, and where the thumbnails tool crops it. */
export type PanelSize = { id: string; crop: CropRect };

/** The panels block. */
export type DevPanels = {
  /** The headers the C names in the ids come from, included ahead of the walk's table. */
  include: string[];
  /** Each size, in the order a walk of all the panels steps through them. */
  sizes: Record<string, PanelSize>;
  /** Each panel's id, by its thumbnail name. */
  ids: Record<string, string>;
  /** The panels each watch leaves out, by the watch's platform name. */
  leftOut: Record<string, string[]>;
  /** The folder under the face holding the panel pictures, with forward slashes. */
  pictures: string;
};

/** Where a face keeps its panel pictures when its panels block names no folder. */
export const DEFAULT_PICTURES = 'resources/thumbnails';

/** One step of a panel walk, resolved against the panels block, with the watches that skip it. */
export type PanelStep = { panel: string; size: string; panelId: string; sizeId: string; leftOut: string[] };

/** One screen of a panel walk: a panel, and the variant it is shown in, or null for a walk with none. */
export type PanelScreen = { step: PanelStep; variant: DevVariant | null };

/** How many variants a walk can show, since the watch keeps the ones a panel skips as bits of a uint16_t. */
export const MAX_VARIANTS = 16;

/** What a variant takes, each one optional. */
const VARIANT_KEYS = ['settings', 'id', 'skip'];

/** The names walks cannot take, since the dev plugin's own walk already has them. */
const RESERVED_WALKS = ['themes'];

/** A panel or size name a thumbnail can carry, which keeps the part after the last dash for the size. */
const PANEL_NAME = /^[a-z0-9][a-z0-9-]*$/;
const SIZE_NAME = /^[a-z0-9]+$/;

/** A C name or a whole number, which is what the generated table writes straight into the C. */
const C_ID = /^(?:[A-Za-z_][A-Za-z0-9_]*|-?\d+)$/;

/** A header path an include can name, with no quote or angle bracket to break out of the line. */
const HEADER = /^[A-Za-z0-9_./-]+\.h$/;

/** A folder under the face, as forward-slashed names with no dot of their own, so it cannot climb out. */
const FACE_FOLDER = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/;

/** Refuses a field a walk or the panels block does not take. */
function walkFields(block: Record<string, unknown>, known: string[], where: Where, field: string): void {
  onlyKnown(block, known, where, field, 'the dev plugin');
}

/** A panel walk's list, `"all"` or panels by size. */
function readPanelList(value: unknown, where: Where, field: string): 'all' | Record<string, string[]> {
  if (value === 'all') {
    return 'all';
  }

  if (!isObject(value)) {
    throw new ToolError(`${sets(where, field, value)}. It takes "all" or panels by size, such as { "1x2": ["phone-battery"] }`);
  }

  const bySize: Record<string, string[]> = Object.create(null);

  for (const [size, panels] of Object.entries(value)) {
    if (!Array.isArray(panels) || panels.length === 0 || !panels.every((panel) => typeof panel === 'string' && PANEL_NAME.test(panel))) {
      throw new ToolError(`${sets(where, `${field}.${size}`, panels)}. It takes a list of panel names, such as ["phone-battery"]`);
    }

    bySize[size] = panels;
  }

  return bySize;
}

/** A panel walk's `variants`, each by its name. */
function readVariants(value: unknown, where: Where, field: string): DevVariant[] {
  if (!isObject(value) || Object.keys(value).length === 0 || Object.keys(value).length > MAX_VARIANTS) {
    throw new ToolError(`${sets(where, field, value)}. It takes 1 to ${MAX_VARIANTS} variants by name, such as { "day": { "settings": { "APPEARANCE_THEME": 1 } } }`);
  }

  return Object.entries(value).map(([name, variant]) => {
    const at = `${field}.${name}`;

    if (!PANEL_NAME.test(name)) {
      throw new ToolError(`${where.file} sets ${where.owner}${at}. A variant's name is lowercase with dashes, such as mono-white, since the thumbnails tool names a folder after it`);
    }

    // an empty variant shows each panel on the launch settings, the way a walk with no variants does
    if (!isObject(variant)) {
      throw new ToolError(`${sets(where, at, variant)}. A variant takes settings, an id, skip, or none of them for the launch settings`);
    }

    walkFields(variant, VARIANT_KEYS, where, at);

    const skip = variant.skip ?? [];

    if (!Array.isArray(skip) || !skip.every((panel) => typeof panel === 'string')) {
      throw new ToolError(`${sets(where, `${at}.skip`, variant.skip)}. It takes a list of panels by thumbnail name, such as ["clock-1x4"]`);
    }

    return {
      name,
      settings: 'settings' in variant ? readSettings(variant.settings, where.file, where.owner, `${at}.settings`) : {},
      id: variant.id === undefined ? null : cId(variant.id, where, `${at}.id`),
      skip,
    };
  });
}

/** The setting `each` steps through, as `{ "APPEARANCE_SCENE": [0, 1, 2] }`. */
function readEach(value: unknown, where: Where, field: string): DevEach {
  if (!isObject(value) || Object.keys(value).length !== 1) {
    throw new ToolError(`${sets(where, field, value)}. It takes one setting and the values to step it through, such as { "APPEARANCE_SCENE": [0, 1, 2] }`);
  }

  const [key, values] = Object.entries(value)[0];

  if (!Array.isArray(values) || values.length === 0) {
    throw new ToolError(`${sets(where, `${field}.${key}`, values)}. It takes a list of the values to step through, such as [0, 1, 2]`);
  }

  // each value goes through the same reader as a step's settings, so a toggle lands as 1
  return { key, values: values.map((setting) => readSettings({ [key]: setting }, where.file, where.owner, field)[key]) };
}

/** One step of a step walk. */
function readStep(step: unknown, each: DevEach | null, where: Where, at: string): DevStep {
  if (!isObject(step) || Object.keys(step).length === 0) {
    throw new ToolError(`${sets(where, at, step)}. A step takes settings, a layout, a clock, a date, stores, or any of them together`);
  }

  walkFields(step, STEP_KEYS, where, at);

  if (step.layout !== undefined && (typeof step.layout !== 'string' || step.layout === '')) {
    throw new ToolError(`${sets(where, `${at}.layout`, step.layout)}. It takes the layout as the face's dev_show_layout reads it`);
  }

  const settings = 'settings' in step ? readSettings(step.settings, where.file, where.owner, `${at}.settings`) : {};

  // the walk puts the value each is on over the step's own, so a step setting it too would never show
  if (each && each.key in settings) {
    throw new ToolError(`${where.file} sets ${where.owner}${at}.settings.${each.key}, which the walk's each steps through. Leave it to each`);
  }

  const sceneKeys = STEP_SCENE_KEYS.filter((key) => key in step);
  const scene = sceneKeys.length > 0 ? { block: Object.fromEntries(sceneKeys.map((key) => [key, step[key]])), file: where.file, owner: `${where.owner}${at}.` } : null;

  return { settings, layout: typeof step.layout === 'string' ? step.layout : null, scene };
}

/** One walk out of `walks`. */
function readWalk(value: unknown, where: Where, field: string): DevWalk {
  if (!isObject(value) || ('panels' in value) === ('steps' in value || 'each' in value) || ('variants' in value && !('panels' in value))) {
    throw new ToolError(`${sets(where, field, value)}. A walk takes either panels, such as { "panels": "all" }, or steps, such as { "steps": [{ "settings": { "APPEARANCE_THEME": 1 } }] }, and variants go with panels`);
  }

  // a walk shot on another clock, such as the clock faces, carries its own clock with it
  const sceneKeys = SCENE_KEYS.filter((key) => key in value);
  const scene = sceneKeys.length > 0 ? { block: Object.fromEntries(sceneKeys.map((key) => [key, value[key]])), file: where.file, owner: `${where.owner}${field}.` } : null;

  if ('panels' in value) {
    walkFields(value, ['panels', 'variants', ...SCENE_KEYS], where, field);

    const variants = 'variants' in value ? readVariants(value.variants, where, `${field}.variants`) : [];

    return { kind: 'panels', panels: readPanelList(value.panels, where, `${field}.panels`), variants, scene };
  }

  walkFields(value, ['steps', 'each', ...SCENE_KEYS], where, field);

  const each = 'each' in value ? readEach(value.each, where, `${field}.each`) : null;

  if ('steps' in value && (!Array.isArray(value.steps) || value.steps.length === 0)) {
    throw new ToolError(`${sets(where, `${field}.steps`, value.steps)}. It takes a list of two or more screens, since a tap has to have somewhere to step to`);
  }

  // a walk of each alone steps the one setting over the face's own screen
  const steps = Array.isArray(value.steps) ? value.steps.map((step, index) => readStep(step, each, where, `${field}.steps[${index}]`)) : [{ settings: {}, layout: null, scene: null }];

  if (steps.length * (each ? each.values.length : 1) < 2) {
    throw new ToolError(`${where.file} sets ${where.owner}${field} to one screen. A step walk takes two or more screens, counting a step once for each value of each, since a tap has to have somewhere to step to`);
  }

  return { kind: 'steps', steps, each, scene };
}

/**
 * Reads a `walks` block.
 *
 * @param value The block as the file holds it.
 * @param file The file as a message names it.
 * @param owner `face-a's ` for a face's entry, or empty for the top of the file.
 * @return Each walk by its name.
 */
export function readWalks(value: unknown, file: string, owner: string): Record<string, DevWalk> {
  const where = { file, owner };

  if (!isObject(value)) {
    throw new ToolError(`${sets(where, 'walks', value)}. It takes an object of walks by name, such as { "thumbnails": { "panels": "all" } }`);
  }

  const walks: Record<string, DevWalk> = Object.create(null);

  for (const [name, walk] of Object.entries(value)) {
    if (!/^[a-z][a-z0-9_]*$/.test(name) || RESERVED_WALKS.includes(name)) {
      throw new ToolError(`${file} sets ${owner}walks.${name}. A walk's name is lowercase, and ${RESERVED_WALKS.join(', ')} is the dev plugin's own`);
    }

    walks[name] = readWalk(walk, where, `walks.${name}`);
  }

  return walks;
}

/** A whole number of pixels, 0 or more. */
function pixels(value: unknown, where: Where, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new ToolError(`${sets(where, field, value)}. It takes a whole number of pixels`);
  }

  return value;
}

/** A C name or a whole number. */
function cId(value: unknown, where: Where, field: string): string {
  const id = typeof value === 'number' ? String(value) : value;

  if (typeof id !== 'string' || !C_ID.test(id)) {
    throw new ToolError(`${sets(where, field, value)}. It takes a whole number or a C name, such as "SIZE_SMALL"`);
  }

  return id;
}

/**
 * The panels each watch leaves out, as `{ "gabbro": ["heart-rate"] }`. A panel with no id is refused,
 * since a misspelled one would still be shot on the watch it was meant to be skipped on.
 */
function readLeftOut(value: unknown, ids: Record<string, string>, where: Where): Record<string, string[]> {
  if (!isObject(value)) {
    throw new ToolError(`${sets(where, 'panels.leftOut', value)}. It takes the panels each watch leaves out, such as { "gabbro": ["heart-rate"] }`);
  }

  const leftOut: Record<string, string[]> = Object.create(null);

  for (const [watch, panels] of Object.entries(value)) {
    const at = `panels.leftOut.${watch}`;

    if (!PEBBLE_PLATFORMS.includes(watch)) {
      throw new ToolError(`${where.file} sets ${where.owner}${at}, which is not a watch Pebble builds for. The watches are ${PEBBLE_PLATFORMS.join(', ')}`);
    }

    if (!Array.isArray(panels) || !panels.every((panel) => typeof panel === 'string')) {
      throw new ToolError(`${sets(where, at, panels)}. It takes a list of panel names, such as ["heart-rate"]`);
    }

    const unknown = panels.find((panel) => !(panel in ids));

    if (unknown !== undefined) {
      throw new ToolError(`${where.file} sets ${where.owner}${at} to leave out ${unknown}, which panels.ids does not list`);
    }

    leftOut[watch] = panels;
  }

  return leftOut;
}

/**
 * Reads a `panels` block.
 *
 * @param value The block as the file holds it.
 * @param file The file as a message names it.
 * @param owner `face-a's ` for a face's entry, or empty for the top of the file.
 * @return The headers, the sizes, the ids, the panels each watch leaves out, and the pictures folder.
 */
export function readPanels(value: unknown, file: string, owner: string): DevPanels {
  const where = { file, owner };

  if (!isObject(value)) {
    throw new ToolError(`${sets(where, 'panels', value)}. It takes { "sizes": {...}, "ids": {...} }, and an include when the ids are C names`);
  }

  walkFields(value, ['include', 'sizes', 'ids', 'leftOut', 'pictures'], where, 'panels');

  if (value.pictures !== undefined && (typeof value.pictures !== 'string' || !FACE_FOLDER.test(value.pictures))) {
    throw new ToolError(`${sets(where, 'panels.pictures', value.pictures)}. It takes a folder under the face with forward slashes, such as "resources/emery/vibrant"`);
  }

  const include = value.include === undefined ? [] : Array.isArray(value.include) ? value.include : [value.include];

  include.forEach((header, index) => {
    if (typeof header !== 'string' || !HEADER.test(header)) {
      throw new ToolError(`${sets(where, `panels.include[${index}]`, header)}. It takes a header path as the face's C includes it, such as "panels.h"`);
    }
  });

  if (!isObject(value.sizes) || Object.keys(value.sizes).length === 0) {
    throw new ToolError(`${sets(where, 'panels.sizes', value.sizes)}. It takes each size, such as { "1x2": { "id": "SIZE_SMALL", "crop": { "left": 0, "top": 100, "width": 100, "height": 40 } } }`);
  }

  const sizes: Record<string, PanelSize> = Object.create(null);

  for (const [size, entry] of Object.entries(value.sizes)) {
    const at = `panels.sizes.${size}`;

    if (!SIZE_NAME.test(size)) {
      throw new ToolError(`${file} sets ${owner}${at}. A size's name is lowercase letters and digits with no dash, since a thumbnail's name ends on it after its last dash`);
    }

    if (!isObject(entry) || !isObject(entry.crop)) {
      throw new ToolError(`${sets(where, at, entry)}. A size takes { "id": "SIZE_SMALL", "crop": { "left": 0, "top": 100, "width": 100, "height": 40 } }`);
    }

    walkFields(entry, ['id', 'crop'], where, at);
    walkFields(entry.crop, ['left', 'top', 'width', 'height'], where, `${at}.crop`);

    const crop = {
      left: pixels(entry.crop.left, where, `${at}.crop.left`),
      top: pixels(entry.crop.top, where, `${at}.crop.top`),
      width: pixels(entry.crop.width, where, `${at}.crop.width`),
      height: pixels(entry.crop.height, where, `${at}.crop.height`),
    };

    if (crop.width === 0 || crop.height === 0) {
      throw new ToolError(`${file} sets ${owner}${at}.crop with no width or no height, which crops nothing`);
    }

    sizes[size] = { id: cId(entry.id, where, `${at}.id`), crop };
  }

  if (!isObject(value.ids)) {
    throw new ToolError(`${sets(where, 'panels.ids', value.ids)}. It takes each panel's id by its thumbnail name, such as { "phone-battery": "MOD_SYSTEM_PHONE_BATTERY" }`);
  }

  const ids: Record<string, string> = Object.create(null);

  for (const [panel, id] of Object.entries(value.ids)) {
    if (!PANEL_NAME.test(panel)) {
      throw new ToolError(`${file} sets ${owner}panels.ids.${panel}. A panel's name is its thumbnail's, in lowercase with dashes, such as phone-battery`);
    }

    ids[panel] = cId(id, where, `panels.ids.${panel}`);
  }

  const leftOut = value.leftOut === undefined ? {} : readLeftOut(value.leftOut, ids, where);

  return { include: include as string[], sizes, ids, leftOut, pictures: typeof value.pictures === 'string' ? value.pictures : DEFAULT_PICTURES };
}

/**
 * The file names in a face's panel pictures folder, sorted, which a walk of all its panels steps
 * through. The build and the thumbnails tool both read the folder through here, so the walk the watch
 * takes and the crops the tool names come out in the same order.
 *
 * @param face The face.
 * @param pictures The folder under the face, from the panels block, resources/thumbnails unless it names one.
 * @return The file names, or none for a face without the folder.
 */
export function thumbnailFiles(face: string, pictures: string = DEFAULT_PICTURES): string[] {
  const dir = path.join(faceDir(face), pictures);

  return fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
}

/**
 * The thumbnails a face commits, as panel and size, read from their file names.
 *
 * A name splits on its last dash, so `phone-battery-1x2.png` is `phone-battery` at `1x2`. A file whose
 * size is not one the panels block lists is left out, since the walk could not show it.
 *
 * @param files The file names in the face's panel pictures folder.
 * @param sizes The sizes the panels block lists.
 * @return Each thumbnail's panel and size, in the order the files come.
 */
export function thumbnailPanels(files: string[], sizes: string[]): { panel: string; size: string }[] {
  return files.flatMap((file) => {
    const match = /^(.+)-([a-z0-9]+)\.png$/.exec(file);

    return match && sizes.includes(match[2]) ? [{ panel: match[1], size: match[2] }] : [];
  });
}

/**
 * The steps a panel walk taps through, one panel a step.
 *
 * The sizes go in the order the panels block lists them, so a walk of every panel shows every small
 * panel before any big one. Inside a size a named list keeps its own order, and `"all"` goes by the
 * panel's name. `"all"` is every thumbnail the face commits, so a panel with no thumbnail yet has to be
 * named, which is the walk for a new panel.
 *
 * A size the panels block does not list, or a panel with no id there, stops the build, since the
 * watch could not show it and the thumbnails tool could not crop it.
 *
 * One build serves every watch the face targets, so the steps hold every panel, each with the watches
 * that leave it out. stepsOn gives the ones a watch shows.
 *
 * @param walk The walk's list, `"all"` or panels by size.
 * @param panels The panels block.
 * @param thumbnails The face's thumbnail file names, which `"all"` walks.
 * @param face The face, which a refusal names.
 * @return The steps, in the order the watch shows them.
 */
export function panelSteps(walk: 'all' | Record<string, string[]>, panels: DevPanels, thumbnails: string[], face: string): PanelStep[] {
  const order = Object.keys(panels.sizes);
  const wanted = walk === 'all' ? thumbnailPanels(thumbnails, order) : Object.entries(walk).flatMap(([size, names]) => names.map((panel) => ({ panel, size })));

  for (const { size } of wanted) {
    if (!panels.sizes[size]) {
      throw new ToolError(`paf.dev.config.json walks ${face}'s panels at ${size}, which its panels block does not list. Its sizes are ${order.join(', ')}`);
    }
  }

  const missing = [...new Set(wanted.filter(({ panel }) => !panels.ids[panel]).map(({ panel }) => panel))];

  if (missing.length > 0) {
    throw new ToolError(`paf.dev.config.json walks ${face}'s ${missing.join(', ')}, which its panels block gives no id. Add each to panels.ids`);
  }

  const sorted = order.flatMap((size) => {
    const atSize = wanted.filter((step) => step.size === size);

    return walk === 'all' ? atSize.sort((a, b) => (a.panel < b.panel ? -1 : a.panel > b.panel ? 1 : 0)) : atSize;
  });

  const skippedOn = (panel: string) => Object.keys(panels.leftOut).filter((watch) => panels.leftOut[watch].includes(panel));

  return sorted.map(({ panel, size }) => ({ panel, size, panelId: panels.ids[panel], sizeId: panels.sizes[size].id, leftOut: skippedOn(panel) }));
}

/**
 * The steps one watch shows, which is every step but the panels it leaves out.
 *
 * The build guards the same steps out of the watch's own table, so the nth step here is the nth screen
 * on that watch.
 *
 * @param steps The walk's steps, from panelSteps.
 * @param watch The watch's platform name, such as emery.
 * @return The steps it shows, in the walk's order.
 */
export function stepsOn(steps: PanelStep[], watch: string): PanelStep[] {
  return steps.filter((step) => !step.leftOut.includes(watch));
}

/**
 * The screens a panel walk taps through: every panel, each shown in every variant it does not skip,
 * one variant after another. A walk with no variants shows each panel once.
 *
 * The build counts the screens this way, the watch walks its table this way, and the thumbnails tool
 * names each shot this way, so the nth screen here is the nth shot.
 *
 * @param steps The walk's steps, from panelSteps or stepsOn.
 * @param variants The walk's variants, or none.
 * @return The screens, in the order the watch shows them.
 */
export function panelScreens(steps: PanelStep[], variants: DevVariant[]): PanelScreen[] {
  if (variants.length === 0) {
    return steps.map((step) => ({ step, variant: null }));
  }

  return steps.flatMap((step) => variants.filter((variant) => !variant.skip.includes(`${step.panel}-${step.size}`)).map((variant) => ({ step, variant })));
}
