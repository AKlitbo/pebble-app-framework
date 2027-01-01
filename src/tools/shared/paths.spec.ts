/**
 * Specs for finding the workspace the framework belongs to.
 *
 * Every tool reads faces from that workspace and writes its output there, so getting it wrong puts
 * build sandboxes and manifests inside the framework, or reads faces from a repo that never asked for
 * them. What is worth pinning is that the framework's folder name plays no part, that a folder of
 * faces that does not list the framework as a workspace is not taken for its home, and that a lib's
 * settings are read from its own file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { unitConfigFile, workspaceFor } from './paths';
import { tempDir } from '../../ts/testing/temp-dir';

const WORKSPACES = path.join(import.meta.dirname, 'fixtures', 'workspaces');

describe('workspaceFor', () => {
  /** A repo that mounts the framework under a name other than paf would otherwise see every tool treat the framework as standing alone. */
  test('finds the repo of faces whatever the framework folder is called', () => {
    const result = workspaceFor(path.join(WORKSPACES, 'one-face', 'engine'));

    expect(result).toBe(path.join(WORKSPACES, 'one-face'));
  });

  /** npm also takes workspaces as an object with a packages list, and a repo written that way has to be found too. */
  test('reads a workspaces listing written as a packages object', () => {
    const root = tempDir('packages-object-');

    fs.writeFileSync(path.join(root, 'pebble.appinfo.json'), '{ "name": "gridlock" }');
    fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ workspaces: { packages: ['paf'] } }));

    const result = workspaceFor(path.join(root, 'paf'));

    expect(result).toBe(root);
  });

  /** A framework mounted inside a lib has to find the lib as its home, or its faces are never built. */
  test('finds a lib whose faces sit elsewhere in the repo', () => {
    const result = workspaceFor(path.join(WORKSPACES, 'lib-repo', 'libs', 'kit', 'paf'));

    expect(result).toBe(path.join(WORKSPACES, 'lib-repo', 'libs', 'kit'));
  });

  /** A framework cloned beside someone's faces without being listed must not start writing build output into their repo. */
  test('treats a framework its parent does not list as a workspace as standing alone', () => {
    const engine = path.join(WORKSPACES, 'one-face', 'somewhere-else');

    const result = workspaceFor(engine);

    expect(result).toBe(engine);
  });
});

describe('unitConfigFile', () => {
  /** A tool reading a lib's settings from paf.config.json would find none, so the masks check, the icons, and the dev harness would pass or build with nothing set. */
  test("reads a lib's settings from its paf.lib.json", () => {
    const result = unitConfigFile(path.join(WORKSPACES, 'lib-repo', 'libs', 'kit'));

    expect(result).toBe(path.join(WORKSPACES, 'lib-repo', 'libs', 'kit', 'paf.lib.json'));
  });

  /** A face of its own keeps its settings in paf.config.json, which must not move for it. */
  test("reads a face's settings from its paf.config.json", () => {
    const result = unitConfigFile(path.join(WORKSPACES, 'one-face'));

    expect(result).toBe(path.join(WORKSPACES, 'one-face', 'paf.config.json'));
  });
});
