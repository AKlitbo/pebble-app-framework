/**
 * Specs for the dev page's made up phone.
 *
 * Its fold stands in for the phone's plugin sources fold, so the dev page only shows what a phone would when
 * the two add the same rows. What is worth pinning is the select the fold reaches twice, and that its copy holds
 * what a phone's would, values cut to a watch slot and moments as epochs.
 */

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { ClayConfigItem } from '../../../ts/clay/types';
import { byteLength, WIRE_CAPS } from '../../../ts/pkjs/wire';
import { devFixture, fold } from './fixture';

describe('fold', () => {
  /** The weather's own Data Source carries a plugin source mark and the weather's key, and offered Preferred Source twice. */
  test('adds the plugin choice once to a marked Data Source', () => {
    const page: ClayConfigItem[] = [{ type: 'select', messageKey: 'WEATHER_PROVIDER', label: 'Data Source', pluginSource: { category: 'weather', item: 'location' }, options: [{ label: 'Open-Meteo', value: 'openmeteo' }] }];

    const result = fold(page)[0].options;

    expect(result).toEqual([
      { label: 'Open-Meteo', value: 'openmeteo' },
      { label: 'Pebble App: Preferred Source', value: 'plugin' },
    ]);
  });
});

describe('the made up phone copy', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** The dev page showed a notification title whole and a market's update time as text the phone never keeps, so it drew what no watch would. */
  test('keeps each value to the bytes a watch slot holds, and a moment as its epoch', async () => {
    const reading = devFixture(() => undefined).readCatalogue();

    await vi.runAllTimersAsync();
    const catalogue = await reading;
    const values = Object.values(catalogue.copy).flatMap((plugin) => Object.values(plugin.sources).flat().flatMap((instance) => Object.values(instance.values)));
    const quote = catalogue.copy['77e6eeb3-340a-46f8-ba39-5e2000b6fce3'].sources['finance/stock'][0];

    const result = [values.filter((value) => byteLength(value) > WIRE_CAPS.READINGS_VALUE_MAX), quote.values.updated, typeof (quote.epochs || {}).updated];

    expect(result).toEqual([[], undefined, 'number']);
  });
});
