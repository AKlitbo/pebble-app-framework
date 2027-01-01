/**
 * Stock quotes, as a feature a face opts into.
 *
 * It reads the quotes from a Pebble app plugin serving `finance/stock`, such as Stocks + Crypto, and
 * sends them to the watch as `STOCK_STRIP`. The watch asks with `STOCK_REQUEST`, 1 while it shows
 * stocks and 0 once it stops, and the phone subscribes only in between. A face turns it on with
 * `PLUGIN_STOCKS` in its appinfo's defines and lists the feature in startPebbleApp. The quotes come
 * only from a plugin, so the feature carries no provider code. All of the plugin code lives behind
 * plugin-sources/index, so a face built without the define reads null there and carries none of it.
 * Listed without the define, the feature logs why and does nothing.
 */
import wire from '../pkjs/wire';
import { stripFeature } from '../pkjs/strip-feature';
import { stockPlugins } from '../plugin-sources/index';

/** The stock feature, or one that does nothing for a face built without `PLUGIN_STOCKS`. */
const stocks = stripFeature({
  plugins: () => stockPlugins,
  label: 'Stocks',
  name: 'stocks',
  define: 'PLUGIN_STOCKS',
  without: 'reads no stocks',
  key: 'STOCK_STRIP',
  pack: (quotes) => wire.packStockStrip(quotes),
});

export default stocks;
