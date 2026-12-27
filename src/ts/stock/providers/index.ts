/**
 * The stock providers a plugin app can fetch from, by the name its provider setting saves.
 *
 * A face takes its quotes from a Pebble app plugin and never fetches, so its phone bundle carries none
 * of these. The table is the only way to a provider, as ts/weather/providers/index.ts covers.
 */

import finnhub from './finnhub';
import alphavantage from './alphavantage';
import yahoo from './yahoo';
import twelvedata from './twelvedata';
import type { RequestFn, DoneFn, StockOpts } from '../util';

/** A provider module: the one fetch entry the dispatcher calls. */
export interface StockProvider {
  fetch: (opts: StockOpts, request: RequestFn, done: DoneFn) => void;
}

/** Each provider by its name. */
export const providers: Record<string, StockProvider> = { finnhub, alphavantage, yahoo, twelvedata };
