/**
 * Crypto pairs, as a feature a face opts into.
 *
 * It reads the pairs from a Pebble app plugin serving `finance/crypto`, such as Stocks + Crypto, and
 * sends them to the watch as `CRYPTO_STRIP`, the stock strip's layout with each quote's decimal places
 * in it. The watch asks with `CRYPTO_REQUEST`, 1 while it shows crypto and 0 once it stops, and the
 * phone subscribes only in between. A face turns it on with `PLUGIN_CRYPTO` in its appinfo's defines
 * and lists the feature in startPebbleApp. Crypto has no provider of its own, so the feature carries no
 * provider code. All of the plugin code lives behind plugin-sources/index, so a face built without the
 * define reads null there and carries none of it. Listed without the define, the feature logs why and
 * does nothing.
 */
import wire from '../pkjs/wire';
import { stripFeature } from '../pkjs/strip-feature';
import { cryptoPlugins } from '../plugin-sources/index';

/** The crypto feature, or one that does nothing for a face built without `PLUGIN_CRYPTO`. */
const crypto = stripFeature({
  plugins: () => cryptoPlugins,
  label: 'Crypto',
  name: 'crypto',
  define: 'PLUGIN_CRYPTO',
  without: 'reads no crypto',
  key: 'CRYPTO_STRIP',
  pack: (quotes) => wire.packStockStrip(quotes, true),
});

export default crypto;
