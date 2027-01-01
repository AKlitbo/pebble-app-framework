/**
 * Specs for the step that checks a face release before anything is built.
 *
 * This is the last thing between a pushed tag and a published release that cannot be taken back cleanly.
 * What is worth pinning is that each thing that should stop a release does, that a lib's face is found
 * with its lib's framework, and that a release that passes gets notes built from its changelog entry.
 *
 * Each spec builds a small repo of faces in a temporary folder, and fakes gh.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { fakeCore, fakeExec } from '../../../shared/fakes.js';
import { tempDir } from '../../../../src/ts/testing/temp-dir.ts';
import prepareRelease from './prepare-release.js';

// the framework's own tools, which each spec's paf/ links to as a filled paf/ would carry them
const TOOLS = path.resolve(import.meta.dirname, '..', '..', '..', '..', 'src', 'tools');

const CHANGELOG = '# Changelog\n\n## [1.11.0] - 2026-09-07\n\n### Added\n\n- Added a Next Alarm readout.\n';

let workspace;
let frameworkWritten;

beforeEach(() => {
  workspace = tempDir('prepare-release-');
  frameworkWritten = false;
  vi.stubEnv('GITHUB_WORKSPACE', workspace);
  vi.stubEnv('RUNNER_TEMP', workspace);
  vi.stubEnv('GITHUB_REPOSITORY', 'AKlitbo/pebble-watchface-lcars');
  vi.stubEnv('RELEASE_TAG', 'lcars-stardate-v1.11.0');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function writeFace(rel, { name = 'lcars-stardate', version = '1.11.0', changelog = CHANGELOG, targetPlatforms = ['emery', 'gabbro'], projectType } = {}) {
  const dir = path.join(workspace, rel);

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'pebble.appinfo.json'), JSON.stringify({ name, displayName: 'LCARS Stardate', version, targetPlatforms, projectType }));
  fs.writeFileSync(path.join(dir, 'CHANGELOG.md'), changelog);
}

const UNRELEASED = ({ command }) => {
  if (command === 'gh') {
    return { exitCode: 1, stderr: 'release not found\n' };
  }

  return {};
};

/** Runs the step, with a framework at paf/ unless the spec put its own framework in place. */
async function prepare(answer = UNRELEASED) {
  if (!frameworkWritten) {
    writeFramework();
  }

  const core = fakeCore();
  const exec = fakeExec(answer);

  await prepareRelease({ core, exec });
  return { core, exec };
}

/** Puts a framework copy at a project's paf/, with its tools, as paf sync leaves it. */
function writeFramework({ version = '3.0.0', project = '.' } = {}) {
  frameworkWritten = true;
  const framework = path.join(workspace, project, 'paf');

  fs.mkdirSync(framework, { recursive: true });
  fs.symlinkSync(TOOLS, path.join(framework, 'tools'), 'junction');
  fs.writeFileSync(path.join(framework, 'package.json'), JSON.stringify(version ? { name: 'pebble-app-framework', version } : { name: 'pebble-app-framework' }));
}

describe('prepare-release', () => {
  /**
   * The notes are what the release page shows, and the outputs are what the later steps build and publish
   * with. paf/ holds a tag's shipped files with no git to ask, so the framework is named by the version its
   * package.json carries.
   */
  test('writes the notes from the changelog entry and hands on the face, version, title, and framework', async () => {
    writeFace('.');

    const { core } = await prepare();

    expect(core.setFailed).not.toHaveBeenCalled();
    const notesFile = path.join(workspace, 'release-notes.md');

    expect(core.setOutput).toHaveBeenCalledWith('face', 'lcars-stardate');
    expect(core.setOutput).toHaveBeenCalledWith('version', '1.11.0');
    expect(core.setOutput).toHaveBeenCalledWith('title', 'LCARS Stardate 1.11.0');
    expect(core.setOutput).toHaveBeenCalledWith('notes-file', notesFile);
    expect(core.info).toHaveBeenCalledWith('lcars-stardate-v1.11.0 is ready to release on framework v3.0.0.');
    expect(fs.readFileSync(notesFile, 'utf8')).toBe('Released 2026-09-07.\n\n### Added\n\n- Added a Next Alarm readout.\n');
  });

  /** A face with no version in its appinfo builds as the repo's version, and its tag could never match undefined. */
  test('holds a face with no appinfo version to the repo version', async () => {
    writeFace('.', { version: null });
    fs.writeFileSync(path.join(workspace, 'package.json'), JSON.stringify({ version: '1.11.0' }));

    const { core } = await prepare();

    expect(core.setFailed).not.toHaveBeenCalled();
  });

  /** A missing platform list only failed at publish, after the SDK install and the whole build. */
  test('stops before the build when the appinfo lists no platforms', async () => {
    writeFace('.', { targetPlatforms: null });

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('pebble.appinfo.json lists no targetPlatforms. Add them so the release can name what each pbw installs on.');
  });

  /** A plugin app runs on the phone and lists no platforms, and the platform check stopped every release of one. */
  test('takes a plugin app that lists no platforms', async () => {
    writeFace('.', { targetPlatforms: null, projectType: 'plugin' });

    const { core } = await prepare();

    expect(core.setFailed).not.toHaveBeenCalled();
  });

  /** A version with build metadata was never read as a pre-release, so a candidate went out marked Latest. */
  test('refuses a version publish-release cannot read', async () => {
    writeFace('.', { version: '1.11.0-rc.1+b5' });
    vi.stubEnv('RELEASE_TAG', 'lcars-stardate-v1.11.0-rc.1+b5');

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('Version 1.11.0-rc.1+b5 is not shaped X.Y.Z or X.Y.Z-label, such as 1.11.0 or 1.11.0-rc.1.');
  });

  /** A tag typed with the wrong version would publish a release whose name disagrees with what the watch reports. */
  test('stops when the tag version disagrees with the appinfo', async () => {
    writeFace('.', { version: '1.10.0' });

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('Tag lcars-stardate-v1.11.0 says version 1.11.0, but pebble.appinfo.json says 1.10.0.');
  });

  /** An entry still marked Unreleased means the changelog was never finished, and it would ship as the notes. */
  test('stops on a changelog entry that is not dated', async () => {
    writeFace('.', { changelog: '## [1.11.0] - Unreleased\n\n- Added a thing.\n' });

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith("CHANGELOG.md has [1.11.0] dated 'Unreleased'. Date the heading, such as 1.11.0 - 2026-09-07, before releasing.");
  });

  /** A version nobody wrote up has no notes to publish, and reading the missing entry would crash the step with a stack trace. */
  test('stops when the changelog has no entry for the version', async () => {
    writeFace('.', { changelog: '## [1.10.0] - 2026-08-26\n\n- Added two date formats.\n' });

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('CHANGELOG.md has no [1.11.0] entry. Write it before releasing.');
  });

  /** A dated heading with nothing under it would publish a release with blank notes. */
  test('stops on a changelog entry with nothing in it', async () => {
    writeFace('.', { changelog: '## [1.11.0] - 2026-09-07\n\n## [1.10.0] - 2026-08-26\n\n- Added two date formats.\n' });

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('The [1.11.0] entry in CHANGELOG.md is empty. Write it before releasing.');
  });

  /** A moved or pushed again tag would build for minutes and only then collide with the release already out. */
  test('stops when the tag is already released', async () => {
    writeFace('.');

    const { core, exec } = await prepare(({ command, args }) => (command === 'gh' ? { exitCode: 0 } : UNRELEASED({ command, args })));

    expect(exec.getExecOutput).toHaveBeenCalledWith('gh', ['release', 'view', 'lcars-stardate-v1.11.0', '--repo', 'AKlitbo/pebble-watchface-lcars'], { ignoreReturnCode: true, silent: true });
    expect(core.setFailed).toHaveBeenCalledWith('lcars-stardate-v1.11.0 is already released. Delete that release first to publish it again.');
  });

  /** gh failing to look at all, such as a bad token, would read as a new release and only fail once the build was done. */
  test('stops when gh cannot check for a release at all', async () => {
    writeFace('.');

    const { core } = await prepare(({ command, args }) => (command === 'gh' ? { exitCode: 4, stderr: 'HTTP 401: Bad credentials\n' } : UNRELEASED({ command, args })));

    expect(core.setFailed).toHaveBeenCalledWith('gh could not check whether lcars-stardate-v1.11.0 is already released. HTTP 401: Bad credentials');
  });

  /** A paf/ with no version gives no way to tell which release it holds, so the release stops. */
  test('stops on a paf/ with no version', async () => {
    writeFace('.');
    writeFramework({ version: '' });

    const { core } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('paf/package.json names no framework version, so there is no telling which release it holds.');
  });

  /** An action loaded at its own tag has a framework of its own beside it, and asking that one would name the wrong release. */
  test('stops when the face has no paf/', async () => {
    writeFace('.');
    frameworkWritten = true;

    const { core, exec } = await prepare();

    expect(core.setFailed).toHaveBeenCalledWith('paf/ holds no framework, so there is no telling which release the face builds on. Run paf sync before this step.');
    expect(exec.getExecOutput).not.toHaveBeenCalled();
  });

  /**
   * A lib's face builds with the lib's framework, and keeps its changelog in its own folder outside the
   * lib. Looking at the repo root or the face's folder for the framework would stop the release, and
   * looking in the lib for the changelog would find none.
   */
  test("releases a lib's face with the lib's framework and the face's own changelog", async () => {
    fs.mkdirSync(path.join(workspace, 'libs', 'kit'), { recursive: true });
    fs.writeFileSync(path.join(workspace, 'libs', 'kit', 'paf.lib.json'), JSON.stringify({ faces: ['../../watchfaces/gridlock'] }));
    writeFramework({ version: '9.0.0', project: 'libs/kit' });
    writeFace('watchfaces/gridlock', { name: 'gridlock', version: '1.3.1', changelog: '## [1.3.1] - 2026-09-07\n\n- Fixed the grey bell.\n' });
    vi.stubEnv('RELEASE_TAG', 'gridlock-v1.3.1');

    const { core } = await prepare();

    expect(core.setFailed).not.toHaveBeenCalled();
    expect(core.info).toHaveBeenCalledWith('gridlock-v1.3.1 is ready to release on framework v9.0.0.');
    expect(fs.readFileSync(path.join(workspace, 'release-notes.md'), 'utf8')).toBe('Released 2026-09-07.\n\n- Fixed the grey bell.\n');
  });
});
