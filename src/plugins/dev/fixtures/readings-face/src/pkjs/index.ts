/**
 * The page check fixture for a face that shows the Pebble app's complication readings, which only the
 * Pebble app's own Preferences plugin serves.
 *
 * The picks are made in the Pebble app, so the page has no select for them, and no supported plugins
 * panel. Its own Complications section ends on a line marked for the readings notes, so those land
 * under it.
 */
import app from '../../../../../../ts/pkjs/app';
import readings from '../../../../../../ts/readings/feature';
import settingsConfig from './config';

app.startPebbleApp({
  settingsConfig,
  features: [readings],
});
