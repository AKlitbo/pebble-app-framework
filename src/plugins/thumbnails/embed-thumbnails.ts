/**
 * Base64-encodes the panel PNGs already sitting in resources/thumbnails/ into the JS asset the
 * Clay builders read, so a palette shows the real panel instead of an emoji.
 *
 * It embeds and does not draw. The PNGs are made elsewhere and committed with the face. All this
 * does is inline them, because a builder runs in a sandboxed config webview that cannot reach
 * local resource files, so the pictures have to travel as data URLs.
 *
 * Input:  resources/thumbnails/<slug>-<size>.png
 * Output: src/pkjs/clay/module-thumbnails.g.js  ->  module.exports = { label: { size: dataUrl } }
 *
 * The slug -> label mapping is not kept here: it comes from module-meta.ts, which is already
 * the label-keyed registry the builders read (each row's `slug` is the filename stem). Keyed by
 * label so the builders look a thumbnail up by name, the same resilient way they map icons and
 * colours, rather than a numeric id that could drift. Row order follows module-meta.ts.
 *
 * The sizes a png may come in belong to the face too, since each face draws its own panel shapes,
 * so module-meta.ts exports them beside the module list as thumbnailSizes.
 *
 * A unit can name extra sets in paf.config.json, as "plugins": { "thumbnails": { "sets": { name: folder } } },
 * each a folder of the same names holding the pictures that differ, such as a panel drawn in
 * another style. They go to src/pkjs/clay/module-thumbnail-sets.g.js, keyed by set name and then the
 * same way, and a builder falls back to the main picture for anything a set leaves out.
 *
 * Each picture goes in as the bytes committed, so the same pictures write the same file on every
 * machine. pack-thumbnails.ts shrinks them on disk first, for a face that wants a smaller page.
 *
 * Run: paf gen <face> thumbnails, or by hand with no face for every face with a resources/thumbnails
 * folder. It reports what it encoded and throws if anything is stray or missing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { faceDir, listFaceNames } from '../../tools/shared/faces.ts';
import { WORKSPACE } from '../../tools/shared/paths.ts';
// the builders read the emitted asset so generate to the types they consume
import type { ModuleMeta } from '../../ts/clay/types.ts';
import type { ThumbSets, Thumbs } from '../../ts/clay/builder/ts/types.ts';
import { ToolError, reportFailure } from '../../tools/shared/tool-error.ts';
import { isMainScript } from '../../tools/shared/entry.ts';
import { hasClayPage, noClayPageLine } from './clay-page.ts';
import { pngDataUrl } from './data-url.ts';

// loads a face's module-meta.ts by path in moduleMetaFile
const requireMeta = createRequire(import.meta.url);

/**
 * Where a face keeps its panel PNGs.
 *
 * @param face The face.
 * @return The face's resources/thumbnails folder.
 */
export function thumbsDir(face: string): string {
  return path.join(faceDir(face), 'resources', 'thumbnails');
}

/**
 * Where the generated thumbnail asset for a face is written.
 *
 * @param face The face to build the path for.
 * @return The generated asset's path, src/pkjs/clay/module-thumbnails.g.js under the face.
 */
export function outFile(face: string): string {
  return path.join(faceDir(face), 'src', 'pkjs', 'clay', 'module-thumbnails.g.js');
}

/**
 * Where the generated asset holding a face's extra thumbnail sets is written.
 *
 * @param face The face to build the path for.
 * @return The path, src/pkjs/clay/module-thumbnail-sets.g.js under the face.
 */
export function setsOutFile(face: string): string {
  return path.join(faceDir(face), 'src', 'pkjs', 'clay', 'module-thumbnail-sets.g.js');
}

/** The part of a unit's paf.config.json that names the extra thumbnail sets. */
export type ThumbnailSetsConfig = { plugins?: { thumbnails?: { sets?: unknown } } };

/** A set's name is a key a builder picks the set by, so it keeps to lowercase words joined by dashes. */
const SET_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * The extra thumbnail sets a unit's paf.config.json names, each name with its folder as written.
 *
 * A folder is a path from each face's own folder, the same way the main set sits at
 * resources/thumbnails in the face. A name that is not lowercase words joined by dashes, a folder
 * that is empty or absolute, or a sets value that is not a plain object stops the run, since each
 * would leave a set the builder can never pick or a folder nobody meant.
 *
 * @param config The unit's paf.config.json.
 * @return The sets by name, empty when the unit names none.
 */
export function setsSetting(config: ThumbnailSetsConfig): Record<string, string> {
  const sets = config.plugins && config.plugins.thumbnails && config.plugins.thumbnails.sets;

  if (sets === undefined) {
    return {};
  }

  if (sets === null || typeof sets !== 'object' || Array.isArray(sets)) {
    throw new ToolError('plugins.thumbnails.sets in paf.config.json has to map each set name to its folder, as { "night": "resources/thumbnails/night" }');
  }

  const out: Record<string, string> = {};

  Object.entries(sets as Record<string, unknown>).forEach(([name, folder]) => {
    if (!SET_NAME.test(name)) {
      throw new ToolError(`the thumbnail set "${name}" in paf.config.json needs a name of lowercase letters and digits, with dashes between words`);
    }

    if (typeof folder !== 'string' || folder.trim() === '' || path.isAbsolute(folder)) {
      throw new ToolError(`the thumbnail set "${name}" in paf.config.json needs its folder as a path from the face, such as "resources/thumbnails/${name}"`);
    }

    out[name] = folder;
  });

  return out;
}

/**
 * The extra thumbnail sets the unit's paf.config.json names.
 *
 * @return The sets by name with their folders, empty when the unit names none.
 */
export function unitSets(): Record<string, string> {
  const file = path.join(WORKSPACE, 'paf.config.json');

  return fs.existsSync(file) ? setsSetting(JSON.parse(fs.readFileSync(file, 'utf8'))) : {};
}

/** A face's module-meta.ts, loaded by path because which face it is is only known at runtime. */
function moduleMetaFile(face: string): { default: Record<string, ModuleMeta>; thumbnailSizes?: unknown } {
  const file = path.join(faceDir(face), 'src', 'pkjs', 'clay', 'module-meta.ts');

  // the thumbnails are matched against the face's module list, so a face without one set up its
  // thumbnails folder too early, which is its mistake rather than the tool's
  if (!fs.existsSync(file)) {
    throw new ToolError(`${face} has a resources/thumbnails folder but no src/pkjs/clay/module-meta.ts to match its thumbnails against`);
  }

  return requireMeta(file);
}

/** A face's own module list. */
function metaFor(face: string): Record<string, ModuleMeta> {
  return moduleMetaFile(face).default;
}

/**
 * The panel sizes a face's thumbnails come in, which its module-meta.ts exports as thumbnailSizes.
 *
 * The sizes belong to the face, since each one draws its own panel shapes. A grid face places
 * blocks such as 1x2 and 2x4, and a fixed-slot face has a slot and a tall panel. A face that does
 * not export them leaves nothing to check a png's size against, so that throws.
 *
 * @param face The face to read the sizes for.
 * @return The sizes the face's thumbnails may use.
 */
export function sizesFor(face: string): string[] {
  const sizes = moduleMetaFile(face).thumbnailSizes;

  if (!Array.isArray(sizes) || !sizes.length || !sizes.every((size) => typeof size === 'string')) {
    throw new ToolError(`module-meta.ts for ${face} has to export thumbnailSizes, the panel sizes its thumbnails come in`);
  }

  // a PNG's size is what follows its last dash, so an empty one is a name no PNG can carry
  if (sizes.some((size) => size === '' || size.includes('-'))) {
    throw new ToolError(`module-meta.ts for ${face} lists an empty size or one holding a dash in thumbnailSizes, which no thumbnail's name can carry`);
  }

  return sizes;
}

/**
 * The registry as module-meta.ts exports it, keyed by display label. Narrowed to the one
 * field this reads, so the row type stays the real one but a caller only owes us a slug.
 */
type ModuleMetaRegistry = Record<string, Pick<ModuleMeta, 'slug'>>;

/** slug -> which module owns it and where its row sorts. Built with no prototype, so only a real slug is a key. */
type SlugIndex = Record<string, { label: string; order: number }>;

/** A PNG that matched a known slug and a real size. */
type ThumbFile = { file: string; slug: string; label: string; order: number; size: string };

/**
 * Indexes the label-keyed registry by slug, keeping each row's position as its
 * sort order so the emitted file follows module-meta.ts.
 *
 * Two modules on one slug would share one set of pictures, and the first one's tile came out blank
 * with nothing to say why, so the index stops and names both.
 *
 * @param meta The label-keyed registry to index.
 * @return The same rows keyed by slug, each with its label and sort order.
 */
export function indexBySlug(meta: ModuleMetaRegistry): SlugIndex {
  // no prototype, so a file named after something every object has, such as toString, is no module
  const bySlug: SlugIndex = Object.create(null);

  Object.keys(meta).forEach((label, index) => {
    const slug = meta[label].slug;

    if (bySlug[slug]) {
      throw new ToolError(`modules "${bySlug[slug].label}" and "${label}" share the slug "${slug}"`);
    }

    bySlug[slug] = { label: label, order: index };
  });
  return bySlug;
}

/**
 * A PNG the face cannot use, and why. Its name matched no module, it named a module with no size
 * after it, or its size is not one the face lists in thumbnailSizes.
 */
export type Stray =
  | { file: string; reason: 'no-module' }
  | { file: string; reason: 'no-size'; slug: string }
  | { file: string; reason: 'size'; slug: string; size: string };

/**
 * Splits the PNG names into the ones that match a known slug and one of the face's sizes, and
 * the strays, each with why it was turned away. A name is <slug>-<size>, split on the last dash so
 * a slug can hold its own dashes.
 *
 * A name that splits into a known slug and a listed size is a picture, even when the whole name is
 * another module's slug. Only when the split finds no picture is a whole name that is a module read
 * as that module with no size. A name nothing matches either way names no module. Names that could
 * be read more than one way, such as a typo in a dashed slug, get the reading this order gives.
 *
 * @param files The PNG filenames to classify.
 * @param bySlug The slug-keyed index to match each filename's slug against.
 * @param sizes The panel sizes the face's thumbnails may come in.
 * @return The matched files plus the strays and why each matched no module or size.
 */
export function classify(files: string[], bySlug: SlugIndex, sizes: string[]): { found: ThumbFile[]; stray: Stray[] } {
  const found: ThumbFile[] = [];
  const stray: Stray[] = [];

  files.forEach((file) => {
    const base = file.replace(/\.png$/i, '');
    const dash = base.lastIndexOf('-');
    const slug = dash > 0 ? base.slice(0, dash) : base;
    const size = dash > 0 ? base.slice(dash + 1) : '';
    const entry = bySlug[slug];

    if (entry && size !== '' && sizes.indexOf(size) !== -1) {
      found.push({ file: file, slug: slug, label: entry.label, order: entry.order, size: size });
      return;
    }

    // the split found no picture, so a whole name that is a module, such as weekday-dots.png, is that
    // module with no size rather than the weekday module at size dots
    if (bySlug[base]) {
      stray.push({ file, reason: 'no-size', slug: base });
    } else if (!entry) {
      stray.push({ file, reason: 'no-module' });
    } else if (size === '') {
      stray.push({ file, reason: 'no-size', slug });
    } else {
      stray.push({ file, reason: 'size', slug, size });
    }
  });

  return { found: found, stray: stray };
}

/** The lines every generated thumbnail asset opens with. */
const SOURCE_BANNER = [
  '// generated by the thumbnails plugin',
  '// do not edit by hand: run `paf gen <face> thumbnails` after changing the pictures',
];

/**
 * Renders the asset source, rows sorted by module order so the file is stable across runs.
 *
 * @param thumbs The encoded thumbnails, keyed by label then size.
 * @param order Each label's sort position, matching module-meta.ts.
 * @return The generated asset's full source text.
 */
export function buildSource(thumbs: Thumbs, order: Record<string, number>): string {
  return [...SOURCE_BANNER, 'module.exports = {', ...rowLines(thumbs, order, '  '), '};', ''].join('\n');
}

/** One line a label, in module order, each with its sizes sorted. */
function rowLines(thumbs: Thumbs, order: Record<string, number>, indent: string): string[] {
  return Object.keys(thumbs)
    .sort((a, b) => order[a] - order[b])
    .map((label) => {
      const sizes = thumbs[label];
      const parts = Object.keys(sizes)
        .sort()
        .map((size) => JSON.stringify(size) + ': ' + JSON.stringify(sizes[size]));

      return indent + JSON.stringify(label) + ': { ' + parts.join(', ') + ' },';
    });
}

/**
 * Renders the extra sets' asset source. Sets come in the order paf.config.json lists them, and the
 * rows inside each follow module order the same way the main asset's do.
 *
 * @param sets The encoded pictures, keyed by set name, then label, then size.
 * @param order Each label's sort position, matching module-meta.ts.
 * @return The generated asset's full source text.
 */
export function buildSetsSource(sets: ThumbSets, order: Record<string, number>): string {
  const lines = [...SOURCE_BANNER, 'module.exports = {'];

  Object.keys(sets).forEach((name) => {
    lines.push('  ' + JSON.stringify(name) + ': {', ...rowLines(sets[name], order, '    '), '  },');
  });
  lines.push('};', '');
  return lines.join('\n');
}

/**
 * The registry slugs that no PNG covered, so a new module with no picture gets reported.
 *
 * One picture is enough to count, since a module only has pictures at the sizes it fits. Most
 * fit one or two of the sizes a face offers, so a check for every size would fail every face.
 *
 * A module a stray PNG names, one at a size the face does not list or with no size, is left out, since
 * that stray already names it and a second line saying it has no picture would send the developer
 * looking for a file that is there.
 *
 * @param meta The label-keyed registry to check.
 * @param seen The slugs a PNG was found for.
 * @param stray The PNGs turned away, whose modules are already reported.
 * @return The slugs with no matching PNG.
 */
export function missingSlugs(meta: ModuleMetaRegistry, seen: Record<string, boolean>, stray: Stray[] = []): string[] {
  const named = new Set(stray.flatMap((entry) => (entry.reason === 'no-module' ? [] : [entry.slug])));

  // seen is only ever set to true, so a slug such as toString that every object answers is not seen
  return Object.keys(meta)
    .filter((label) => seen[meta[label].slug] !== true && !named.has(meta[label].slug))
    .map((label) => meta[label].slug);
}

/**
 * The line that says why a PNG was turned away, for the check and the generator alike.
 *
 * @param stray The PNG and why it matched no module or size.
 * @param sizes The panel sizes the face lists in thumbnailSizes.
 * @param folder The folder the PNG sits in, from the face. The main set's unless a set's is given.
 * @return The line naming the PNG and what is wrong with its name.
 */
export function describeStray(stray: Stray, sizes: string[], folder: string = 'resources/thumbnails'): string {
  const file = `${folder.replace(/\\/g, '/').replace(/\/+$/, '')}/${stray.file}`;

  if (stray.reason === 'no-module') {
    return `${file} names no module`;
  }

  if (stray.reason === 'no-size') {
    return `${file} has no size after the module name, as in ${stray.slug}-<size>.png with one of ${sizes.join(', ')}`;
  }

  return `${file} is at size ${stray.size}, which thumbnailSizes does not list (it lists ${sizes.join(', ')})`;
}

/**
 * The line that says a module has no picture, for the check and the generator alike.
 *
 * @param slug The module's slug.
 * @return The line naming the module.
 */
export function describeMissing(slug: string): string {
  return `the ${slug} module has no thumbnail`;
}

/** One folder's pictures, encoded, plus what it found on the way. */
export interface Encoded {
  thumbs: Thumbs;
  seen: Record<string, boolean>;
  stray: Stray[];
  panels: number;
}

/**
 * Reads one folder's PNGs and encodes the ones that match a module and a size.
 *
 * Only the folder's own PNGs are read, so a set kept in a folder inside resources/thumbnails stays
 * out of the main set. A folder that is not there reads as empty.
 *
 * @param dir The folder to read.
 * @param bySlug The slug-keyed index to match each filename against.
 * @param sizes The panel sizes the face's thumbnails may come in.
 * @return The encoded pictures keyed by label then size, the slugs seen, the strays, and how many matched.
 */
export function encodeFolder(dir: string, bySlug: SlugIndex, sizes: string[]): Encoded {
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((name) => name.toLowerCase().endsWith('.png') && fs.statSync(path.join(dir, name)).isFile())
    : [];

  const { found, stray } = classify(files, bySlug, sizes);

  const thumbs: Thumbs = {};
  const seen: Record<string, boolean> = {};

  found.forEach((thumb) => {
    if (!thumbs[thumb.label]) {
      thumbs[thumb.label] = {};
    }

    thumbs[thumb.label][thumb.size] = pngDataUrl(path.join(dir, thumb.file));
    seen[thumb.slug] = true;
  });

  return { thumbs: thumbs, seen: seen, stray: stray, panels: found.length };
}

/** One extra set as a run found it. */
export interface SetBuilt {
  name: string;
  folder: string;
  there: boolean;
  modules: number;
  panels: number;
  stray: Stray[];
}

/**
 * The lines that say what is wrong with the extra sets, for the check and the generator alike.
 *
 * A set's folder that is not there is a problem, and so is a picture in it the face cannot use. A
 * module the set has no picture for is fine, since the builder shows the main picture in its place
 * and a set only carries the pictures that differ.
 *
 * @param sets The sets as a run found them.
 * @param sizes The panel sizes the face lists in thumbnailSizes.
 * @return One line a problem, empty when every set is usable.
 */
export function setProblems(sets: SetBuilt[], sizes: string[]): string[] {
  return sets.flatMap((set) => {
    if (!set.there) {
      return [`the thumbnail set ${set.name} names the folder ${set.folder}, which is not there`];
    }

    return set.stray.map((stray) => describeStray(stray, sizes, set.folder));
  });
}

/** What one run would produce: the asset sources plus what it found on the way. */
export interface Built {
  source: string;
  modules: number;
  panels: number;
  missing: string[];
  stray: Stray[];
  sizes: string[];
  /** The extra sets' asset, or null when the unit names no sets. */
  setsSource: string | null;
  sets: SetBuilt[];
}

/**
 * Reads the PNGs and encodes them inline, without touching the output.
 *
 * Split from build so check-thumbnails.ts can ask what the generator would write and compare it
 * to the committed copy.
 *
 * @param face The face to read PNGs and module list for.
 * @param sets The extra sets by name with their folders, from the unit's paf.config.json unless given.
 * @return What this run would produce, encoded sources plus what it found on the way.
 */
export function encodeThumbnails(face: string, sets: Record<string, string> = unitSets()): Built {
  const moduleMeta = metaFor(face);
  const bySlug = indexBySlug(moduleMeta);
  const sizes = sizesFor(face);
  const order: Record<string, number> = {};

  Object.keys(moduleMeta).forEach((label, index) => {
    order[label] = index;
  });

  const main = encodeFolder(thumbsDir(face), bySlug, sizes);
  const setThumbs: ThumbSets = {};
  const setsBuilt: SetBuilt[] = [];

  for (const name of Object.keys(sets)) {
    const dir = path.resolve(faceDir(face), sets[name]);
    const there = fs.existsSync(dir) && fs.statSync(dir).isDirectory();
    const encoded = encodeFolder(dir, bySlug, sizes);

    setThumbs[name] = encoded.thumbs;
    setsBuilt.push({ name: name, folder: sets[name], there: there, modules: Object.keys(encoded.thumbs).length, panels: encoded.panels, stray: encoded.stray });
  }

  return {
    source: buildSource(main.thumbs, order),
    modules: Object.keys(main.thumbs).length,
    panels: main.panels,
    missing: missingSlugs(moduleMeta, main.seen, main.stray),
    stray: main.stray,
    sizes: sizes,
    setsSource: setsBuilt.length ? buildSetsSource(setThumbs, order) : null,
    sets: setsBuilt,
  };
}

/** Writes one asset and says how big it came out. */
function writeAsset(file: string, source: string, what: string): void {
  fs.writeFileSync(file, source);

  const bytes = fs.statSync(file).size;

  console.log('wrote ' + file + ' (' + Math.round(bytes / 1024) + ' KB)');
  console.log('encoded: ' + what);
}

/**
 * Writes the assets, once the run is known good. Throws rather than ship a half-right one. A face with no
 * Clay page gets a line saying so and nothing written.
 *
 * @param face The face to build the thumbnail assets for.
 */
export function build(face: string): void {
  if (!hasClayPage(face, 'thumbnails')) {
    console.log(noClayPageLine(face, 'thumbnails'));
    return;
  }

  if (!fs.existsSync(thumbsDir(face))) {
    throw new ToolError(`${face} has no resources/thumbnails folder to embed`);
  }

  const built = encodeThumbnails(face);

  // check before writing. a stray png names no module or a size the face does not list,
  // and a missing one leaves a module with no preview
  // writing first would clobber the good committed asset with a broken one on the
  // way to throwing and nothing would force a checkout
  if (built.stray.length) {
    const lines = built.stray.map((stray) => `  ${describeStray(stray, built.sizes)}`);

    throw new ToolError(`${face}: png the face cannot use (${built.stray.length}):\n${lines.join('\n')}`);
  }

  if (built.missing.length) {
    const lines = built.missing.map((slug) => `  ${describeMissing(slug)}`);

    throw new ToolError(`${face}: module with no png (${built.missing.length}):\n${lines.join('\n')}`);
  }

  const problems = setProblems(built.sets, built.sizes);

  if (problems.length) {
    throw new ToolError(`${face}: thumbnail set problem (${problems.length}):\n${problems.map((line) => `  ${line}`).join('\n')}`);
  }

  writeAsset(outFile(face), built.source, built.modules + ' modules, ' + built.panels + ' panels');

  if (built.setsSource !== null) {
    const counts = built.sets.map((set) => set.name + ' ' + set.panels).join(', ');

    writeAsset(setsOutFile(face), built.setsSource, built.sets.length + ' sets, panels by set: ' + counts);
  } else if (fs.existsSync(setsOutFile(face))) {
    // the face may still import it, so it is named for the face to delete rather than deleted under it
    console.warn(`warning: ${setsOutFile(face)} is built by no thumbnail set in paf.config.json, so delete it`);
  }
}

if (isMainScript(import.meta)) {
  try {
    const face = process.argv[2];
    // no face means every face that ships thumbnails, found by its thumbnails folder
    const faces = face ? [face] : listFaceNames().filter((name) => fs.existsSync(thumbsDir(name)));

    faces.forEach((name) => build(name));
  } catch (error) {
    reportFailure(error);
  }
}
