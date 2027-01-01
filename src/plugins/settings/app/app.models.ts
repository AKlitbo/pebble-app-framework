/**
 * What a face hands the settings shell: the model that reads, writes, and changes its own part of the Doc.
 *
 * The shell keeps the settings by key, the undo list, the toast, and the save. Everything a face edits
 * beyond its settings rows, such as a grid of panels or a list of setups, is the face's part, and the
 * shell only ever moves it through the model below.
 */

import type { PanelCatalogue, SlotAssignment } from '../../../ts/readings/plugin-panels';
import type { BackupModel } from './backup/backup';
import type { Host } from './host/host.models';
import type { Page } from './rows/page';
import type { Toast } from './store/shell';
import type { Settings } from './store/values';

export type { SettingValue, Settings } from './store/values';

/** What one change to the face's part did: the new part, and a line for the toast. */
export interface FaceOutcome<F> {
  /** The new part, or the same one when the change was refused or changed nothing. */
  face: F;
  /** The toast's line, or none. */
  note?: string;
  /** The id of what the change put on the watch, which the page can point at where it landed. */
  placed?: string;
}

/** What one save writes, or why it cannot. */
export interface Written {
  values: Settings;
  /** Why the face's part was left out of the save, or null when everything went in. */
  refused: string | null;
  /** How many of the watch's readings the placed Plugin panels take. */
  readings: number;
  /** Where this save put each reading, or null for a save that refused or a face without Plugin panels. */
  assignment: SlotAssignment | null;
}

/** What reading the face's part out of the saved values gives the page to open on. */
export interface FaceOpened<F, C> {
  face: F;
  /** The line the page opens with, such as what reading an older format left off. */
  toast?: Toast<C> | null;
  /** Where the last save the phone took put each reading, which the first save hands out from. */
  handout?: SlotAssignment;
}

/**
 * The face's part of the Doc, as plain functions over it, so specs run every change with no page.
 *
 * `C` is the face's own changes. The shell has its own for the settings rows, `setting` and `reset`, so a
 * face never names a change either of those.
 */
export interface FaceModel<F, C extends { type: string }> {
  /**
   * Reads the face's part out of the saved values, in whatever form the Clay page left them.
   *
   * @param values The settings the phone keeps, by key, some still wrapped as `{ value }`.
   * @param page The page as the phone folded it, for its defaults.
   * @param platform The watch the page opened from.
   * @param catalogue The phone's plugins, for a face with Plugin panels.
   * @return The part, and what the page opens with.
   */
  read(values: Record<string, unknown>, page: Page, platform: string, catalogue: PanelCatalogue | null): FaceOpened<F, C>;
  /**
   * Writes the face's part, in the forms the watch and an older page read. The shell lays these values over
   * the settings, so a key here wins over a settings row with the same key.
   *
   * @param face The part.
   * @param settings The settings as they stand.
   * @param handout What the last save the phone took handed out, or null to start from the part's own numbers.
   * @return The values by key, and whether anything was left out.
   */
  write(face: F, settings: Settings, handout: SlotAssignment | null): Written;
  /**
   * Makes one change.
   *
   * @param face The part as it stands.
   * @param change The change.
   * @param settings The settings as they stand.
   * @return The new part, or the same one for a change that was refused, with what it did.
   */
  apply(face: F, change: C, settings: Settings): FaceOutcome<F>;
  /**
   * Whether a change's line offers Undo. A change with no line never does.
   *
   * @param change The change.
   * @return True when its toast carries Undo.
   */
  offersUndo(change: C): boolean;
  /**
   * Whether a change that went in with a line takes a staying toast down, as a change that takes something
   * away does, so its own Undo stands in for the staying toast's button. Left out, a change gives way when its
   * line offers Undo.
   *
   * @param change The change.
   * @return True when its line replaces a staying toast.
   */
  givesWay?(change: C): boolean;
  /**
   * Whether a staying toast is still up after a step from one part to the next. A face whose staying toast
   * is about some part of it, such as colours a move left off, takes it down once that part changes. Left out,
   * a staying toast stays through every step.
   *
   * @param before The part before the step.
   * @param after The part after it.
   * @return True when the staying toast stays.
   */
  keepsToast?(before: F, after: F): boolean;
  /** The backup's groups past Settings, the keys that belong to this phone, and how a backup is read. */
  backup?: BackupModel<F>;
}

/**
 * A face's settings app as the plugin's dev page and site build start it, which the face's
 * `src/settings-app/app.ts` exports as `app`.
 */
export interface SettingsEntry {
  /** The face's name, for a page that could not open. */
  name: string;
  /** The face's uuid, which keeps each face's settings apart in a browser. */
  uuid: string;
  /**
   * Draws the app into an element through a host.
   *
   * @param host The browser host, or the phone's.
   * @param root Where the app goes.
   * @return Resolves once the app is on the page.
   */
  start(host: Host, root: HTMLElement): Promise<void>;
}

/** One font a skin loads, from a file the face serves with its page. */
export interface SkinFont {
  /** The family name the skin's stylesheet asks for, such as in `--sa-font-display`. */
  family: string;
  /**
   * The font file, a woff2, by the name `settingsPage.assets` serves it under, such as `fonts/display.woff2`.
   * The page fetches it the way it fetches a picture: as a file beside the page in a browser, and over the
   * settings page bridge on a phone.
   */
  asset: string;
  /** The weight the file draws, such as 400 or 700. Left out, it draws every weight. */
  weight?: number;
}

/**
 * What a face's skin hands the start beside its stylesheet. The stylesheet sets the `--sa-*` tokens and styles
 * the `data-part` pieces. The fonts are here, since a font file has to come through the host.
 */
export interface Skin {
  fonts?: SkinFont[];
}
