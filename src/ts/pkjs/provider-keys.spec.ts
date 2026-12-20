/**
 * Specs for the API key the phone keeps for each weather and stock provider.
 *
 * What is worth pinning is how a saved key row is filed. It goes under the provider saved beside it,
 * under the provider it belongs to when a face update moved the saved provider, and never under a
 * provider its row hides for or a blank one. A save must not wipe the keys it says nothing about, a
 * damaged store reads as none, and a row counts as hidden exactly when the page hides it. The round
 * trip on a real Clay page, with the moves a providers list makes, is in provider-keys-flow.spec.ts.
 */
import { describe, test, expect } from 'vitest';
import { addProviderKeys, fileSavedRows, keysForOpen, loadProviderKeys, mergeProviderKeys, rowHidesFor, PROVIDER_KEYS_STORE } from './provider-keys';
import type { ProviderKeys } from './provider-keys';
import { stocksSection } from './config-builder';
import dependentVisibility from '../clay/dependent-visibility';
import type { ClayConfigItem } from '../clay/types';

/** A stand-in localStorage holding one value under the keys store. */
function storageWith(value: string | null) {
  return { getItem: (key: string) => (key === PROVIDER_KEYS_STORE ? value : null), setItem: () => {} };
}

/** Nothing kept for either select, as a phone that never saved keys reads. */
function none(): ProviderKeys {
  return loadProviderKeys(storageWith(null));
}

/** The builder's stock section alone, its key row hiding for Yahoo. */
function stockPage(): ClayConfigItem[] {
  return [stocksSection({ stocks: {} }) as ClayConfigItem];
}

/** Whether the page's show and hide in dependent-visibility.ts shows a row with this condition while the select holds this value. */
function pageShows(condition: unknown, value: string): boolean {
  const classes = new Set<string>();
  const row = { config: { visibleWhen: condition }, $element: [{ classList: { add: (name: string) => classes.add(name), remove: (name: string) => classes.delete(name), contains: (name: string) => classes.has(name) } }], get: () => '', on: () => {} };
  const select = { config: {}, $element: [], get: () => value, on: () => {} };
  let afterBuild: (() => void) | null = null;
  const page = {
    EVENTS: { AFTER_BUILD: 'after_build' },
    on: (_event: string, handler: () => void) => {
      afterBuild = handler;
    },
    getAllItems: () => [row, select],
    getItemByMessageKey: (key: string) => (key === 'STOCK_PROVIDER' ? select : undefined),
  };

  dependentVisibility.call(page as never);
  afterBuild?.();

  return !classes.has('hide');
}

describe('fileSavedRows', () => {
  /** A face that never saved its provider fetches with the page's default, so the key it saved is that provider's. */
  test('files a key under the default provider when the select was never saved', () => {
    const settings = { STOCK_API_KEY: 'fh-key' };

    const result = fileSavedRows(none(), settings, { STOCK_PROVIDER: 'finnhub' }, stockPage()).STOCK_PROVIDER.keys;

    expect(result).toEqual({ finnhub: 'fh-key' });
  });

  /** A select saved blank, as one whose saved provider the page does not offer, is no provider, and a key filed under a blank name could never be picked. */
  test('files nothing under a select saved blank', () => {
    const settings = { STOCK_PROVIDER: '', STOCK_API_KEY: 'some-key' };

    const result = fileSavedRows(none(), settings, { STOCK_PROVIDER: 'finnhub' }, stockPage()).STOCK_PROVIDER;

    expect(result).toEqual({ keys: {}, spare: 'some-key', owner: '' });
  });

  /** Yahoo never takes a key, so filing one there lost it behind a hidden row. It is kept apart for the next provider that needs one. */
  test('keeps a key saved under a provider its row hides for as the spare', () => {
    const settings = { STOCK_PROVIDER: 'yahoo', STOCK_API_KEY: 'leftover' };

    const result = fileSavedRows(none(), settings, {}, stockPage()).STOCK_PROVIDER;

    expect(result).toEqual({ keys: {}, spare: 'leftover', owner: '' });
  });

  /** The key row is the picked provider's key as the features read it, so it wins over an older copy. */
  test('lets the saved key row win over the key held for the provider picked', () => {
    const held = { STOCK_PROVIDER: { keys: { finnhub: 'old-key', twelvedata: 'td-key' }, spare: '' }, WEATHER_PROVIDER: { keys: {}, spare: '' } };

    const result = fileSavedRows(held, { STOCK_PROVIDER: { value: 'finnhub' }, STOCK_API_KEY: { value: 'new-key' } }, {}, stockPage()).STOCK_PROVIDER.keys;

    expect(result).toEqual({ finnhub: 'new-key', twelvedata: 'td-key' });
  });
});

describe('keysForOpen', () => {
  /**
   * A provider moved with no page save, such as by a face update, leaves the old provider's key on
   * the row. Filed under the new provider, it was sent to a provider that turned it away.
   */
  test('files the row under the provider it belongs to when the saved provider moved', () => {
    const held = { STOCK_PROVIDER: { keys: { twelvedata: 'td-key' }, spare: '', owner: 'finnhub' }, WEATHER_PROVIDER: { keys: {}, spare: '' } };

    const result = keysForOpen(held, { STOCK_PROVIDER: 'twelvedata', STOCK_API_KEY: 'fh-key' }, {}, stockPage()).STOCK_PROVIDER.keys;

    expect(result).toEqual({ twelvedata: 'td-key', finnhub: 'fh-key' });
  });
});

describe('fileSavedRows on a page without the key row', () => {
  /** A select whose key row is not on the page has no row to file, and an owner recorded for it would move a key on the next launch for nothing. */
  test('leaves a select with no key row on the page as it was', () => {
    const held = { STOCK_PROVIDER: { keys: { finnhub: 'fh' }, spare: '', owner: 'finnhub' }, WEATHER_PROVIDER: { keys: {}, spare: '' } };
    const page = [{ type: 'select', messageKey: 'STOCK_PROVIDER', options: [{ label: 'Yahoo', value: 'yahoo' }] }] as ClayConfigItem[];

    const result = fileSavedRows(held, { STOCK_PROVIDER: 'yahoo' }, {}, page);

    expect(result).toEqual(held);
  });
});

describe('mergeProviderKeys', () => {
  /** A save from a page that only knew some providers must not wipe the keys of the others. */
  test('keeps a provider\'s key the page sent nothing for', () => {
    const held = { STOCK_PROVIDER: { keys: { finnhub: 'fh-key', alphavantage: 'av-key' }, spare: '' }, WEATHER_PROVIDER: { keys: { owm: 'owm-key' }, spare: 'w-spare' } };

    const result = mergeProviderKeys(held, { STOCK_PROVIDER: { keys: { alphavantage: 'new-av' }, spare: '' } });

    expect(result).toEqual({ STOCK_PROVIDER: { keys: { finnhub: 'fh-key', alphavantage: 'new-av' }, spare: '' }, WEATHER_PROVIDER: { keys: { owm: 'owm-key' }, spare: 'w-spare' } });
  });

  /** A damaged store reads as no keys rather than stopping the page from opening. */
  test('reads a store that does not parse as no keys', () => {
    const result = loadProviderKeys(storageWith('{not json'));

    expect(result).toEqual({ WEATHER_PROVIDER: { keys: {}, spare: '' }, STOCK_PROVIDER: { keys: {}, spare: '' } });
  });

  /** A key filed under a blank name could never be picked, so one read back from anywhere is left out. */
  test('leaves out a key held under a blank provider', () => {
    const result = loadProviderKeys(storageWith(JSON.stringify({ STOCK_PROVIDER: { keys: { '': 'lost', finnhub: 'fh' }, spare: '' } }))).STOCK_PROVIDER.keys;

    expect(result).toEqual({ finnhub: 'fh' });
  });
});

describe('rowHidesFor', () => {
  /**
   * The keys code has to count a row hidden exactly when the page hides it. A blank select shows a
   * notIn row, so counting it hidden blanked a row the wearer could see, and the next save wiped the key.
   */
  test.each([
    ['a notIn row on a blank select', { key: 'STOCK_PROVIDER', notIn: ['yahoo'] }, '', false],
    ['a notIn row on a value it names', { key: 'STOCK_PROVIDER', notIn: ['yahoo'] }, 'yahoo', true],
    ['a notIn row on a value named in another case', { key: 'STOCK_PROVIDER', notIn: ['Yahoo'] }, 'yahoo', false],
    ['a row with both in and notIn, by its notIn', { key: 'STOCK_PROVIDER', in: ['finnhub'], notIn: ['yahoo'] }, 'twelvedata', false],
    ['an in row on a value it leaves out', { key: 'STOCK_PROVIDER', in: ['finnhub'] }, 'twelvedata', true],
  ])('reads %s as the page does', (_label, condition, value, expected) => {
    const page = [{ type: 'select', messageKey: 'STOCK_PROVIDER' }, { type: 'input', messageKey: 'STOCK_API_KEY', visibleWhen: condition }] as ClayConfigItem[];
    const shown = pageShows(condition, value);

    const result = rowHidesFor(page, 'STOCK_PROVIDER', 'STOCK_API_KEY')(value);

    expect(result).toBe(expected);
    expect(result).toBe(!shown);
  });
});

describe('addProviderKeys', () => {
  /** A key row with no select above it, such as one left by a face's own page, has nothing to switch on. */
  test('gives nothing to a key row whose select is not on the page', () => {
    const page: ClayConfigItem[] = [{ type: 'input', messageKey: 'STOCK_API_KEY' }];

    const result = addProviderKeys(page, none());

    expect(result).toBe(false);
    expect(page).toEqual([{ type: 'input', messageKey: 'STOCK_API_KEY' }]);
  });
});
