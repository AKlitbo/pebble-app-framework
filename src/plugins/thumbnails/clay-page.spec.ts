/**
 * Specs for telling a face with a Clay page from one that draws its own.
 *
 * The thumbnails gens and checks pass over a face with no Clay page. Reading that wrong one way fails paf
 * check on a face for pictures it never ships, and the other way stops checking a face whose Clay pieces
 * still import them, which then ship stale.
 */
import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { hasClayPage } from './clay-page';
import { faceDir, openFaceWorkspace } from '../../ts/testing/preview-faces';

// the faces live in a temp folder per spec, so the check reads those and never the repo's own
vi.mock('../../tools/shared/faces.ts', () => import('../../ts/testing/preview-faces'));

/** Writes a face's appinfo, and its src/pkjs/clay folder holding the files given, each with its text, when there are any. */
function writeAppinfo(face: string, appinfo: unknown, clayFiles: string[], texts: Record<string, string> = {}): void {
  const dir = faceDir(face);
  const clay = path.join(dir, 'src', 'pkjs', 'clay');

  fs.mkdirSync(clayFiles.length > 0 ? clay : dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'pebble.appinfo.json'), JSON.stringify(appinfo));
  clayFiles.forEach((file) => fs.writeFileSync(path.join(clay, file), texts[file] || ''));
}

/** Writes a face on its own settings page at the entry given, with a picker beside the entry holding the text given. */
function writeOwnPage(face: string, entry: string, picker: string): void {
  const folder = path.join(faceDir(face), path.dirname(entry), 'themes');

  writeAppinfo(face, { settingsPage: { entry } }, []);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(faceDir(face), entry), '');
  fs.writeFileSync(path.join(folder, 'picker.tsx'), picker);
}

describe('hasClayPage', () => {
  beforeEach(() => {
    openFaceWorkspace('clay-page-');
  });

  /** A face on its own settings page with no Clay folder has nowhere for the pictures to go. */
  test('reads a face that names settingsPage and has no Clay folder as having none', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, []);

    const result = hasClayPage('my-face', 'thumbnails');

    expect(result).toBe(false);
  });

  /** A face whose Clay pieces still import the pictures has to stay checked, or they ship stale. */
  test('reads a face that names settingsPage and keeps inlined pictures as having one', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['module-meta.ts', 'theme-previews-dark.g.js']);

    const result = hasClayPage('my-face', 'theme previews');

    expect(result).toBe(true);
  });

  /** A face on its own page that keeps only its own files in its Clay folder was told to generate thumbnails nothing reads. */
  test('reads a face that names settingsPage and keeps only its own Clay files as having none', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['module-meta.ts', 'my-table.g.js']);

    const result = hasClayPage('my-face', 'thumbnails');

    expect(result).toBe(false);
  });

  /** A Clay piece importing pictures not generated yet would get no first gen, and the build would fail on the import. */
  test('reads a face that names settingsPage and imports pictures not written yet as having one', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['my-builder.ts'], { 'my-builder.ts': "import thumbs from './module-thumbnails.g';\n" });

    const result = hasClayPage('my-face', 'thumbnails');

    expect(result).toBe(true);
  });

  /**
   * A face's own page importing the theme previews from src/pkjs/clay would get no first gen on a fresh
   * clone, and the page's build would fail on the missing import. The page can sit in any folder its entry
   * names.
   */
  test('reads a face whose own settings page imports theme previews not written yet as having one', () => {
    writeOwnPage('my-face', 'src/settings/page.ts', "import previews from '../../pkjs/clay/theme-previews.g';\n");

    const result = hasClayPage('my-face', 'theme previews');

    expect(result).toBe(true);
  });

  /** A page importing only the theme previews turned the thumbnails gen on over the folder its own tools read. */
  test('leaves the thumbnails off for a face whose own page imports only the theme previews', () => {
    writeOwnPage('my-face', 'src/settings/page.ts', "import previews from '../../pkjs/clay/theme-previews.g';\n");

    const result = hasClayPage('my-face', 'thumbnails');

    expect(result).toBe(false);
  });

  /** An entry in the face folder walked the build sandboxes, whose copies of the phone code turned the gen on. */
  test('reads only the entry file for a page whose entry sits in the face folder', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'page.ts' } }, []);
    const sandbox = path.join(faceDir('my-face'), 'targets', 'my-face', 'src', 'pkjs');

    fs.writeFileSync(path.join(faceDir('my-face'), 'page.ts'), '');
    fs.mkdirSync(sandbox, { recursive: true });
    fs.writeFileSync(path.join(sandbox, 'picker.ts'), "import previews from './clay/theme-previews.g';\n");

    const result = hasClayPage('my-face', 'theme previews');

    expect(result).toBe(false);
  });

  /** A face whose Clay folder holds module-thumbnails.g.js still imports it, so it has to stay checked. */
  test('reads a face that names settingsPage and keeps its thumbnails as having one', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['module-thumbnails.g.js']);

    const result = hasClayPage('my-face', 'thumbnails');

    expect(result).toBe(true);
  });

  /** A Clay face missing its Clay folder is a real problem the checks have to go on reporting. */
  test('reads a face that names no settingsPage as having one', () => {
    writeAppinfo('my-face', { displayName: 'My Face' }, []);

    const result = hasClayPage('my-face', 'thumbnails');

    expect(result).toBe(true);
  });
});
