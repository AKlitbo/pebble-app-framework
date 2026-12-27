/**
 * A Clay component holding the catalogue the Plugin panel editor lists from: every installed plugin's
 * declarations, the phone's copy of what each last served, and what each complication shows now.
 *
 * It is a hidden input on Clay's `val` manipulator, like the plugin kinds, and shows nothing. Its row
 * has no message key, so Clay never saves it and it never reaches the watch. The readings driver's page
 * hook fills it as the page opens, so the list rides the page once rather than once in each row.
 */

import { PANEL_CATALOGUE_CLASS, PANEL_CATALOGUE_TYPE } from '../readings/plugin-panels';

export default {
  name: PANEL_CATALOGUE_TYPE,

  // the input is the manipulator target itself, so Clay's val sets the row's value on it
  template: `<input type="hidden" class="${PANEL_CATALOGUE_CLASS}" data-manipulator-target>`,

  manipulator: 'val',
};
