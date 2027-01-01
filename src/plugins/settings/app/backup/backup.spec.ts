/**
 * Specs for the backup's Plugin panel library checks and its summary count.
 *
 * A face's looks name their Plugin panels by watch number, so a backup whose library is missing, unreadable,
 * too big, or holds two panels under one id would bring the looks in pointing at the wrong panels. Each is
 * turned away whole. The caps are worth pinning too, since a cap set too tight turns away a backup the page
 * made itself.
 */

import { describe, expect, test } from 'vitest';
import { LIBRARY_MAX, checkPanel } from '../../../../ts/readings/plugin-panels';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { BACKUP_BYTES_MAX, LIBRARY_BYTES_MAX, backupHas, libraryError } from './backup';

/** A plain Plugin panel. */
const HOME: PanelDef = { id: 'p1', name: 'Home', size: '1x2', style: 'big', header: 'name', ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' } };

/** A library's text holding the panels, in the panels format unless told otherwise. */
function libraryOf(panels: unknown[], version = 1): string {
  return JSON.stringify({ format: 'pebble-plugin-panels', version, panels });
}

/** The biggest panel the editor lets a wearer make, every text at its byte limit. */
function biggest(index: number): PanelDef {
  const wide = (bytes: number) => 'あ'.repeat(Math.floor(bytes / 3));

  return {
    id: 'p' + (index + 1),
    number: index + 1,
    name: wide(30) + String(index).padStart(2, '0'),
    size: '2x4',
    style: 'rows',
    header: 'own',
    ownText: wide(16),
    colours: { accent: '#00AA55', value: '#00AA55', icon: '#00AA55', sub: '#00AA55', background: '#00AA55' },
    border: false,
    from: { plugin: { uuid: '77e6eeb3-340a-46f8-ba39-5e2000b6fce3', name: wide(32) }, source: wide(24) + '/' + wide(24), instance: { id: 'i'.repeat(64), label: wide(32) }, fields: [wide(32), wide(30) + 'b', wide(30) + 'c'] },
    gauges: [0, 1, 2].map(() => ({ mode: 'goal' as const, goal: 99999.9, word: 'limit' as const })),
  };
}

describe('libraryError', () => {
  /** Looks whose library is missing would read their panels against this phone's library and point at the wrong ones. */
  test('refuses looks that came without their plugin panels, in the face\'s noun', () => {
    const result = libraryError({ name: 'Clock', library: undefined, looks: { noun: { one: 'Setup', many: 'Setups' }, held: true } });

    expect(result).toBe('The setups in this backup came without their plugin panels, so nothing was imported. Export a fresh backup and paste that.');
  });

  /** A backup of only settings holds neither, and refusing it would stop a wearer moving just their settings. */
  test('takes a backup that holds neither looks nor a library', () => {
    const result = libraryError({ name: 'Clock', library: undefined, looks: { noun: { one: 'Setup', many: 'Setups' }, held: false } });

    expect(result).toBeNull();
  });

  /** Each of these went in whole, which filled the library past what the page holds or placed two panels as one. */
  test.each([
    ['text that does not read', '{"panels": nope', 'The plugin panels in this backup do not read, so nothing was imported. Export a fresh backup and paste that.'],
    ['more panels than a library holds', libraryOf(Array.from({ length: LIBRARY_MAX + 1 }, (_, index) => ({ ...HOME, id: 'p' + (index + 1) }))), 'This backup has 49 plugin panels, but the library holds up to 48, so nothing was imported.'],
    ['more bytes than a library holds', libraryOf([{ ...HOME, name: 'x'.repeat(LIBRARY_BYTES_MAX) }]), 'The plugin panels in this backup run past 48 KB, more than a library holds, so nothing was imported.'],
    ['another format', JSON.stringify({ format: 'something-else', version: 1, panels: [] }), 'The plugin panels in this backup do not read, so nothing was imported. Export a fresh backup and paste that.'],
    ['a newer panels version', libraryOf([], 9), 'The plugin panels in this backup come from a newer Clock. Update Clock on your phone, then import it again.'],
    ['two panels under one id', libraryOf([HOME, { ...HOME, name: 'Away' }]), 'Two plugin panels in this backup share an id, so nothing was imported. Export a fresh backup and paste that.'],
  ])('refuses %s', (_name, library, words) => {
    const result = libraryError({ name: 'Clock', library });

    expect(result).toBe(words);
  });

  /** The caps must never turn away a backup the page made, so a full library of the biggest panels has to pass both. */
  test('takes a full library of the biggest panels', () => {
    const panels = Array.from({ length: LIBRARY_MAX }, (_, index) => biggest(index));
    const library = libraryOf(panels);
    const asText = new TextEncoder().encode(JSON.stringify({ library })).length;

    const result = libraryError({ name: 'Clock', library });

    expect([panels.every((panel) => checkPanel(panel).length === 0), result, asText < BACKUP_BYTES_MAX]).toEqual([true, null, true]);
  });
});

describe('backupHas', () => {
  /** A complication's panel sits in the library too, so counting it read as plugin panels the wearer never made. */
  test('counts only the wearer\'s own plugin panels', () => {
    const result = backupHas({ one: 'Layout', many: 'Layouts' }, 1, [HOME, { ...HOME, id: 'p2', complication: 2 }]);

    expect(result).toBe('The backup has 1 layout in use and 1 plugin panel.');
  });

  /** A face with no Plugin panels would say "and no plugin panels" about a library it never had. */
  test('leaves the panels out for a face with no library', () => {
    const result = backupHas({ one: 'Setup', many: 'Setups' }, 0);

    expect(result).toBe('The backup has no setups in use.');
  });
});
