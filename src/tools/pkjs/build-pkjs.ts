/**
 * Builds targets/<target>/emit/, the only tree the Pebble bundler reads for a build target.
 *
 * The steps run in this order, which is why they live in one tool rather than an
 * && chain in package.json:
 *
 *   clean    tsc never prunes its outDir, so a deleted or renamed .ts would leave its old
 *            .js behind. waf hands the bundler all of emit/, so a stale require still resolves
 *            against that zombie, which makes a half-finished rename look fine locally while CI
 *            (always building a fresh emit/) disagrees.
 *   compile  the face's src/pkjs + the framework's ts/ -> emit/, as CommonJS for the SDK's bundler.
 *   copy     the *.g.js Clay components are committed, not tsc output, so tsc never puts
 *            them in emit/. The emitted index.js requires them by relative path, so they
 *            have to land beside it.
 *   entries  writeGeneratedEntries writes the entry files that differ from face to face. The
 *            face's plugin defines decide which plugin code it carries, so the emitted
 *            plugin-sources/index.js is written again from PLUGIN_KINDS, with each kind that
 *            is off set to null. The face's providers list decides what its settings page
 *            offers, so face-providers/index.js is written again with the lists that change
 *            something on the phone, or left as tsc wrote it, null, for a face with none.
 *            app-name/index.js is written again with the appinfo's displayName, which the
 *            settings page heading reads. A kind's providers/index.js is written again to
 *            require only the providers the face lists for it, so the code of the rest stays out
 *            of the bundle. A face whose own code reaches past the plugin-sources or the
 *            face-providers index is refused first.
 *   own page a face that names settingsPage in its appinfo has its own settings page app bundled,
 *            gzipped, and split into base64 chunks by own-page.ts, with the pictures it asks for
 *            split the same way. own-page/index.js is written again to carry them, and the loader
 *            page config.html, which the manifest names as configPage, goes into each target's
 *            sandbox. A face on Clay keeps tsc's null own-page/index.js and gets no config.html.
 *
 * The SDK's bundler starts at the face's entry and follows require from there, so an emitted file
 * nothing requires is left out of the bundle. The entries step relies on that. tsc emits
 * all of the framework's ts/ for every face, and only what the face's entry reaches ships.
 *
 * emit/ is written straight into the target's waf staging sandbox (targets/<target>/) so the
 * native build never has to stage it. tsc roots at the repo root (the framework sits outside any
 * one face), so the tree keeps its source shape: emit/<face>/src/pkjs/index.js for a face in a family,
 * or emit/src/pkjs/index.js for a face on its own, beside the framework's emit/<framework folder>/ts/**.
 * The wscript tells paf_build.build_face which of those the entry is.
 *
 * A face that ships several targets, such as a watchface and a watchapp, compiles once. The emit tree
 * does not depend on the target, so the first target's emit/ is copied whole into each of the others.
 *
 * build.ts runs it before every Pebble build, which is what paf build runs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { faceRelative } from '../shared/faces.ts';
import { readFaceBuildInfo, type FaceBuildInfo } from '../manifest/build-manifests.ts';
import type { Defines } from '../manifest/build-manifests.ts';
import { PLUGIN_KINDS, pluginKindsOn } from '../manifest/plugin-kinds.ts';
import type { PluginKind } from '../manifest/plugin-kinds.ts';
import { providersOffered } from '../manifest/providers.ts';
import type { ProviderKind, ProviderLists } from '../manifest/providers.ts';
import { ENGINE, WORKSPACE } from '../shared/paths.ts';
import { ToolError, exitCodeOf, reportFailure } from '../shared/tool-error.ts';
import { isMainScript } from '../shared/entry.ts';
import { buildOwnPage, describeOwnPage, writeLoaderPage, writeOwnPageEntry } from './own-page.ts';
import type { OwnPageBuild, OwnPageReport } from './own-page.ts';

const requireHost = createRequire(import.meta.url);

const ROOT = WORKSPACE;

/** The framework's pkjs compiler options, which every face's generated tsconfig extends. */
export const PKJS_BASE_TSCONFIG = path.join(ENGINE, 'tsconfig.pkjs.json');

/**
 * The paths this tool reads and writes. The sandbox is named after the build target. Its
 * sources live under the source face. For a face with one target the two names match, but a
 * face that ships several targets (a watchface and a watchapp, say) compiles the same source
 * face into each target's sandbox.
 */
export interface FacePaths {
  faceSrc: string;   // <sourceFace>/src/pkjs
  sandbox: string;   // targets/<target>
  emit: string;      // targets/<target>/emit
  emitPkjs: string;  // targets/<target>/emit/<sourceFace>/src/pkjs
  pluginSources: string; // targets/<target>/emit/<framework folder>/ts/plugin-sources
  faceProviders: string; // targets/<target>/emit/<framework folder>/ts/face-providers
  appName: string;   // targets/<target>/emit/<framework folder>/ts/app-name
  ownPage: string;   // targets/<target>/emit/<framework folder>/ts/own-page
  tsconfig: string;  // targets/<target>/tsconfig.pkjs.json (generated)
  skipDir: string;   // <sourceFace>/src/pkjs/clay/builder
}

/**
 * Where a face's sources sit and where a target of it builds.
 *
 * The build looks a face up by name in the repo mounting the framework. Something that builds a face
 * no unit holds, such as a fixture, gives the place itself.
 */
export interface FacePlace {
  /** The folder tsc roots at, which holds both the face and the framework. */
  root: string;
  /** The face's folder relative to root, with forward slashes, or . for a face at the root. */
  rel: string;
  /** The target's sandbox. Left out, it is targets/<target> under root. */
  sandbox?: string;
}

/** Where the build finds a face by name: its folder in the repo mounting the framework. */
function placeOf(sourceFace: string): FacePlace {
  // a face may sit one level deeper inside a family folder, so its real path is looked up
  return { root: ROOT, rel: faceRelative(sourceFace) };
}

/** The framework's folder relative to a root, with forward slashes, written the way ENGINE_REL is. */
function engineFrom(root: string): string {
  return path.relative(root, ENGINE).split(path.sep).join('/') || '.';
}

/**
 * Works out every path this tool reads and writes for one target.
 *
 * @param target The build target, and the name its sandbox is written under.
 * @param sourceFace The face the target's sources live under. Defaults to the target's own name.
 * @param place Where the face sits and where the target builds. Defaults to the source face's folder
 *   in the repo mounting the framework, with the sandbox at targets/<target>.
 * @return The paths this tool reads and writes for the target.
 */
export function facePaths(target: string, sourceFace: string = target, place: FacePlace = placeOf(sourceFace)): FacePaths {
  // the sandbox is named after the target, but the sources are the source face's
  const { root, rel } = place;
  const engineRel = engineFrom(root);
  const faceSrc = path.join(root, rel, 'src', 'pkjs');
  const sandbox = place.sandbox ?? path.join(root, 'targets', target);
  const emit = path.join(sandbox, 'emit');

  return {
    faceSrc,
    sandbox,
    emit,
    emitPkjs: path.join(emit, ...rel.split('/'), 'src', 'pkjs'),
    pluginSources: path.join(emit, ...engineRel.split('/'), 'ts', 'plugin-sources'),
    faceProviders: path.join(emit, ...engineRel.split('/'), 'ts', 'face-providers'),
    appName: path.join(emit, ...engineRel.split('/'), 'ts', 'app-name'),
    ownPage: path.join(emit, ...engineRel.split('/'), 'ts', 'own-page'),
    tsconfig: path.join(sandbox, 'tsconfig.pkjs.json'),
    skipDir: path.join(faceSrc, 'clay', 'builder'),
  };
}

/**
 * Empties the face's emit tree. It is entirely built output and gitignored, so this is always safe.
 *
 * @param p The paths for the target being cleaned.
 */
export function cleanEmit(p: FacePaths): void {
  fs.rmSync(p.emit, { recursive: true, force: true });
}

/**
 * Writes the per-face pkjs tsconfig into the staging sandbox.
 *
 * It roots at the repo root (so the framework's ts/, shared across faces, stays inside rootDir) and
 * emits into the sandbox's emit/. All paths are relative to the sandbox where the file is written.
 *
 * @param sourceFace The face whose src/pkjs to include.
 * @param p The paths for the target being built.
 * @param place Where the face sits, the same place its paths came from. Defaults to the source
 *   face's folder in the repo mounting the framework.
 */
export function writeTsconfig(sourceFace: string, p: FacePaths, place: FacePlace = placeOf(sourceFace)): void {
  // the globs follow the face's real folder rather than assuming the name is the folder, and climb
  // from the sandbox back to the root, which for targets/<target> is ../..
  const { rel } = place;
  const up = path.relative(p.sandbox, place.root).split(path.sep).join('/');
  const engineRel = engineFrom(place.root);
  const tsconfig = {
    extends: path.relative(p.sandbox, PKJS_BASE_TSCONFIG).split(path.sep).join('/'),
    compilerOptions: { rootDir: up, outDir: 'emit' },
    include: [path.posix.join(up, rel, 'src/pkjs/**/*.ts'), path.posix.join(up, engineRel, 'ts/**/*.ts')],
    // builder pieces are bundled into the committed *.g.js so compiling them here
    // would ship them a second time as loose modules against the 65535 byte cap
    // the framework's are excluded for every face even the ones carrying no Clay builder
    // ts/testing only holds helpers the specs share, so it never ships either
    exclude: [
      path.posix.join(up, rel, 'src/pkjs/clay/builder/**'),
      path.posix.join(up, engineRel, 'ts/clay/builder/**'),
      path.posix.join(up, engineRel, 'ts/testing/**'),
      path.posix.join(up, '**/*.spec.ts'),
    ],
  };

  fs.mkdirSync(p.sandbox, { recursive: true });
  fs.writeFileSync(p.tsconfig, JSON.stringify(tsconfig, null, 2) + '\n');
}

/**
 * Compiles the pkjs runtime into the face's emit/.
 *
 * Runs tsc's own entry under this node rather than the node_modules/.bin shim, which on
 * Windows is a .cmd that would need a shell and bring its quoting rules along.
 *
 * @param p The paths for the target being compiled, including its generated tsconfig.
 */
export function compile(p: FacePaths): void {
  const result = spawnSync(process.execPath, [requireHost.resolve('typescript/bin/tsc'), '-p', p.tsconfig], {
    stdio: 'inherit',
  });

  // status is null when a signal killed it, so anything but a clean 0 has to fail here.
  // letting a compile error through would copy over a half-built emit/ and still exit 0
  if (result.status !== 0) {
    throw new ToolError(`tsc exited ${result.status === null ? `on signal ${result.signal}` : result.status}`, exitCodeOf(result));
  }
}

/**
 * Every committed *.g.js under the face's src/pkjs/, as paths relative to that dir.
 *
 * @param p The paths for the target being built, including the face's src/pkjs.
 * @return Each generated file's path, relative to the face's src/pkjs.
 */
export function findGenerated(p: FacePaths): string[] {
  const found: string[] = [];
  const walk = (current: string): void => {
    if (current === p.skipDir) {
      return;
    }

    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);

      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith('.g.js')) {
        found.push(path.relative(p.faceSrc, full));
      }
    }
  };

  walk(p.faceSrc);
  return found.sort();
}

/**
 * Mirrors each generated component into emit/, keeping its path under the face's src/pkjs/.
 *
 * @param p The paths for the target being built.
 * @return The generated files that were copied, relative to the face's src/pkjs.
 */
export function copyGenerated(p: FacePaths): string[] {
  const names = findGenerated(p);

  for (const name of names) {
    const to = path.join(p.emitPkjs, name);

    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(p.faceSrc, name), to);
  }

  return names;
}

/**
 * Whether a chain of relative requires in the emitted CommonJS leads from one file to another.
 *
 * tsc drops an import that only brings in types, so the requires left in emit/ are the real runtime
 * graph, the same one the Pebble bundler follows from the face's entry. The emitted files alone
 * cannot say, since tsc still emits a file a face only reaches for its types.
 *
 * @param from The emitted file to start from, normally the face's index.js.
 * @param to The emitted file to look for.
 * @return True when the requires lead from one to the other.
 */
export function requires(from: string, to: string): boolean {
  return reachedFrom([from], to).has(path.resolve(to));
}

/**
 * Every emitted file a chain of relative requires leads to from the files given, those files included. The
 * walk stops early once it reaches the file to look for, when one is given.
 */
function reachedFrom(starts: string[], stopAt?: string): Set<string> {
  const seen = new Set<string>();
  const pending = starts.map((start) => path.resolve(start));
  const target = stopAt === undefined ? undefined : path.resolve(stopAt);

  while (pending.length) {
    const file = pending.pop() as string;

    if (seen.has(file) || !fs.existsSync(file)) {
      continue;
    }

    seen.add(file);

    if (file === target) {
      break;
    }

    for (const match of fs.readFileSync(file, 'utf8').matchAll(/require\(["'](\.{1,2}\/[^"']+)["']\)/g)) {
      const base = path.resolve(path.dirname(file), match[1]);
      const found = [base, base + '.js', path.join(base, 'index.js')].find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());

      if (found) {
        pending.push(found);
      }
    }
  }

  return seen;
}

/**
 * Refuses a face whose own code requires a file in a generated entry's folder, plugin-sources/ or
 * face-providers/, other than its index.
 *
 * A face with every plugin define off has the rest of plugin-sources/ taken out of its emit tree, and
 * a face that lists no providers has the rest of face-providers/ taken out, so such a require fails
 * on the phone with "Cannot find module". With another plugin kind on, the file is still there, so
 * the require works and ships code for a kind the face left off. The face's own files are read, and so
 * is any file under the framework's plugins/ that they require. The framework's ts/ is held to the same
 * rule by its specs. Its plugins/ is browser code a face's settings page bundles, and tsc also emits it
 * here when a face's phone code imports one of its types. That leaves no require behind, so the bundler
 * never takes the file and its own requires never reach the phone.
 *
 * @param p The paths for the target that compiled.
 */
export function refuseDirectPluginImports(p: FacePaths): void {
  const frameworkTs = path.dirname(p.pluginSources);
  const framework = [frameworkTs, path.join(path.dirname(frameworkTs), 'plugins')];
  const folders = [
    { dir: p.pluginSources, name: 'plugin-sources', why: 'a face built without that kind\'s define leaves the file out' },
    { dir: p.faceProviders, name: 'face-providers', why: 'a face that lists no providers leaves the file out' },
  ];
  const emitted = fs.existsSync(p.emit) ? fs.readdirSync(p.emit, { recursive: true, encoding: 'utf8' }) : [];
  const own = emitted.map((name) => path.join(p.emit, name)).filter((file) => file.endsWith('.js') && !framework.some((dir) => file.startsWith(dir + path.sep)) && fs.statSync(file).isFile());
  const pluginsDir = framework[1] + path.sep;
  const reached = [...reachedFrom(own)].filter((file) => file.startsWith(pluginsDir));

  for (const file of [...own, ...reached]) {
    for (const match of fs.readFileSync(file, 'utf8').matchAll(/require\(["'](\.{1,2}\/[^"']+)["']\)/g)) {
      const target = path.resolve(path.dirname(file), match[1]);
      const folder = folders.find((generated) => target.startsWith(generated.dir + path.sep));
      const allowed = folder ? [path.join(folder.dir, 'index'), path.join(folder.dir, 'index.js')] : [];

      if (folder && !allowed.includes(target)) {
        const where = path.relative(p.emit, file).split(path.sep).join('/');

        throw new ToolError(`${where} imports ${match[1]}, which reaches past the ${folder.name} index. Import from the ${folder.name} folder itself instead, since ${folder.why}`);
      }
    }
  }
}

/**
 * The plugin-sources/index.js a face builds with, written from PLUGIN_KINDS.
 *
 * It reads the same as tsc's output for index.ts, so the features' imports of it work unchanged. A
 * kind that is on is required from its own file. A kind that is off is null, and since nothing
 * requires its file, the bundler leaves that file out, along with any shared file only it reaches.
 *
 * @param kindsOn The kinds the face turns on, from pluginKindsOn.
 * @return The file's text.
 */
export function pluginIndexSource(kindsOn: PluginKind[]): string {
  const lines = ["'use strict';", "Object.defineProperty(exports, '__esModule', { value: true });"];

  for (const kind of PLUGIN_KINDS) {
    lines.push(kindsOn.includes(kind) ? `exports.${kind.exportName} = require('./${kind.file}').${kind.exportName};` : `exports.${kind.exportName} = null;`);
  }

  return lines.join('\n') + '\n';
}

/**
 * Writes the emitted plugin-sources/index.js again from the face's plugin defines.
 *
 * With every kind off, the rest of the emitted plugin-sources/ goes too. The bundler would leave it
 * out anyway, and an emit tree holding only the index shows plainly that the face built without
 * plugins.
 */
function writePluginSourcesEntry(p: FacePaths, kindsOn: PluginKind[]): string[] {
  if (kindsOn.length === 0) {
    fs.rmSync(p.pluginSources, { recursive: true, force: true });
  }

  fs.mkdirSync(p.pluginSources, { recursive: true });
  fs.writeFileSync(path.join(p.pluginSources, 'index.js'), pluginIndexSource(kindsOn));
  return kindsOn.map((kind) => kind.file);
}

/** One kind's list as the phone bundle carries it, the shape faceProvidersFor in ts/face-providers/narrow.ts reads. */
export interface BundledList {
  /** The face's list for the kind, in its own order. */
  offered: string[];
  /** Whether any provider in it needs an API key, from the provider table. */
  needsKey: boolean;
}

/**
 * The lists in a face's providers that change something on the phone, each as the bundle carries it.
 *
 * Every weather list narrows its picker, so each one reaches the bundle.
 *
 * @param providers The face's checked providers list, from readProviders.
 * @return The lists, by kind, each in the order the face wrote it. Empty for a face that lists none.
 */
export function bundledProviders(providers: ProviderLists): Partial<Record<ProviderKind, BundledList>> {
  const bundled: Partial<Record<ProviderKind, BundledList>> = {};

  for (const kind of ['weather'] as const) {
    const list = providers[kind];

    if (!list) {
      continue;
    }

    bundled[kind] = { offered: [...list], needsKey: providersOffered(kind, list).some((provider) => provider.needsKey) };
  }

  return bundled;
}

/**
 * The face-providers/index.js a face with providers builds with.
 *
 * It reads the same as tsc's output for index.ts, so app.ts's import of it works unchanged, and hands
 * the face's lists to narrow.js, which is what makes them do something on the phone.
 *
 * @param bundled The lists, from bundledProviders. At least one kind.
 * @return The file's text.
 */
export function faceProvidersSource(bundled: Partial<Record<ProviderKind, BundledList>>): string {
  const kinds = Object.entries(bundled).map(([kind, list]) => `  ${JSON.stringify(kind)}: ${JSON.stringify(list)}`);

  return [
    "'use strict';",
    "Object.defineProperty(exports, '__esModule', { value: true });",
    "exports.faceProviders = require('./narrow').faceProvidersFor({",
    kinds.join(',\n'),
    '});',
  ].join('\n') + '\n';
}

/**
 * Writes the emitted face-providers/index.js again from the face's providers list.
 *
 * A face whose list changes nothing on the phone keeps tsc's own index.js, which sets faceProviders
 * to null, and the rest of the emitted face-providers/ goes. The bundler would leave it out anyway,
 * and an emit tree holding only the index shows plainly that the face built without providers.
 */
function writeFaceProvidersEntry(p: FacePaths, providers: ProviderLists): string[] {
  const bundled = bundledProviders(providers);
  const kinds = Object.keys(bundled) as ProviderKind[];

  if (kinds.length === 0) {
    const files = fs.existsSync(p.faceProviders) ? fs.readdirSync(p.faceProviders) : [];

    files.filter((file) => file !== 'index.js').forEach((file) => fs.rmSync(path.join(p.faceProviders, file), { recursive: true, force: true }));
    return [];
  }

  fs.mkdirSync(p.faceProviders, { recursive: true });
  fs.writeFileSync(path.join(p.faceProviders, 'index.js'), faceProvidersSource(bundled));
  return kinds.map((kind) => `${kind} ${(bundled[kind] as BundledList).offered.join(' and ')}`);
}

/**
 * The app-name/index.js a face builds with, holding the name the settings page heading shows.
 *
 * It reads the same as tsc's output for index.ts, so config-builder's import of it works unchanged.
 * The name goes in as a JSON string with the two line separators JSON leaves bare escaped too, since
 * an older JS engine reads either one as the end of the line.
 *
 * @param name The appinfo's displayName, or null for a face with none.
 * @return The file's text.
 */
export function appNameSource(name: string | null): string {
  const literal = name === null ? 'null' : JSON.stringify(name).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

  return [
    "'use strict';",
    "Object.defineProperty(exports, '__esModule', { value: true });",
    `exports.appName = ${literal};`,
  ].join('\n') + '\n';
}

/** The kinds whose code sits behind a table of providers, with the table's folder under ts/ and the file each provider's row requires. */
const PROVIDER_TABLES = {
  weather: { folder: 'weather/providers', file: (name: string) => `./${name}` },
};

/** A kind with a table of providers. */
export type TableKind = keyof typeof PROVIDER_TABLES;

/**
 * The providers/index.js a face that lists a kind's providers builds with.
 *
 * It reads the same as tsc's output for the kind's own index.ts, so the dispatcher's import of it works
 * unchanged. Only the listed providers are required, in the face's order, so the bundler leaves the
 * rest out. The plugin has no row, since its code comes through plugin-sources/, so a plugin only list
 * gives an empty table.
 *
 * @param kind The kind of data.
 * @param list The face's list for the kind.
 * @return The file's text.
 */
export function providerTableSource(kind: TableKind, list: string[]): string {
  const rows = list.filter((name) => name !== 'plugin').map((name) => `  ${name}: require('${PROVIDER_TABLES[kind].file(name)}').default,`);

  return [
    "'use strict';",
    "Object.defineProperty(exports, '__esModule', { value: true });",
    'exports.providers = {',
    ...rows,
    '};',
  ].join('\n') + '\n';
}

/**
 * Writes the emitted providers/index.js again for each kind the face lists providers for. A kind it
 * leaves out keeps tsc's own, which holds every provider.
 */
function writeProviderTables(p: FacePaths, providers: ProviderLists): void {
  for (const kind of Object.keys(PROVIDER_TABLES) as TableKind[]) {
    const list = providers[kind];

    if (!list) {
      continue;
    }

    const dir = path.join(path.dirname(p.faceProviders), PROVIDER_TABLES[kind].folder);

    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.js'), providerTableSource(kind, list));
  }
}

/** Writes the emitted app-name/index.js again with the face's display name. */
function writeAppNameEntry(p: FacePaths, name: string | null): void {
  fs.mkdirSync(p.appName, { recursive: true });
  fs.writeFileSync(path.join(p.appName, 'index.js'), appNameSource(name));
}

/** What writeGeneratedEntries wrote, for the line printed after the build. */
export interface GeneratedEntries {
  /** The file name of each plugin kind the face built with, such as weather. */
  plugins: string[];
  /** Each list the phone bundle carries, as the build log names it, such as `weather plugin and openmeteo`. */
  providers: string[];
  /** What the face's own settings page put in the phone code, or null for a face on Clay. */
  ownPage: OwnPageReport | null;
}

/**
 * Writes the emitted entry files that depend on the face's own appinfo rather than on the source.
 *
 * tsc compiles every face's ts/ the same way, so a file that has to differ from face to face is
 * written over its compiled copy here. That is plugin-sources/index.js, which requires only the
 * plugin kinds the face's defines turn on, face-providers/index.js, which carries the providers the
 * face lists, the providers/index.js of each kind it lists, which requires their code alone,
 * app-name/index.js, which carries the face's display name, and own-page/index.js, which carries a
 * face's own settings page. Each has a writer of its own, and this runs them in turn. It runs after the
 * compile, and before the emit tree goes into a face's other targets.
 *
 * @param p The paths for the target that compiled.
 * @param defines The face's defines, from readDefines.
 * @param providers The face's checked providers list, from readProviders. Left out, the face lists none.
 * @param appName The appinfo's displayName. Left out, the page heading falls back to its plain one.
 * @param ownPage The face's own settings page, from buildOwnPage. Left out, the face opens its Clay page.
 * @return What was written, for the build's one line.
 */
export function writeGeneratedEntries(p: FacePaths, defines: Defines, providers: ProviderLists = {}, appName: string | null = null, ownPage: OwnPageBuild | null = null): GeneratedEntries {
  const plugins = writePluginSourcesEntry(p, pluginKindsOn(defines));
  const offered = writeFaceProvidersEntry(p, providers);

  writeProviderTables(p, providers);
  writeAppNameEntry(p, appName);

  return { plugins, providers: offered, ownPage: writeOwnPageEntry(p.ownPage, ownPage) };
}

/** What building a face's pkjs did, for the one line printed after it. */
export interface FaceBuild extends GeneratedEntries {
  targets: string[];
  generated: string[];
}

/**
 * Fills in the compiled emit/ of a face's first target, then copies it into every other target.
 *
 * Every step that changes the tree runs before the copy, so each target gets the same files. The
 * tree keeps the source's shape and each sandbox sits at the same depth, so they come out the same
 * byte for byte. Each target's sandbox gets the own page's loader, config.html, beside its emit/, or
 * loses one an earlier build left when the face is on Clay.
 *
 * @param first The paths for the target that compiled.
 * @param rest The paths for every other target the face declares.
 * @param defines The face's defines, from readDefines.
 * @param providers The face's checked providers list, from readProviders. Left out, the face lists none.
 * @param appName The appinfo's displayName. Left out, the page heading falls back to its plain one.
 * @param ownPage The face's own settings page, from buildOwnPage, or null for a face on Clay, whose
 *   loader page an earlier build left is taken away. Left out, as clay-preview fills its emit, the
 *   emitted page is the Clay one and each sandbox's loader page stays as the last build left it.
 * @return The generated components copied, and what writeGeneratedEntries wrote.
 */
export function fillEmit(first: FacePaths, rest: FacePaths[], defines: Defines, providers: ProviderLists = {}, appName: string | null = null, ownPage?: OwnPageBuild | null): Omit<FaceBuild, 'targets'> {
  const generated = copyGenerated(first);

  refuseDirectPluginImports(first);

  const entries = writeGeneratedEntries(first, defines, providers, appName, ownPage ?? null);

  if (ownPage !== undefined) {
    writeLoaderPage(first.sandbox, ownPage);
  }

  for (const p of rest) {
    cleanEmit(p);
    fs.cpSync(first.emit, p.emit, { recursive: true });

    if (ownPage !== undefined) {
      writeLoaderPage(p.sandbox, ownPage);
    }
  }

  return { generated, ...entries };
}

/**
 * Builds emit/ for every target a face declares.
 *
 * The first target compiles, and every other one gets a copy of its emit/. Only the compiling target
 * gets a tsconfig written. A face with its own settings page has it bundled after the compile, which
 * esbuild does with its async API, so this settles once every target is filled in.
 *
 * @param face The face whose targets to build.
 * @param info The face's targets, defines, providers, and own page, as paf build already read them. Left out, they are read here.
 * @return The targets built, the generated components copied, the plugin kinds and providers built
 *   with, and what the face's own page put in the phone code.
 */
export async function buildFace(face: string, info: FaceBuildInfo = readFaceBuildInfo(face)): Promise<FaceBuild> {
  const { targets, defines, providers } = info;
  const [first, ...rest] = targets.map((target) => facePaths(target, face));

  cleanEmit(first);
  writeTsconfig(face, first);
  compile(first);

  // the page is bundled after the compile so a refusal there leaves the same half-built emit/ a
  // compile error does, and before the copy so every target carries it
  const ownPage = info.settingsPage ? await buildOwnPage(info.settingsPage, face) : null;

  return { targets, ...fillEmit(first, rest, defines, providers, info.appName ?? null, ownPage) };
}

/**
 * The one line that says what a face's pkjs build did.
 *
 * A face with its own settings page gets a second line, from describeOwnPage, with the page's size.
 *
 * @param face The face that was built.
 * @param built What buildFace returned for it.
 * @return The line, naming the targets, the plugin kinds, the providers the phone carries, the
 *   components copied, and the own page's line after it for a face with one.
 */
export function describeBuild(face: string, built: FaceBuild): string {
  const where = path.relative(ROOT, facePaths(built.targets[0], face).emitPkjs).split(path.sep).join('/');

  const plugins = built.plugins.length > 0 ? `with plugin ${built.plugins.join(', ')}` : 'without plugins';
  const offering = built.providers.length > 0 ? `, offering ${built.providers.join(', ')},` : '';

  const line = `built emit/ for ${built.targets.join(', ')} ${plugins}${offering} and copied ${built.generated.length} generated components into ${where}/`;

  return built.ownPage ? `${line}\n${describeOwnPage(face, built.ownPage)}` : line;
}

async function main(): Promise<void> {
  try {
    const face = process.argv[2];

    if (!face) {
      throw new ToolError('usage: node paf/tools/pkjs/build-pkjs.ts <face>, which paf build runs before every build');
    }

    console.log(describeBuild(face, await buildFace(face)));
  } catch (error) {
    reportFailure(error);
  }
}

if (isMainScript(import.meta)) {
  // a face's own settings page bundles through esbuild's async API, so the run ends on a promise, and
  // main reports its own failure
  void main();
}
