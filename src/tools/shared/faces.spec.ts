/**
 * Specs for face discovery.
 *
 * Every build tool finds a face through here, so a face the lookup misses never builds, and one it
 * misnames builds into the wrong sandbox and releases under the wrong tag. The fixtures cover the two
 * shapes that mount the framework: one face, and a lib listing faces that sit elsewhere in the repo. The
 * refusals are worth pinning too, since each one stops a lib building a face in a way nobody meant.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, test, expect } from 'vitest';
import { tempDir } from '../../ts/testing/temp-dir';
import { commonRoot, findFaces, libNameFor, libSrcFor, requireMounted } from './faces';

const WORKSPACES = path.join(import.meta.dirname, 'fixtures', 'workspaces');
const ONE_FACE = path.join(WORKSPACES, 'one-face');
const LIB = path.join(WORKSPACES, 'lib-repo', 'libs', 'kit');

/** A repo with a lib at libs/<lib> listing the faces given, each a folder under watchfaces/ with an appinfo. */
function repoWithLib(lib: string, faces: string[], listed: string[] = faces.map((face) => `../../watchfaces/${face}`)): string {
  const repo = tempDir('lib-faces-');
  const dir = path.join(repo, 'libs', lib);

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'paf.lib.json'), JSON.stringify({ faces: listed }));

  for (const face of faces) {
    fs.mkdirSync(path.join(repo, 'watchfaces', face), { recursive: true });
    fs.writeFileSync(path.join(repo, 'watchfaces', face, 'pebble.appinfo.json'), JSON.stringify({ name: face }));
  }

  return dir;
}

describe('findFaces', () => {

  /** The root folder is named after wherever the repo was cloned, so the name has to come from the appinfo. */
  test('names a face at the repo root by its appinfo', () => {
    const result = findFaces(ONE_FACE);

    expect(result).toEqual([{ name: 'solo', rel: '.' }]);
  });

  /**
   * A lib's faces sit outside it, so each is found through the list and named by its folder, not its
   * appinfo. A face beside them that the lib does not list belongs to another unit and must not build here.
   */
  test('finds only the faces a lib lists, named by their folders and sorted, with each path from the lib', () => {
    const result = findFaces(LIB);

    expect(result).toEqual([
      { name: 'delta', rel: '../../watchfaces/delta' },
      { name: 'epsilon', rel: '../../watchfaces/epsilon' },
    ]);
  });

  /** A folder holding no faces, like a framework on its own, has nothing to build. */
  test('finds nothing in a folder with no faces', () => {
    const result = findFaces(WORKSPACES);

    expect(result).toEqual([]);
  });

  /** A typo in the list would otherwise drop the face from every build and check without a word. */
  test('refuses a lib that lists a folder that is not there, naming it', () => {
    const lib = repoWithLib('kit', ['real'], ['../../watchfaces/real', '../../watchfaces/gone']);

    const call = () => findFaces(lib);

    expect(call).toThrow('kit/paf.lib.json lists ../../watchfaces/gone, which is not there');
  });

  /** A listed folder that is not a face would build nothing, which a check would read as passing. */
  test('refuses a lib that lists a folder holding no appinfo', () => {
    const lib = repoWithLib('kit', ['real']);

    fs.mkdirSync(path.join(lib, '..', '..', 'watchfaces', 'empty'));
    fs.writeFileSync(path.join(lib, 'paf.lib.json'), JSON.stringify({ faces: ['../../watchfaces/real', '../../watchfaces/empty'] }));

    const call = () => findFaces(lib);

    expect(call).toThrow('kit/paf.lib.json lists ../../watchfaces/empty, which holds no pebble.appinfo.json');
  });

  /** Without a list there is no telling which faces the lib builds, so it is refused rather than read as none. */
  test.each([[{}], [{ faces: 'watchfaces/real' }], [{ faces: ['../real', 3] }]])('refuses %j as a lib with no list of faces', (config) => {
    const lib = repoWithLib('kit', []);

    fs.writeFileSync(path.join(lib, 'paf.lib.json'), JSON.stringify(config));

    const call = () => findFaces(lib);

    expect(call).toThrow('kit/paf.lib.json needs a faces list');
  });

  /** Every tool reads the lib's settings, so a face's own file, its pin or its plugin settings, would be passed over without a word. */
  test('refuses a face the lib lists that keeps a settings file of its own', () => {
    const lib = repoWithLib('kit', ['real']);

    fs.writeFileSync(path.join(lib, '..', '..', 'watchfaces', 'real', 'paf.config.json'), JSON.stringify({ framework: 'v9.0.0', commit: 'abc' }));

    const call = () => findFaces(lib);

    expect(call).toThrow('../../watchfaces/real/paf.config.json is never read, since a face in a lib builds with the lib\'s framework and settings');
  });

  /** A face's name is its build folder and release tag, so two listed folders of one name would build into one sandbox. */
  test('refuses two listed faces with the same folder name', () => {
    const lib = repoWithLib('kit', ['real']);
    const repo = path.dirname(path.dirname(lib));

    fs.mkdirSync(path.join(repo, 'watchapps', 'real'), { recursive: true });
    fs.writeFileSync(path.join(repo, 'watchapps', 'real', 'pebble.appinfo.json'), JSON.stringify({ name: 'real' }));
    fs.writeFileSync(path.join(lib, 'paf.lib.json'), JSON.stringify({ faces: ['../../watchfaces/real', '../../watchapps/real'] }));

    const call = () => findFaces(lib);

    expect(call).toThrow('kit/paf.lib.json lists ../../watchfaces/real and ../../watchapps/real, and a face in a lib is named by its folder');
  });

  /** A lib folder that is also a face would build only that face here, while paf builds the listed ones. */
  test('refuses a lib that holds an appinfo of its own', () => {
    const lib = repoWithLib('kit', ['real']);

    fs.writeFileSync(path.join(lib, 'pebble.appinfo.json'), JSON.stringify({ name: 'kit' }));

    const call = () => findFaces(lib);

    expect(call).toThrow('kit holds both a paf.lib.json and a pebble.appinfo.json');
  });

  /** A list entry reaching the lib or a folder above it would make the repo root or the lib itself a face of the lib. */
  test.each(['.', '../..'])('refuses a listed folder %s that holds the lib', (entry) => {
    const lib = repoWithLib('kit', [], [entry]);

    const call = () => findFaces(lib);

    expect(call).toThrow(`kit/paf.lib.json lists ${entry}, which holds the lib itself`);
  });

  /** A backslash separates folders only on Windows, so a list that builds there would stop in WSL and CI. */
  test('refuses a listed folder written with backslashes', () => {
    const lib = repoWithLib('kit', ['real'], ['..\\..\\watchfaces\\real']);

    const call = () => findFaces(lib);

    expect(call).toThrow('Write it with forward slashes');
  });

  /** A face two libs list would build on whichever lib ran the build, with that lib's code and framework. */
  test('refuses a face that a second lib beside it lists too', () => {
    const lib = repoWithLib('kit', ['real']);
    const other = path.join(path.dirname(lib), 'spare');

    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, 'paf.lib.json'), JSON.stringify({ faces: ['../../watchfaces/real'] }));

    const call = () => findFaces(lib);

    expect(call).toThrow('kit/paf.lib.json and spare/paf.lib.json both list ../../watchfaces/real');
  });
});

describe('libSrcFor', () => {

  /** A lib face compiles the lib's shared code in, so the lookup has to reach the lib's src/. */
  test("finds a lib's src", () => {
    const result = libSrcFor(LIB);

    expect(result).toBe(path.join(LIB, 'src'));
  });

  /** A face of its own must not pick up shared code, or it would compile another unit's. */
  test('gives a face of its own none', () => {
    const result = libSrcFor(ONE_FACE);

    expect(result).toBeNull();
  });
});

describe('libNameFor', () => {
  /**
   * The C build puts the lib's name in front of every lib header. Without a name the build stages no lib
   * code, and every face fails on its first include of a lib header.
   */
  test('names a lib after its folder', () => {
    const result = libNameFor(LIB);

    expect(result).toBe('kit');
  });

  /** A quote in the name would end the string the wscript holds it in, and the build would stop on a Python error. */
  test('refuses a lib name that is not a plain folder name', () => {
    const lib = repoWithLib("it's", []);

    const result = () => libNameFor(lib);

    expect(result).toThrow(/cannot start with a dot or hold a quote/);
  });

  /** A space or a dot inside the name is a folder name like any other, so refusing it would stop every face in the lib. */
  test.each(['my faces', 'kit.v2'])('takes the lib name "%s"', (name) => {
    const lib = repoWithLib(name, []);

    const result = libNameFor(lib);

    expect(result).toBe(name);
  });

  /** A face of its own must not be handed a lib name, or the build would stage shared C that is not there. */
  test('gives a face of its own no name', () => {
    const result = libNameFor(ONE_FACE);

    expect(result).toBeNull();
  });
});

describe('commonRoot', () => {
  /** A lib's face outside the lib builds from the folder holding both, so a wrong root leaves one of them out of the phone build. */
  test('climbs to the folder holding both the lib and its face', () => {
    const result = commonRoot(path.join('/repo', 'libs', 'kit'), path.join('/repo', 'watchfaces', 'face'));

    expect(result).toBe(path.resolve('/repo'));
  });

  /** A face inside its own unit must keep the unit as its root, so a repo that is one face never climbs into the folder it was cloned in. */
  test('stays at the first folder when it holds the second', () => {
    const result = commonRoot(path.join('/repo', 'face'), path.join('/repo', 'face'));

    expect(result).toBe(path.resolve('/repo', 'face'));
  });
});

describe('requireMounted', () => {
  /** A unit that forgot to list paf in its workspaces would otherwise pass every check having checked nothing. */
  test('stops when no unit mounts the framework, naming the workspaces', () => {
    const call = () => requireMounted(false);

    expect(call).toThrow(/List paf and paf\/plugins\/\* in the unit's package.json workspaces/);
  });
});
