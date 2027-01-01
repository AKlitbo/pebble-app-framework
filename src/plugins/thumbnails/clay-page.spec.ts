/**
 * Specs for telling a face with a Clay page from one that draws its own.
 *
 * The theme previews gen and check pass over a face with no Clay page. Reading that wrong one way fails
 * paf check on a face for pictures it never ships, and the other way stops checking a Clay face's
 * previews, which then ship stale.
 */
import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { hasClayPage } from './clay-page';
import { faceDir, openFaceWorkspace } from '../../ts/testing/preview-faces';

// the faces live in a temp folder per spec, so the check reads those and never the repo's own
vi.mock('../../tools/shared/faces.ts', () => import('../../ts/testing/preview-faces'));

/** Writes a face's appinfo. */
function writeAppinfo(face: string, appinfo: unknown): void {
  const dir = faceDir(face);

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'pebble.appinfo.json'), JSON.stringify(appinfo));
}

describe('hasClayPage', () => {
  beforeEach(() => {
    openFaceWorkspace('clay-page-');
  });

  /** A face on its own settings page has nowhere for the pictures to go, so checking it fails for pictures it never ships. */
  test('reads a face that names settingsPage as having none', () => {
    writeAppinfo('my-face', { settingsPage: { entry: 'src/settings-app/page.ts' } });

    const result = hasClayPage('my-face');

    expect(result).toBe(false);
  });

  /** A Clay face missing its Clay folder is a real problem the check has to go on reporting. */
  test('reads a face that names no settingsPage as having one', () => {
    writeAppinfo('my-face', { displayName: 'My Face' });

    const result = hasClayPage('my-face');

    expect(result).toBe(true);
  });
});
