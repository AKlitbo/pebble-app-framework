/**
 * Where the framework sits, and where the repo mounting it sits.
 *
 * A face or a lib mounts the framework one folder down, at paf/ when paf fills it, so its build sandboxes
 * and node_modules/ live one level above the framework. A face sits there too, and a lib lists its faces,
 * which can sit anywhere in the repo. The folder can have any name. Checked out on its own, the framework
 * is its own workspace and holds no faces.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

/** The appinfo that makes a folder a face, which sits at the face's own root. */
export const APPINFO_REL = 'pebble.appinfo.json';

/**
 * Whether a folder's package.json lists a workspace by name, as `name`, `./name`, or `name/`, in the plain
 * list form or under packages.
 */
function listsWorkspace(dir: string, name: string): boolean {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const workspaces = Array.isArray(pkg.workspaces) ? pkg.workspaces : pkg.workspaces && pkg.workspaces.packages;

    return Array.isArray(workspaces)
      && workspaces.some((entry: unknown) => typeof entry === 'string' && entry.replace(/^\.\//, '').replace(/\/+$/, '') === name);
  } catch (error) {
    return false;
  }
}

/** The settings file of a unit that is a face of its own. */
export const CONFIG_FILE = 'paf.config.json';

/** The settings file of a lib, the unit that holds shared code and lists the faces built on it. */
export const LIB_FILE = 'paf.lib.json';

/**
 * Whether a folder is a lib, by the paf.lib.json at its root.
 *
 * @param dir The folder to look in.
 * @return True when the folder holds a paf.lib.json.
 */
export function isLib(dir: string): boolean {
  return fs.existsSync(path.join(dir, LIB_FILE));
}

/**
 * A unit's settings file: paf.lib.json for a lib, and paf.config.json for a face of its own. Every tool
 * that reads the unit's settings opens it through this, so none of them reads a lib's as missing.
 *
 * @param unit The unit's folder.
 * @return The file's absolute path, which may not exist for a unit that keeps no settings.
 */
export function unitConfigFile(unit: string): string {
  return path.join(unit, isLib(unit) ? LIB_FILE : CONFIG_FILE);
}

/**
 * The workspace a framework folder belongs to: the repo of faces above it, or the framework itself.
 *
 * The folder above counts when its package.json lists the framework's folder in workspaces and it is
 * a face or a lib. The name the framework's folder was given plays no part. The workspaces listing is what stops a framework cloned on its own from mistaking whatever
 * folder it sits in for a repo of faces.
 *
 * @param engine The framework's folder.
 * @return The repo of faces mounting it, or the framework's own folder when nothing mounts it.
 */
export function workspaceFor(engine: string): string {
  const parent = path.dirname(engine);
  const holdsFaces = fs.existsSync(path.join(parent, APPINFO_REL)) || isLib(parent);

  return holdsFaces && listsWorkspace(parent, path.basename(engine)) ? parent : engine;
}

/** The framework root. */
export const ENGINE = path.resolve(import.meta.dirname, '..', '..');

/** The repo mounting the framework, or the framework itself when it is checked out on its own. */
export const WORKSPACE = workspaceFor(ENGINE);

/** Whether a repo of faces mounts the framework. */
export const MOUNTED = WORKSPACE !== ENGINE;

/**
 * The framework's folder relative to the workspace, with forward slashes: paf in a unit paf fills,
 * or . when the framework is checked out on its own. Anything that writes the framework's path into
 * a build uses this rather than assuming a name.
 */
export const ENGINE_REL = path.relative(WORKSPACE, ENGINE).split(path.sep).join('/') || '.';

/**
 * The unit's node_modules. A face a lib lists sits outside the lib, with no node_modules above it, so a
 * bundle of the face's own code looks here for a package its file imports.
 */
export const UNIT_NODE_MODULES = path.join(WORKSPACE, 'node_modules');

/**
 * Where ical.js's prebuilt ES5 CommonJS file sits, found the way node finds the package from the
 * framework: its own node_modules first, then the mounting repo's once npm workspaces hoist it.
 *
 * The package's `exports` map blocks asking for the file by its subpath, so this resolves the
 * package's `require` entry, which sits in the same dist/ folder.
 *
 * @return The file's absolute path, or null when ical.js is not installed.
 */
export function icaljsBundle(): string | null {
  try {
    const entry = createRequire(path.join(ENGINE, 'package.json')).resolve('ical.js');

    return path.join(path.dirname(entry), 'ical.es5.min.cjs');
  } catch {
    return null;
  }
}
