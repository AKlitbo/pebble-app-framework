/**
 * The share sheet's logic: an export's text to copy out, which has to work in a page with no clipboard, and an
 * import's box to paste into, which the face reads.
 */

import { useRef, useState } from 'preact/hooks';
import { useShell } from '../../context';
import type { ShellState } from '../../store/shell';

/** Where a copy ended: on the clipboard, or left selected for the wearer to copy by hand. */
export type CopyEnd = 'copied' | 'selected';

/** The two ways a copy can go, the clipboard and a select and copy, handed in so a spec can fail either. */
export interface CopyWays {
  /** The page's clipboard, missing where the page is not allowed one. */
  clipboard?: { writeText: (text: string) => Promise<void> };
  /** Selects the text on screen and copies the selection, true when the copy went through. */
  selectAndCopy: () => boolean;
}

/** Runs the select and copy, counting one that throws as a copy that failed. */
function selectedAndCopied(ways: CopyWays): boolean {
  try {
    return ways.selectAndCopy();
  } catch {
    return false;
  }
}

/**
 * Copies a text, trying the selection first and the clipboard after. A settings page opened inside the
 * Pebble app often has no clipboard, or one that refuses. WebKit only lets the select and copy run inside
 * the tap, so it goes first, before anything waits on the clipboard.
 *
 * @param text The text to copy.
 * @param ways The select and copy and the clipboard to try.
 * @return Where the copy ended.
 */
export function copyText(text: string, ways: CopyWays): Promise<CopyEnd> {
  if (selectedAndCopied(ways)) {
    return Promise.resolve('copied');
  }

  if (!ways.clipboard) {
    return Promise.resolve('selected');
  }

  try {
    return ways.clipboard.writeText(text).then(
      () => 'copied' as const,
      () => 'selected' as const
    );
  } catch {
    return Promise.resolve('selected');
  }
}

/**
 * Selects all of a text box and copies it through execCommand. The selection stays up either way, so the
 * wearer can copy it by hand when the copy fails. It gives false before the box is drawn.
 */
function selectAndCopy(field: HTMLTextAreaElement | null): boolean {
  if (!field) {
    return false;
  }

  field.focus({ preventScroll: true });
  field.select();
  // an iPhone ignores select on a read only box but takes a range
  field.setSelectionRange(0, field.value.length);

  return document.execCommand('copy');
}

/**
 * What a face does with a pasted text: the words to show under the box, and whether it took the text, which
 * closes the sheet.
 */
export interface Taken {
  words: string;
  done: boolean;
}

/**
 * The share sheet on screen, an export's text to copy or an import's field to paste into, and the actions its
 * view calls.
 *
 * @param take What the face does with a pasted text.
 * @return The sheet's state and actions.
 */
export function useShareSheet(take: (text: string) => Taken) {
  const { state, dispatch } = useShell<unknown, unknown, ShellState<unknown, unknown>, never>();
  const [text, setText] = useState('');
  const [words, setWords] = useState('');
  const [copied, setCopied] = useState<CopyEnd | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  // closing goes back to the sheet that opened this one, if it said to
  const close = () => dispatch({ type: 'sheet', sheet: state.sheetBack });

  return {
    mode: (state.sheet || '').endsWith('export') ? ('export' as const) : ('import' as const),
    exportText: state.exportText,
    text,
    words,
    copied,
    field,
    setText,
    close,
    copy: () => {
      copyText(state.exportText, { clipboard: navigator.clipboard, selectAndCopy: () => selectAndCopy(field.current) }).then(setCopied);
    },
    take: () => {
      const taken = take(text);

      setWords(taken.words);

      if (taken.done) {
        close();
      }
    },
  };
}
