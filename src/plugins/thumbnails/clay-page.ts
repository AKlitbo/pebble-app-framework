/**
 * Whether a face has a Clay page for the inlined pictures to go into.
 *
 * The thumbnails and theme previews are written into the face's src/pkjs/clay folder for its Clay page to
 * import. A face that names settingsPage in its appinfo draws a page of its own in place of Clay. Unless its
 * src/pkjs/clay folder still holds pictures this plugin inlined, or its phone code imports one, the gens have
 * nothing to write and the checks nothing to compare. Such a face can keep resources/thumbnails or
 * resources/theme-previews.json for its own page's tools to read, and its src/pkjs/clay folder for files of
 * its own.
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir } from '../../tools/shared/faces.ts';
import { APPINFO_REL } from '../../tools/shared/paths.ts';

// the files the gens write into src/pkjs/clay: module-thumbnails.g.js, module-thumbnail-sets.g.js,
// theme-previews.g.js, and theme-previews-<name>.g.js
const INLINED = /^(module-thumbnails|module-thumbnail-sets|theme-previews(-[a-z0-9-]+)?)\.g\.js$/;

// an import or a require of one of those files, by its path in quotes, with or without the .js
const IMPORTED = /['"][^'"]*\/(module-thumbnails|module-thumbnail-sets|theme-previews(-[a-z0-9-]+)?)\.g(\.js)?['"]/;

/** Every file under a folder, nested folders opened up. */
function filesUnder(folder: string): string[] {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? filesUnder(path.join(folder, entry.name)) : [path.join(folder, entry.name)]));
}

/**
 * Whether a face has a Clay page, which is any face that does not name settingsPage, and one that names it
 * but still keeps pictures this plugin inlined in its src/pkjs/clay folder, or has phone code that imports
 * one. The import counts too, so the gens write a face's first one and the checks report one gone missing.
 *
 * @param face The face.
 * @return True when the face's Clay page would import the inlined pictures.
 */
export function hasClayPage(face: string): boolean {
  const dir = faceDir(face);
  const appinfo = path.join(dir, APPINFO_REL);
  const info = fs.existsSync(appinfo) ? (JSON.parse(fs.readFileSync(appinfo, 'utf8')) as { settingsPage?: unknown }) : {};
  const clay = path.join(dir, 'src', 'pkjs', 'clay');
  const pkjs = path.join(dir, 'src', 'pkjs');

  if (info.settingsPage === undefined) {
    return true;
  }

  if (fs.existsSync(clay) && fs.readdirSync(clay).some((file) => INLINED.test(file))) {
    return true;
  }

  return fs.existsSync(pkjs) && filesUnder(pkjs).some((file) => /\.(ts|js)$/.test(file) && !/\.g\.js$/.test(file) && IMPORTED.test(fs.readFileSync(file, 'utf8')));
}

/**
 * The line a gen prints when it passes over a face with no Clay page.
 *
 * @param face The face.
 * @param what What the gen would have written, such as `thumbnails`.
 * @return The line.
 */
export function noClayPageLine(face: string, what: string): string {
  return `${face} draws its own settings page and keeps no inlined pictures in src/pkjs/clay, so there are no ${what} to write`;
}
