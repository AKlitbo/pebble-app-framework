/**
 * The backup's export sheet, which the Backup card's Export All Settings opens: the backup's text to copy
 * out, with what it holds and where it can go. Its import has its own sheet on the card, which reads a backup
 * before anything changes, so this sheet never takes a paste.
 */

import { useShell } from '../context';
import { ShareSheet } from '../components/share-sheet/share-sheet.component.tsx';
import type { ShareWords } from '../components/share-sheet/share-sheet.component.tsx';
import type { ShellState } from '../store/shell';

export { BACKUP_EXPORT_SHEET } from './backup-card.ts';

/** What the export says on a phone. */
const PHONE_OUT = 'Copy this and keep it somewhere safe. It holds your saved places, so share it only with people you trust. Import Settings puts it all back, here or on another phone.';

/** What the export says in a browser, which keeps its backups apart from any phone. */
const BROWSER_OUT =
  'Copy this and keep it somewhere safe. It holds your saved places, so share it only with people you trust. Import Settings puts it all back, here, on your phone, or in another browser.';

/**
 * What a browser's backup export adds, since the backup holds the wearer's places and this says what the page
 * itself sends anywhere.
 */
const BROWSER_PRIVACY =
  'This page keeps no analytics. It asks GitHub for the page and the plugin list, Open-Meteo for a place search, and the Pebble app store only when you look up a store link.';

/** The export sheet's words, on a phone or in a browser. */
function backupShareWords(away: boolean): ShareWords {
  return away ? { name: 'All Settings', out: BROWSER_OUT, more: <p class="share-sheet-help">{BROWSER_PRIVACY}</p> } : { name: 'All Settings', out: PHONE_OUT };
}

/**
 * The backup's export sheet, for a face to list as its `backup-export` sheet.
 *
 * @return The sheet.
 */
export function BackupShareSheet() {
  const { host } = useShell<unknown, never, ShellState<unknown, never>, never>();

  return <ShareSheet words={backupShareWords(Boolean(host.away))} take={() => ({ words: '', done: false })} />;
}
