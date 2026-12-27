/**
 * The settings page of the page check's readings fixture.
 *
 * Its Complications section ends on a line marked for the readings notes, so they land under it rather
 * than at the foot of the page.
 */
import { heading } from '../../../../../../ts/pkjs/config-rows';
import type { ClayConfigItem } from '../../../../../../ts/clay/types';

const settingsConfig: ClayConfigItem[] = [
  heading('Page Check Readings'),
  {
    type: 'section',
    items: [
      heading('Complications'),
      {
        type: 'text',
        defaultValue: 'Add a Plugin panel that follows a complication to your layout to see the readings you picked.',
        pluginSourceRows: 'readings',
      },
    ],
  },
  {
    type: 'submit',
    defaultValue: 'Save',
  },
];

export default settingsConfig;
