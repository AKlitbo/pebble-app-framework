/**
 * The Backup card's logic: the export, which opens the share sheet with the backup's text, and the import's
 * paste, its summary, and the groups the wearer ticks. The reading and the planning live in backup.ts.
 */

import { useState } from 'preact/hooks';
import { useShell } from '../context';
import type { ShellState } from '../store/shell';
import { BACKUP_BYTES_MAX, applyImport, backupWith, exportBackup, importedNote, planImport, readBackup, startTicked, takesFresh } from './backup';
import type { BackupApp, BackupModel, ImportPlan } from './backup';

/**
 * The line saying why Export waits, or empty when it can go.
 *
 * A refused save leaves the face's own part out of what it writes, so a backup made then would carry none of it.
 *
 * @param waits What the face says while Export waits, ahead of the reason.
 * @param refused Why the save was refused, or null when it went in.
 * @return The line.
 */
export function exportWaits(waits: string, refused: string | null): string {
  return refused ? waits + ' ' + refused : '';
}

/** The export sheet's id, which Export All Settings opens. A face lists `BackupShareSheet` under it. */
export const BACKUP_EXPORT_SHEET = 'backup-export';

/** The line for an Apply that would change nothing. */
export const NOTHING_TO_CHANGE = 'The parts you ticked already match what you have, so nothing changed.';

/** What the card works from: the face a backup belongs to, its groups, and the most bytes a backup takes. */
export interface CardSetup<F> {
  app: BackupApp;
  backup: BackupModel<F>;
  /** The most bytes a pasted backup can run to. Left out, it is `BACKUP_BYTES_MAX`, room for a full Plugin panel library. */
  most?: number;
}

/**
 * The card on screen and the actions its view calls.
 *
 * @param setup The face a backup belongs to, its groups, and the most bytes a backup takes.
 * @return The card's state and actions.
 */
export function useBackupCard<F>({ app, backup: own, most = BACKUP_BYTES_MAX }: CardSetup<F>) {
  const store = useShell<F, never, ShellState<F, never>, never>();
  // a backup that leaves out its read or its write takes the model's, as the page opens and saves
  const backup = backupWith(own, store.model);
  const { page, platform, written, catalogue, assignment, dispatch } = store;
  // a backup holds the settings rows as well as the face's part, so it reads and writes the whole Doc
  const doc = store.state.history.now;
  const [importing, setImporting] = useState(false);
  const [pasted, setPasted] = useState('');
  const [words, setWords] = useState('');
  const [plan, setPlan] = useState<ImportPlan<F> | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const waits = exportWaits(backup.waits, written.refused);

  const closeImport = () => {
    setImporting(false);
    setPasted('');
    setWords('');
    setPlan(null);
  };

  return {
    name: app.name,
    holds: backup.holds,
    /** Whether the page is in a browser rather than on the phone, which changes where a backup can go. */
    away: Boolean(store.host.away),
    waits,
    openExport: () => {
      // the button only looks disabled, so a tap while it waits says why rather than doing nothing
      if (waits) {
        dispatch({ type: 'toast', text: waits });
        return;
      }

      dispatch({ type: 'sheet', sheet: BACKUP_EXPORT_SHEET, exportText: exportBackup(backup, { app, page, platform, values: written.values, from: store.host.away ? 'browser' : 'phone' }) });
    },
    importing,
    openImport: () => setImporting(true),
    closeImport,
    pasted,
    setPasted: (text: string) => {
      setPasted(text);
      setWords('');
    },
    words,
    plan,
    picked,
    read: () => {
      const result = readBackup(backup, pasted, app, most);

      if (result.error !== undefined) {
        setWords(result.error);
        return;
      }

      const planned = planImport(backup, { page, platform, doc, values: written.values, catalogue }, result.file);

      setWords('');
      setPlan(planned);
      setPicked(startTicked(planned));
    },
    pasteAgain: () => {
      setPlan(null);
      setWords('');
    },
    toggle: (group: string) => {
      setWords('');
      setPicked(picked.includes(group) ? picked.filter((each) => each !== group) : picked.concat([group]));
    },
    apply: () => {
      if (!plan || picked.length === 0) {
        return;
      }

      const next = applyImport(backup, page, doc, plan, picked, assignment);

      // a backup that matches pushes no undo step and sends no save, so the summary stays up and says so
      if (next === doc) {
        setWords(NOTHING_TO_CHANGE);
        return;
      }

      dispatch({ type: 'importBackup', doc: next, note: importedNote(backup, picked), fresh: takesFresh(backup, picked) });
      closeImport();
    },
  };
}
