/**
 * Specs for the Plugin panel records: the kept text the watch holds for a restore, and the short uuid.
 *
 * The kept text is all a reinstalled Pebble app gets back, so what is worth pinning is that a panel
 * reads back as it went in, uuid and escapes included, that a full text keeps the panels it was handed
 * first and names the rest, that a damaged record costs only itself, and that a library which did not
 * read is never taken for one with no panels.
 */

import { describe, test, expect } from 'vitest';
import { longUuid, packKeptPanels, readKeptPanels, readLibraryState, shortUuid } from './panel-records';
import type { KeptPanel } from './panel-records';

const UUID = '0b5c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d';

/** A kept panel of home entity fields. */
function homePanel(number: number, instance = 'binary_sensor.garage_door', ownText = ''): KeptPanel {
  return { number, from: { plugin: { uuid: UUID, name: '' }, source: 'home/entity', instance: { id: instance, label: '' }, fields: ['state', 'last_changed'] }, ownText };
}

describe('short uuid', () => {
  /** The Pebble app compares uuids as lowercase dashed text, so one read back in any other form never matches its plugin. */
  test('reads back as the lowercase dashed uuid', () => {
    const short = shortUuid(UUID.toUpperCase());

    const result = longUuid(short);

    expect(short).toHaveLength(22);
    expect(result).toBe(UUID);
  });
});

describe('kept panels', () => {
  /** A bar or a backslash in an entity id or own text would split the record wrong, and the panel would come back broken. */
  test('reads a panel back as it went in, escapes included', () => {
    const panel = homePanel(16, 'sensor|a\\b', 'HI|THERE');

    const result = readKeptPanels(packKeptPanels([panel]).text);

    expect(result).toEqual([panel]);
  });

  /** A panel following a complication keeps only its number and the complication, so it costs a few bytes. */
  test('reads a complication panel back', () => {
    const panel: KeptPanel = { number: 3, complication: 5, ownText: '' };

    const result = readKeptPanels(packKeptPanels([panel]).text);

    expect(result).toEqual([panel]);
  });

  /** A full text keeps the panels it was handed first, which are the ones the watch shows, and names the rest. */
  test('keeps panels in the order given and names the ones past the cap', () => {
    const long = 'x'.repeat(200);
    const panels = Array.from({ length: 8 }, (_unused, index) => homePanel(index + 1, long));

    const result = packKeptPanels(panels);

    expect(readKeptPanels(result.text).map((panel) => panel.number)).toEqual([1, 2, 3]);
    expect(result.left).toEqual([4, 5, 6, 7, 8]);
  });

  /** One damaged record costs only its own panel, so the others still come back after a reinstall. */
  test('skips a damaged record and keeps the rest', () => {
    const text = `${packKeptPanels([homePanel(1)]).text}\nZ|broken\n${packKeptPanels([homePanel(2)]).text}`;

    const result = readKeptPanels(text);

    expect(result.map((panel) => panel.number)).toEqual([1, 2]);
  });
});

describe('kept gauges', () => {
  /** A reinstall that loses a goal would put the plugin's bar back on a panel the wearer set up with their own. */
  test('reads a panel\'s goals back as they went in', () => {
    const panel: KeptPanel = { ...homePanel(1), gauges: [{ mode: 'goal', goal: 10000, word: 'goal' }, { mode: 'goal', goal: 2.5, word: 'limit' }] };
    const text = packKeptPanels([panel]).text;

    const result = readKeptPanels(text)[0].gauges;

    expect(result).toEqual([{ mode: 'goal', goal: 10000, word: 'goal' }, { mode: 'goal', goal: 2.5, word: 'limit' }]);
  });

  /** Every byte counts toward the ten panels the watch keeps, so a panel on the plugin's bar alone writes no gauge part. */
  test('writes no gauge part for a panel whose fields all draw the plugin\'s bar', () => {
    const panel: KeptPanel = { ...homePanel(1), gauges: [{ mode: 'plugin' }, { mode: 'plugin' }] };

    const result = packKeptPanels([panel]).text;

    expect(result.split('|')).toHaveLength(6);
  });

  /** A kept text with no gauge part has to read as the plugin's bars, or a reinstall drops those panels. */
  test('reads a record without a gauge part as the plugin\'s bars', () => {
    const text = packKeptPanels([homePanel(1)]).text;

    const result = readKeptPanels(text)[0];

    expect(result.gauges).toBeUndefined();
  });
});

describe('library state', () => {
  /** A builder that read a missing store as an empty library would empty every placement the wearer made. */
  test('reads a missing store as not read rather than empty', () => {
    const result = readLibraryState(undefined);

    expect(result).toEqual({ panels: [], parsed: false });
  });

  /** A damaged save is no more a library than a missing one, so it must not read as a wearer with no panels. */
  test('reads text that is not JSON as not read', () => {
    const result = readLibraryState('{"panels": [');

    expect(result.parsed).toBe(false);
  });

  /** The store's default is an empty library, and a builder has to tell it apart from one that failed to read. */
  test('reads the store\'s default as an empty library that did read', () => {
    const result = readLibraryState(JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [] }));

    expect(result).toEqual({ panels: [], parsed: true });
  });

  /**
   * A library saved with one colour per panel painted its header, border, reading, and icon in it. Read
   * as four, the caption keeps the theme and the rest keep that colour, so the watch draws it as before.
   */
  test('reads a panel saved with one colour as that colour on the accent, value, and icon', () => {
    const panel = { name: 'Phone', size: '1x2', style: 'big', header: 'field', ownText: '', colour: '#00AA55', complication: 1 };

    const result = readLibraryState(JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [panel] })).panels[0];

    expect(result).toEqual({ name: 'Phone', size: '1x2', style: 'big', header: 'field', ownText: '', complication: 1, colours: { accent: '#00AA55', value: '#00AA55', icon: '#00AA55', sub: 'theme', background: 'theme' } });
  });
});
