/**
 * Whether a face has a Clay page for the theme previews to go into.
 *
 * The theme previews are written into the face's src/pkjs/clay folder for its Clay page to import. A face
 * that names settingsPage in its appinfo draws a page of its own in place of Clay, so the gen has nothing
 * to write and its check nothing to compare. Such a face can keep resources/theme-previews.json for its
 * own page's tools to read.
 */
import fs from 'node:fs';
import path from 'node:path';
import { faceDir } from '../../tools/shared/faces.ts';
import { APPINFO_REL } from '../../tools/shared/paths.ts';

/**
 * Whether a face has a Clay page, which is any face whose appinfo names no settingsPage.
 *
 * @param face The face.
 * @return True when the face's page is a Clay page.
 */
export function hasClayPage(face: string): boolean {
  const appinfo = path.join(faceDir(face), APPINFO_REL);
  const info = fs.existsSync(appinfo) ? (JSON.parse(fs.readFileSync(appinfo, 'utf8')) as { settingsPage?: unknown }) : {};

  return info.settingsPage === undefined;
}

/**
 * The line the gen prints when it passes over a face with no Clay page.
 *
 * @param face The face.
 * @return The line.
 */
export function noClayPageLine(face: string): string {
  return `${face} draws its own settings page, so there are no theme previews to write`;
}
