/**
 * Pebble app plugin stock quotes, for the stock feature's plugin mode.
 *
 * A stock plugin serves one instance per ticker under `finance/stock`. quotes.ts reads an update into
 * the quotes the strip shows, and this file holds the stock page hook's wording and the driver
 * plugin-sources/index hands the feature.
 */

import wire from '../pkjs/wire';
import { STOCK_PROPERTIES, stockErrorStatus, stocksFromUpdate } from './quotes';
import type { PluginSourceTexts } from './page';
import { createStockDriver } from './stock-driver';
import type { StockPlugins } from './types';

export { STOCK_PROPERTIES, stockErrorStatus, stocksFromUpdate } from './quotes';

/**
 * The stock page hook's rows, which show only while the plugin is picked. On a face whose providers
 * list is the plugin alone they always show, and the one for no plugin joins them.
 *
 * The Pebble app has no stock plugin of its own, so a phone listing plugins and nothing serving the
 * quotes is missing one rather than disabled, and the rows for it say where to get one. A phone
 * listing no plugins still gets the line saying how to enable them, from the page and the panel.
 */
export const STOCK_TEXTS: PluginSourceTexts = {
  notStandard: (pluginName) => `${pluginName} sends quotes this face cannot read. Pick another stock plugin under Preferred Sources in the Pebble app, or another data source here.`,
  notStandardNoSelect: (pluginName) => `${pluginName} sends quotes this face cannot read. Pick another stock plugin under Preferred Sources in the Pebble app.`,
  permissionDenied: 'The Pebble app is not letting this face read its stock plugin. Allow it for this face in the Pebble app.',
  empty: 'Your stock plugin sent no quotes last time. The phone may have been offline, or the plugin may have no tickers set up in its own settings in the Pebble app.',
  source: `Your watch shows the first ${wire.STOCK_SLOTS_MAX} tickers your stock plugin sends, the ones set up in that plugin's own settings in the Pebble app.`,
  noPlugin: 'This face needs a stock plugin, and the Pebble app has none built in. Get one from the Pebble app store, such as those listed under {panel}, then pick it under Preferred Sources in the Pebble app.',
  notInstalledLabel: 'Pebble App: Preferred Source (No Stock Plugin)',
};

/**
 * Everything the stock feature reads plugin quotes with, which plugin-sources/index hands it on a face
 * built with `PLUGIN_STOCKS`. The stock plugins serve one instance per ticker under `finance/stock`.
 */
export const stockPlugins: StockPlugins = {
  driver: createStockDriver({ fromUpdate: stocksFromUpdate, properties: STOCK_PROPERTIES, errorStatus: stockErrorStatus, texts: STOCK_TEXTS }),
};

export default { stocksFromUpdate, stockErrorStatus, STOCK_PROPERTIES, STOCK_TEXTS };
