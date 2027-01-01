/**
 * The card a placed complication or plugin panel's sheet leads with: which complication it follows and what the
 * Pebble app has assigned there, with where to pick it, or for a plugin panel that its reading is set in the
 * plugin editor. Its button opens the plugin editor on the panel, in the face's word for a panel. Every face's
 * sheet says the same.
 */

import type { PanelCatalogue, PanelDef } from '../../../../../ts/readings/plugin-panels';
import type { Noun } from '../../library/role-library';
import { complicationIs } from '../plugin-view';
import { PANEL_NOUN } from '../ports';
import type { PanelControls } from '../ports';
import './follows-card.component.scss';

/** What the card is drawn from. */
interface Props {
  /** The placed panel, from the library. */
  panel: PanelDef;
  /** The phone's complications, for what one is assigned. */
  catalogue: PanelCatalogue;
  /** What the face calls a Plugin panel, such as `{ one: 'Readout', many: 'Readouts' }`. Left out, a Panel. */
  noun?: Noun;
  /** The plugin editor's look controls the face offers, as its ports give them, for what the editor sets. */
  controls?: PanelControls;
  /** Opens the plugin editor on the panel. Left out, the card has no button, for a face that puts it elsewhere. */
  onEdit?: () => void;
}

/**
 * The words on the button that opens the plugin editor on a placed panel, such as "Edit This Plugin Panel".
 *
 * @param panel The placed panel.
 * @param noun What the face calls a Plugin panel.
 * @return The words.
 */
export function editWords(panel: PanelDef, noun: Noun = PANEL_NOUN): string {
  return panel.complication !== undefined ? 'Edit Complication' : 'Edit This Plugin ' + noun.one;
}

/**
 * What the plugin editor sets on a plugin panel, which follows the look controls the face offers: a label for a
 * face whose header is only its text, nothing past the reading for a face with no header, and its header text
 * otherwise.
 */
function setInEditor(controls: PanelControls | undefined): string {
  const header = controls ? controls.header : undefined;

  if (header === false) {
    return 'Its reading is set in the plugin editor.';
  }

  return header === 'text' ? 'Its reading and label are set in the plugin editor.' : 'Its reading and header text are set in the plugin editor.';
}

/**
 * The card, for the top of a placed panel's sheet.
 *
 * @param props The panel, the phone's complications, the face's word for a panel, and the way into the editor.
 * @return The card.
 */
export function FollowsCard({ panel, catalogue, noun = PANEL_NOUN, controls, onEdit }: Props) {
  const complication = panel.complication;

  return (
    <div class="follows-card" data-part="card">
      {complication !== undefined ? (
        <>
          <p class="follows-card-line">
            Follows Complication {complication} · {complicationIs(catalogue, complication)}
          </p>
          <p class="follows-card-help">Pick what it shows in the Pebble app, under Settings, Plugins, Complications.</p>
        </>
      ) : (
        <p class="follows-card-line">
          A plugin {noun.one.toLowerCase()}. {setInEditor(controls)}
        </p>
      )}
      {onEdit && panel.id && (
        <button type="button" class="follows-card-edit" data-part="button-primary" onClick={onEdit}>
          {editWords(panel, noun)}
        </button>
      )}
    </div>
  );
}
