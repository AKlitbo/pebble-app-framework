/**
 * The library sheet from the top bar's pill: the entries to pick from, then the open one's name, its jobs with
 * the page's own rows under them, a copy of another entry and the starters that replace it under Start Fresh,
 * and Import, Export, and Clear. An entry that holds nothing, no name and no job included, leads with the copy and the starters instead. It reads only names, tags, and jobs, so a face hands over its
 * entries and its noun, as Layouts or Setups. A starter or a copy overwrites the entry, and its toast offers Undo as a remove's does.
 */

import { Sheet } from '../components/sheet/sheet.component.tsx';
import { CommitField } from '../rows/commit-field/commit-field.component.tsx';
import { SettingsRows } from '../rows/settings-rows/settings-rows.component.tsx';
import { dayNotCleared, fillFirst } from './library-words';
import { ROLE_NONE, holdsNothing, jobsOf, switcherOf } from './role-library';
import type { Job } from './role-library';
import type { LibraryView } from './library.models';
import './library-sheet.component.scss';

/**
 * The library sheet over the builder.
 *
 * @param props The library as the face hands it over.
 * @return The sheet.
 */
export function LibrarySheet({ view }: { view: LibraryView }) {
  const { open, noun } = view;
  const one = noun.one.toLowerCase();
  const jobs = jobsOf(view, open);
  // an entry with nothing in it has nothing to export or for the watch to wear, so no job is handed to it. one
  // that also has no name and no job holds nothing to name or clear either. the watch always wears a Day
  // entry, so Clear waits there too. the sheet holds back what would only be refused after the tap
  const empty = view.entries[open].empty;
  const waitsToFill = holdsNothing(view, view.entries, open);
  const dayHeld = view.day === open;
  // the day job always needs an entry, so it moves by giving Day to another one
  const toggleJob = (job: Job) => {
    if (!job.locked) {
      view.setRole(job.role, job.on ? ROLE_NONE : open);
    }
  };

  const entry = (
    <>
      <label class="layouts-sheet-field">
        <span class="layouts-sheet-title" data-part="set-in-title">
          Name
        </span>
        {/* keyed by the entry, so a name half typed into one saves to that one and never shows on the next */}
        <CommitField key={open} data-part="text-field" type="text" disabled={waitsToFill} maxLength={view.nameMax} placeholder={view.placeholder || noun.one + ' ' + (open + 1)} value={view.name} onCommit={view.rename} />
      </label>

      <div role="group" aria-label={'Use this ' + one + ' for'}>
        <span class="layouts-sheet-title" data-part="set-in-title">
          Use For
        </span>
        <div class="layouts-sheet-jobs">
          {jobs.map((job) => (
            <button key={job.role} type="button" class="layouts-sheet-chip" data-part="chip" aria-pressed={job.on} disabled={job.locked || (empty && !job.on)} onClick={() => toggleJob(job)}>
              {job.label}
            </button>
          ))}
        </div>
        {empty && <p class="layouts-sheet-help">{fillFirst(noun)}</p>}
        {/* Clear waits on the Day entry too, and its line already says how Day moves */}
        {jobs[0].locked && <p class="layouts-sheet-help">{dayNotCleared(noun)}</p>}
      </div>
    </>
  );
  const rows = view.rows && <SettingsRows section={view.rows} />;
  // a starter or a copy overwrites the whole entry, so these are buttons that act rather than chips that pick.
  // a face with neither gets no card, rather than a title over nothing
  const replace = (view.copyName || view.starters.length > 0) && (
    <div class="layouts-sheet-card" data-part="card" role="group" aria-label={'Replace this ' + one + ' with'}>
      <span class="layouts-sheet-title" data-part="set-in-title">
        Replace With
      </span>
      {view.copyName && (
        <div class="layouts-sheet-starters">
          <button type="button" class="layouts-sheet-starter is-copy" data-part="button" onClick={view.copy}>
            Copy from {view.copyName}
          </button>
        </div>
      )}
      {view.starters.length > 0 && (
        <div class="layouts-sheet-group" role="group" aria-label="Start Fresh">
          <span class="layouts-sheet-group-title" data-part="starter-heading">
            Start Fresh
          </span>
          <p class="layouts-sheet-group-help" data-part="starter-help">
            {'Each one replaces this ' + one + ' with that starter. Its name stays.'}
          </p>
          <div class="layouts-sheet-starters">
            {view.starters.map((starter) => (
              <button key={starter.id} type="button" class="layouts-sheet-starter" data-part="button" onClick={() => view.start(starter.id)}>
                {starter.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Sheet
      title={noun.many}
      onClose={view.close}
      foot={
        <>
          <button type="button" class="layouts-sheet-tool" data-part="button" onClick={view.importEntry}>
            Import
          </button>
          <button type="button" class="layouts-sheet-tool" data-part="button" disabled={empty} onClick={view.exportEntry}>
            Export
          </button>
          <button type="button" class="layouts-sheet-tool is-danger" data-part="button" data-tone="danger" disabled={waitsToFill || dayHeld} onClick={view.clear}>
            Clear
          </button>
        </>
      }
    >
      <div class="layouts-sheet">
        <div class="layouts-sheet-switcher" role="group" aria-label={noun.one + ' being edited'}>
          {switcherOf(view, view.entries, noun, open).map((item) => (
            <button key={item.index} type="button" class="layouts-sheet-layout" data-part="library-tab" aria-pressed={item.open} aria-label={item.label} onClick={() => view.openEntry(item.index)}>
              <span class="layouts-sheet-number">{item.index + 1}</span>
              {item.name && <span class="layouts-sheet-name">{item.name}</span>}
              {item.tags.map((tag) => (
                <span key={tag} class="layouts-sheet-tag">
                  {tag}
                </span>
              ))}
            </button>
          ))}
        </div>

        {/* an entry that holds nothing leads with Replace With, since starting it is the first thing to do there. the
            page's own rows, such as when Night takes over, are not about this entry, so there they get a card of their
            own last */}
        {waitsToFill && replace}
        <div class="layouts-sheet-card" data-part="card">
          {entry}
          {!waitsToFill && rows}
        </div>
        {waitsToFill && rows && (
          <div class="layouts-sheet-card" data-part="card">
            {rows}
          </div>
        )}
        {!waitsToFill && replace}
      </div>
    </Sheet>
  );
}

