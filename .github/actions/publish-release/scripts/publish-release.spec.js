/**
 * Specs for the step that publishes a face release.
 *
 * A release that goes out missing a pbw, or with one named for the wrong watch, is public before anyone
 * notices. What is worth pinning is that every target the face builds is attached under its release name,
 * and that a missing pbw stops before gh ever runs.
 *
 * Each spec lays out build output in a temporary folder, and fakes node and gh.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { fakeCore, fakeExec } from '../../../shared/fakes.js';
import { tempDir } from '../../../../src/ts/testing/temp-dir.ts';
import publishRelease from './publish-release.js';

let workspace;

beforeEach(() => {
  workspace = tempDir('publish-release-');
  vi.stubEnv('GITHUB_WORKSPACE', workspace);
  vi.stubEnv('RUNNER_TEMP', workspace);
  vi.stubEnv('GITHUB_REPOSITORY', 'AKlitbo/pebble-watchfaces');
  vi.stubEnv('RELEASE_TAG', 'gridlock-v1.3.1');
  vi.stubEnv('FACE', 'gridlock');
  vi.stubEnv('VERSION', '1.3.1');
  vi.stubEnv('TITLE', 'Gridlock 1.3.1');
  vi.stubEnv('NOTES_FILE', path.join(workspace, 'release-notes.md'));
  fs.mkdirSync(path.join(workspace, 'paf'));
  fs.writeFileSync(path.join(workspace, 'paf', 'package.json'), '{}');
  fs.writeFileSync(path.join(workspace, 'pebble.appinfo.json'), JSON.stringify({ name: 'gridlock' }));
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function writeTarget(target, platforms, { built = true, project = '.' } = {}) {
  const dir = path.join(workspace, project, 'targets', target);

  fs.mkdirSync(path.join(dir, 'build'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ pebble: { targetPlatforms: platforms } }));

  if (built) {
    fs.writeFileSync(path.join(dir, 'build', `${target}.pbw`), target);
  }
}

const TWO_TARGETS = ({ command }) => {
  if (command === 'node') {
    return { stdout: 'gridlock-face\ngridlock-app\n' };
  }

  return { stdout: 'https://github.com/AKlitbo/pebble-watchfaces/releases/tag/gridlock-v1.3.1\n' };
};

async function publish(answer = TWO_TARGETS) {
  const core = fakeCore();
  const exec = fakeExec(answer);

  await publishRelease({ core, exec });
  return { core, exec };
}

describe('publish-release', () => {
  /** A face that builds a watchface and a watchapp has to ship both, each named for what it installs on. */
  test('attaches every target under its release name', async () => {
    writeTarget('gridlock-face', ['emery']);
    writeTarget('gridlock-app', ['emery', 'gabbro']);

    const { core, exec } = await publish();

    expect(core.setFailed).not.toHaveBeenCalled();
    const assets = path.join(workspace, 'release-assets');

    expect(exec.getExecOutput).toHaveBeenCalledWith('gh', [
      'release', 'create', 'gridlock-v1.3.1',
      path.join(assets, 'gridlock-face-emery-1.3.1.pbw'),
      path.join(assets, 'gridlock-app-1.3.1.pbw'),
      '--title', 'Gridlock 1.3.1',
      '--notes-file', path.join(workspace, 'release-notes.md'),
      '--verify-tag',
      '--repo', 'AKlitbo/pebble-watchfaces',
    ], { ignoreReturnCode: true });
    expect(fs.readFileSync(path.join(assets, 'gridlock-app-1.3.1.pbw'), 'utf8')).toBe('gridlock-app');
  });

  /** A lib's face builds into the lib's targets/ with the lib's paf/, so reading the face's own folder would find no pbw and stop the release. */
  test('attaches the pbw a lib built for a face outside it', async () => {
    fs.rmSync(path.join(workspace, 'pebble.appinfo.json'));
    fs.mkdirSync(path.join(workspace, 'libs', 'kit', 'paf'), { recursive: true });
    fs.mkdirSync(path.join(workspace, 'watchfaces', 'gridlock'), { recursive: true });
    fs.writeFileSync(path.join(workspace, 'libs', 'kit', 'paf.lib.json'), JSON.stringify({ faces: ['../../watchfaces/gridlock'] }));
    fs.writeFileSync(path.join(workspace, 'libs', 'kit', 'paf', 'package.json'), '{}');
    fs.writeFileSync(path.join(workspace, 'watchfaces', 'gridlock', 'pebble.appinfo.json'), JSON.stringify({ name: 'gridlock' }));
    writeTarget('gridlock', ['emery'], { project: 'libs/kit' });

    const { core, exec } = await publish(({ command }) => (command === 'node' ? { stdout: 'gridlock\n' } : {}));

    expect(core.setFailed).not.toHaveBeenCalled();
    expect(exec.getExecOutput).toHaveBeenCalledWith('node', expect.arrayContaining([path.join(workspace, 'libs', 'kit', 'paf', 'tools', 'manifest', 'build-manifests.ts')]), expect.objectContaining({ cwd: path.join(workspace, 'libs', 'kit') }));
    expect(fs.readFileSync(path.join(workspace, 'release-assets', 'gridlock-emery-1.3.1.pbw'), 'utf8')).toBe('gridlock');
  });

  /** A family on framework 8 or before builds into its own targets/, so reading the repo root's would find no pbw and stop the release. */
  test('attaches the pbw a family project built', async () => {
    fs.mkdirSync(path.join(workspace, 'watchfaces', 'mosaic', 'gridlock'), { recursive: true });
    fs.rmSync(path.join(workspace, 'pebble.appinfo.json'));
    fs.mkdirSync(path.join(workspace, 'watchfaces', 'mosaic', 'paf'));
    fs.writeFileSync(path.join(workspace, 'watchfaces', 'mosaic', 'paf', 'package.json'), '{}');
    fs.mkdirSync(path.join(workspace, 'watchfaces', 'mosaic', 'core'));
    fs.writeFileSync(path.join(workspace, 'watchfaces', 'mosaic', 'gridlock', 'pebble.appinfo.json'), JSON.stringify({ name: 'gridlock' }));
    writeTarget('gridlock', ['emery'], { project: 'watchfaces/mosaic' });

    const { core, exec } = await publish(({ command }) => (command === 'node' ? { stdout: 'gridlock\n' } : {}));

    expect(core.setFailed).not.toHaveBeenCalled();
    expect(exec.getExecOutput).toHaveBeenCalledWith('node', expect.arrayContaining([path.join(workspace, 'watchfaces', 'mosaic', 'paf', 'tools', 'manifest', 'build-manifests.ts')]), expect.objectContaining({ cwd: path.join(workspace, 'watchfaces', 'mosaic') }));
    expect(fs.readFileSync(path.join(workspace, 'release-assets', 'gridlock-emery-1.3.1.pbw'), 'utf8')).toBe('gridlock');
  });

  /** The action's own framework copy looks for faces in the action's folder, so without the face's paf/ there is nothing to ask. */
  test('stops before node when the face has no paf/', async () => {
    fs.rmSync(path.join(workspace, 'paf'), { recursive: true });

    const { core, exec } = await publish();

    expect(core.setFailed).toHaveBeenCalledWith('paf/ holds no framework, so there is no telling which targets the face builds. Run paf sync before this step.');
    expect(exec.getExecOutput).not.toHaveBeenCalled();
  });

  /** A candidate went out as a full release, and GitHub marked it Latest for every wearer following the repo. */
  test('publishes a candidate version as a pre-release', async () => {
    vi.stubEnv('VERSION', '3.0.0-rc.1');
    vi.stubEnv('RELEASE_TAG', 'gridlock-v3.0.0-rc.1');
    writeTarget('gridlock-face', ['emery']);
    writeTarget('gridlock-app', ['emery', 'gabbro']);

    const { exec } = await publish();

    const created = exec.getExecOutput.mock.calls.find(([command, args]) => command === 'gh' && args[0] === 'release');

    expect(created[1]).toContain('--prerelease');
  });

  /** A release published without one of its targets is public with a download missing, and has to be deleted by hand. */
  test('stops before gh when a target has no pbw', async () => {
    writeTarget('gridlock-face', ['emery']);
    writeTarget('gridlock-app', ['emery', 'gabbro'], { built: false });

    const { core, exec } = await publish();

    expect(core.setFailed).toHaveBeenCalledWith('targets/gridlock-app/build/gridlock-app.pbw is missing, so the build did not finish that target.');
    expect(exec.getExecOutput.mock.calls.some(([command]) => command === 'gh')).toBe(false);
  });

  /**
   * An appinfo with no platform list builds fine, and naming its asset crashed the step after the whole
   * build. A manifest with no pebble block at all crashed it the same way, with a stack trace that named no
   * file.
   */
  test('stops with a message when a target lists no platforms', async () => {
    writeTarget('gridlock-face', ['emery']);
    writeTarget('gridlock-app', ['emery']);
    fs.writeFileSync(path.join(workspace, 'targets', 'gridlock-app', 'package.json'), JSON.stringify({ name: 'gridlock-app' }));

    const { core, exec } = await publish();

    expect(core.setFailed).toHaveBeenCalledWith("targets/gridlock-app/package.json lists no targetPlatforms. Add targetPlatforms to the face's appinfo so the release can name what it installs on.");
    expect(exec.getExecOutput.mock.calls.some(([command]) => command === 'gh')).toBe(false);
  });

  /** A plugin app lists no platforms, since it runs on the phone, and the platform check stopped every release of one. */
  test('attaches a plugin app with no platforms under its version name', async () => {
    writeTarget('calendar-ical', undefined);
    fs.writeFileSync(path.join(workspace, 'targets', 'calendar-ical', 'package.json'), JSON.stringify({ pebble: { projectType: 'plugin' } }));

    const { core } = await publish(({ command }) => (command === 'node' ? { stdout: 'calendar-ical\n' } : { stdout: 'https://example.com/release\n' }));

    expect(core.setFailed).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(workspace, 'release-assets', 'calendar-ical-1.3.1.pbw'), 'utf8')).toBe('calendar-ical');
  });

  /** gh failing to publish is the release not happening, and a green step there would hide it. */
  test('fails when gh cannot create the release', async () => {
    writeTarget('gridlock-face', ['emery']);
    writeTarget('gridlock-app', ['emery', 'gabbro']);

    const { core } = await publish(({ command }) => (command === 'node' ? TWO_TARGETS({ command }) : { exitCode: 1, stderr: 'HTTP 422: Validation Failed\n' }));

    expect(core.setFailed).toHaveBeenCalledWith('gh release create exited 1. HTTP 422: Validation Failed');
  });
});
