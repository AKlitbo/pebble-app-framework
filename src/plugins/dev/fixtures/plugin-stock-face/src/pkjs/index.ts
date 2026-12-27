/**
 * The page check fixture for a face that shows stock quotes, which only a Pebble app plugin serves.
 *
 * Stocks have no choice to make, so the page has no select for them. Its own Stock Preferences
 * section ends on a line marked for the stock notes, so those land under it.
 */
import app from '../../../../../../ts/pkjs/app';
import stocks from '../../../../../../ts/stock/feature';
import settingsConfig from './config';

app.startPebbleApp({
  settingsConfig,
  features: [stocks],
});
