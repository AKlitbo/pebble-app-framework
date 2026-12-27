/**
 * The phone's half of a face's own settings page.
 *
 * A face that names `settingsPage` in its appinfo gets a small loader page in its pbw instead of a Clay
 * page. The loader asks this host for the face's app over the settings page bridge, and the app then
 * asks it for the settings, saves each change through it, and pings it while the page is up. The Pebble
 * app never fires showConfiguration for such a face, and the back arrow closes the page without a
 * webviewclosed, so the host works out the visit from the requests themselves.
 *
 * Each save is kept on the phone straight away and shown on the watch as a preview. The watch writes
 * the settings to flash only on a commit, which goes a few seconds after the last change, when the page
 * closes, or once the pings stop. A commit the phone code never got to send is remembered in
 * localStorage and sent at the next launch. The features' hooks run once for each change kept, however
 * many times its commit has to go.
 */

import type { OwnPageChunks } from '../own-page';
import type { ClayConfigItem } from '../clay/types';

/** How long after the last save the commit waits, so a flash write follows a pause in editing rather than every tap. */
export const COMMIT_WAIT_MS = 4000;

/** How long the page can go quiet before the host counts it as gone, which covers the back arrow. */
export const PAGE_SILENT_MS = 15000;

/** The shortest gap between two previews, so a run of quick changes sends only the latest. */
export const PREVIEW_GAP_MS = 400;

/** How often the watch hears that a preview is still wanted while saves wait for their commit. */
export const KEEP_ALIVE_MS = 30000;

/** The longest open waits for the watch's settings after a reinstall, inside the bridge's 30 second answer limit. */
export const OPEN_WAIT_MS = 25000;

/** The localStorage key marking saves the watch has not had as a commit yet. */
export const UNCOMMITTED_KEY = 'own-page-uncommitted';

/** What the page can ask the host. */
export type HostRequest =
  | { method: 'page'; params: { chunk: number } }
  | { method: 'asset'; params: { name: string; chunk: number } }
  | { method: 'open'; params?: Record<string, never> }
  | { method: 'saveSettings'; params: { values: Record<string, unknown> } }
  | { method: 'alive'; params?: Record<string, never> }
  | { method: 'searchPlace'; params: { text: string; timeZone?: boolean } };

/** What the host answers. A failure is an answer too, so the page's promise always settles. */
export type HostReply<T = unknown> = { ok: true; result: T } | { ok: false; error: string };

/** One piece of the page's app or of a picture, and how many pieces there are. */
export interface HostChunk {
  data: string;
  count: number;
}

/** What open answers: everything the page draws itself from. */
export interface HostOpened {
  /** The settings page as a Clay page would be built this time, with the rows the features add. */
  page: ClayConfigItem[];
  /** The saved settings, each wrapped as `{ value }` the way a Clay page hands them back. */
  values: Record<string, unknown>;
  /** The default for each setting, by message key. */
  defaults: Record<string, unknown>;
  /** The watch the page opened from, such as emery or gabbro, or empty when the phone does not say. */
  platform: string;
  /**
   * True when the phone has nothing saved and the watch never sent its settings, so the values are only
   * the defaults. A save then would replace the settings the watch really holds, so the page holds off
   * and asks for open again.
   */
  awaitingWatch?: boolean;
}

/** A place a location search offers, with the value a locationsearch row saves for it. */
export interface PlaceChoice {
  label: string;
  value: string;
}

/** The storage the uncommitted mark lives in, normally localStorage. */
export type MarkStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** What the host leans on. startPebbleApp hands it the pieces the Clay save path already uses. */
export interface SettingsHostOptions {
  /** The page's app and pictures, as the build wrote them. */
  chunks: OwnPageChunks;
  /** Where the uncommitted mark is kept. */
  storage: MarkStorage;
  /** The page opened. Marks the page open and runs each feature's configOpened. */
  visitOpened(): void;
  /** The page went away, whether it closed or went quiet. */
  visitClosed(): void;
  /** Builds what open answers. */
  open(): HostOpened;
  /** Whether the phone has nothing saved and the watch's settings reply can still fill it. */
  awaitingSettings(): boolean;
  /** Asks the watch for its settings again, for an open after one that gave up, since the phone stops asking soon after launch. */
  askSettings(): void;
  /**
   * Keeps the page's values over the saved settings, the way a Clay save keeps them.
   *
   * @return The dict a save sends the watch, which a preview sends too.
   */
  store(values: Record<string, unknown>): AppMessageDict;
  /**
   * Sends the saved settings to the watch as a save, and runs each feature's configSaved when asked.
   *
   * @param done Called once with whether the watch took it.
   * @param hooks True when settings were kept since the last commit went out, so the features run their
   * hooks for them. A commit going again, or one for saves an earlier run kept, runs none, since the
   * features already ran them or started on those settings.
   */
  commit(done: (ok: boolean) => void, hooks: boolean): void;
  /**
   * Sends one dict to the watch through the send queue.
   *
   * @param done Called once the dict settles, whether or not the watch took it.
   */
  send(dict: AppMessageDict, done: () => void): void;
  /**
   * The watch was told to go back to its saved settings. Anything else that reached it during the
   * preview, such as the time zone push, was dropped with the preview, so it goes again.
   */
  previewEnded(): void;
  /** The SETTINGS_PREVIEW key, or undefined for a face that takes commits alone. */
  previewKey?: number;
  /** The places a location search offers for what the wearer typed, each with its zone for a time zone field. */
  searchPlace(text: string, timeZone: boolean): Promise<PlaceChoice[]>;
}

/** The host startPebbleApp drives. */
export interface SettingsHost {
  /**
   * Answers one request from the page.
   *
   * @param request What the page asked.
   * @param respond Settles the page's promise. It is called exactly once.
   */
  answer(request: HostRequest, respond: (reply: HostReply) => void): void;
  /** The page went to pebblejs://close, so the visit ends now. */
  closed(): void;
  /** The watch's settings reply arrived and has been taken in, so an open waiting on it can answer. */
  settingsArrived(): void;
  /** Whether saves kept on the phone, from an earlier run or this one, have not reached the watch as a commit. */
  uncommitted(): boolean;
  /** Sends the saved settings as a commit now, for saves the watch has not had as one. */
  replay(): void;
  /**
   * Tries a commit the watch turned away once more. Each message from the watch calls it, since that is
   * the sign the watch is back in range and listening. A commit already waiting out its gap is left to
   * its timer.
   *
   * Only a watch message and the launch replay retry, so a commit a busy inbox turned away waits for the
   * watch's next message while the watch shows its old settings. A face that polls the weather asks
   * every half hour, which bounds the wait. A retry on each send the watch acks would save it, but needs
   * a cap so a commit the watch keeps refusing is not resent behind every push, and a late save costs less.
   */
  retryFailed(): void;
  /** A restore just sent the watch every setting, so nothing is left to commit. */
  restored(): void;
}

/**
 * Whether a configmessage carries a request for the host, rather than a message a feature answers.
 *
 * @param data What the page sent.
 * @return True when it names one of the host's methods.
 */
export function isHostRequest(data: unknown): data is HostRequest {
  const method = data && typeof data === 'object' ? (data as { method?: unknown }).method : undefined;

  return typeof method === 'string' && HOST_METHODS.indexOf(method) !== -1;
}

/** Every method the host answers. */
const HOST_METHODS = ['page', 'asset', 'open', 'saveSettings', 'alive', 'searchPlace'];

/** One piece of a chunked file, or a failure for a piece that does not exist. */
function chunkReply(chunks: string[] | undefined, index: unknown, what: string): HostReply<HostChunk> {
  if (!chunks || typeof index !== 'number' || index < 0 || index >= chunks.length || Math.floor(index) !== index) {
    return { ok: false, error: `no ${what} chunk ${String(index)}` };
  }

  return { ok: true, result: { data: chunks[index], count: chunks.length } };
}

/** The error text of a throw, whatever was thrown. */
function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Makes the host for a face's own settings page.
 *
 * @param options What the host leans on.
 * @return The host.
 */
export function createSettingsHost(options: SettingsHostOptions): SettingsHost {
  const previewKey = options.previewKey;
  // whether the page is up, as far as the requests show
  let visiting = false;
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  // whether a save is kept on the phone that the watch has not had as a commit
  let dirty = options.storage.getItem(UNCOMMITTED_KEY) === '1';
  // whether this run kept a save since the last commit went out, which the features' hooks are owed for.
  // a mark from an earlier run owes none, since the features started on those settings
  let hooksOwed = false;
  let commitTimer: ReturnType<typeof setTimeout> | null = null;
  let committing = false;
  // a commit asked for while one was out, which goes once that one settles
  let commitAgain = false;
  // the last commit failed, so the next message from the watch tries it again
  let commitFailed = false;
  // the latest preview waiting for the gap, and whether one is out
  let pendingPreview: AppMessageDict | null = null;
  let previewBusy = false;
  let previewTimer: ReturnType<typeof setTimeout> | null = null;
  let lastPreviewAt = -Infinity;
  // when the watch last heard a preview or a keep-alive, and whether it is still showing one
  let lastWatchAt = -Infinity;
  let previewing = false;
  // opens waiting on the watch's settings reply, and whether the reply came or the wait gave up
  let waitingOpens: Array<(reply: HostReply) => void> = [];
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let settingsSettled = false;
  let openGaveUp = false;

  /** Marks or clears the saves waiting on a commit, in memory and in storage alike. */
  function setDirty(value: boolean): void {
    dirty = value;

    if (value) {
      options.storage.setItem(UNCOMMITTED_KEY, '1');
    } else {
      options.storage.removeItem(UNCOMMITTED_KEY);
    }
  }

  /** Starts the visit on the first request, and pushes back the silence that ends it. */
  function touch(): void {
    if (!visiting) {
      visiting = true;
      options.visitOpened();
    }

    if (silenceTimer) {
      clearTimeout(silenceTimer);
    }

    silenceTimer = setTimeout(endVisit, PAGE_SILENT_MS);
  }

  /**
   * Ends the visit. Saves still waiting go as a commit, and a watch left showing a preview with nothing
   * to commit is told to go back to what it saved.
   */
  function endVisit(): void {
    if (!visiting) {
      return;
    }

    visiting = false;

    if (silenceTimer) {
      clearTimeout(silenceTimer);
      silenceTimer = null;
    }

    // a commit still out ends the preview itself when it lands, and one that fails goes again, so the
    // end only goes for a watch left on a preview with nothing on its way to it
    if (dirty) {
      commitNow();
    } else if (previewing && !committing) {
      sendEnd();
    }

    options.visitClosed();
  }

  /** Sends the saves waiting as a commit, or queues one behind a commit already out. */
  function commitNow(): void {
    if (commitTimer) {
      clearTimeout(commitTimer);
      commitTimer = null;
    }

    if (!dirty) {
      return;
    }

    if (committing) {
      commitAgain = true;
      return;
    }

    // the commit carries the newest values, so a preview still waiting for its gap has nothing to add.
    // one already in the queue lands first, since the queue keeps its order, and the commit then ends it
    pendingPreview = null;

    if (previewTimer) {
      clearTimeout(previewTimer);
      previewTimer = null;
    }

    // the hooks go with the first commit for a change, so a commit going again leaves them out. each
    // configSaved takes its feature's snapshot from the open, and a second finds none and refetches
    const hooks = hooksOwed;

    committing = true;
    commitFailed = false;
    dirty = false;
    hooksOwed = false;

    let settled = false;
    const done = (ok: boolean) => {
      if (settled) {
        return;
      }

      settled = true;
      committing = false;

      if (ok) {
        previewing = false;

        // a save that came in while the commit was out is still waiting, so the mark stays for it
        if (!dirty) {
          setDirty(false);
        }
      } else {
        // the watch's next message tries it again, and the mark keeps it for the next launch. a save
        // made out of range then lands when the watch comes back rather than on a timer that spends its
        // tries while the watch is away
        commitFailed = true;
        setDirty(true);
      }

      if (commitAgain) {
        commitAgain = false;
        commitNow();
      }
    };

    try {
      options.commit(done, hooks);
    } catch (error) {
      console.error('settings host: the commit threw', error);
      // a throw comes before the hooks, so the change still owes them and the next try runs them
      hooksOwed = hooksOwed || hooks;
      done(false);
    }
  }

  /** Waits out the commit gap from the last save. */
  function scheduleCommit(): void {
    if (commitTimer) {
      clearTimeout(commitTimer);
    }

    commitTimer = setTimeout(commitNow, COMMIT_WAIT_MS);
  }

  /** Sends the latest preview once the gap since the last one has passed and none is out. */
  function pumpPreview(): void {
    if (previewBusy || !pendingPreview || previewTimer) {
      return;
    }

    const wait = lastPreviewAt + PREVIEW_GAP_MS - Date.now();

    if (wait > 0) {
      previewTimer = setTimeout(() => {
        previewTimer = null;
        pumpPreview();
      }, wait);
      return;
    }

    const dict = pendingPreview;

    pendingPreview = null;
    previewBusy = true;
    lastPreviewAt = Date.now();
    lastWatchAt = lastPreviewAt;
    previewing = true;
    options.send(dict, () => {
      previewBusy = false;
      pumpPreview();
    });
  }

  /** Tells the watch to go back to what it saved. */
  function sendEnd(): void {
    if (previewKey === undefined) {
      return;
    }

    previewing = false;
    options.send({ [previewKey]: 0 }, () => undefined);
    options.previewEnded();
  }

  /**
   * The page's ping. A watch still showing a preview while saves wait hears it is wanted, so its own
   * timeout does not put it back.
   */
  function alive(): void {
    // no keep-alive while a commit is out. one queued behind it would land after it and put the watch
    // back on a preview the phone no longer thinks is on
    if (previewKey !== undefined && dirty && !committing && previewing && Date.now() - lastWatchAt >= KEEP_ALIVE_MS) {
      lastWatchAt = Date.now();
      options.send({ [previewKey]: 1 }, () => undefined);
    }
  }

  /** Keeps the values, previews them, and waits out the commit gap. */
  function save(values: Record<string, unknown>): HostReply<null> {
    const dict = options.store(values);

    setDirty(true);
    hooksOwed = true;

    if (previewKey !== undefined) {
      pendingPreview = Object.assign({}, dict, { [previewKey]: 1 });
      pumpPreview();
    }

    scheduleCommit();

    return { ok: true, result: null };
  }

  /**
   * Answers every open waiting on the watch's settings. A wait that gave up says so in its answer and
   * settles nothing, so the page's next open waits for the reply again.
   */
  function releaseOpens(gaveUp: boolean): void {
    openGaveUp = gaveUp;

    if (!gaveUp) {
      settingsSettled = true;
    }

    if (openTimer) {
      clearTimeout(openTimer);
      openTimer = null;
    }

    const waiting = waitingOpens;

    waitingOpens = [];
    waiting.forEach((respond) => respond(openReply(gaveUp)));
  }

  /** What open answers, or a failure when building the page threw. */
  function openReply(gaveUp: boolean = false): HostReply<HostOpened> {
    try {
      const opened = options.open();

      return { ok: true, result: gaveUp ? Object.assign({}, opened, { awaitingWatch: true }) : opened };
    } catch (error) {
      console.error('settings host: open threw', error);
      return { ok: false, error: errorText(error) };
    }
  }

  /**
   * Answers open. After a reinstall the phone has nothing saved, so it waits for the watch's settings
   * reply. If the reply has not come within OPEN_WAIT_MS it answers with the defaults and awaitingWatch.
   * An open after one that gave up asks the watch again, since the phone's own asks stop soon after
   * launch and nothing else would bring the reply.
   */
  function open(respond: (reply: HostReply) => void): void {
    if (settingsSettled || !options.awaitingSettings()) {
      respond(openReply());
      return;
    }

    waitingOpens.push(respond);

    if (!openTimer) {
      openTimer = setTimeout(() => releaseOpens(true), OPEN_WAIT_MS);

      if (openGaveUp) {
        options.askSettings();
      }
    }
  }

  /** Settles a promise into a reply, whichever way it goes. */
  function settle(promise: Promise<unknown>, respond: (reply: HostReply) => void): void {
    promise.then(
      (result) => respond({ ok: true, result: result === undefined ? null : result }),
      (error: unknown) => respond({ ok: false, error: errorText(error) })
    );
  }

  return {
    answer(request, respond) {
      let answered = false;
      const once = (reply: HostReply) => {
        if (!answered) {
          answered = true;
          respond(reply);
        }
      };

      try {
        touch();

        const params = (request.params || {}) as Record<string, unknown>;

        switch (request.method) {
          case 'page':
            once(chunkReply(options.chunks.page, params.chunk, 'page'));
            break;
          case 'asset':
            once(chunkReply(options.chunks.assets[String(params.name)], params.chunk, `asset ${String(params.name)}`));
            break;
          case 'open':
            open(once);
            break;
          case 'saveSettings':
            once(save(params.values && typeof params.values === 'object' ? (params.values as Record<string, unknown>) : {}));
            break;
          case 'alive':
            alive();
            once({ ok: true, result: null });
            break;
          case 'searchPlace':
            settle(options.searchPlace(String(params.text || ''), params.timeZone === true), once);
            break;
          default:
            once({ ok: false, error: `unknown method ${String((request as { method?: unknown }).method)}` });
        }
      } catch (error) {
        console.error('settings host: a request threw', error);
        once({ ok: false, error: errorText(error) });
      }
    },

    closed() {
      endVisit();
    },

    settingsArrived() {
      releaseOpens(false);
    },

    uncommitted() {
      return dirty;
    },

    replay() {
      setDirty(true);
      commitNow();
    },

    retryFailed() {
      // a save made after the failure waits out its gap, so a message from the watch mid-edit does
      // not pull the flash write forward
      if (!commitFailed || !dirty || committing || commitTimer) {
        return;
      }

      commitNow();
    },

    restored() {
      if (!committing) {
        setDirty(false);
      }
    },
  };
}

export default { createSettingsHost, isHostRequest, COMMIT_WAIT_MS, PAGE_SILENT_MS, PREVIEW_GAP_MS, KEEP_ALIVE_MS, OPEN_WAIT_MS, UNCOMMITTED_KEY };
