/** The sheet for sharing text: an export's text to copy out, or a box to paste someone's into. */

import type { ComponentChildren } from 'preact';
import { Sheet } from '../sheet/sheet.component.tsx';
import { useShareSheet } from './share-sheet.ts';
import type { Taken } from './share-sheet.ts';
import './share-sheet.component.scss';

/** What a share sheet says: what it shares, the line over an export, and the line over an import. */
export interface ShareWords {
  name: string;
  out: string;
  in?: string;
  /** More under an export's line, such as what a browser page sends anywhere. */
  more?: ComponentChildren;
}

interface Props {
  words: ShareWords;
  /** What the face does with a pasted text. */
  take: (text: string) => Taken;
}

/**
 * The import or export sheet the store has open.
 *
 * @param props What the sheet says, and what taking a pasted text does.
 * @return The sheet.
 */
export function ShareSheet({ words, take }: Props) {
  const share = useShareSheet(take);

  if (share.mode === 'export') {
    return (
      <Sheet
        title={'Export ' + words.name}
        onClose={share.close}
        foot={
          <button type="button" class="share-sheet-button is-primary" data-part="button-primary" onClick={share.copy}>
            {share.copied === 'copied' ? 'Copied ✓' : 'Copy'}
          </button>
        }
      >
        <p class="share-sheet-help">{words.out}</p>
        {words.more}
        <textarea ref={share.field} class="share-sheet-text" readOnly value={share.exportText} rows={10} onFocus={(event) => (event.target as HTMLTextAreaElement).select()} />
        {/* the phone would not copy, so the text stays selected for the wearer to copy by hand */}
        {share.copied === 'selected' && (
          <p class="share-sheet-help is-after" role="status">
            Select and copy the text above
          </p>
        )}
      </Sheet>
    );
  }

  return (
    <Sheet
      title={'Import ' + words.name}
      onClose={share.close}
      foot={
        <button type="button" class="share-sheet-button is-primary" data-part="button-primary" disabled={share.text.trim() === ''} onClick={share.take}>
          Import
        </button>
      }
    >
      <p class="share-sheet-help">{words.in}</p>
      <textarea class="share-sheet-text" value={share.text} rows={10} placeholder="Paste here" onInput={(event) => share.setText((event.target as HTMLTextAreaElement).value)} />
      {share.words && (
        <p class="share-sheet-words" role="alert">
          {share.words}
        </p>
      )}
    </Sheet>
  );
}
