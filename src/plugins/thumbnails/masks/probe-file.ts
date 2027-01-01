/**
 * The committed probe palettes on disk, and the colour bytes a face's dev build shoots them with.
 *
 * Every mask is shot under the probe palettes, so a face commits them in a JSON file of its own and its dev build
 * header is written from them. A face's file names each probe, and under it the probe's groups of named colours,
 * such as each slot's picks or a theme's roles. The face describes that shape as a `ProbeFileLayout`, and the
 * reading, the writing, and the checks are here.
 */

import fs from 'node:fs';
import { hexFromRgb, rgbFromHex } from './colours.ts';
import type { ProbePalettes } from './scheme.ts';

/** How a face's probe file lays its palettes out. */
export interface ProbeFileLayout {
  /** Where the file is kept. */
  file: string;
  /** The probes' names, in probe order, such as A, B, and C. */
  probes: readonly string[];
  /** Each group's colour names, in the order a palette holds them. */
  groups: readonly (readonly string[])[];
  /**
   * The groups' names, for a file that keeps each probe as named groups with one colour a line. Left out, a
   * probe is a list of groups with one group a line.
   */
  groupNames?: readonly string[];
}

/** A file's text, read and parsed. */
type ProbeFile = Record<string, unknown>;

/** One group's colours out of a probe in the file, refusing a group that does not name every colour. */
function groupColours(layout: ProbeFileLayout, probe: string, group: unknown, names: readonly string[]): number[] {
  if (!group || typeof group !== 'object') {
    throw new Error('probe ' + probe + ' needs ' + layout.groups.length + ' groups of colours');
  }

  return names.map((name) => {
    const hex = (group as Record<string, unknown>)[name];

    if (typeof hex !== 'string') {
      throw new Error('probe ' + probe + ' has no colour ' + name);
    }

    return rgbFromHex(hex);
  });
}

/**
 * Reads a probe file's contents into palettes, refusing a probe, a group, or a colour that is missing.
 *
 * @param layout How the face lays the file out.
 * @param data The parsed file.
 * @return The palettes in probe order.
 */
export function palettesFromFile(layout: ProbeFileLayout, data: unknown): ProbePalettes {
  const file = (data && typeof data === 'object' ? data : {}) as ProbeFile;

  return layout.probes.map((probe) => {
    const entry = file[probe];
    const named = layout.groupNames;
    const groups = named ? named.map((name) => (entry && typeof entry === 'object' ? (entry as Record<string, unknown>)[name] : undefined)) : entry;

    if (!entry || !Array.isArray(groups) || groups.length !== layout.groups.length) {
      throw new Error('probe ' + probe + ' needs ' + layout.groups.length + ' groups of colours');
    }

    return layout.groups.flatMap((names, at) => groupColours(layout, probe, groups[at], names));
  });
}

/**
 * A probe file's text, laid out the way Prettier writes it: named groups one colour a line, and a list of groups
 * one group a line.
 *
 * @param layout How the face lays the file out.
 * @param palettes The palettes, in probe order.
 * @return The file's text.
 */
export function probeFileText(layout: ProbeFileLayout, palettes: ProbePalettes): string {
  const named = layout.groupNames;
  const probes = palettes.map((palette, probe) => {
    let at = 0;
    const groups = layout.groups.map((names) => {
      const colours = names.map((name) => [name, hexFromRgb(palette[at++])]);

      return named ? colours.map(([name, hex]) => '      "' + name + '": "' + hex + '"').join(',\n') : '    { ' + colours.map(([name, hex]) => '"' + name + '": "' + hex + '"').join(', ') + ' }';
    });
    const body = named ? groups.map((group, index) => '    "' + named[index] + '": {\n' + group + '\n    }').join(',\n') : groups.join(',\n');

    return '  "' + layout.probes[probe] + '": ' + (named ? '{' : '[') + '\n' + body + '\n  ' + (named ? '}' : ']');
  });

  return '{\n' + probes.join(',\n') + '\n}\n';
}

/**
 * The committed palettes.
 *
 * @param layout How the face lays the file out, and where it is.
 * @return The palettes in probe order.
 */
export function readPalettes(layout: ProbeFileLayout): ProbePalettes {
  return palettesFromFile(layout, JSON.parse(fs.readFileSync(layout.file, 'utf8')));
}

/**
 * Writes palettes the probe search found over the committed ones.
 *
 * @param layout How the face lays the file out, and where it is.
 * @param palettes The palettes, in probe order.
 */
export function savePalettes(layout: ProbeFileLayout, palettes: ProbePalettes): void {
  fs.writeFileSync(layout.file, probeFileText(layout, palettes));
}

/**
 * A 6 bit colour as the watch's argb byte with both alpha bits set, as a dev build header writes it.
 *
 * @param rgb The colour.
 * @return The byte, as 0xC3.
 */
export function argbByte(rgb: number): string {
  return '0x' + (0xc0 | rgb).toString(16).toUpperCase();
}
