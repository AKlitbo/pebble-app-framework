/**
 * Pebble app plugin stock quotes, which the stock feature reads.
 *
 * A stock plugin serves one instance per ticker under `finance/stock`. quotes.ts reads an update into
 * the quotes the strip shows. Only a plugin serves stocks, so the kind runs on the reading driver,
 * which subscribes only while the watch shows it. This file holds the stock page hook's wording and the
 * driver plugin-sources/index hands the feature, so a face built without `PLUGIN_STOCKS` carries none
 * of it.
 */

import type { StockQuote } from '../stock/util';
import wire from '../pkjs/wire';
import { quoteErrorStrip, STOCK_PROPERTIES, stockErrorStatus, stocksFromUpdate } from './quotes';
import type { PluginSourceTexts } from './page';
import { createReadingDriver } from './reading-driver';
import { STOCK_STANDARD } from './standard';
import { NO_PLUGIN } from './subscription';
import type { StockPlugins } from './types';

export { STOCK_PROPERTIES, stockErrorStatus, stocksFromUpdate } from './quotes';

/**
 * The stock page hook's notes.
 *
 * The Pebble app has no stock plugin of its own, so a phone listing plugins and nothing serving the
 * quotes is missing one rather than disabled, and the note for it says where to get one. A phone
 * listing no plugins still gets the line saying how to enable them, from the panel.
 */
export const STOCK_TEXTS: PluginSourceTexts = {
  notStandard: (pluginName) => `${pluginName} sends quotes this face cannot read. Pick another stock plugin under Preferred Sources in the Pebble app.`,
  permissionDenied: 'The Pebble app is not letting this face read its stock plugin. Allow it for this face in the Pebble app.',
  empty: 'Your stock plugin sent no quotes last time. The phone may have been offline, or the plugin may have no tickers set up in its own settings in the Pebble app.',
  source: `Your watch shows the first ${wire.STOCK_SLOTS_MAX} tickers your stock plugin sends, the ones set up in that plugin's own settings in the Pebble app.`,
  noPlugin: 'This face needs a stock plugin, and the Pebble app has none built in. Get one from the Pebble app store, such as those listed under {panel}, then pick it under Preferred Sources in the Pebble app.',
};

/**
 * Everything the stock feature reads plugin quotes with, which plugin-sources/index hands it on a face
 * built with `PLUGIN_STOCKS`.
 */
export const stockPlugins: StockPlugins = {
  driver: createReadingDriver<StockQuote[]>({
    category: 'finance',
    item: 'stock',
    rowKind: 'stocks',
    properties: STOCK_PROPERTIES,
    requestKey: 'STOCK_REQUEST',
    fromUpdate: stocksFromUpdate,
    // no empty reading, so an ask before the first update sends nothing, and the watch keeps the
    // quotes it restored rather than a blank strip an offline phone or a slow plugin would send
    noPlugin: quoteErrorStrip(NO_PLUGIN),
    errorReading: quoteErrorStrip,
    // an offline phone answers with no tickers, and a passing error leaves the quotes the watch has
    holdsNothing: (quotes) => quotes.length === 0,
    keepsOverErrors: true,
    standard: STOCK_STANDARD,
    texts: STOCK_TEXTS,
  }),
};

export default { stocksFromUpdate, stockErrorStatus, STOCK_PROPERTIES, STOCK_TEXTS };
