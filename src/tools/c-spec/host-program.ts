/**
 * Builds a face's own C into a program on the computer and runs it, for a tool that reads back what the watch
 * code works out, such as the colours a theme draws in, so the settings page draws from what the watch draws with
 * nothing copied out of the C by hand.
 *
 * The program builds in a folder of its own, which holds the files the tool writes for it, such as the printer's
 * own source and the face's SDK stand-in, and comes first on the include path. `host/gcolor.h` beside this file
 * gives the SDK's colours to a stand-in that includes it, and `resourcesHeader` numbers the appinfo's resources for
 * one that names them. It runs in WSL with the rest of the unit's tools, where `cc` is the computer's C compiler.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** The framework's host folder, which `gcolor.h` is in. A build looks here after the face's own folders. */
export const HOST_DIR = path.join(import.meta.dirname, 'host');

/** The flags every host program builds with, the framework's own, since a warning on the computer is often a bug on the watch. */
const FLAGS = ['-std=c11', '-Wall', '-Wextra', '-Werror'];

/** A program to build from a face's C and run. */
export interface HostProgram {
  /** The face's root, which the sources and the include folders are named from. */
  root: string;
  /** The C files to build, from the root, or by bare name for one written in `files`. */
  sources: string[];
  /** The folders to include from, from the root, searched after the build folder and before the framework's host folder. */
  includes?: string[];
  /** Files written into the build folder first, by name, such as the printer's source or a stand-in header. */
  files?: Record<string, string>;
  /** More compiler flags, such as an optimization level or `-Wno-unused-parameter`. */
  flags?: string[];
  /** The arguments the program runs with. */
  args?: string[];
  /** The most the program may print, in bytes. Left out, 16 MiB. */
  maxOutput?: number;
}

/**
 * The resource ids header: a `RESOURCE_ID_` for each of the appinfo's media, numbered from 1 in the order it lists
 * them, so a program hands back a number the tool turns into the resource's name.
 *
 * @param media The appinfo's resources.media.
 * @return The header's text.
 */
export function resourcesHeader(media: readonly { name: string }[]): string {
  return ['#pragma once', ...media.map((entry, index) => `#define RESOURCE_ID_${entry.name} ${index + 1}`), ''].join('\n');
}

/**
 * Builds a program from the face's C with the computer's C compiler, runs it, and hands back what it printed. The
 * build folder goes once the program has run, whether it built or not. A build or a run that fails throws, with
 * the compiler's own words already on the terminal.
 *
 * @param program What to build, from where, and how to run it.
 * @return What the program printed.
 */
export function runHostProgram(program: HostProgram): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'host-program-'));

  try {
    const built = path.join(dir, 'program');

    Object.entries(program.files || {}).forEach(([name, text]) => fs.writeFileSync(path.join(dir, name), text));

    const sources = program.sources.map((source) => (program.files && program.files[source] !== undefined ? path.join(dir, source) : source));
    const includes = [dir, ...(program.includes || []), HOST_DIR].map((folder) => '-I' + folder);

    execFileSync('cc', [...FLAGS, ...(program.flags || []), ...includes, ...sources, '-o', built], { cwd: program.root, stdio: ['ignore', 'inherit', 'inherit'] });

    return execFileSync(built, program.args || [], { cwd: program.root, encoding: 'utf8', maxBuffer: program.maxOutput || 1 << 24 });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
