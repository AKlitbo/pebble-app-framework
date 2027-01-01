/**
 * Specs for the house style config a unit is linted with.
 *
 * ESLint reads the config's patterns from the unit's root, so the same file serves every unit. What is
 * worth pinning is what it leaves out. An ignore that goes missing lints the framework copy in every
 * unit, and nothing but a lint run in a face repo would notice.
 */
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import type { ESLint } from 'eslint';

describe('the house style config', () => {
  let eslint: ESLint;

  // loading ESLint, its plugins, and the config takes seconds on a busy machine, and the first path asked
  // about is what makes ESLint read the config, so all of it happens once here with room to spare
  beforeAll(async () => {
    const { ESLint: Linter } = await import('eslint');
    const { default: config } = await import('./eslint.config.ts');

    // the folder stands in for a unit's root, and no file has to exist for ESLint to say what it would skip
    eslint = new Linter({ cwd: import.meta.dirname, overrideConfigFile: true, overrideConfig: config });
    await eslint.isPathIgnored('src/pkjs/index.ts');
  }, 60_000);

  /**
   * A unit's paf/ is the framework's code, so linting it or a swap folder beside it reports errors the unit
   * cannot fix, and generated JavaScript is the same. A dot folder holds a tool's own files, such as a second
   * checkout of the repo under .claude/worktrees/, and linting it fails a unit on code that is not its own.
   */
  test.each([
    'paf/ts/pkjs/app.ts',
    'paf.paf-old/ts/pkjs/app.ts',
    'src/pkjs/clay/layout-component.g.js',
    '.claude/worktrees/one/src/pkjs/index.ts',
  ])('skips %s', async (file) => {
    const result = await eslint.isPathIgnored(file);

    expect(result).toBe(true);
  });

  /**
   * A pattern that swallowed the unit's own code would pass a lint that checked nothing. A settings page's
   * components are .tsx, so a pattern that only matched .ts would pass them unread. .github/ is the one dot
   * folder that holds a repo's own files, so it has to come back after the rest are taken out.
   */
  test.each(['src/pkjs/index.ts', 'src/settings-app/app.tsx', '.github/scripts/release.ts'])('lints %s', async (file) => {
    const result = await eslint.isPathIgnored(file);

    expect(result).toBe(false);
  });
});

describe('the packages the plugin lists', () => {
  /**
   * typescript-eslint needs typescript as a peer. When the plugin does not list it, npm puts
   * typescript-eslint in the plugin's own folder in a unit with no lock yet and never writes it there, so
   * paf lint cannot load this config in any new unit.
   */
  test('lists typescript beside typescript-eslint', () => {
    const listed = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'package.json'), 'utf8')).dependencies;

    const result = Object.keys(listed).filter((name) => name === 'typescript' || name === 'typescript-eslint');

    expect(result).toEqual(['typescript', 'typescript-eslint']);
  });
});
