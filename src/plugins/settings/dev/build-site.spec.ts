/**
 * Specs for where the site build finds a face's README banner.
 *
 * The banner sits under .github/images/ at the root of the repo that holds the unit, which the build finds by
 * walking up from the unit. A unit can sit folders down in its repo, and a worktree's .git is a file rather
 * than a folder, so a walk that stopped early or wanted a folder would ship every face's card with no banner.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { tempDir } from '../../../ts/testing/temp-dir';
import { repoRoot } from './build-site';

describe('repoRoot', () => {
  /** A unit two folders down finds the root above it, not its own folder. */
  test('walks up from a unit to the folder holding .git', () => {
    const repo = tempDir('settings-site-');
    const unit = path.join(repo, 'faces', 'my-family');

    fs.mkdirSync(path.join(repo, '.git'));
    fs.mkdirSync(unit, { recursive: true });

    const result = repoRoot(unit);

    expect(result).toBe(repo);
  });

  /** A worktree's .git is a file naming the real one, and the banners are still in the worktree. */
  test('takes a .git file as the root of a worktree', () => {
    const repo = tempDir('settings-site-');
    const unit = path.join(repo, 'my-face');

    fs.writeFileSync(path.join(repo, '.git'), 'gitdir: ../main/.git/worktrees/my-face\n');
    fs.mkdirSync(unit);

    const result = repoRoot(unit);

    expect(result).toBe(repo);
  });
});
