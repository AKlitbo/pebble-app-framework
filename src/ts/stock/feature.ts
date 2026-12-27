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
import { createDedupedSender } from '../pkjs/send-queue';
import { warnBuiltWithout } from '../pkjs/feature';
import type { Feature } from '../pkjs/feature';
import { stockPlugins } from '../plugin-sources/index';

/**
 * Starts the stock feature for a face.
 *
 * @param context What the app shares: the face's message keys and the send queue.
 * @return The hooks the app calls on ready, on a watch message, on each refresh tick, and around the
 *   settings page, or none for a face built without `PLUGIN_STOCKS`.
 */
const stocks: Feature = (context) => {
  const { messageKeys, queueSend } = context;

  if (!stockPlugins) {
    warnBuiltWithout('Stocks', 'stocks', 'PLUGIN_STOCKS', 'reads no stocks');
    return {};
  }

  // the strip the watch holds, so an update that moved nothing the watch shows wakes nothing
  const sender = createDedupedSender(queueSend, 'Stocks');

  return stockPlugins.driver(context, {
    send: (quotes) => {
      const bytes = wire.packStockStrip(quotes);

      if (bytes) {
        sender.push({ [messageKeys.STOCK_STRIP]: bytes });
      }
    },
    forget: () => sender.forget(),
  });
};

export default stocks;
