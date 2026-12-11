/**
 * Yahoo Finance stock quote provider (no API key).
 *
 * Uses the unofficial v8 chart endpoint, which is keyless and covers US and
 * international markets, ETFs, indices, and crypto. It has no change field, so
 * the change is worked out from the previous close. One call per symbol. Each quote carries its
 * market's regular session, read from the session Yahoo sends beside the price.
 */

import util from '../util';
import type { RequestFn, DoneFn, StockOpts } from '../util';

const YAHOO_CHART_API = 'https://query1.finance.yahoo.com/v8/finance/chart';

interface YahooMeta {
  regularMarketPrice?: number;
  chartPreviousClose?: number;
  symbol?: string;
  regularMarketTime?: number;
  shortName?: string;
  longName?: string;
  currency?: string;
  exchangeTimezoneName?: string;
  instrumentType?: string;
  currentTradingPeriod?: { regular?: { start?: number; end?: number; gmtoffset?: number } };
}

interface YahooChartInner {
  error?: unknown;
  result?: Array<{ meta?: YahooMeta }>;
}

/** The subset of a Yahoo v8 chart response this provider reads. */
interface YahooResponse {
  chart?: YahooChartInner;
}

/** The minutes past midnight a moment falls on, on a clock this many seconds ahead of UTC. */
function minuteOfDay(epochSeconds: number, offsetSeconds: number): number {
  const day = 24 * 60 * 60;

  return Math.floor((((epochSeconds + offsetSeconds) % day) + day) % day / 60);
}

/**
 * The regular session of the ticker's market, from the session Yahoo sends with the quote. Crypto
 * trades all day every day. A session ending at midnight reads as closing at 1440 rather than 0.
 */
function hoursOf(meta: YahooMeta): unknown {
  const zone = meta.exchangeTimezoneName;

  if (meta.instrumentType === 'CRYPTOCURRENCY') {
    return { zone: zone || 'UTC', always: true };
  }

  const regular = meta.currentTradingPeriod && meta.currentTradingPeriod.regular;

  if (!zone || !regular || !Number.isFinite(regular.start) || !Number.isFinite(regular.end) || !Number.isFinite(regular.gmtoffset)) {
    return undefined;
  }

  const start = regular.start as number;
  const end = regular.end as number;
  const offset = regular.gmtoffset as number;
  const open = minuteOfDay(start, offset);
  const close = open + Math.round((end - start) / 60);

  // a session longer than a day, or one that wraps past midnight, is not a regular session this can judge
  return close > open && close <= 1440 ? { zone, open, close } : undefined;
}

/**
 * Fetches a quote from Yahoo for the supplied symbol. The key is ignored, Yahoo needs none.
 *
 * @param opts The lookup options. Any key is ignored.
 * @param request The HTTP GET function to use.
 * @param done Called once with the finished quote result.
 */
function fetch(opts: StockOpts, request: RequestFn, done: DoneFn): void {
  const start = util.begin(opts, false);

  if (start.error) {
    return done(start.error);
  }

  const symbol = start.symbol;
  const url = `${YAHOO_CHART_API}/${encodeURIComponent(symbol)}?range=1d&interval=1d`;

  util.requestJson<YahooResponse>(url, request, done, (err, json) => {
    // Yahoo puts rate faults in the HTTP status with a non-JSON body so a null
    // json plus an error is all there is to branch on
    if (!json) {
      return done(util.bodyless(err));
    }

    // an unknown or delisted symbol comes back with result null and an error block
    const chart: YahooChartInner = json.chart || {};

    if (chart.error || !chart.result || !chart.result[0]) {
      return done(util.status('No Symbol'));
    }

    const meta: YahooMeta = chart.result[0].meta || {};
    const price = Number(meta.regularMarketPrice);
    const prevClose = Number(meta.chartPreviousClose);

    // Yahoo has no change field so work it out from the previous close
    const derived = util.deriveChange(price, prevClose);

    // the name falls back from the short one to the long one, as Pebble's own Stocks plugin reads it
    const details = { name: meta.shortName || meta.longName, currency: meta.currency, asOfEpoch: meta.regularMarketTime, hours: hoursOf(meta) };

    done(util.ok(meta.symbol || symbol, price, derived.change, derived.changePercent, util.isoDateFromUnix(meta.regularMarketTime), details));
  });
}

export default { fetch };
