/**
 * The Plugins tab's sharing sheet: the library's panels to copy out, or a box to paste someone's into it. An
 * import takes only the sizes the face lists, at the look controls it leaves out, and leaves the panels unplaced.
 */

import type { ComponentType } from 'preact';
import { ShareSheet } from '../components/share-sheet/share-sheet.tsx';
import type { ShareWords } from '../components/share-sheet/share-sheet.tsx';
import { readPanelImport } from './panel-import';
import type { LibraryPanel } from './plugin-view';
import { usePlugins } from './ports';
import type { PluginFace, PluginPorts } from './ports';

/** What a face's panel sharing sheet is made from. */
export interface PanelShareOptions<C> {
  /** The face's name, for the line a panel at a size it does not take gets. */
  name: string;
  /** What the sheet says, in the face's words for its panels. */
  words: ShareWords;
  /**
   * The change that puts the library an import made in place, with the line the toast says, as one undo step.
   *
   * @param library The library with the panels the import took.
   * @param note What the import says it took.
   * @return The change.
   */
  libraryChange(library: LibraryPanel[], note: string): C;
  /**
   * Reads pasted text into the library, for a face that changes the panels on the way in. Left out, it is
   * `readPanelImport` with the face's ports and name.
   *
   * @param ports The face's answers.
   * @param library The library as it stands.
   * @param text What the wearer pasted.
   * @return The library with the panels taken, or null when it took none, and the line to show.
   */
  read?(ports: PluginPorts<PluginFace, unknown, unknown, unknown>, library: readonly LibraryPanel[], text: string): { library: LibraryPanel[] | null; words: string };
}

/**
 * The panels' import or export sheet, whichever the store has open, for the face to list under its `import` and
 * `export` sheets. Make it once beside the face's list of sheets, since each call makes a new component and one
 * made while the page draws would lose a paste the wearer is part way through.
 *
 * @param options The face's name, its words, and the change an import makes.
 * @return The sheet.
 */
export function panelShare<C>(options: PanelShareOptions<C>): ComponentType {
  return function PanelShare() {
    const { ports, face, change } = usePlugins();
    const take = (text: string) => {
      const library = face.library;
      const read = options.read ? options.read(ports, library, text) : readPanelImport(ports, options.name, library, text);

      if (read.library) {
        change(options.libraryChange(read.library, read.words));
      }

      return { words: read.words, done: Boolean(read.library) };
    };

    return <ShareSheet words={options.words} take={take} />;
  };
}
