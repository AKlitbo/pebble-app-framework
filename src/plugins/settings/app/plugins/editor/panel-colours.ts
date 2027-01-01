/** A plugin panel's colours as the colour picker takes them and gives them back. */

import type { PanelColours } from '../../../../../ts/readings/plugin-panels';
import { UNSET } from '../../colour/colour-picker/colour-picker.ts';

/** A plugin panel's five channels, named as the plugin editor names them. */
export const PANEL_CHANNELS: { key: keyof PanelColours; label: string }[] = [
  { key: 'accent', label: 'Accent' },
  { key: 'value', label: 'Value' },
  { key: 'icon', label: 'Icon' },
  { key: 'sub', label: 'Sub' },
  { key: 'background', label: 'Background' },
];

/**
 * A plugin panel's colours as the colour picker takes them, with a channel on the theme as UNSET.
 *
 * @param colours The library panel's colours.
 * @return Each channel's css hex in capitals, or UNSET for one that follows the theme.
 */
export function panelPickerValues(colours: PanelColours): Record<keyof PanelColours, string> {
  const css = (colour: string) => (colour === 'theme' ? UNSET : colour.toUpperCase());

  return { accent: css(colours.accent), value: css(colours.value), icon: css(colours.icon), sub: css(colours.sub), background: css(colours.background) };
}

/**
 * The colour picker's values turned back into a plugin panel's colours, the way the plugin editor keeps them.
 *
 * @param values Each channel's css hex, or UNSET for one on the theme.
 * @return The colours, each `theme` or a Pebble colour's hex.
 */
export function panelColoursOf(values: Record<keyof PanelColours, string>): PanelColours {
  const colour = (css: string) => (css === UNSET ? 'theme' : css);

  return { accent: colour(values.accent), value: colour(values.value), icon: colour(values.icon), sub: colour(values.sub), background: colour(values.background) };
}
