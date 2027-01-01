/**
 * Specs for the helpers every action script shares.
 *
 * repoPath decides where every annotation lands, so a path it gets wrong puts a failure on no line or on
 * the wrong file. step decides whether a failing check reads as a plain failure or as a crash in the
 * script. existingPath is what stops a mistyped input reaching a tool. findFaceProject decides where a
 * release and a memory report look for a face's build output, for a face of its own, a lib's face, and a
 * family's face on an older framework. Those are what is worth pinning.
 */
import fs from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { fakeCore, tempTree } from './fakes.js';
import path from 'node:path';
import { existingPath, faceProject, fail, fenceFor, findFaceProject, markdownTable, repoPath, step } from './lib.js';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('step', () => {
  /** A failing check would otherwise show as a crash in the script, with a stack trace nobody needs. */
  test('fails the step with the plain message of an expected failure', async () => {
    const core = fakeCore();

    await step(async () => fail('2 test(s) failed.'))({ core });

    expect(core.setFailed).toHaveBeenCalledWith('2 test(s) failed.');
  });

  /** A bug in the script passed off as a failing check would hide the stack trace that explains it. */
  test('lets a real crash through with its stack trace', async () => {
    const core = fakeCore();

    const run = step(async () => {
      throw new TypeError('cannot read properties of undefined');
    })({ core });

    await expect(run).rejects.toThrow('cannot read properties of undefined');
    expect(core.setFailed).not.toHaveBeenCalled();
  });
});

describe('repoPath', () => {
  /** ESLint and Vitest print absolute paths, and an annotation with the runner's workspace in front lands on no file. */
  test('drops the workspace from an absolute path inside it', () => {
    vi.stubEnv('GITHUB_WORKSPACE', '/home/runner/work/engine/engine');

    const result = repoPath('/home/runner/work/engine/engine/ts/stock/cache.spec.ts');

    expect(result).toBe('ts/stock/cache.spec.ts');
  });

  /** gcc and Unity print paths relative to tests/c/spec, and left that way every C failure would point outside the repo. */
  test('joins a relative path onto the folder the tool ran in', () => {
    const result = repoPath('../../../src/c/core/math/pct.spec.c', 'tests/c/spec');

    expect(result).toBe('src/c/core/math/pct.spec.c');
  });

  /** A local run on Windows prints backslashes and can change the drive letter's case, and neither may stop the match. */
  test('matches a Windows workspace whatever the slashes and the drive letter case', () => {
    vi.stubEnv('GITHUB_WORKSPACE', 'C:\\Temp\\engine');

    const result = repoPath('c:/Temp/engine/tools/faces.ts');

    expect(result).toBe('tools/faces.ts');
  });
});

describe('existingPath', () => {
  /** A path out of the checkout would point a tool at something other than this repo. */
  test.each([['..'], ['../elsewhere'], ['/etc/passwd'], ['C:/Windows']])("refuses '%s'", (given) => {
    const call = () => existingPath(given, 'config');

    expect(call).toThrow(`config '${given}' has to be a relative path inside the repo.`);
  });

  /** A mistyped input would otherwise surface as the tool's own confusing error, which never names the input. */
  test('refuses a path that is not there', () => {
    vi.spyOn(fs, 'statSync').mockReturnValue(undefined);

    const call = () => existingPath('config/missing.ts', 'config');

    expect(call).toThrow("config 'config/missing.ts' does not exist.");
  });
});

describe('fenceFor', () => {
  /** A doc comment's own ``` line would close a same-length fence and spill the rest of the output into the summary as markdown. */
  test('makes the fence longer than any run of backticks in the text', () => {
    const result = fenceFor('/**\n * ```c\n * x = 1\n * ````\n */');

    expect(result).toBe('`````');
  });
});

describe('markdownTable', () => {
  /** A message holding a | would split its row and push every later cell into the wrong column on the summary. */
  test('escapes a | inside a cell', () => {
    const result = markdownTable(['Message'], [['a | b']]);

    expect(result).toBe('| Message |\n| --- |\n| a \\| b |');
  });
});

/** Writes files into a fresh temp folder for the lookup to search. */
function tree(files) {
  return tempTree(files, 'face-project-');
}

describe('findFaceProject', () => {
  /**
   * A lib's face keeps its appinfo at its own root, outside the lib. Taken for a project of its own, the
   * release read a paf/ that is not there, and the memory report looked for binaries the lib built.
   */
  test('finds the lib a face outside it builds from, by the face\'s folder name', () => {
    const root = tree({
      'libs/kit/paf.lib.json': '{ "faces": ["../../watchfaces/gridlock", "../../watchfaces/sidereel"] }',
      'watchfaces/gridlock/pebble.appinfo.json': '{ "name": "gridlock-app" }',
      'watchfaces/sidereel/pebble.appinfo.json': '{ "name": "sidereel" }',
    });

    const result = findFaceProject(root, 'gridlock');

    expect(result).toEqual({ project: path.join(root, 'libs', 'kit'), face: path.join(root, 'watchfaces', 'gridlock') });
  });

  /** A lib's face goes by its folder, so its appinfo name must not find it a second time as a project of its own. */
  test('finds nothing by the appinfo name of a face a lib lists', () => {
    const root = tree({
      'libs/kit/paf.lib.json': '{ "faces": ["../../watchfaces/gridlock"] }',
      'watchfaces/gridlock/pebble.appinfo.json': '{ "name": "gridlock-app" }',
    });

    const result = findFaceProject(root, 'gridlock-app');

    expect(result).toBeNull();
  });

  /**
   * Partway through moving a family to a lib, its core/ can still sit beside a face the lib lists. Matched
   * both ways, the release stopped on two faces at the same path.
   */
  test("finds a lib's face once when a family's core/ still sits beside it", () => {
    const root = tree({
      'libs/kit/paf.lib.json': '{ "faces": ["../../watchfaces/mosaic/gridlock"] }',
      'watchfaces/mosaic/core/.gitkeep': '',
      'watchfaces/mosaic/gridlock/pebble.appinfo.json': '{ "name": "gridlock" }',
    });

    const result = findFaceProject(root, 'gridlock');

    expect(result).toEqual({ project: path.join(root, 'libs', 'kit'), face: path.join(root, 'watchfaces', 'mosaic', 'gridlock') });
  });

  /** A face of its own beside a lib's faces still builds in its own folder, with its own framework. */
  test('still finds a face of its own beside a lib', () => {
    const root = tree({
      'libs/kit/paf.lib.json': '{ "faces": ["../../watchfaces/gridlock"] }',
      'watchfaces/gridlock/pebble.appinfo.json': '{ "name": "gridlock" }',
      'watchfaces/runtime/pebble.appinfo.json': '{ "name": "runtime" }',
    });

    const result = findFaceProject(root, 'runtime');

    expect(result).toEqual({ project: path.join(root, 'watchfaces', 'runtime'), face: path.join(root, 'watchfaces', 'runtime') });
  });

  /** A family on framework 8 or before keeps its build output in its own folder, and its older releases still go out with these actions. */
  test('finds the family folder a face in it builds from', () => {
    const root = tree({
      'watchfaces/mosaic/core/.gitkeep': '',
      'watchfaces/mosaic/gridlock/pebble.appinfo.json': '{ "name": "gridlock" }',
    });

    const result = findFaceProject(root, 'gridlock');

    expect(result).toEqual({ project: path.join(root, 'watchfaces', 'mosaic'), face: path.join(root, 'watchfaces', 'mosaic', 'gridlock') });
  });

  /**
   * A folder of faces with no core/ is not a family, and the tools in its paf/ find no faces there. Taken
   * as the project, the release read a paf/ whose tools could not find the face.
   */
  test('finds nothing in a folder under watchfaces/ that is neither a family nor a face', () => {
    const root = tree({ 'watchfaces/contour/ridgeline/pebble.appinfo.json': '{ "name": "ridgeline" }' });

    const result = findFaceProject(root, 'ridgeline');

    expect(result).toBeNull();
  });

  /**
   * A face that is a project of its own builds there, where the tools name it by its appinfo. Found by
   * its folder instead, its release tag never matched the face the build made.
   */
  test('finds a face that is its own project by its appinfo name', () => {
    const root = tree({ 'watchfaces/gridlock/pebble.appinfo.json': '{ "name": "gridlock-face" }' });

    const result = findFaceProject(root, 'gridlock-face');

    expect(result).toEqual({ project: path.join(root, 'watchfaces', 'gridlock'), face: path.join(root, 'watchfaces', 'gridlock') });
  });

  /** A repo keeps its apps under watchapps/, and a release of one found nothing there and stopped. */
  test('finds a face in a family under watchapps/', () => {
    const root = tree({
      'watchapps/toolbox/core/.gitkeep': '',
      'watchapps/toolbox/timer/pebble.appinfo.json': '{ "name": "timer" }',
    });

    const result = findFaceProject(root, 'timer');

    expect(result).toEqual({ project: path.join(root, 'watchapps', 'toolbox'), face: path.join(root, 'watchapps', 'toolbox', 'timer') });
  });

  /** A repo of plugin apps keeps each under plugins/, and a release of one found nothing there and stopped. */
  test('finds a plugin app of its own under plugins/', () => {
    const root = tree({
      'plugins/calendar-ical/pebble.appinfo.json': '{ "name": "calendar-ical", "projectType": "plugin" }',
    });

    const result = findFaceProject(root, 'calendar-ical');

    expect(result).toEqual({ project: path.join(root, 'plugins', 'calendar-ical'), face: path.join(root, 'plugins', 'calendar-ical') });
  });

  /** A family can be a repo of its own, with its faces beside its core/, and setup-pebble has to find them there. */
  test('finds a face straight under a family at the repo root', () => {
    const root = tree({
      'core/.gitkeep': '',
      'ridgeline/pebble.appinfo.json': '{ "name": "ridgeline" }',
    });

    const result = findFaceProject(root, 'ridgeline');

    expect(result).toEqual({ project: root, face: path.join(root, 'ridgeline') });
  });

  /** A repo that is one face names it in its appinfo, since the folder is named after wherever it was cloned. */
  test('finds a face at the repo root by its appinfo name', () => {
    const root = tree({ 'pebble.appinfo.json': '{ "name": "lcars-stardate" }' });

    const result = findFaceProject(root, 'lcars-stardate');

    expect(result).toEqual({ project: root, face: root });
  });

  /** A release tag names one face, and picking either of two would publish the wrong face's build and notes. */
  test('stops on two faces with the same name', () => {
    const root = tree({
      'watchfaces/mosaic/core/.gitkeep': '',
      'watchfaces/mosaic/clock/pebble.appinfo.json': '{ "name": "clock" }',
      'watchapps/toolbox/core/.gitkeep': '',
      'watchapps/toolbox/clock/pebble.appinfo.json': '{ "name": "clock" }',
    });

    const result = () => findFaceProject(root, 'clock');

    expect(result).toThrow(/Two faces are named 'clock', at watchfaces\/mosaic\/clock and watchapps\/toolbox\/clock/);
  });

  /** A face input reaching out of the repo climbed to the filesystem root, and the toolchain and build output were read from there. */
  test('finds nothing for a name that reaches into another folder', () => {
    const base = tree({ 'repo/core/.gitkeep': '', 'other/face/pebble.appinfo.json': '{ "name": "face" }' });

    const result = findFaceProject(path.join(base, 'repo'), '../other/face');

    expect(result).toBeNull();
  });
});

describe('faceProject', () => {
  /** A mistyped release tag fell back to the repo root and stopped on a paf/ that was never there, rather than on the name. */
  test('stops on a face the repo does not have', () => {
    const root = tree({ 'watchfaces/gridlock/pebble.appinfo.json': '{ "name": "gridlock" }' });

    const result = () => faceProject(root, 'gridlok');

    expect(result).toThrow("This repo has no face called 'gridlok'.");
  });
});
