/**
 * The library sheet from the top bar's pill: the entries to pick from, then the open one's name, its jobs with
 * the page's own rows under them, a copy of another entry and the starters that replace it, in groups when the
 * face gives them, and Import, Export, and Clear. It reads only names, tags, and jobs, so a face hands over its
 * entries and its noun, as Layouts or Setups. A starter or a copy overwrites the entry, and its toast offers Undo as a remove's does.
 */

import { Sheet } from '../components/sheet/sheet.tsx';
import { CommitField } from '../rows/commit-field/commit-field.tsx';
import { SettingsRows } from '../rows/settings-rows/settings-rows.tsx';
import { ROLE_NONE, jobsOf, switcherOf } from './role-library';
import type { Job } from './role-library';
import type { LibraryView } from './types';
import './library-sheet.scss';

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
  const empty = view.entries[open].empty;
  // a group with nothing in it would only draw its heading and help over no buttons
  const groups = (view.starterGroups || []).filter((group) => group.starters.length > 0);
  // the day job always needs an entry, so it moves by giving Day to another one
  const toggleJob = (job: Job) => {
    if (!job.locked) {
      view.setRole(job.role, job.on ? ROLE_NONE : open);
    }
  };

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
          <button type="button" class="layouts-sheet-tool is-danger" data-part="button" disabled={empty} onClick={view.clear}>
            Clear
          </button>
        </>
      }
    >
      <div class="layouts-sheet">
        <div class="layouts-sheet-switcher" role="group" aria-label={noun.one + ' being edited'}>
          {switcherOf(view, view.entries, noun, open).map((item) => (
            <button key={item.index} type="button" class="layouts-sheet-layout" aria-pressed={item.open} aria-label={item.label} onClick={() => view.openEntry(item.index)}>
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

        <div class="layouts-sheet-card" data-part="card">
          <label class="layouts-sheet-field">
            <span class="layouts-sheet-title">Name</span>
            {/* keyed by the entry, so a name half typed into one saves to that one and never shows on the next */}
            <CommitField key={open} data-part="text-field" type="text" maxLength={view.nameMax} placeholder={view.placeholder || noun.one + ' ' + (open + 1)} value={view.name} onCommit={view.rename} />
          </label>

          <div role="group" aria-label={'Use this ' + one + ' for'}>
            <span class="layouts-sheet-title">Use For</span>
            <div class="layouts-sheet-jobs">
              {jobs.map((job) => (
                <button key={job.role} type="button" class="layouts-sheet-chip" data-part="chip" aria-pressed={job.on} disabled={job.locked} onClick={() => toggleJob(job)}>
                  {job.label}
                </button>
              ))}
            </div>
            {jobs[0].locked && <p class="layouts-sheet-help">{'The watch always has a day ' + one + '. Give Day to another ' + one + ' to move it.'}</p>}
          </div>

          {view.rows && <SettingsRows section={view.rows} />}
        </div>

        {/* a starter or a copy overwrites the whole entry, so these are buttons that act rather than chips that pick.
            a face with neither gets no card, rather than a title over nothing */}
        {(view.copyName || view.starters.length > 0 || groups.length > 0) && (
          <div class="layouts-sheet-card" data-part="card" role="group" aria-label={'Replace this ' + one + ' with'}>
            <span class="layouts-sheet-title">Replace With</span>
            <div class="layouts-sheet-starters">
              {view.copyName && (
                <button type="button" class="layouts-sheet-starter is-copy" data-part="button" onClick={view.copy}>
                  Copy from {view.copyName}
                </button>
              )}
              {view.starters.map((starter) => (
                <button key={starter.id} type="button" class="layouts-sheet-starter" data-part="button" onClick={() => view.start(starter.id)}>
                  {starter.name}
                </button>
              ))}
            </div>
            {groups.map((group) => (
              <div key={group.heading} class="layouts-sheet-group" role="group" aria-label={group.heading}>
                <span class="layouts-sheet-group-title" data-part="starter-heading">
                  {group.heading}
                </span>
                <p class="layouts-sheet-group-help" data-part="starter-help">
                  {group.help}
                </p>
                <div class="layouts-sheet-starters">
                  {group.starters.map((starter) => (
                    <button key={starter.id} type="button" class="layouts-sheet-starter" data-part="button" onClick={() => view.start(starter.id)}>
                      {starter.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  );
}

