/**
 * A paste of plugin panels someone exported, read into the face's library. The panels go in unplaced, and
 * the face's change puts the library it hands back in as one undo step.
 */

import { BACKUP_FORMAT } from '../backup/backup';
import { joinNames } from '../words';
import { IMPORT_BYTES_MAX, importPanels } from '../../../../ts/readings/plugin-panels';
import type { PanelDef } from '../../../../ts/readings/plugin-panels';
import { byteLength } from '../../../../ts/pkjs/wire';
import { newPanelId } from './model';
import type { LibraryPanel } from './plugin-view';
import { withControls } from './ports';
import type { PluginFace, PluginPorts } from './ports';

/** What a settings backup pasted where panels go is told, naming where it does go. */
export const BACKUP_NOT_PANELS = 'This is a settings backup, not plugin panels. Import it with Import Settings on the Settings page.';

/** One panel the import turned away, and why. */
interface Refused {
  name: string;
  reason: string;
}

/** The ports the import reads: the sizes the face takes and the look controls it turns off. */
type ImportPorts = Pick<PluginPorts<PluginFace, unknown, unknown, unknown>, 'sizes' | 'controls'>;

/**
 * A panels export without the panels at a size the face does not take, each refused with the sizes it does.
 * The framework's import knows every size a plugin panel can have, and a panel at one the face has no room for
 * would sit in the library with nowhere to go. Text that is not a panels export, or that runs past what an
 * import takes, comes back as it is, for the import to refuse.
 */
function withFaceSizes(ports: ImportPorts, faceName: string, text: string): { text: string; refused: Refused[]; backup: boolean } {
  let parsed: { format?: unknown; panels?: unknown };

  try {
    parsed = JSON.parse(text);
  } catch {
    return { text, refused: [], backup: false };
  }

  if (parsed && typeof parsed === 'object' && parsed.format === BACKUP_FORMAT) {
    return { text, refused: [], backup: true };
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.panels) || byteLength(text) > IMPORT_BYTES_MAX) {
    return { text, refused: [], backup: false };
  }

  const reason = faceName + ' takes ' + joinNames(ports.sizes.map((size) => size.label)) + ' only.';
  const refused: Refused[] = [];
  const panels = (parsed.panels as unknown[]).filter((entry, index) => {
    const raw = (entry && typeof entry === 'object' ? entry : {}) as Partial<PanelDef>;

    if (ports.sizes.some((size) => size.key === raw.size)) {
      return true;
    }

    refused.push({ name: typeof raw.name === 'string' && raw.name !== '' ? raw.name : 'Panel ' + (index + 1), reason });
    return false;
  });

  return { text: refused.length > 0 ? JSON.stringify({ ...parsed, panels }) : text, refused, backup: false };
}

/**
 * What a panel import does with pasted text: the library with the panels it took, and the line saying how many
 * it took and why it refused any. One that took none leads with that, so a full refusal never reads as a count
 * of nothing taken. A panel at a size the face does not take is refused with the sizes it does, a settings
 * backup is pointed to the Settings page, and each panel taken comes in with the look controls the face turns
 * off at their defaults.
 *
 * @param ports The face's answers, for its sizes and its look controls.
 * @param faceName The face's name, for the line a panel at a size it does not take gets.
 * @param library The library as it stands.
 * @param text What the wearer pasted.
 * @return The library with the panels taken, or null when it took none, and the line to show.
 */
export function readPanelImport(ports: ImportPorts, faceName: string, library: readonly LibraryPanel[], text: string): { library: LibraryPanel[] | null; words: string } {
  const sized = withFaceSizes(ports, faceName, text.trim());

  if (sized.backup) {
    return { library: null, words: BACKUP_NOT_PANELS };
  }

  let held: PanelDef[] = library.slice();
  const result = importPanels(sized.text, library, () => {
    const id = newPanelId(held);

    held = held.concat([{ id } as PanelDef]);
    return id;
  });

  if (result.error) {
    return { library: null, words: result.error };
  }

  const refused = [...sized.refused, ...result.refused].map((each) => each.name + ': ' + each.reason).join(' ');
  const taken = result.taken.length === 0 ? 'Took no panels.' : result.taken.length === 1 ? 'Took 1 panel.' : 'Took ' + result.taken.length + ' panels.';
  // the import adds the panels it takes after the library's own
  const brought = (result.library as LibraryPanel[]).map((panel, index) => (index >= library.length ? withControls(panel, ports.controls) : panel));

  return { library: result.taken.length > 0 ? brought : null, words: (taken + ' ' + refused).trim() };
}
