/**
 * Specs for the page code that keeps an API key per provider.
 *
 * One key row serves every provider of its select, so what is worth pinning is that a key typed
 * before a switch is there on the switch back, that a provider with no key gets a blank row or the
 * spare, and that nothing is filed under a provider the row hides for or a blank select. These specs
 * drive a stand-in page. provider-keys-flow.spec.ts runs the same code on a page Clay really wrote,
 * through a save and a reopen.
 */
import { describe, test, expect } from 'vitest';
import providerKeys from './provider-keys-fn';
import { PAGE_KEYS_FIELD } from '../pkjs/provider-keys';

/** A stand-in Clay row, holding a value and calling its change handlers when the spec changes it. */
class FakeRow {
  readonly changeHandlers: Array<() => void> = [];

  constructor(readonly config: Record<string, unknown>, public value: unknown) {}

  get(): unknown {
    return this.value;
  }

  set(value: unknown): void {
    this.value = value;
  }

  on(event: string, handler: () => void): void {
    if (event === 'change') {
      this.changeHandlers.push(handler);
    }
  }

  /** Picks or types a value, as the wearer does. */
  pick(value: unknown): void {
    this.value = value;
    this.changeHandlers.forEach((handler) => handler());
  }
}

/** A stand-in page over rows keyed by message key, built once the page code has run. */
function makePage(rows: Record<string, FakeRow>): void {
  let afterBuild: (() => void) | null = null;
  const page = {
    EVENTS: { AFTER_BUILD: 'after_build' },
    on(event: string, handler: () => void) {
      if (event === 'after_build') {
        afterBuild = handler;
      }
    },
    getAllItems: () => Object.values(rows),
    getItemByMessageKey: (key: string) => rows[key],
  };

  providerKeys.call(page);
  afterBuild?.();
}

/** A stock section whose key row hides for Yahoo, opens with the given provider's key, and holds the given keys and spare, and the page's store. */
function stockPage(provider: string, keys: Record<string, string>, spare = '') {
  const select = new FakeRow({}, provider);
  const written = encodeURIComponent(JSON.stringify({ keys, spare }));
  const key = new FakeRow({ providerKeys: { select: 'STOCK_PROVIDER', keys: written }, visibleWhen: { key: 'STOCK_PROVIDER', notIn: ['yahoo'] } }, keys[provider] || '');
  const store = new FakeRow({}, '');

  makePage({ STOCK_PROVIDER: select, STOCK_API_KEY: key, [PAGE_KEYS_FIELD]: store });

  return { select, key, store };
}

/** The keys and spare the hidden store holds for the save, decoded. */
function keysSaved(store: FakeRow): Record<string, { keys: Record<string, string>; spare: string }> {
  return JSON.parse(decodeURIComponent(String(store.get())));
}

describe('provider keys page code', () => {
  /** A key typed for one provider and switched away from has to be there on the switch back, saved or not. */
  test('keeps a key typed this visit through a switch away and back', () => {
    const { select, key } = stockPage('finnhub', {});

    key.pick('typed-key');
    select.pick('yahoo');
    select.pick('finnhub');

    const result = key.get();

    expect(result).toBe('typed-key');
  });

  /** A key the phone kept apart, from a row saved under Yahoo, has to reach the first provider that needs one rather than stay lost. */
  test('hands the spare to the first provider picked that needs a key and has none', () => {
    const { select, key, store } = stockPage('yahoo', { twelvedata: 'td-key' }, 'leftover');

    select.pick('twelvedata');
    const onTwelveData = key.get();

    select.pick('finnhub');

    const result = [onTwelveData, key.get(), keysSaved(store).STOCK_PROVIDER.spare];

    expect(result).toEqual(['td-key', 'leftover', '']);
  });

  /** Yahoo never takes a key, so a key filed under it would sit behind a hidden row where nothing can reach it. */
  test('files nothing under a provider the row hides for', () => {
    const { select, store } = stockPage('finnhub', { finnhub: 'fh-key' });

    select.pick('yahoo');

    const result = keysSaved(store).STOCK_PROVIDER.keys;

    expect(result).toEqual({ finnhub: 'fh-key' });
  });

  /** A saved provider the select does not offer opens blank, and a key filed under a blank name could never be picked again. */
  test('files nothing under a blank select', () => {
    const { key, store } = stockPage('', { iex: 'iex-key' });

    key.pick('typed');

    const result = keysSaved(store).STOCK_PROVIDER.keys;

    expect(result).toEqual({ iex: 'iex-key' });
  });

  /** Keys that do not read, as from a damaged page, must not stop the row working. */
  test('reads keys that do not decode as none', () => {
    const select = new FakeRow({}, 'finnhub');
    const key = new FakeRow({ providerKeys: { select: 'STOCK_PROVIDER', keys: '%E0%A4%A' } }, 'fh-key');

    makePage({ STOCK_PROVIDER: select, STOCK_API_KEY: key });
    select.pick('twelvedata');

    const result = key.get();

    expect(result).toBe('');
  });
});

describe('what the page code leans on', () => {
  /** Clay pastes the page code in with a plain string replace, so a dollar sign in it could turn into some other text on the page. */
  test('holds no dollar sign', () => {
    const result = String(providerKeys);

    expect(result).not.toContain('$');
  });
});
