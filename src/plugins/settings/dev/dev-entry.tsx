/**
 * The dev page: the face's settings app on the browser host with the made up phone in fixture.ts, and a
 * log of what the watch would get. With `?site` it runs as the settings site does, with no phone and the
 * sample store list. build-dev.ts points `face:setup`, `face:config`, and `face:providers` at the face it
 * builds, and the page is narrowed to the providers the face lists, as on the phone.
 */

import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { app } from 'face:setup';
import config from 'face:config';
import providers from 'face:providers';
import type { ClayConfigItem } from '../../../ts/clay/types';
import { browserHost, platformFrom } from '../app/host/browser-host';
import { devFixture, loggedHost } from './fixture';
import { narrowedPage } from './narrow-page';
import { CATALOGUE_FILE } from './site-files';
import { pageStorage } from './page-storage';
import type { LogEntry } from './fixture';
import './dev-log.scss';

const LOG_MAX = 40;
const listeners = new Set<(entry: LogEntry) => void>();
const entries: LogEntry[] = [];

function log(entry: LogEntry): void {
  entries.unshift(entry);
  entries.length = Math.min(entries.length, LOG_MAX);
  listeners.forEach((listener) => listener(entry));
}

/** A small button in the corner that opens what the made up phone sent the watch. */
function DevLog() {
  const [open, setOpen] = useState(false);
  const [, setCount] = useState(0);

  useEffect(() => {
    const listener = () => setCount((count) => count + 1);

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  return (
    <div class="dev-log">
      {open && (
        <ol class="dev-log-list" aria-label="What the watch got">
          {entries.length === 0 && <li class="dev-log-entry">Nothing sent yet.</li>}
          {entries.map((entry, index) => (
            <li key={index} class={'dev-log-entry is-' + entry.kind}>
              <span class="dev-log-at">{entry.at}</span>
              {entry.text}
            </li>
          ))}
        </ol>
      )}
      <button type="button" class="dev-log-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Watch Log
      </button>
    </div>
  );
}

const root = document.getElementById('app') as HTMLElement;
const tools = document.createElement('div');

document.body.appendChild(tools);
render(<DevLog />, tools);
const query = new URLSearchParams(location.search);
// ?site opens the page as the settings site does, with no phone and the sample store list the build copies beside it
const site = query.has('site');
const fixture = site ? undefined : devFixture(log);
// the phone narrows the page to the providers the appinfo lists, so the dev page offers only the choices a phone does
const narrowed = narrowedPage(config as ClayConfigItem[], providers, fixture && fixture.fold);
const host = browserHost({
  uuid: app.uuid,
  platform: platformFrom(location.search),
  page: () => Promise.resolve(narrowed.page),
  storage: pageStorage(window),
  // the dev page keeps its own copies, so its made up plugin panels never reach the site's when both are served from one place
  prefix: site ? 'pebble-settings-dev-site' : 'pebble-settings-dev',
  fixture: fixture && { ...fixture, fold: narrowed.fold },
  catalogue: CATALOGUE_FILE,
});

app.start(loggedHost(host, query.get('fail') === '1', log), root);
