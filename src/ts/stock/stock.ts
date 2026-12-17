/**
 * Stock quote dispatcher.
 *
 * Routes a request to the configured provider module. Each provider returns its
 * result through `done` as {symbol, price, change, changePercent, asOf, ok}.
 */

import { providers } from './providers/index';
import { pickProvider, STOCK_FALLBACK } from '../pkjs/providers';
import type { RequestFn, DoneFn, StockOpts } from './util';

/** The data sources a settings page can offer, which are the ones fetchQuote has a provider for. */
export const STOCK_PROVIDERS = Object.keys(providers);

/**
 * Looks up a quote for one symbol using the configured provider.
 *
 * @param opts The lookup options, including which provider to use.
 * @param request The HTTP GET function to use.
 * @param done Called once with the finished quote result.
 */
function fetchQuote(opts: StockOpts, request: RequestFn, done: DoneFn): void {
  pickProvider(providers, opts.provider, STOCK_FALLBACK, 'stock').fetch(opts, request, done);
}

export default { fetchQuote };
