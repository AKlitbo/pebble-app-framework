/**
 * Specs for reading pasted plugin panels into a face's library.
 *
 * A paste can come from another face. What the library keeps has to be what this face can place and draw, or
 * the library holds a panel with nowhere to go, and the line under the box is the only word the wearer gets
 * on what went in and what stayed out.
 */

import { describe, expect, test } from 'vitest';
import { readPanelImport, BACKUP_NOT_PANELS } from './panel-import';
import { fakePorts } from './fake-face';
import type { LibraryPanel } from './plugin-view';

/** The made up face's answers, taking Small and Big panels only. */
const TWO_SIZES = { ...fakePorts(), sizes: [{ key: '1x2' as const, label: 'Small' }, { key: '2x2' as const, label: 'Big' }] };

/** A panel as an export writes it, at a size and with a header. */
function panelAt(name: string, size: string, header = 'name') {
  return { name, size, style: 'big', header, ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme' }, complication: 2 };
}

/** Panels as an export writes them. */
function exported(...panels: object[]): string {
  return JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels });
}

describe('readPanelImport', () => {
  /** A paste whose every panel was refused read "Took 0 panels." before the reasons, as if something had gone in. */
  test('leads a full refusal with taking no panels', () => {
    const bad = { ...panelAt('Bad Bg', '1x2'), colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'pink' } };

    const result = readPanelImport(TWO_SIZES, 'Made Up Face', [], exported(bad));

    expect(result).toEqual({ library: null, words: 'Took no panels. Bad Bg: Each colour is theme or one of the 64 Pebble colours.' });
  });

  /** A face with no Big Wide took a panel at that size, which sat in its library with + Place greyed on an empty watch. */
  test('refuses a panel at a size the face does not take, naming the ones it does', () => {
    const result = readPanelImport(TWO_SIZES, 'Made Up Face', [], exported(panelAt('Wide One', '2x4'), panelAt('Small One', '1x2')));

    expect([result.library?.map((panel) => panel.name), result.words]).toEqual([['Small One'], 'Took 1 panel. Wide One: Made Up Face takes Small and Big only.']);
  });

  /** A backup pasted here was told it was not panels, with no word of where it does go. */
  test('points a settings backup to the Settings page', () => {
    const text = JSON.stringify({ format: 'pebble-settings-backup', version: 1, groups: {} });

    const result = readPanelImport(TWO_SIZES, 'Made Up Face', [], text);

    expect(result).toEqual({ library: null, words: BACKUP_NOT_PANELS });
  });

  /** A face that draws every panel in its own look took a panel with its header off, which its editor then had no switch to turn back on. */
  test('brings a panel in with the controls the face turns off at their defaults', () => {
    const ports = fakePorts(false, { header: false });

    const result = readPanelImport(ports, 'Made Up Face', [], exported(panelAt('Quiet', '1x2', 'off')));

    expect(result.library?.map((panel) => panel.header)).toEqual(['field']);
  });

  /**
   * A paste carrying the id of a panel the library holds, at another size, comes in as a new panel. Taking the
   * id would resize a placed panel under the cells its looks laid out for the old size.
   */
  test('brings a panel in under its own id and leaves the library panels as they were', () => {
    const held: LibraryPanel = { ...panelAt('Held', '1x2'), size: '1x2', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' }, id: 'p1', number: 1 } as LibraryPanel;

    const result = readPanelImport(TWO_SIZES, 'Made Up Face', [held], exported({ ...held, size: '2x2' })).library;

    expect([result?.[0] === held, result?.[1].id !== 'p1', result?.[1].size]).toEqual([true, true, '2x2']);
  });

  /** A face offering only the label text took a pasted panel's own label away, so the wearer typed it again. */
  test('keeps a custom label for a face offering only the label text', () => {
    const ports = fakePorts(false, { header: 'text' });
    const labelled = { ...panelAt('Labelled', '1x2', 'own'), ownText: 'TEMP' };

    const result = readPanelImport(ports, 'Made Up Face', [], exported(labelled, panelAt('Quiet', '1x2', 'off')));

    expect(result.library?.map((panel) => [panel.header, panel.ownText])).toEqual([['own', 'TEMP'], ['field', '']]);
  });
});
