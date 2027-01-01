/**
 * A section's rows, drawn from the page the phone folded, so a row a face or a plugin feature adds needs
 * no app code. A row hidden by visibleWhen, or by a plugin choice, does not apply and is left out.
 *
 * The toggle and select rows are also here for a face's own rows, for a change to the face's part rather
 * than a settings key, so they look and read the same as the settings rows beside them.
 */

import type { ComponentChildren } from 'preact';
import { useEffect, useId, useMemo, useRef, useState } from 'preact/hooks';
import type { Row, Section } from '../page';
import { cssOfInt, entryByCss, intOfCss } from '../../colour/pebble64';
import { ColourPicker } from '../../colour/colour-picker/colour-picker.component.tsx';
import { CommitField } from '../commit-field/commit-field.component.tsx';
import { behindSheet, followLink, inputWarning, linkName, placeLabel, placeSearch, revealShift, switchSaved, switchShown, useSettingsRows } from './settings-rows.ts';
import type { Place, SearchState } from './settings-rows.ts';
import type { SettingValue } from '../../store/values';
import './settings-rows.component.scss';

interface RowProps {
  row: Row;
  value: SettingValue | undefined;
  set: (value: SettingValue) => void;
  open: (url: string) => void;
}

// every row but a group heading wears this, so the rule between rows lands only between rows on the page
const ITEM = 'settings-rows-item ';

/**
 * One section's rows, each drawn as its Clay type. A change that brings out rows below it, such as Night
 * Starts and Night Ends under Swap Day & Night, scrolls them into view.
 *
 * @param props The section.
 * @return The rows.
 */
export function SettingsRows({ section }: { section: Section }) {
  const rows = useSettingsRows(section);
  const box = useRef<HTMLDivElement>(null);
  // the keys a change brought out, waiting for the draw that shows them
  const reveal = useRef<string[]>([]);
  const set = (key: string, value: SettingValue) => {
    reveal.current = rows.revealed(key, value);
    rows.set(key, value);
  };

  useEffect(() => {
    if (reveal.current.length === 0 || !box.current) {
      return;
    }

    // a sheet still open over the rows by the draw that shows them, such as a picker that stays up, means the
    // rows are out of sight, so they are let go. a picker that closes as it applies is gone by this draw
    if (behindSheet(box.current, document) || showRevealed(box.current, rows.rows, reveal.current)) {
      reveal.current = [];
    }
  });

  return (
    <div class="settings-rows" ref={box}>
      {rows.rows.map((row, index) => {
        const props = { row, value: rows.value(row), set: (value: SettingValue) => row.key && set(row.key, value), open: rows.openLink };
        const key = row.key || row.type + index;

        switch (row.type) {
          case 'heading':
            return (
              <h3 key={key} class="settings-rows-heading" data-part="row-heading">
                {String(row.value || row.label || '')}
              </h3>
            );
          case 'text':
            return (
              <div key={key} class={ITEM + 'settings-rows-text'}>
                <p dangerouslySetInnerHTML={{ __html: String(row.value || '') }} />
                <StoreLink row={row} open={rows.openLink} />
              </div>
            );
          case 'pluginNote':
            // a plain note is help rather than a warning, so it reads as help, unboxed
            if (row.tone === 'plain') {
              return (
                <div key={key} class={ITEM + 'settings-rows-row'}>
                  <span class="settings-rows-help" dangerouslySetInnerHTML={{ __html: String(row.value || '') }} />
                </div>
              );
            }

            return (
              <div key={key} class={ITEM + 'settings-rows-boxed'}>
                <p class={'settings-rows-note is-' + (row.tone || 'warning')} dangerouslySetInnerHTML={{ __html: String(row.value || '') }} />
              </div>
            );
          case 'pluginPanel':
            return (
              <div key={key} class={ITEM + 'settings-rows-boxed'}>
                <PluginsPanel row={row} />
              </div>
            );
          case 'select':
            return <SettingSelect key={key} {...props} />;
          case 'toggle':
            return <SettingToggle key={key} {...props} />;
          case 'input':
            return <InputRow key={key} {...props} />;
          case 'color':
            return <ColourRow key={key} {...props} />;
          case 'locationsearch':
            return <LocationRow key={key} {...props} search={rows.search} />;
          case 'resetButton':
            return (
              <div key={key} class={ITEM + 'settings-rows-row'}>
                <span class="settings-rows-line">
                  <button type="button" class="settings-rows-button" data-part="reset-button" onClick={() => rows.reset(row.resetKeys || [], String(row.value || 'Reset'))}>
                    {String(row.value || 'Reset')}
                  </button>
                </span>
                <Help {...props} />
              </div>
            );
          default:
            return (
              <div key={key} class={ITEM + 'settings-rows-boxed'}>
                <p class="settings-rows-note is-warning">This page has a {row.type} row the settings app cannot draw yet.</p>
              </div>
            );
        }
      })}
    </div>
  );
}

/**
 * Scrolls rows a change brought out into view, in the scroller holding them and no other, so a pick that opens
 * rows below the fold shows them. It moves only as far as `revealShift` says. A scroll into view would move
 * every scroller around the rows, the page behind a sheet included.
 *
 * Each row draws one element, so a row's place among the rows is its place among the box's children. It
 * says false while none of the rows is drawn yet, so the next draw tries again.
 */
function showRevealed(box: HTMLElement, rows: readonly Row[], keys: readonly string[]): boolean {
  const places = keys.map((key) => rows.findIndex((row) => row.key === key)).filter((place) => box.children[place] instanceof HTMLElement);

  if (places.length === 0) {
    return false;
  }

  const first = box.children[places[0]].getBoundingClientRect().top;
  const last = box.children[places[places.length - 1]].getBoundingClientRect().bottom;
  const scroller = scrollerOf(box);
  const view = scroller === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
  const shift = revealShift(view, first, last);
  const still = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (shift > 0) {
    scroller.scrollBy({ top: shift, behavior: still ? 'auto' : 'smooth' });
  }

  return true;
}

/** The nearest element around the rows that scrolls up and down, or the document's own scroller. */
function scrollerOf(box: HTMLElement): Element {
  for (let at = box.parentElement; at; at = at.parentElement) {
    const overflow = getComputedStyle(at).overflowY;

    if ((overflow === 'auto' || overflow === 'scroll') && at.scrollHeight > at.clientHeight) {
      return at;
    }
  }

  return document.scrollingElement || document.documentElement;
}

/** The help under a row's first line, spanning the row, and its store link when it has one. */
function Help({ row, open }: { row: Row; open: (url: string) => void }) {
  return (
    <>
      {row.help && <span class="settings-rows-help" id={helpId(row)} dangerouslySetInnerHTML={{ __html: row.help }} />}
      <StoreLink row={row} open={open} />
    </>
  );
}

/** A row's link to a plugin's store page, as a secondary button under the row. */
function StoreLink({ row, open }: { row: Row; open: (url: string) => void }) {
  const link = row.link;

  if (!link) {
    return null;
  }

  return (
    <a class="settings-rows-link" data-part="row-link" href={link.url} target="_blank" rel="noopener" aria-label={linkName(link)} onClick={followLink(open, link)}>
      {link.label}
    </a>
  );
}

/** The id of a row's help line, which its control names as its description, or none for a row without help. */
function helpId(row: Row): string | undefined {
  return row.help && row.key ? 'row-help-' + row.key : undefined;
}

/** What a row the face draws itself takes beside its own value and change. */
interface OwnRowProps {
  label: string;
  /** A help line under the row, in plain words, which the control names as its description. */
  help?: string;
  /** The id of a help line the caller draws in children, in place of help. */
  describedBy?: string;
  /** What goes under the row's first line, after the help. */
  children?: ComponentChildren;
}

/** What a select row takes. */
export interface SelectRowProps extends OwnRowProps {
  /** The picked choice's value, or empty for none. */
  value: string;
  options: { label: string; value: string | number }[];
  /** Hears the picked choice's value, always as text. */
  onChange: (value: string) => void;
}

/** What a toggle row takes. */
export interface ToggleRowProps extends OwnRowProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

/**
 * A select row, as a settings row draws one, for a choice the face keeps in its own part.
 *
 * @param props The row's name, its value and choices, what a pick does, and its help.
 * @return The row.
 */
export function SelectRow({ label, value, options, onChange, help, describedBy, children }: SelectRowProps) {
  const helpLine = useId();

  return (
    <div class={ITEM + 'settings-rows-row'}>
      <label class="settings-rows-line is-select">
        <span class="settings-rows-label" data-part="row-name">{label}</span>
        <select
          data-part="select"
          value={value}
          aria-describedby={help ? helpLine : describedBy}
          // the value stays text, even for a number, since that is what Clay saves for a select
          onChange={(event) => onChange((event.target as HTMLSelectElement).value)}
        >
          {options.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      {help && (
        <span class="settings-rows-help" id={helpLine}>
          {help}
        </span>
      )}
      {children}
    </div>
  );
}

/**
 * A toggle row, as a settings row draws one, for a switch the face keeps in its own part.
 *
 * @param props The row's name, whether it is on, what a tap does, and its help.
 * @return The row.
 */
export function ToggleRow({ label, value, onChange, help, describedBy, children }: ToggleRowProps) {
  const helpLine = useId();

  return (
    <div class={ITEM + 'settings-rows-row'}>
      <span class="settings-rows-line is-control">
        <span class="settings-rows-label" data-part="row-name">{label}</span>
        <button type="button" class="settings-rows-switch" data-part="switch" role="switch" aria-checked={value} aria-label={label || undefined} aria-describedby={help ? helpLine : describedBy} onClick={() => onChange(!value)}>
          <span class="settings-rows-track" data-part="switch-track" />
          <span class="settings-rows-switch-word" data-part="switch-word" aria-hidden="true">
            {value ? 'On' : 'Off'}
          </span>
        </button>
      </span>
      {help && (
        <span class="settings-rows-help" id={helpLine}>
          {help}
        </span>
      )}
      {children}
    </div>
  );
}

function SettingSelect({ row, value, set, open }: RowProps) {
  return (
    <SelectRow label={row.label || ''} value={value === undefined ? '' : String(value)} options={row.options || []} onChange={set} describedBy={helpId(row)}>
      <Help row={row} open={open} />
    </SelectRow>
  );
}

function SettingToggle({ row, value, set, open }: RowProps) {
  return (
    <ToggleRow label={row.label || ''} value={switchShown(row, value)} onChange={(on) => set(switchSaved(row, on))} describedBy={helpId(row)}>
      <Help row={row} open={open} />
    </ToggleRow>
  );
}

function InputRow({ row, value, set, open }: RowProps) {
  const attributes = row.attributes || {};
  // the warning reads the box as it is typed, since the box saves only once the wearer is done
  const [typing, setTyping] = useState<string | null>(null);
  const warning = inputWarning(row, typing === null ? value : typing);

  return (
    <div class={ITEM + 'settings-rows-row'}>
      <label class="settings-rows-field">
        <span class="settings-rows-line">
          <span class="settings-rows-label" data-part="row-name">{row.label}</span>
        </span>
        <CommitField
          data-part="text-field"
          type={typeof attributes.type === 'string' ? attributes.type : 'text'}
          placeholder={typeof attributes.placeholder === 'string' ? attributes.placeholder : undefined}
          maxLength={typeof attributes.maxlength === 'number' ? attributes.maxlength : undefined}
          value={value === undefined ? '' : String(value)}
          aria-describedby={helpId(row)}
          onCommit={set}
          onDraft={setTyping}
        />
      </label>
      <Help row={row} open={open} />
      {warning && (
        <span class="settings-rows-help is-warning" role="status">
          {warning}
        </span>
      )}
    </div>
  );
}

function ColourRow({ row, value, set, open }: RowProps) {
  const [picking, setPicking] = useState(false);
  const css = cssOfInt(value);

  return (
    <div class={ITEM + 'settings-rows-row'}>
      <span class="settings-rows-line is-control">
        <span class="settings-rows-label" data-part="row-name">{row.label}</span>
        <button type="button" class="settings-rows-colour" style={{ background: css }} aria-label={row.label + ', ' + (entryByCss(css)?.name || css)} aria-describedby={helpId(row)} onClick={() => setPicking(true)} />
      </span>
      <Help row={row} open={open} />
      {picking && (
        <ColourPicker
          title={row.label || 'Colour'}
          channels={[{ key: 'colour', label: row.label || 'Colour' }]}
          values={{ colour: css.toUpperCase() }}
          first="colour"
          example={(staged) => <span class="settings-rows-colour-example" style={{ background: staged.colour }} />}
          onApply={(values) => set(intOfCss(values.colour))}
          onClose={() => setPicking(false)}
          applyOnTap
        />
      )}
    </div>
  );
}

interface LocationProps extends RowProps {
  search: (text: string, timeZone: boolean) => Promise<Place[]>;
}

function LocationRow({ row, value, set, open, search }: LocationProps) {
  const [text, setText] = useState('');
  const [state, setState] = useState<SearchState>({ kind: 'idle' });
  const field = useRef<HTMLInputElement>(null);
  // the search comes new with every draw, so the searcher reads the latest through a ref and lives as long
  // as the row, which keeps its count of asks
  const latestSearch = useRef(search);

  latestSearch.current = search;
  const searcher = useMemo(() => placeSearch((asked) => latestSearch.current(asked, row.timeZone === true), setState), []);
  const picked = placeLabel(value);
  const labelId = 'row-label-' + row.key;

  // a pick, a Clear, or an undo moves the place on, so a search line about the last search goes with it
  useEffect(() => searcher.clear(), [value]);

  const find = () => {
    if (text.trim() !== '') {
      searcher.find(text);
    }
  };

  return (
    <div class={ITEM + 'settings-rows-row is-location'} role="group" aria-labelledby={labelId} aria-describedby={helpId(row)}>
      <span class="settings-rows-line is-place">
        <span class="settings-rows-label" data-part="row-name" id={labelId}>
          {row.label}
        </span>
        {/* the place and its Clear stay together, so a long place wraps beside Clear rather than leaving it alone */}
        <span class="settings-rows-held">
          <span class={'settings-rows-picked' + (picked ? '' : ' is-none')} data-part="picked-place">
            {picked || 'None Picked'}
          </span>
          {picked && (
            <button
              type="button"
              class="settings-rows-clear"
              data-part="button"
              aria-label={'Clear ' + row.label}
              onClick={() => {
                // empty is what the page saves for no place, the same as typing over a pick
                set('');
                // the button goes once nothing is picked, so the focus moves to the field rather than being lost
                field.current?.focus({ preventScroll: true });
              }}
            >
              Clear
            </button>
          )}
        </span>
      </span>
      <span class="settings-rows-search">
        <input
          ref={field}
          data-part="text-field"
          type="search"
          enterKeyHint="search"
          aria-label={row.label + ', search'}
          placeholder={row.timeZone ? 'City or time zone' : 'City'}
          value={text}
          onInput={(event) => {
            const typed = (event.target as HTMLInputElement).value;

            setText(typed);

            // an emptied box, such as the search box's own clear, takes the last search's line with it
            if (typed === '') {
              searcher.clear();
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              find();
            }
          }}
        />
        <button type="button" class="settings-rows-find" data-part="search-button" disabled={text.trim() === ''} onClick={find}>
          Search
        </button>
      </span>
      <div class="settings-rows-results" aria-live="polite">
        {state.kind === 'searching' && <p class="settings-rows-help">Searching...</p>}
        {state.kind === 'failed' && <p class="settings-rows-help">The search did not go through. Try again.</p>}
        {state.kind === 'found' && state.places.length === 0 && <p class="settings-rows-help">No places found.</p>}
        {state.kind === 'found' && state.places.length > 0 && (
          <ul class="settings-rows-places">
            {state.places.map((place) => (
              <li key={place.value}>
                <button
                  type="button"
                  class="settings-rows-place"
                  onClick={() => {
                    set(place.value);
                    searcher.clear();
                    setText('');
                    // the button goes with the list, so the focus moves to the field rather than being lost
                    field.current?.focus({ preventScroll: true });
                  }}
                >
                  <span class="settings-rows-place-name">{place.label}</span>
                  <span class="settings-rows-place-pick" aria-hidden="true">
                    Pick
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Help row={row} open={open} />
    </div>
  );
}

function PluginsPanel({ row }: { row: Row }) {
  const panel = row.panel;

  if (!panel) {
    return null;
  }

  return (
    <details class="settings-rows-plugins">
      <summary dangerouslySetInnerHTML={{ __html: panel.title }} />
      <p class="settings-rows-help" dangerouslySetInnerHTML={{ __html: panel.intro }} />
      {panel.kinds.map((kind) => (
        <div key={kind.category + kind.item}>
          <h4 class="settings-rows-heading" data-part="row-heading" dangerouslySetInnerHTML={{ __html: kind.label }} />
          {kind.none && <p class="settings-rows-help" dangerouslySetInnerHTML={{ __html: kind.none }} />}
        </div>
      ))}
    </details>
  );
}
