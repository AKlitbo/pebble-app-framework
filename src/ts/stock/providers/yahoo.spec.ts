/**
 * Deterministic specs for the Yahoo provider.
 *
 * Yahoo needs no key and returns no change field, so the parts worth pinning are
 * the keyless request, the change worked out from the previous close, and the
 * result-null error body an unknown symbol comes back with.
 */

import { describe, test, expect } from 'vitest';
import yahoo from './yahoo';
import { fetchRequest } from '../../testing/fetch-request';
import { replying } from '../../testing/routing';
import type { RequestFn, StockOpts, StockQuote } from '../util';

/** Runs the provider synchronously and returns the result object. */
function run(opts: StockOpts, request: RequestFn): StockQuote {
  let result!: StockQuote;

  yahoo.fetch(opts, request, (received) => { result = received; });
  return result;
}

const BASE = { symbol: 'AAPL' };
const QUOTE_OK = JSON.stringify({
  chart: {
    result: [
      {
        meta: {
          symbol: 'AAPL',
          currency: 'USD',
          regularMarketPrice: 261.74,
          chartPreviousClose: 260.50,
          regularMarketTime: 1719849600,
        },
      },
    ],
    error: null,
  },
});

describe('yahoo provider', () => {
  describe('guard clauses', () => {
    /** With no symbol there is nothing to look up, and this is the only guard since no key is needed. */
    test('reports No Symbol when the symbol is blank', () => {
      const calls: string[] = [];

      const result = run({ symbol: '' }, replying({}, calls));

      expect(result.status).toBe('NO SYMBOL');
      expect(calls).toHaveLength(0);
    });

    /** A missing key must not stop Yahoo, since the feed is keyless. */
    test('fetches even without a key', () => {
      const calls: string[] = [];

      run({ symbol: 'AAPL' }, replying({ body: QUOTE_OK }, calls));

      expect(calls).toHaveLength(1);
    });
  });

  describe('request', () => {
    /** The chart call must carry the symbol, or it reads the wrong ticker. */
    test('queries the chart endpoint with the symbol', () => {
      const calls: string[] = [];

      run(BASE, replying({ body: QUOTE_OK }, calls));

      expect(calls[0]).toContain('/v8/finance/chart/AAPL');
    });
  });

  describe('successful reads', () => {
    /** The price must come from the documented regularMarketPrice field. */
    test('parses the price from the meta block', () => {
      const result = run(BASE, replying({ body: QUOTE_OK }, []));

      expect(result.ok).toBe(true);
      expect(result.price).toBe(261.74);
    });

    /** Yahoo ships no change field, so it must be worked out from the previous close. */
    test('works out the change and percent from the previous close', () => {
      const result = run(BASE, replying({ body: QUOTE_OK }, []));

      expect(result.change).toBeCloseTo(1.24, 5);
      expect(result.changePercent).toBeCloseTo(0.47601, 4);
    });

    /** The market time is the as-of label, read as the New York trading day. */
    test('carries the market time as the as-of date', () => {
      const result = run(BASE, replying({ body: QUOTE_OK }, []));

      expect(result.asOf).toBe('2024-07-01');
    });

    /** A stock plugin serves the name and currency beside the price, the way Pebble's own Stocks plugin reads them from Yahoo. */
    test('reads the currency and quote time from the meta block', () => {
      const result = run(BASE, replying({ body: QUOTE_OK }, []));

      expect(result.currency).toBe('USD');
      expect(result.asOfEpoch).toBe(1719849600);
    });

    /** Yahoo's short name is the one a face has room for, and its long name stands in when the short one is missing. */
    test('takes the short name, or the long name when there is no short one', () => {
      const withShort = JSON.stringify({ chart: { result: [{ meta: { symbol: 'AAPL', regularMarketPrice: 1, shortName: 'Apple Inc.', longName: 'Apple Incorporated' } }], error: null } });
      const withLong = JSON.stringify({ chart: { result: [{ meta: { symbol: 'AAPL', regularMarketPrice: 1, longName: 'Apple Incorporated' } }], error: null } });

      const result = [run(BASE, replying({ body: withShort }, [])).name, run(BASE, replying({ body: withLong }, [])).name];

      expect(result).toEqual(['Apple Inc.', 'Apple Incorporated']);
    });
  });

  describe('errors', () => {
    /** An unknown symbol comes back with result null and an error block, and must read as No Symbol. */
    test('maps a result-null error body to No Symbol', () => {
      const body = JSON.stringify({ chart: { result: null, error: { code: 'Not Found', description: 'No data found' } } });

      const result = run(BASE, replying({ body }, []));

      expect(result.status).toBe('NO SYMBOL');
    });

    /** A 429 with a non-JSON body must still read as Rate Limit, not a generic Net Error. */
    test('maps a bodyless 429 to Rate Limit', () => {
      const result = run(BASE, replying({ err: 'http 429', body: 'Too Many Requests' }, []));

      expect(result.status).toBe('RATE LIMIT');
    });

    /** A non-JSON body with no status must not crash and must report Net Error. */
    test('maps a non-JSON body to Net Error', () => {
      const result = run(BASE, replying({ err: 'http 500', body: '<html>500</html>' }, []));

      expect(result.status).toBe('NET ERROR');
    });
  });

  /**
   * Runs against the real Yahoo endpoint instead of a stub, so it catches Yahoo changing its
   * response shape or adding an auth requirement in a way the deterministic specs above cannot
   * see. Opt in with RUN_LIVE_STOCK=1. No key is needed, so this only guards on the flag.
   */
  describe.skipIf(process.env.RUN_LIVE_STOCK !== '1')('live', () => {
    const live = (opts: StockOpts) => new Promise<StockQuote>((resolve) => yahoo.fetch(opts, fetchRequest, resolve));

    /** The real quote path must still parse into a usable reading. */
    test('returns a usable quote for a known symbol', async () => {
      const result = await live({ symbol: 'AAPL' });

      expect(result.ok).toBe(true);
      expect(typeof result.price).toBe('number');
      expect(result.price).toBeGreaterThan(0);
    });
  });
});

describe('yahoo trading hours', () => {
  /** The session Yahoo sends beside a quote, for a ticker on an exchange. */
  function quoteWith(meta: Record<string, unknown>): string {
    return JSON.stringify({ chart: { result: [{ meta: { symbol: 'AAPL', regularMarketPrice: 261.74, chartPreviousClose: 260.5, ...meta } }], error: null } });
  }

  /** A New York ticker's session, as Yahoo sent it for AAPL, reads 09:30 to 16:00 on New York's clock. */
  test('reads the regular session onto the market\'s own clock', () => {
    const body = quoteWith({ exchangeTimezoneName: 'America/New_York', instrumentType: 'EQUITY', currentTradingPeriod: { regular: { start: 1796999400, end: 1797022800, gmtoffset: -18000 } } });

    const result = run(BASE, replying({ body }, []));

    expect(result.hours).toEqual({ zone: 'America/New_York', open: 570, close: 960 });
  });

  /** Crypto trades all week, so its quote has to say so rather than carry a session that shuts at the weekend. */
  test('marks crypto as always open', () => {
    const body = quoteWith({ exchangeTimezoneName: 'UTC', instrumentType: 'CRYPTOCURRENCY', currentTradingPeriod: { regular: { start: 1796947200, end: 1797033540, gmtoffset: 0 } } });

    const result = run(BASE, replying({ body }, []));

    expect(result.hours).toEqual({ zone: 'UTC', open: 0, close: 1440, always: true });
  });

  /** A quote with no session leaves the market to New York's hours rather than a made up one. */
  test('leaves the hours off when Yahoo sends no session', () => {
    const body = quoteWith({ exchangeTimezoneName: 'America/New_York' });

    const result = run(BASE, replying({ body }, []));

    expect(result.hours).toBeUndefined();
  });

  /** A session that runs past midnight on its own clock cannot be read as one day's open and close. */
  test('leaves the hours off for a session that wraps past midnight', () => {
    const body = quoteWith({ exchangeTimezoneName: 'Asia/Tokyo', instrumentType: 'EQUITY', currentTradingPeriod: { regular: { start: 1796947200 + 20 * 3600, end: 1796947200 + 28 * 3600, gmtoffset: 0 } } });

    const result = run(BASE, replying({ body }, []));

    expect(result.hours).toBeUndefined();
  });
});
