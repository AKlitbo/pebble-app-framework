/**
 * Finding a face's source directory.
 *
 * A face is a directory holding pebble.appinfo.json. The folder mounting the framework is either one
 * face, or a lib: shared code in its src/, with a paf.lib.json that lists the folders of the faces built
 * on it. A listed face can sit anywhere in the repo, such as watchfaces/ beside the libs/ folder, so a
 * face's folder is not always inside the unit.
 *
 * Everything downstream (targets/<face>/, the CI matrix, release tags) keys off a face's name. In a lib
 * the name is the face's folder. A face on its own goes by its appinfo's, because its folder is named
 * after wherever the repo was cloned.
 */
import fs from 'fs';
import path from 'path';
import { APPINFO_REL, CONFIG_FILE, LIB_FILE, MOUNTED, WORKSPACE, isLib } from './paths.ts';
import { ToolError } from './tool-error.ts';

/** Whether a directory is a face. */
function isFace(dir: string): boolean {
  return fs.existsSync(path.join(dir, APPINFO_REL));
}

/**
 * One face: its name, and its directory relative to the unit with forward slashes. That is `.` for a
 * face on its own, and climbs out of the lib with `..` for a lib's face that sits elsewhere.
 */
export type Face = { name: string; rel: string };

/** Orders faces by name, so build order is stable. */
function byName(first: Face, second: Face): number {
  if (first.name === second.name) {
    return 0;
  }

  return first.name < second.name ? -1 : 1;
}

/** A path as faces.ts hands it out, with forward slashes, and . for the folder itself. */
function slashed(rel: string): string {
  return rel.split(path.sep).join('/') || '.';
}

/** A file's JSON, with a ToolError naming the file when it does not parse. */
function readJson(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new ToolError(`${file} could not be read: ${(error as Error).message}`);
  }
}

/** One folder a lib lists: as its file writes it, and made absolute from the lib. */
type Listed = { entry: string; dir: string };

/** The face folders a lib's file lists, or null when its faces is not a list of folder names. */
function listedFolders(lib: string): Listed[] | null {
  const config = readJson(path.join(lib, LIB_FILE));
  const faces = config && typeof config === 'object' ? (config as { faces?: unknown }).faces : undefined;

  if (!Array.isArray(faces) || faces.some((entry) => typeof entry !== 'string' || !entry)) {
    return null;
  }

  return faces.map((entry: string) => ({ entry, dir: path.resolve(lib, entry) }));
}

/**
 * Stops a lib's face that is listed by a second lib beside it.
 *
 * A face builds with one framework and one lib's code, so a face two libs list would build differently
 * depending on which lib ran the build. Only the folders beside the lib are read, which is where paf keeps
 * every lib, so a lib with no siblings costs one folder listing.
 */
function refuseSharedFaces(lib: string, faces: Listed[]): void {
  const parent = path.dirname(lib);

  for (const entry of fs.readdirSync(parent, { withFileTypes: true })) {
    const other = path.join(parent, entry.name);

    if (!entry.isDirectory() || other === lib || !isLib(other)) {
      continue;
    }

    // a sibling whose file cannot be read is left for its own tools to name
    let listed: Listed[] | null;

    try {
      listed = listedFolders(other);
    } catch {
      continue;
    }

    const shared = faces.find((face) => listed?.some((each) => each.dir === face.dir));

    if (shared) {
      throw new ToolError(`${path.basename(lib)}/${LIB_FILE} and ${entry.name}/${LIB_FILE} both list ${shared.entry}. A face builds against one lib, so take it off the other's list`);
    }
  }
}

/**
 * The faces a lib lists, each named by its folder.
 *
 * Every listed folder has to hold a face, and every face takes the lib's framework and settings, so a
 * listed face that keeps a settings file of its own is refused rather than quietly built on the lib's.
 */
function libFaces(lib: string): Face[] {
  const file = `${path.basename(lib)}/${LIB_FILE}`;
  const folders = listedFolders(lib);

  if (!folders) {
    throw new ToolError(`${file} needs a faces list of the folders its faces sit in, from the lib, such as { "faces": ["../../watchfaces/my-face"] }`);
  }

  const found: Face[] = [];

  for (const { entry, dir } of folders) {
    // a backslash only separates folders on Windows, so the same list would find the face there and not
    // in WSL or CI
    if (entry.includes('\\')) {
      throw new ToolError(`${file} lists ${entry}. Write it with forward slashes, so it is found on every system`);
    }

    // a listed folder holding the lib would make the lib its own face, or the repo root a face of a lib
    if (!path.relative(dir, lib).startsWith('..')) {
      throw new ToolError(`${file} lists ${entry}, which holds the lib itself. List the folder of each face the lib builds`);
    }

    if (!fs.existsSync(dir)) {
      throw new ToolError(`${file} lists ${entry}, which is not there. Fix the path, or take it off the list`);
    }

    if (!isFace(dir)) {
      throw new ToolError(`${file} lists ${entry}, which holds no ${APPINFO_REL}. List the face's own folder`);
    }

    // every tool reads the lib's settings file, so one left in the face's folder would be passed over
    // without a word, its pin and its plugin settings alike
    if (fs.existsSync(path.join(dir, CONFIG_FILE))) {
      throw new ToolError(`${entry}/${CONFIG_FILE} is never read, since a face in a lib builds with the lib's framework and settings. Move what it sets into ${file} and delete it, or take the face off ${file} to give it a unit of its own`);
    }

    const name = path.basename(dir);
    const rel = slashed(path.relative(lib, dir));
    const twin = found.find((face) => face.name === name);

    if (twin) {
      throw new ToolError(`${file} lists ${twin.rel} and ${rel}, and a face in a lib is named by its folder, so both would be ${name}. Rename one of the folders`);
    }

    found.push({ name, rel });
  }

  refuseSharedFaces(lib, folders);
  return found.sort(byName);
}

/**
 * Every face in a unit. Takes the unit's folder, so the lookup works on a fixture as well as on the unit
 * mounting the framework.
 *
 * @param root The unit's folder.
 * @return Every face found, ordered by name.
 */
export function findFaces(root: string): Face[] {
  // a unit that is a face is that one face and nothing else, which is how paf and the release actions
  // read it too
  if (isFace(root)) {
    // a lib with an appinfo of its own would build that one face here while paf reads the list, so the two
    // would disagree on every face
    if (isLib(root)) {
      throw new ToolError(`${path.basename(root)} holds both a ${LIB_FILE} and a ${APPINFO_REL}. A lib's faces sit in folders of their own, so move the face out and list its folder`);
    }

    const appinfo = readJson(path.join(root, APPINFO_REL)) as { name?: unknown };

    if (!appinfo.name) {
      throw new ToolError(`the face at the repo root needs a name in its ${APPINFO_REL}`);
    }

    return [{ name: String(appinfo.name), rel: '.' }];
  }

  return isLib(root) ? libFaces(root) : [];
}

/**
 * The shared code of the lib a unit is, or null for a face of its own.
 *
 * The lib's src/ mirrors a face's own src/, so src/c holds its C and src/pkjs its phone code.
 *
 * @param root The unit's folder.
 * @return The lib's absolute src/ folder, or null when the unit is not a lib.
 */
export function libSrcFor(root: string): string | null {
  return isLib(root) ? path.join(root, 'src') : null;
}

/**
 * The name a lib's C is included under, or null for a face of its own.
 *
 * The C build stages the lib's src/c under this name, so a face includes the lib's headers as
 * "<name>/...". It is the lib's folder name.
 *
 * @param root The unit's folder.
 * @return The lib's name, or null when the unit is not a lib.
 */
export function libNameFor(root: string): string | null {
  if (!isLib(root)) {
    return null;
  }

  const name = path.basename(path.resolve(root));

  // the name goes into the generated wscript as a string and into the sandbox as a folder, so a quote,
  // a backslash, or a control character would break the one, and a slash or .. would stage the lib's
  // C outside the other. any leading dot is refused, which takes in .. along with it. anything else a
  // folder can be named builds
  // eslint-disable-next-line no-control-regex
  if (!name || name.startsWith('.') || /["'\\/\x00-\x1f]/.test(name)) {
    throw new ToolError(`the lib name "${name}" cannot start with a dot or hold a quote, a slash, or a backslash. Rename the lib's folder`);
  }

  return name;
}

/**
 * The deepest folder holding both of two folders, which is the first when it holds the second.
 *
 * @param first One folder.
 * @param second The other.
 * @return The folder holding both.
 */
export function commonRoot(first: string, second: string): string {
  let root = path.resolve(first);
  const other = path.resolve(second);

  // the dirname of a drive's root is the root again, which is where the climb ends at the latest
  while (path.relative(root, other).startsWith('..') && path.dirname(root) !== root) {
    root = path.dirname(root);
  }

  return root;
}

// the faces do not move while a tool runs, and one build asks for them several times over
let workspaceFaces: Face[] | null = null;

/**
 * Every face in the repo mounting the framework. A framework checked out on its own holds none.
 *
 * The lookup runs once per process and the answer is kept, so a tool that asks for a face by name
 * again and again reads the folders only once.
 */
function listFaces(): Face[] {
  requireMounted();

  if (!workspaceFaces) {
    workspaceFaces = findFaces(WORKSPACE);
  }

  return workspaceFaces;
}

/**
 * Every face's name, the handle the build, the CI matrix and release tags use.
 *
 * @return Every face's name, ordered by name.
 */
export function listFaceNames(): string[] {
  return listFaces().map((face) => face.name);
}

/**
 * Stops a tool that works on a unit's faces when no unit mounts the framework.
 *
 * The framework on its own holds no faces, so without this a unit that does not list paf in its
 * workspaces would be told it has no faces, or no such face, when its faces are right there.
 *
 * @param mounted Whether a unit mounts the framework, which a spec passes in.
 */
export function requireMounted(mounted: boolean = MOUNTED): void {
  if (!mounted) {
    throw new ToolError("No unit with faces mounts this framework. List paf and paf/plugins/* in the unit's package.json workspaces, and check the unit is a face with pebble.appinfo.json at its root, or a lib with a paf.lib.json listing its faces.");
  }
}

/**
 * A face's directory relative to the unit, by name. Throws when there is no such face.
 *
 * @param face The face's name.
 * @return Its directory relative to the unit, which climbs out with .. for a lib's face that sits elsewhere.
 */
export function faceRelative(face: string): string {
  const match = listFaces().find((entry) => entry.name === face);

  if (!match) {
    throw new ToolError(`no such face: ${face} (no ${APPINFO_REL} at the unit's root names it, and no lib lists a folder by that name)`);
  }

  return match.rel;
}

/**
 * A face's absolute source directory, by name.
 *
 * @param face The face's name.
 * @return Its absolute source directory.
 */
export function faceDir(face: string): string {
  return path.join(WORKSPACE, faceRelative(face));
}

/**
 * A face's pebble.appinfo.json, by name.
 *
 * @param face The face's name.
 * @return The appinfo's absolute path.
 */
export function appinfoPath(face: string): string {
  return path.join(faceDir(face), APPINFO_REL);
}

/**
 * The folder a face's phone build roots at: the unit for a face inside it, and the deepest folder holding
 * both the unit and the face for a lib's face that sits elsewhere, so the build reaches both.
 *
 * @param face The face's name.
 * @return The folder.
 */
export function faceRoot(face: string): string {
  return commonRoot(WORKSPACE, faceDir(face));
}

/**
 * The folders of the unit's faces that sit outside it, which a tool walking the unit's own folder would
 * miss. A face of its own, and a lib's face inside the lib, give none.
 *
 * @return Each such face's absolute folder, ordered by name.
 */
export function outsideFaceDirs(): string[] {
  return listFaces().filter((face) => face.rel.split('/')[0] === '..').map((face) => path.join(WORKSPACE, face.rel));
}
