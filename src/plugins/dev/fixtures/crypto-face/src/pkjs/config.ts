/**
 * The settings page of the page check's crypto fixture.
 *
 * Its Crypto section ends on a line marked for the crypto notes, so they land under it rather than at
 * the foot of the page.
 */
import { heading } from '../../../../../../ts/pkjs/config-rows';
import type { ClayConfigItem } from '../../../../../../ts/clay/types';

const settingsConfig: ClayConfigItem[] = [
  heading('Page Check Crypto'),
  {
    type: 'section',
    items: [
      heading('Crypto'),
      {
        type: 'text',
        defaultValue: 'Add a Crypto panel to your layout to see your crypto pairs.',
        pluginSourceRows: 'crypto',
      },
    ],
  },
  {
    type: 'submit',
    defaultValue: 'Save',
  },
];

export default settingsConfig;
