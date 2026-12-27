/**
 * The page check fixture for a face that shows crypto pairs, which only a Pebble app plugin serves.
 *
 * Crypto has no choice to make, so the page has no select for it. Its own Crypto section ends on a
 * line marked for the crypto notes, so those land under it. It suggests Stocks + Crypto for crypto, so
 * the page writes that plugin beside the kind's state.
 */
import app from '../../../../../../ts/pkjs/app';
import crypto from '../../../../../../ts/crypto/feature';
import settingsConfig from './config';

app.startPebbleApp({
  settingsConfig,
  features: [crypto],
  pluginTexts: { crypto: { suggested: 'stocks-crypto' } },
});
