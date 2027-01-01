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

describe('hasClayPage', () => {
  beforeEach(() => {
    openFaceWorkspace('clay-page-');
  });

  /** A face on its own settings page with no Clay folder has nowhere for the pictures to go. */
  test('reads a face that names settingsPage and has no Clay folder as having none', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, []);

    const result = hasClayPage('my-face');

    expect(result).toBe(false);
  });

  /** A face whose Clay pieces still import the pictures has to stay checked, or they ship stale. */
  test('reads a face that names settingsPage and keeps inlined pictures as having one', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['module-meta.ts', 'theme-previews-dark.g.js']);

    const result = hasClayPage('my-face');

    expect(result).toBe(true);
  });

  /** A face on its own page that keeps only its own files in its Clay folder was told to generate thumbnails nothing reads. */
  test('reads a face that names settingsPage and keeps only its own Clay files as having none', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['module-meta.ts', 'my-table.g.js']);

    const result = hasClayPage('my-face');

    expect(result).toBe(false);
  });

  /** A Clay piece importing pictures not generated yet would get no first gen, and the build would fail on the import. */
  test('reads a face that names settingsPage and imports pictures not written yet as having one', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['my-builder.ts'], { 'my-builder.ts': "import thumbs from './module-thumbnails.g';\n" });

    const result = hasClayPage('my-face');

    expect(result).toBe(true);
  });

  /** A face whose Clay folder holds module-thumbnails.g.js still imports it, so it has to stay checked. */
  test('reads a face that names settingsPage and keeps its thumbnails as having one', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } }, ['module-thumbnails.g.js']);

    const result = hasClayPage('my-face');

    expect(result).toBe(true);
  });

  /** A Clay face missing its Clay folder is a real problem the checks have to go on reporting. */
  test('reads a face that names no settingsPage as having one', () => {
    writeAppinfo('my-face', { displayName: 'My Face' }, []);

    const result = hasClayPage('my-face');

    expect(result).toBe(true);
  });
});
