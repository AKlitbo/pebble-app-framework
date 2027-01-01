/**
 * Everything the wearer edits, as one plain value: the settings by key, and the face's own part.
 *
 * The store keeps one Doc and swaps it for a new one on every change, so undo and redo are a list of
 * earlier Docs. A settings row's change is the shell's, and every other change goes to the face's model.
 * Both push the same Doc, so Undo steps back through a switched toggle and a placed panel alike.
 */

import type { SlotAssignment } from '../../../../ts/readings/plugin-panels';
import type { FaceModel, SettingValue, Settings, Written } from '../app.models';

export interface Doc<F> {
  settings: Settings;
  /** The face's own part, which only its model reads and changes. */
  face: F;
}

/** A change a settings row makes. */
export type ShellChange =
  | { type: 'setting'; key: string; value: SettingValue }
  | { type: 'reset'; values: Settings; note: string };

/**
 * Whether a change is one of the shell's own, which the shell makes itself rather than handing to the face.
 *
 * @param change The change.
 * @return True for a settings row's change.
 */
export function isShellChange(change: { type: string }): change is ShellChange {
  return change.type === 'setting' || change.type === 'reset';
}

/**
 * Makes a settings row's change.
 *
 * @param doc The Doc as it stands.
 * @param change The change.
 * @return The new Doc, or the same one for a reset that changes nothing, with the toast's line.
 */
export function applySetting<F>(doc: Doc<F>, change: ShellChange): { doc: Doc<F>; note?: string } {
  if (change.type === 'setting') {
    return { doc: { ...doc, settings: { ...doc.settings, [change.key]: change.value } } };
  }

  // a reset with every value already at its default makes no undo step
  const same = Object.keys(change.values).every((key) => String(doc.settings[key]) === String(change.values[key]));

  return same ? { doc } : { doc: { ...doc, settings: { ...doc.settings, ...change.values } }, note: change.note };
}

/**
 * Every setting the Doc stands for: the settings rows, with the face's own values laid over them. Only keys
 * the Doc holds go out, and the phone lays them over what it keeps, so a key the page has no row for stays
 * as it was.
 *
 * @param model The face's model.
 * @param doc The Doc.
 * @param handout What the last save the phone took handed out, or null to start from the face's own numbers.
 * @return The values by key, and whether the face's part was left out.
 */
export function writeDoc<F>(model: Pick<FaceModel<F, never>, 'write'>, doc: Doc<F>, handout: SlotAssignment | null = null): Written {
  const written = model.write(doc.face, doc.settings, handout);

  return { ...written, values: { ...doc.settings, ...written.values } };
}
