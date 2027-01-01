/**
 * Specs for reading the phone's folded page.
 *
 * A row has to show and hide by the same rules the Clay page reads, or a wearer sees settings that do
 * nothing, or loses ones they need. The plugin kinds row is the phone's word on which plugins it can serve,
 * so a face's warnings about empty panels are only as right as the read of it.
 */

import { describe, expect, test } from 'vitest';
import type { ClayConfigItem } from '../../../../ts/clay/types';
import { hasCapabilities, readPage, shows } from './page';

describe('shows', () => {
  /** Clay hands a select back as text, so a rule naming the number has to match it. */
  test('matches a rule against a select kept as text', () => {
    const row = { type: 'select', visibleWhen: { key: 'MODE', in: [1, 2] } };

    const result = shows(row, { MODE: '2' });

    expect(result).toBe(true);
  });

  /** A notIn rule hides only the values it names. */
  test('hides a notIn row for a value it names', () => {
    const row = { type: 'select', visibleWhen: { key: 'MODE', notIn: [0] } };

    const result = [shows(row, { MODE: 0 }), shows(row, { MODE: 1 })];

    expect(result).toEqual([false, true]);
  });

  /** An anyOf entry holds when one of its conditions does. */
  test('shows an anyOf row when one condition holds', () => {
    const row = { type: 'toggle', visibleWhen: { anyOf: [{ key: 'A', in: [true] }, { key: 'B', in: [true] }] } };

    const result = shows(row, { A: false, B: true });

    expect(result).toBe(true);
  });

  /**
   * A backup import keeps a switch as 1 or "1", which the switch draws as on. The Fall Back to Manual Location
   * row hid while Use Phone GPS showed on, so the wearer could not reach it.
   */
  test.each([[true], [1], ['1'], ['true']])('reads a switch kept as %j as on for a toggle rule', (kept) => {
    const row = { type: 'toggle', visibleWhen: { key: 'GPS', in: [true] } };

    const result = shows(row, { GPS: kept });

    expect(result).toBe(true);
  });

  /** The same forms of off have to match a rule naming false, or a row meant for a switched off setting hides. */
  test.each([[false], [0], ['0'], ['false']])('reads a switch kept as %j as off for a toggle rule', (kept) => {
    const row = { type: 'toggle', visibleWhen: { key: 'GPS', in: [false] } };

    const result = [shows(row, { GPS: kept }), shows({ ...row, visibleWhen: { key: 'GPS', notIn: [false] } }, { GPS: kept })];

    expect(result).toEqual([true, false]);
  });

  /** An API key row means nothing while the weather comes from a plugin, so it hides then. */
  test('hides a row marked for a select that is on the plugin', () => {
    const row = { type: 'input', pluginSourceHides: 'WEATHER_PROVIDER' };

    const result = [shows(row, { WEATHER_PROVIDER: 'plugin' }), shows(row, { WEATHER_PROVIDER: '1' })];

    expect(result).toEqual([false, true]);
  });
});

describe('hasCapabilities', () => {
  /** The Analog Clock Style row is for the square watch, so a round watch's page leaves it out. */
  test('drops a NOT_PLATFORM_GABBRO row on a round watch', () => {
    const item = { capabilities: ['NOT_PLATFORM_GABBRO'] };

    const result = [hasCapabilities(item, 'emery'), hasCapabilities(item, 'gabbro')];

    expect(result).toEqual([true, false]);
  });
});

describe('readPage', () => {
  /** The phone writes the suggestions with their dollar signs and angle brackets as JSON escapes, which have to read back whole. */
  test('reads where each plugin kind stands and the plugin each one suggests', () => {
    const page: ClayConfigItem[] = [
      { type: 'pluginKinds', defaultValue: '{"weather":"served","stocks":"missing"}', suggested: '{"stocks":{"name":"Stocks \\u0026 More","listing":"https://apps.example.com/stocks_1"}}' },
    ];

    const result = readPage(page, 'emery').pluginKinds;

    expect(result).toEqual({ states: { weather: 'served', stocks: 'missing' }, suggested: { stocks: { name: 'Stocks & More', listing: 'https://apps.example.com/stocks_1' } } });
  });

  /** A state the phone never writes would read as a warning nobody can act on, and a link that is not a web page cannot open. */
  test('drops a state it does not know and a suggestion without a web address', () => {
    const page: ClayConfigItem[] = [{ type: 'pluginKinds', defaultValue: '{"weather":"maybe","music":"off"}', suggested: '{"music":{"name":"Tunes","listing":"javascript:alert(1)"}}' }];

    const result = readPage(page, 'emery').pluginKinds;

    expect(result).toEqual({ states: { music: 'off' }, suggested: {} });
  });

  /** A face that reads no plugin has no row, and every panel on it fills, so there is nothing to warn about. */
  test('reads no kinds from a page without the row', () => {
    const page: ClayConfigItem[] = [{ type: 'section', items: [{ type: 'heading', defaultValue: 'Clock' }] }];

    const result = readPage(page, 'emery').pluginKinds;

    expect(result).toEqual({ states: {}, suggested: {} });
  });

  /** A bare mark a face leaves for the phone's plugin notes drew as an empty row on the site and the dev page. */
  test('gives a text row with no words no row', () => {
    const page: ClayConfigItem[] = [{ type: 'section', items: [{ type: 'heading', defaultValue: 'Phone' }, { type: 'text', pluginSourceRows: 'phone' }, { type: 'text', defaultValue: ' ' }, { type: 'text', defaultValue: 'Shows the phone battery.' }] }];

    const result = readPage(page, 'emery').sections[0].rows.map((row) => row.type);

    expect(result).toEqual(['text']);
  });
});
