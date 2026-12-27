/**
 * The page check fixture for a face that lets the wearer build Plugin panels, which read any field of
 * any installed plugin or follow one of the Pebble app's complications.
 */
import app from '../../../../../../ts/pkjs/app';
import readings from '../../../../../../ts/readings/feature';
import settingsConfig from './config';

app.startPebbleApp({
  settingsConfig,
  features: [readings.with({ pluginPanels: true })],
});
