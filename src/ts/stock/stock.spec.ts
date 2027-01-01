/**
 * Specs for the stock provider dispatcher.
 *
 * fetchQuote routes the configured provider name to its module and falls back to finnhub for anything
 * unknown. The fallback is worth pinning, since a provider name a plugin app saves that the dispatcher
 * does not know would otherwise leave the quote unfetched.
 */

import { describe, test, expect } from 'vitest';
import stock from './stock';
import { replying } from '../testing/routing';

/** The endpoint finnhub hits, which tells it apart from the other providers. */
const FINNHUB_ENDPOINT = '/api/v1/quote';

const BASE = { key: 'k', symbol: 'AAPL' };

describe('fetchQuote dispatcher', () => {
  /** An unknown provider must fall back to finnhub, never leave the quote unfetched. */
  test('falls back to finnhub for an unknown provider', () => {
    const calls: string[] = [];

    stock.fetchQuote({ ...BASE, provider: 'definitely-not-a-provider' }, replying('{}', calls), () => {});

    expect(calls[0]).toContain(FINNHUB_ENDPOINT);
  });
});
