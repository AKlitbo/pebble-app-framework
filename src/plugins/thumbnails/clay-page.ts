/**
 * Whether a face has a Clay page for the inlined pictures to go into.
 *
 * The thumbnails and theme previews are written into the face's src/pkjs/clay folder for its Clay page to
 * import. A face that names settingsPage in its appinfo draws a page of its own in place of Clay. Unless its
 * src/pkjs/clay folder still holds a gen's pictures, or its phone code or its own page imports one, that gen
 * has nothing to write and its check nothing to compare. Such a face can keep
 * resources/thumbnails or resources/theme-previews.json for its own page's tools to read, and its
 * src/pkjs/clay folder for files of its own.
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir } from '../../tools/shared/faces.ts';
import { APPINFO_REL } from '../../tools/shared/paths.ts';

/** Which gen is asking: the panel thumbnails or the theme previews. */
export type InlinedPictures = 'thumbnails' | 'theme previews';

// the files each gen writes into src/pkjs/clay: module-thumbnails.g.js and module-thumbnail-sets.g.js for
// the thumbnails, theme-previews.g.js and theme-previews-<name>.g.js for the theme previews
const NAMES: Record<InlinedPictures, string> = {
  thumbnails: 'module-thumbnails|module-thumbnail-sets',
  'theme previews': 'theme-previews(?:-[a-z0-9-]+)?',
};

/** One of a gen's files by its name in src/pkjs/clay. */
function inlined(pictures: InlinedPictures): RegExp {
  return new RegExp(`^(?:${NAMES[pictures]})\\.g\\.js$`);
}

/** An import or a require of one of a gen's files, by its path in quotes, with or without the .js. */
function imported(pictures: InlinedPictures): RegExp {
  return new RegExp(`['"][^'"]*/(?:${NAMES[pictures]})\\.g(?:\\.js)?['"]`);
}

/** Every file under a folder, nested folders opened up, leaving out node_modules. */
function filesUnder(folder: string): string[] {
  return fs
    .readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.name !== 'node_modules')
    .flatMap((entry) => (entry.isDirectory() ? filesUnder(path.join(folder, entry.name)) : [path.join(folder, entry.name)]));
}

/**
 * The hand-written code that can import a gen's files: everything under the face's src folder, which holds
 * its phone code and normally its own settings page, and the folder its settings page entry sits in when
 * that is somewhere else, such as a family's core.
 */
function importers(dir: string, settingsPage: unknown): string[] {
  const src = path.join(dir, 'src');
  const files = fs.existsSync(src) ? filesUnder(src) : [];
  const entry = settingsPage && typeof settingsPage === 'object' ? (settingsPage as { entry?: unknown }).entry : undefined;

  if (typeof entry !== 'string') {
    return files;
  }

  const page = path.resolve(dir, entry);
  const folder = path.dirname(page);
  const inside = (child: string, parent: string): boolean => {
    const relative = path.relative(parent, child);

    return !relative.startsWith('..') && !path.isAbsolute(relative);
  };

  if (inside(folder, src) || !fs.existsSync(folder)) {
    return files;
  }

  // an entry in the face folder or above it reads as just its own file, since walking that folder would
  // take in the build sandboxes and every other face beside it. the files it imports from beside it go
  // unread, which costs only a page laid out that way
  if (inside(dir, folder)) {
    return fs.existsSync(page) ? [...files, page] : files;
  }

  return [...files, ...filesUnder(folder)];
}

/**
 * Whether a face has a Clay page for a gen's pictures, which is any face that does not name settingsPage,
 * and one that names it but still keeps that gen's files in its src/pkjs/clay folder, or has phone code or
 * a settings page that imports one. The import counts too, so the gen writes a face's first one and the
 * check reports one gone missing. Each gen asks about its own files, so a page importing the theme
 * previews leaves the thumbnails folder its tools read alone.
 *
 * @param face The face.
 * @param pictures Which gen is asking.
 * @return True when the face's page would import that gen's pictures.
 */
export function hasClayPage(face: string, pictures: InlinedPictures): boolean {
  const dir = faceDir(face);
  const appinfo = path.join(dir, APPINFO_REL);
  const info = fs.existsSync(appinfo) ? (JSON.parse(fs.readFileSync(appinfo, 'utf8')) as { settingsPage?: unknown }) : {};
  const clay = path.join(dir, 'src', 'pkjs', 'clay');

  if (info.settingsPage === undefined) {
    return true;
  }

  if (fs.existsSync(clay) && fs.readdirSync(clay).some((file) => inlined(pictures).test(file))) {
    return true;
  }

  const imports = imported(pictures);

  return importers(dir, info.settingsPage).some((file) => /\.(ts|tsx|js|jsx)$/.test(file) && !/\.g\.js$/.test(file) && imports.test(fs.readFileSync(file, 'utf8')));
}

/**
 * The line a gen prints when it passes over a face with no Clay page.
 *
 * @param face The face.
 * @param what What the gen would have written.
 * @return The line.
 */
export function noClayPageLine(face: string, what: InlinedPictures): string {
  return `${face} draws its own settings page and keeps no inlined pictures in src/pkjs/clay, so there are no ${what} to write`;
}
