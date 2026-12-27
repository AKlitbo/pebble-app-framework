import app from '../../../../../../ts/pkjs/app';
import weather from '../../../../../../ts/weather/feature';
import calendar from '../../../../../../ts/calendar/feature';
import settingsConfig from './config';

app.startPebbleApp({
  settingsConfig,
  features: [weather, calendar],
});
