import app from '../../../../../../ts/pkjs/app';
import music from '../../../../../../ts/music/feature';
import phone from '../../../../../../ts/phone/feature';
import settingsConfig from './config';

app.startPebbleApp({
  settingsConfig,
  features: [music, phone],
});
