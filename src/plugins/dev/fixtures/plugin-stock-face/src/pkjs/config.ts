/**
 * The settings page of the page check's stock fixture.
 *
 * Its Stock Preferences section ends on a line marked for the stock notes, so they land under it
 * rather than at the foot of the page.
 */
import { heading } from '../../../../../../ts/pkjs/config-rows';
import type { ClayConfigItem } from '../../../../../../ts/clay/types';

const settingsConfig: ClayConfigItem[] = [
  heading('Page Check Plugin Stocks'),
  {
    type: 'section',
    items: [
      heading('Stock Preferences'),
      {
        type: 'text',
        defaultValue: 'Add a Stock panel to your layout to see your quotes.',
        pluginSourceRows: 'stocks',
      },
    ],
  },
  {
    type: 'submit',
    defaultValue: 'Save',
  },
];

export default settingsConfig;
