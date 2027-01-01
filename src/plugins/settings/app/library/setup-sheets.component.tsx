/**
 * The Setups pill, the Setups sheet, and a setup's sharing, over a face's `SetupRules`. The face draws the pill
 * in its frame's `pill` and lists `setupSheets` among its sheets. Its page state keeps `OpenState`, and its
 * changes include `SetupChange`.
 */

import type { ComponentType } from 'preact';
import { useMemo } from 'preact/hooks';
import { ShareSheet } from '../components/share-sheet/share-sheet.component.tsx';
import { useShell } from '../context';
import { LibraryPill } from './library-pill.component.tsx';
import { LibrarySheet } from './library-sheet.component.tsx';
import type { OpenAction, OpenState } from './open-setup';
import type { SavedSetup } from './setup-library';
import { SETUPS_SHEET, SETUP_EXPORT_SHEET, SETUP_IMPORT_SHEET, SETUP_NOUN, pillWords, readSetupImport, setupRows, setupsView } from './setups';
import { entryShareWords } from './library-words';
import type { SetupChange, SetupRules, SetupsPart } from './setups';

/** The store as the setups read it. */
function useSetups<L>() {
  return useShell<SetupsPart<SavedSetup<L>>, SetupChange, OpenState, OpenAction>();
}

/**
 * The pill at the start of the top bar that names the open setup and its jobs, and opens the Setups sheet.
 *
 * @param props The face's setups.
 * @return The pill.
 */
export function SetupsPill<L>({ rules }: { rules: SetupRules<L> }) {
  const { state, doc } = useSetups<L>();
  const pill = pillWords(rules, doc.face, state.open);

  return <LibraryPill noun={SETUP_NOUN} name={pill.name} roles={pill.roles} sheet={SETUPS_SHEET} />;
}

/**
 * The Setups sheet, and the setup's import and export that open in its place, by the ids the pill and the
 * sheet open them under, for the frame's sheets.
 *
 * @param rules The face's setups.
 * @return The sheets by id.
 */
export function setupSheets<L>(rules: SetupRules<L>): Record<string, ComponentType> {
  function SetupsSheet() {
    const { state, doc, page, change, dispatch } = useSetups<L>();
    const rows = useMemo(() => setupRows(page.sections), [page]);

    return <LibrarySheet view={setupsView(rules, { face: doc.face, open: state.open, rows, change, dispatch })} />;
  }

  function SetupShare() {
    const { state, doc, host, change } = useSetups<L>();
    const take = (text: string) => {
      const read = readSetupImport(rules, doc.face, state.open, text);

      if (read.change) {
        change(read.change);
      }

      return { words: read.words, done: read.change !== null };
    };

    return <ShareSheet words={entryShareWords(SETUP_NOUN, host.away !== undefined)} take={take} />;
  }

  return { [SETUPS_SHEET]: SetupsSheet, [SETUP_IMPORT_SHEET]: SetupShare, [SETUP_EXPORT_SHEET]: SetupShare };
}
