/** A plugin panel's colour picker, whose example is the face's own drawing of the panel. */

import type { PanelColours, PanelDef } from '../../../../../ts/readings/plugin-panels';
import { ColourPicker } from '../../colour/colour-picker/colour-picker.component.tsx';
import { usePlugins } from '../ports';
import { PANEL_CHANNELS, panelColoursOf, panelPickerValues } from './panel-colours.ts';

interface Props {
  title: string;
  /** The panel as it stands, a library panel or the plugin editor's draft. */
  panel: PanelDef;
  first?: keyof PanelColours;
  /** The size the example draws at. */
  shown: { width: number; height: number };
  onApply: (colours: PanelColours) => void;
  onClose: () => void;
}

/**
 * A plugin panel's colour picker, its example the panel as the watch draws it, with Theme for a channel on
 * the theme.
 *
 * @param props The panel, the channel to open on, the example's size, and what Apply and closing do.
 * @return The picker sheet.
 */
export function PanelColourPicker({ title, panel, first = 'accent', shown, onApply, onClose }: Props) {
  const { ports } = usePlugins();

  return (
    <ColourPicker title={title} channels={PANEL_CHANNELS} values={panelPickerValues(panel.colours)} first={first} unsetLabel="Theme" example={(staged) => <ports.Preview panel={{ ...panel, colours: panelColoursOf(staged) }} width={shown.width} height={shown.height} />} onApply={(values) => onApply(panelColoursOf(values))} onClose={onClose} />
  );
}
