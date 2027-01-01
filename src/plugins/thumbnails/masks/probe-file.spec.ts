/**
 * Specs for the probe file a face commits its probe palettes in.
 *
 * Every mask is shot under the committed palettes, so a file that read a colour into the wrong place would decode
 * every mask wrong, and one the search rewrote in another layout would leave Prettier and `paf check` a diff over
 * colours that never changed. What is worth pinning is that both layouts read back what they write, that the
 * text keeps the layout a face commits, and that a file missing a probe, a group, or a colour is refused.
 */

import { describe, expect, test } from 'vitest';
import { argbByte, palettesFromFile, probeFileText } from './probe-file.ts';
import type { ProbeFileLayout } from './probe-file.ts';

/** Two probes of two slots, each slot two picks, kept as a list. */
const SLOTS: ProbeFileLayout = { file: '', probes: ['A', 'B'], groups: [['accent', 'value'], ['accent', 'value']] };

/** Two probes of a theme group and a culture group, kept as named groups. */
const ROLES: ProbeFileLayout = { file: '', probes: ['A', 'B'], groups: [['ink', 'ground'], ['lamp']], groupNames: ['theme', 'culture'] };

/** Four colours a probe, as 6 bit colours. */
const PALETTES = [
  [0x30, 0x0c, 0x03, 0x3f],
  [0x15, 0x2a, 0x00, 0x01],
];

describe('probeFileText', () => {
  /** A list keeps each slot on one line, the way the committed file reads. */
  test('writes a list of groups one group a line', () => {
    const result = probeFileText(SLOTS, PALETTES);

    expect(result).toBe(
      '{\n  "A": [\n    { "accent": "#ff0000", "value": "#00ff00" },\n    { "accent": "#0000ff", "value": "#ffffff" }\n  ],\n  "B": [\n    { "accent": "#555555", "value": "#aaaaaa" },\n    { "accent": "#000000", "value": "#000055" }\n  ]\n}\n'
    );
  });

  /** Named groups keep one colour a line, the way the committed file reads. */
  test('writes named groups one colour a line', () => {
    const result = probeFileText(ROLES, [PALETTES[0].slice(0, 3)]).split('\n').slice(0, 9);

    expect(result).toEqual(['{', '  "A": {', '    "theme": {', '      "ink": "#ff0000",', '      "ground": "#00ff00"', '    },', '    "culture": {', '      "lamp": "#0000ff"', '    }']);
  });
});

describe('palettesFromFile', () => {
  /** A colour read back into another place decodes every mask under the wrong probe colours. */
  test.each([
    ['a list', SLOTS, PALETTES],
    ['named groups', ROLES, PALETTES.map((palette) => palette.slice(0, 3))],
  ])('reads back what it writes, as %s', (_name, layout, palettes) => {
    const result = palettesFromFile(layout, JSON.parse(probeFileText(layout, palettes)));

    expect(result).toEqual(palettes);
  });

  /** A hand edited file that lost a part would shoot masks under palettes nobody chose. */
  test.each([
    ['a probe', { A: JSON.parse(probeFileText(SLOTS, PALETTES)).A }, 'probe B needs 2 groups of colours'],
    ['a group', { ...JSON.parse(probeFileText(SLOTS, PALETTES)), B: [{ accent: '#000000', value: '#000000' }] }, 'probe B needs 2 groups of colours'],
    ['a colour', { ...JSON.parse(probeFileText(SLOTS, PALETTES)), B: [{ accent: '#000000' }, { accent: '#000000', value: '#000000' }] }, 'probe B has no colour value'],
  ])('refuses a file missing %s', (_name, data, words) => {
    const result = () => palettesFromFile(SLOTS, data);

    expect(result).toThrow(words);
  });
});

describe('argbByte', () => {
  /** A byte without both alpha bits draws see-through on the watch, so the shot shows the background. */
  test('sets both alpha bits', () => {
    const result = [argbByte(0x00), argbByte(0x3f), argbByte(0x03)];

    expect(result).toEqual(['0xC0', '0xFF', '0xC3']);
  });
});
