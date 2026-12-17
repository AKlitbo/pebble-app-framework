/**
 * The stock providers the phone can fetch from, by the name the Data Source select saves.
 *
 * The phone build writes its own copy of this file for a face whose appinfo lists its stock providers,
 * the way it does for the weather's. ts/weather/providers/index.ts covers how, and why the table is
 * the only way to a provider.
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

/** Each provider by its name. Empty on a face that takes its stocks from a plugin alone, which never fetches. */
export const providers: Record<string, StockProvider> = { finnhub, alphavantage, yahoo, twelvedata };
