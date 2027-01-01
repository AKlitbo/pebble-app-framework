/**
 * Formats a unit's CSS, JSON, and YAML with Prettier, for a unit that lists the code-style plugin.
 *
 * ESLint keeps the TypeScript, .ts and .tsx alike. HTML is left alone, since a frame page is baked into pixels,
 * so a re-wrap would change what the frame generator writes.
 *
 * A file a tool writes is left to that tool. The icons generator writes each media entry of a
 * pebble.appinfo.json on one line, which Prettier would wrap, so formatting it would leave paf check
 * and paf format disagreeing for good.
 *
 * paf format runs this from the unit when it lists the code-style plugin, and --check reports the files
 * that would change without writing them. A lib's faces that sit outside the lib are walked after it, each
 * file named from the folder holding the lib and them, so a failure says which face it is in.
 */
import fs from 'node:fs';
import path from 'node:path';
import prettier from 'prettier';
import { commonRoot, outsideFaceDirs, requireMounted } from '../../tools/shared/faces.ts';
import { WORKSPACE } from '../../tools/shared/paths.ts';
import { ToolError, reportFailure } from '../../tools/shared/tool-error.ts';
import { isMainScript } from '../../tools/shared/entry.ts';
import { skipsFolder } from './unit-folders.ts';

// files a tool writes in a layout of its own: the icons generator, npm, and paf
const TOOL_FILES = new Set(['pebble.appinfo.json', 'package.json', 'package-lock.json', 'paf.config.json', 'paf.lib.json']);

/**
 * Whether Prettier formats a file, by its path from the unit's root.
 *
 * @param rel The file's path from the unit, with forward slashes.
 * @return True for a CSS, JSON, or YAML file that no tool writes and no skipped folder holds.
 */
export function formats(rel: string): boolean {
  const parts = rel.split('/');
  const name = parts[parts.length - 1];

  if (parts.slice(0, -1).some(skipsFolder)) {
    return false;
  }

  // anything with .g. in its name is generated, and resources/icons.json is a table kept in columns by hand
  if (name.includes('.g.') || TOOL_FILES.has(name) || rel.endsWith('resources/icons.json')) {
    return false;
  }

  return /\.(css|json|ya?ml)$/.test(name);
}

/** What decides which files a format run takes: the rule for a file, and one for a folder it never walks into. */
export type FormatRules = {
  /** Whether a file is formatted, by its path from the root with forward slashes. */
  takes: (rel: string) => boolean;
  /** Whether a folder is left unwalked, by its path from the root, on top of the folders no run walks. */
  leaves?: (rel: string) => boolean;
};

/** Every file under a folder that the rules take, as paths from the root with forward slashes, in order. */
function filesUnder(root: string, rules: FormatRules, folder = ''): string[] {
  const found: string[] = [];

  for (const entry of fs.readdirSync(path.join(root, folder), { withFileTypes: true })) {
    const rel = folder ? `${folder}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      if (!skipsFolder(entry.name) && !rules.leaves?.(rel)) {
        found.push(...filesUnder(root, rules, rel));
      }
    } else if (entry.isFile() && rules.takes(rel)) {
      found.push(rel);
    }
  }

  return found.sort();
}

/** One folder a format run walks, and what its files are named from in a message, empty for the folder itself. */
export type FormatTree = { root: string; shown: string };

/**
 * Formats every file under each folder that the rules take, with the settings beside this file, or with
 * check only says which would change. The rules read each file's path from its own folder, and a message
 * names it with the folder's shown path in front.
 *
 * A file Prettier cannot parse is named and the rest still run, and it fails the run at the end. A run
 * that writes says how many files it rewrote whether or not another stopped it.
 *
 * @param trees The folders to format, a unit and any faces of it outside it, or the framework's own repo.
 * @param rules Which files it takes and which folders it leaves.
 * @param check True to write nothing and fail when a file would change.
 * @param rewrite The command that rewrites the files, which a failed check names.
 */
export async function formatTrees(trees: FormatTree[], rules: FormatRules, check: boolean, rewrite: string): Promise<void> {
  const options = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'prettier.config.json'), 'utf8'));
  const files = trees.flatMap((tree) => filesUnder(tree.root, rules).map((rel) => ({ file: path.join(tree.root, rel), rel: tree.shown ? `${tree.shown}/${rel}` : rel })));
  const changed: string[] = [];
  const unread: string[] = [];

  for (const { file, rel } of files) {
    const source = fs.readFileSync(file, 'utf8');
    let formatted: string;

    // Prettier's error for a file it cannot parse names no file, so the path goes in front of its first
    // line, which carries the line and column. anything else it throws is not about the file, so it is
    // left to stop the run with its own stack
    try {
      formatted = await prettier.format(source, { ...options, filepath: file });
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }

      unread.push(`${rel}: ${error.message.split('\n')[0]}`);
      continue;
    }

    if (formatted !== source) {
      changed.push(rel);

      if (!check) {
        fs.writeFileSync(file, formatted);
      }
    }
  }

  const problems: string[] = [];

  if (unread.length > 0) {
    problems.push(`Prettier could not read ${unread.length} of ${files.length} files:\n${unread.join('\n')}`);
  }

  if (check && changed.length > 0) {
    problems.push(`${changed.length} of ${files.length} files are not formatted. Run ${rewrite} to rewrite them:\n${changed.join('\n')}`);
  }

  // what a run without --check rewrote is said whether or not another file stopped it
  if (!check) {
    console.log(`formatted ${changed.length} of ${files.length} files`);
  }

  if (problems.length > 0) {
    throw new ToolError(problems.join('\n\n'));
  }

  if (check) {
    console.log(`all ${files.length} files are formatted`);
  }
}

/**
 * Formats every file under one folder that the rules take, as formatTrees does.
 *
 * @param root The folder to format.
 * @param rules Which files it takes and which folders it leaves.
 * @param check True to write nothing and fail when a file would change.
 * @param rewrite The command that rewrites the files, which a failed check names.
 */
export async function formatTree(root: string, rules: FormatRules, check: boolean, rewrite: string): Promise<void> {
  await formatTrees([{ root, shown: '' }], rules, check, rewrite);
}

/**
 * The folders paf format walks for a unit: the unit, then each face of it outside it. The faces' files are
 * named from the folder holding the unit and them, as watchfaces/<face>/..., so a failure says which face.
 *
 * @param unit The unit's folder.
 * @param outside The folders of the unit's faces that sit outside it, from outsideFaceDirs.
 * @return The folders, the unit first.
 */
export function unitTrees(unit: string, outside: string[]): FormatTree[] {
  const root = outside.reduce(commonRoot, unit);

  return [{ root: unit, shown: '' }, ...outside.map((dir) => ({ root: dir, shown: path.relative(root, dir).split(path.sep).join('/') }))];
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const unknown = args.find((arg) => arg !== '--check');

  if (unknown !== undefined) {
    throw new ToolError(`unknown argument: ${unknown}. paf format takes --check`);
  }

  requireMounted();

  await formatTrees(unitTrees(WORKSPACE, outsideFaceDirs()), { takes: formats }, args.includes('--check'), 'paf format');
}

if (isMainScript(import.meta)) {
  main().catch(reportFailure);
}
