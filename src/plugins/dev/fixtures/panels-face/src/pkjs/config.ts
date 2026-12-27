/**
 * The settings page of the page check's Plugin panels fixture.
 *
 * It carries the hidden rows Plugin panels need and the readings notes' line. A real face puts its
 * layout builder beside them, which this fixture leaves out, since the builder belongs to the face.
 */
import { heading } from '../../../../../../ts/pkjs/config-rows';
import { pluginPanelRows } from '../../../../../../ts/readings/plugin-panels';
import type { ClayConfigItem } from '../../../../../../ts/clay/types';

const settingsConfig: ClayConfigItem[] = [
  heading('Page Check Panels'),
  {
    type: 'section',
    items: [
      heading('Plugins and Complications'),
      ...pluginPanelRows(),
      {
        type: 'text',
        defaultValue: 'Build Plugin panels in the layout builder.',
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
