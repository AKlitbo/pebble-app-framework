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
import { createDedupedSender } from '../pkjs/send-queue';
import type { Feature } from '../pkjs/feature';
import { cryptoPlugins } from '../plugin-sources/index';

/**
 * Starts the crypto feature for a face.
 *
 * @param context What the app shares: the face's message keys and the send queue.
 * @return The hooks the app calls on ready, on a watch message, on each refresh tick, and around the
 *   settings page, or none for a face built without `PLUGIN_CRYPTO`.
 */
const crypto: Feature = (context) => {
  const { messageKeys, queueSend } = context;

  if (!cryptoPlugins) {
    console.warn('Crypto: this face lists the crypto feature but is built without PLUGIN_CRYPTO, so it reads no crypto. Add "PLUGIN_CRYPTO": 1 to the defines in its appinfo');
    return {};
  }

  // the strip the watch holds, so an update that moved nothing the watch shows wakes nothing
  const sender = createDedupedSender(queueSend, 'Crypto');

  return cryptoPlugins.driver(context, {
    send: (quotes) => {
      const bytes = wire.packStockStrip(quotes, true);

      if (bytes) {
        sender.push({ [messageKeys.CRYPTO_STRIP]: bytes });
      }
    },
    forget: () => sender.forget(),
  });
};

export default crypto;
