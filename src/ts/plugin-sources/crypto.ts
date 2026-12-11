/**
 * Crypto pairs from a Pebble app plugin, as the quotes the crypto strip shows.
 *
 * Stocks + Crypto serves one instance per pair under `finance/crypto`, with the same properties its
 * stock instances carry, so quotes.ts reads them as it reads a stock update. Only a plugin serves
 * crypto, so the kind runs on the reading driver, which subscribes only while the watch shows it. The
 * phone sends each quote with the decimal places its price needs, so a coin worth a fraction of a cent
 * reads as more than 0.00.
 *
 * The page hook's wording lives here too, so a face built without `PLUGIN_CRYPTO` carries none of it.
 */

import stockUtil from '../stock/util';
import type { StockQuote } from '../stock/util';
import wire from '../pkjs/wire';
import type { PluginSourceTexts } from './page';
import { STOCK_PROPERTIES, stockErrorStatus, stocksFromUpdate } from './quotes';
import { createReadingDriver } from './reading-driver';
import { STOCK_STANDARD } from './standard';
import { NO_PLUGIN } from './subscription';
import type { CryptoPlugins } from './types';

/**
 * The strip a subscription error leaves, one status quote for a code with words of its own.
 *
 * @param code The error code.
 * @return The strip, or undefined for a code with no words, which leaves the driver's own reading.
 */
export function cryptoErrorStrip(code: string): StockQuote[] | undefined {
  const status = stockErrorStatus(code);

  return status === undefined ? undefined : [stockUtil.status(status)];
}

/** The crypto page hook's notes. */
export const CRYPTO_TEXTS: PluginSourceTexts = {
  notStandard: (pluginName) => `${pluginName} sends crypto quotes this face cannot read. Pick another crypto plugin under Preferred Sources in the Pebble app.`,
  permissionDenied: 'The Pebble app is not letting this face read its crypto plugin. Allow it for this face in the Pebble app.',
  empty: 'Your crypto plugin sent no quotes last time. The phone may have been offline, or the plugin may have no pairs set up in its own settings in the Pebble app.',
  source: `Your watch shows the first ${wire.STOCK_SLOTS_MAX} crypto pairs your plugin sends, the ones set up in that plugin's own settings in the Pebble app.`,
  noPlugin: 'This face needs a crypto plugin, and the Pebble app has none built in. Get one from the Pebble app store, such as those listed under {panel}, then pick it under Preferred Sources in the Pebble app.',
};

/**
 * Everything the crypto feature reads the plugin with, which plugin-sources/index hands it on a face
 * built with `PLUGIN_CRYPTO`.
 */
export const cryptoPlugins: CryptoPlugins = {
  driver: createReadingDriver<StockQuote[]>({
    category: 'finance',
    item: 'crypto',
    rowKind: 'crypto',
    properties: STOCK_PROPERTIES,
    requestKey: 'CRYPTO_REQUEST',
    fromUpdate: stocksFromUpdate,
    // no empty reading, so an ask before the first update sends nothing. a count of zero would replace
    // the pairs the watch restored and save the blank strip over them, which an offline phone or a slow
    // plugin would do on every launch
    noPlugin: cryptoErrorStrip(NO_PLUGIN),
    errorReading: cryptoErrorStrip,
    standard: STOCK_STANDARD,
    texts: CRYPTO_TEXTS,
  }),
};

export default { cryptoErrorStrip, CRYPTO_TEXTS };
