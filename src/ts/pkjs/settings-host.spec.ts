// @vitest-environment jsdom
/**
 * Specs for the settings host, the phone's half of a face's own settings page.
 *
 * The Pebble app fires nothing when the wearer backs out of the page, so the host works the visit out
 * from the page's requests, and the watch only writes flash when the host commits. The parts worth
 * pinning are the timing: one commit for a run of saves, a commit that still goes when the page closes
 * or goes quiet, a failed commit tried again, saves an earlier run never committed sent at the next
 * launch, the features' hooks run once for each change however often its commit goes, and an open
 * after a reinstall that waits for the watch without running past the bridge's answer limit and says
 * so when it gives up. The second half drives startPebbleApp with a built page, so the open and the save are
 * checked against what a Clay page gives.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { createSettingsHost, isHostRequest, COMMIT_WAIT_MS, KEEP_ALIVE_MS, OPEN_WAIT_MS, PAGE_SILENT_MS, PREVIEW_GAP_MS, UNCOMMITTED_KEY } from './settings-host';
import type { HostReply, HostRequest, SettingsHostOptions } from './settings-host';
import app, { ownSettingsPage } from './app';
import type { Feature } from './feature';
import type { ClayConfigItem } from '../clay/types';
import { installFakeXhr } from '../testing/xhr';
import { stubModuleLoad } from '../testing/module-load';
import { withFakePebble } from '../testing/pebble';
import type { FakePebble } from '../testing/pebble';

// the page the build writes into the phone code, which a spec sets to stand for a face with its own page
const pageCode = vi.hoisted(() => ({ current: null as unknown }));

vi.mock('../own-page/index', () => ({
  get ownPage() {
    return pageCode.current;
  },
}));

/** The preview key number the host specs use. */
const PREVIEW = 99;

/** A host on fakes, with every call it makes recorded. */
function fakeHost(overrides: Partial<SettingsHostOptions> = {}) {
  const commits: Array<(ok: boolean) => void> = [];
  const hooks: boolean[] = [];
  const sends: AppMessageDict[] = [];
  const calls = { opened: 0, closed: 0, asks: 0 };
  const host = createSettingsHost({
    chunks: { page: ['aaa', 'bbb'], assets: { 'thumbs/clock.png': ['ccc'] } },
    storage: localStorage,
    visitOpened: () => {
      calls.opened++;
    },
    visitClosed: () => {
      calls.closed++;
    },
    open: () => ({ page: [], values: {}, defaults: {}, platform: 'emery' }),
    awaitingSettings: () => false,
    askSettings: () => {
      calls.asks++;
    },
    store: (values) => ({ ...values }) as AppMessageDict,
    commit: (done, withHooks) => {
      commits.push(done);
      hooks.push(withHooks);
    },
    send: (dict, done) => {
      sends.push(dict);
      done();
    },
    previewKey: PREVIEW,
    searchPlace: () => Promise.resolve([]),
    previewEnded: () => undefined,
    ...overrides,
  });

  /** Sends one request and hands back what the host answered, if it answered yet. */
  const ask = (request: HostRequest) => {
    let reply: HostReply | undefined;

    host.answer(request, (answer) => {
      reply = answer;
    });

    return () => reply;
  };

  const save = (values: Record<string, unknown>) => ask({ method: 'saveSettings', params: { values } });

  return { host, commits, hooks, sends, calls, ask, save };
}

describe('the settings host', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Each feature's configOpened snapshots the settings before the visit, so running it per request would lose what the visit changed. */
  test('opens the visit once, on the first request', () => {
    const { calls, ask } = fakeHost();

    ask({ method: 'page', params: { chunk: 0 } });
    ask({ method: 'page', params: { chunk: 1 } });
    ask({ method: 'open' });

    expect(calls.opened).toBe(1);
  });

  /** A commit is a flash write on the watch, so a run of taps has to make one rather than one each. */
  test('makes one commit for several saves inside the wait', () => {
    const { commits, save } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(1000);
    save({ A: 2 });
    vi.advanceTimersByTime(1000);
    save({ A: 3 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);

    expect(commits).toHaveLength(1);
  });

  /** A visit that only looked at the settings has nothing to write, so the watch must not save. */
  test('commits nothing when the page closes with no save', () => {
    const { host, commits, ask } = fakeHost();

    ask({ method: 'open' });
    host.closed();

    expect(commits).toHaveLength(0);
  });

  /** The commit waits for the wearer to stop, so it counts from the last change rather than the first. */
  test('waits out the gap from the last save before committing', () => {
    const { commits, save } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS - 1000);
    save({ A: 2 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS - 1000);

    expect(commits).toHaveLength(0);
  });

  /** A wearer who taps Done straight after a change would otherwise leave it as a preview the watch drops. */
  test('commits straight away when the page closes', () => {
    const { host, commits, save } = fakeHost();

    save({ A: 1 });
    host.closed();

    expect(commits).toHaveLength(1);
  });

  /** The back arrow fires nothing, so the pings stopping is the only sign the page is gone. */
  test('ends the visit once the page goes quiet', () => {
    const { calls, ask } = fakeHost();

    ask({ method: 'open' });
    vi.advanceTimersByTime(PAGE_SILENT_MS);

    expect(calls.closed).toBe(1);
  });

  /** A message is the sign the watch is back, and without a try then the watch would drop the change after its timeout. */
  test('tries a failed commit again on the next message from the watch', () => {
    const { host, commits, save } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    commits[0](false);
    host.retryFailed();

    expect(commits).toHaveLength(2);
  });

  /** A try while the watch is out of range only fails again, so a failed commit waits for the watch rather than for a ping. */
  test('leaves a failed commit for the watch rather than the next ping', () => {
    const { commits, save, ask } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    commits[0](false);
    ask({ method: 'alive' });

    expect(commits).toHaveLength(1);
  });

  /** With the page gone, a failed commit waits for the watch's next message or the next launch, however long that takes. */
  test('sends a failed commit on no timer once the page has gone', () => {
    const { host, commits, save } = fakeHost();

    save({ A: 1 });
    host.closed();
    commits[0](false);
    vi.advanceTimersByTime(10 * 60 * 1000);

    expect(commits).toHaveLength(1);
  });

  /** A page backed out of while the commit kept failing still gets the commit tried once the pings stop. */
  test('tries a failed commit again when the page goes quiet', () => {
    const { commits, save } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    commits[0](false);
    vi.advanceTimersByTime(PAGE_SILENT_MS);

    expect(commits).toHaveLength(2);
  });

  /** Each configSaved takes its feature's snapshot, so a second for the same change finds none and refetches the weather for nothing. */
  test('runs the hooks once for a change however often its commit goes', () => {
    const { host, commits, hooks, save } = fakeHost();

    save({ A: 1 });
    host.closed();
    commits[0](false);
    host.retryFailed();

    expect(commits).toHaveLength(2);
    expect(hooks).toEqual([true, false]);
  });

  /** A commit that throws never reached the hooks, so leaving them out of its retry would keep the weather on the old settings. */
  test('runs the hooks on the retry of a commit that threw', () => {
    const result: boolean[] = [];
    const { host, save } = fakeHost({
      commit: (_done, withHooks) => {
        result.push(withHooks);

        if (result.length === 1) {
          throw new Error('bad settings');
        }
      },
    });

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    host.retryFailed();

    expect(result).toEqual([true, true]);
  });

  /** An end queued behind a commit that then fails would put the watch back on its old settings while the phone holds the new ones. */
  test('sends no end while a commit is still out', () => {
    const { host, commits, sends, save } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    host.closed();

    const result = sends.filter((dict) => dict[PREVIEW] === 0);

    expect(commits).toHaveLength(1);
    expect(result).toEqual([]);
  });

  /** The phone can stop the phone code before the commit, and the watch would revert with no one to send it again. */
  test('keeps a mark in storage until the commit lands', () => {
    const { commits, save } = fakeHost();

    save({ A: 1 });
    const marked = localStorage.getItem(UNCOMMITTED_KEY);

    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    commits[0](true);

    const result = localStorage.getItem(UNCOMMITTED_KEY);

    expect(marked).toBe('1');
    expect(result).toBeNull();
  });

  /** A commit the watch turned away has to reach it at the next launch if no message comes first, so the mark stays. */
  test('keeps the mark for the next launch when the commit fails', () => {
    const { commits, save } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    commits[0](false);

    const result = localStorage.getItem(UNCOMMITTED_KEY);

    expect(result).toBe('1');
  });

  /** The mark left by a run that was stopped is what tells the next launch to send the settings again. */
  test('reads a mark from an earlier run as saves still to commit', () => {
    localStorage.setItem(UNCOMMITTED_KEY, '1');
    const { host, commits } = fakeHost();

    const result = host.uncommitted();

    host.replay();

    expect(result).toBe(true);
    expect(commits).toHaveLength(1);
  });

  /** A run of quick changes would flood the watch's inbox, so only the newest goes once the gap passes. */
  test('previews the first save at once and only the newest after the gap', () => {
    const { sends, save } = fakeHost();

    save({ A: 1 });
    save({ A: 2 });
    save({ A: 3 });
    vi.advanceTimersByTime(PREVIEW_GAP_MS);

    expect(sends).toEqual([
      { A: 1, [PREVIEW]: 1 },
      { A: 3, [PREVIEW]: 1 },
    ]);
  });

  /** A keep-alive queued behind a commit lands after it, and the watch would sit on a preview the phone thinks is over. */
  test('sends no keep-alive while a commit is out', () => {
    const { commits, sends, save, ask } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);

    for (let elapsed = 0; elapsed < KEEP_ALIVE_MS; elapsed += 5000) {
      vi.advanceTimersByTime(5000);
      ask({ method: 'alive' });
    }

    const result = sends.filter((dict) => Object.keys(dict).length === 1 && dict[PREVIEW] === 1);

    expect(commits).toHaveLength(1);
    expect(result).toEqual([]);
  });

  /** A face that never declared the preview key would get a key it cannot read on every save. */
  test('sends no previews for a face without the preview key', () => {
    const { sends, save } = fakeHost({ previewKey: undefined });

    save({ A: 1 });

    expect(sends).toHaveLength(0);
  });

  /** The watch reverts a preview after 90 seconds alone, so saves still waiting on a commit need it kept alive. */
  test('keeps the watch preview alive while a commit keeps failing', () => {
    const { commits, sends, save, ask } = fakeHost();

    save({ A: 1 });
    vi.advanceTimersByTime(COMMIT_WAIT_MS);
    commits[0](false);

    for (let elapsed = 0; elapsed < KEEP_ALIVE_MS; elapsed += 5000) {
      vi.advanceTimersByTime(5000);
      ask({ method: 'alive' });
      commits[commits.length - 1](false);
    }

    const result = sends.filter((dict) => Object.keys(dict).length === 1 && dict[PREVIEW] === 1);

    expect(result).toHaveLength(1);
  });

  /** After a reinstall the phone has nothing saved, so answering at once would open the page on defaults. */
  test('holds open until the watch settings arrive', () => {
    const { host, ask } = fakeHost({ awaitingSettings: () => true });

    const reply = ask({ method: 'open' });
    const before = reply();

    host.settingsArrived();

    const result = reply();

    expect(before).toBeUndefined();
    expect(result).toEqual({ ok: true, result: { page: [], values: {}, defaults: {}, platform: 'emery' } });
  });

  /** The bridge gives up on an answer after 30 seconds, so a watch that never replies must not leave the page waiting past it. */
  test('answers open by the wait cap when the watch never replies', () => {
    const { ask } = fakeHost({ awaitingSettings: () => true });

    const reply = ask({ method: 'open' });

    vi.advanceTimersByTime(OPEN_WAIT_MS);

    const result = reply();

    expect(result).toMatchObject({ ok: true });
  });

  /** An open that gave up hands over only the defaults, and a save from them would replace the settings the watch really holds. */
  test('says the watch never answered when open gives up waiting', () => {
    const { ask } = fakeHost({ awaitingSettings: () => true });

    const reply = ask({ method: 'open' });

    vi.advanceTimersByTime(OPEN_WAIT_MS);

    const result = reply();

    expect(result).toEqual({ ok: true, result: { page: [], values: {}, defaults: {}, platform: 'emery', awaitingWatch: true } });
  });

  /** The page asks again once the watch is back, and an answer straight away would open it on the defaults the first open turned down. */
  test('waits for the watch again on an open after one that gave up', () => {
    const { ask } = fakeHost({ awaitingSettings: () => true });

    ask({ method: 'open' });
    vi.advanceTimersByTime(OPEN_WAIT_MS);

    const result = ask({ method: 'open' })();

    expect(result).toBeUndefined();
  });

  /** The phone stops asking a few seconds after launch, so a page trying again would wait out the cap each time with no reply on its way. */
  test('asks the watch again on an open after one that gave up', () => {
    const { calls, ask } = fakeHost({ awaitingSettings: () => true });

    ask({ method: 'open' });
    vi.advanceTimersByTime(OPEN_WAIT_MS);
    const before = calls.asks;

    ask({ method: 'open' });

    expect(before).toBe(0);
    expect(calls.asks).toBe(1);
  });

  /** A chunk past the end has to fail as an answer, or the loader would wait on a promise that never settles. */
  test('answers a chunk past the end with a failure', () => {
    const { ask } = fakeHost();

    const result = ask({ method: 'page', params: { chunk: 2 } })();

    expect(result).toEqual({ ok: false, error: 'no page chunk 2' });
  });

  /** A feature's own message from a Clay page carries no method, and the host must leave it to the features. */
  test('leaves a message with no host method to the features', () => {
    const result = isHostRequest({ readPlugin: 'uuid' });

    expect(result).toBe(false);
  });
});

describe('ownSettingsPage', () => {
  /**
   * A face's own app draws rows no Clay component does, such as a layout builder. The Clay open falls
   * back to the bare page for those, which drops the plugin choice a feature adds to a select, and the
   * build would then count one choice too few and turn the saved choice away on the watch.
   */
  test('keeps the rows the features add on a page no Clay component draws', () => {
    const settingsConfig = [{ type: 'layoutBuilder', messageKey: 'LAYOUT' }] as ClayConfigItem[];
    const feature = { page: (config: ClayConfigItem[]) => [...config, { type: 'text', defaultValue: 'From the feature' }] };

    const result = ownSettingsPage({ settingsConfig }, [feature], { config: settingsConfig, customFn: null });

    expect(result).toEqual([...settingsConfig, { type: 'text', defaultValue: 'From the feature' }]);
  });
});

describe('startPebbleApp with its own settings page', () => {
  const keys = {
    SETTINGS_REQUEST: 'SETTINGS_REQUEST',
    SETTINGS_FRESH: 'SETTINGS_FRESH',
    SETTINGS_PREVIEW: 'SETTINGS_PREVIEW',
    CLOCK_DATE_FORMAT: 'CLOCK_DATE_FORMAT',
    APPEARANCE_THEME: 'APPEARANCE_THEME',
    WEATHER_PROVIDER: 'WEATHER_PROVIDER',
    WEATHER_API_KEY: 'WEATHER_API_KEY',
  };

  // the real Clay reads the page's { value } wrapper off each setting, saves the result, and turns it
  // into the dict a save sends
  class FakeClay {
    registerComponent() {}
    getSettings(json: string) {
      const settings = JSON.parse(json);
      const kept: Record<string, unknown> = {};

      Object.keys(settings).forEach((key) => {
        const setting = settings[key];

        kept[key] = setting && typeof setting === 'object' ? setting.value : setting;
      });
      localStorage.setItem('clay-settings', JSON.stringify(kept));
      return { ...kept };
    }
    generateUrl() {
      return '';
    }
  }

  const page: ClayConfigItem[] = [
    { type: 'select', messageKey: 'CLOCK_DATE_FORMAT', defaultValue: '%Y-%m-%d', options: [] },
    { type: 'select', messageKey: 'APPEARANCE_THEME', defaultValue: '0', options: [] },
  ];

  let pebble: FakePebble;
  let restoreLoad: () => void;

  /** Asks the running app's host something the way the page does, and hands back the answer. */
  async function askPage(method: string, params: unknown = {}): Promise<HostReply> {
    let reply: HostReply | undefined;

    pebble.fire('configmessage', {
      data: { method, params },
      respond: (answer: HostReply) => {
        reply = answer;
      },
    });
    await vi.advanceTimersByTimeAsync(0);

    return reply as HostReply;
  }

  /** Every dict sent to the watch that carries settings. */
  function settingsSends() {
    return pebble.sendAppMessage.mock.calls.map(([dict]) => dict).filter((dict) => 'CLOCK_DATE_FORMAT' in dict);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    installFakeXhr();
    pebble = withFakePebble();
    pebble.platform = 'gabbro';
    pageCode.current = { page: ['xyz'], assets: {} };
    restoreLoad = stubModuleLoad((id) => (id === 'message_keys' ? keys : id === '@rebble/clay/src/js/index' ? FakeClay : undefined));
  });

  afterEach(() => {
    restoreLoad();
    pebble.restore();
    pageCode.current = null;
    vi.useRealTimers();
  });

  /**
   * A message is the sign the watch is back in range, so a commit it turned away while out of range
   * goes then, and the refresh tick in between sends nothing that would only fail again.
   */
  test('sends a failed commit again on the next message from the watch and not on the refresh tick', async () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y' }));
    app.startPebbleApp({ settingsConfig: page });
    pebble.fire('ready');
    pebble.answer = 'nack';
    await askPage('saveSettings', { values: { CLOCK_DATE_FORMAT: '%Y-%m-%d' } });
    await vi.advanceTimersByTimeAsync(60 * 1000);
    const failed = settingsSends().length;

    await vi.advanceTimersByTimeAsync(10 * 60 * 1000);
    const waited = settingsSends().length;

    pebble.answer = 'ack';

    pebble.fire('appmessage', { payload: { APPEARANCE_THEME: 0 } });

    const result = settingsSends().length;

    expect(waited).toBe(failed);
    expect(result).toBe(failed + 1);
  });

  /** The page draws the rows the features add, so open has to hand over the page a Clay page would be built from this time. */
  test('opens with the folded page, the wrapped settings, the defaults, and the platform', async () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y' }));
    const feature: Feature = () => ({ page: (config) => [...config, { type: 'text', defaultValue: 'From the feature' }] });

    app.startPebbleApp({ settingsConfig: page, features: [feature] });

    const result = await askPage('open');

    expect(result).toEqual({
      ok: true,
      result: {
        page: [...page, { type: 'text', defaultValue: 'From the feature' }],
        values: { CLOCK_DATE_FORMAT: { value: '%d.%m.%Y' } },
        defaults: { CLOCK_DATE_FORMAT: '%Y-%m-%d', APPEARANCE_THEME: '0' },
        platform: 'gabbro',
      },
    });
  });

  /** The page sends only the keys it holds, and Clay's save writes over everything, so a setting it left out would be lost. */
  test('keeps a save over the stored settings and commits the dict a Clay save sends', async () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y', APPEARANCE_THEME: '2' }));
    app.startPebbleApp({ settingsConfig: page });

    await askPage('saveSettings', { values: { APPEARANCE_THEME: { value: '5' } } });
    await vi.advanceTimersByTimeAsync(COMMIT_WAIT_MS);

    const result = settingsSends();

    expect(result).toEqual([
      { CLOCK_DATE_FORMAT: '%d.%m.%Y', APPEARANCE_THEME: '5', SETTINGS_FRESH: 0, SETTINGS_PREVIEW: 1 },
      { CLOCK_DATE_FORMAT: '%d.%m.%Y', APPEARANCE_THEME: '5', SETTINGS_FRESH: 0 },
    ]);
  });

  /** A feature page hook that throws would leave the wearer with no settings page at all, where a Clay page opens without its rows. */
  test('opens the face page when a feature page hook throws', async () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y' }));
    const feature: Feature = () => ({
      page: () => {
        throw new Error('bad saved value');
      },
    });

    app.startPebbleApp({ settingsConfig: page, features: [feature] });

    const result = await askPage('open');

    expect(result).toMatchObject({ ok: true, result: { page } });
  });

  /** The features started on the replayed settings with no snapshot from before them, so a configSaved would refetch everything for nothing. */
  test('runs no feature hooks for a replay at launch', () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y' }));
    localStorage.setItem(UNCOMMITTED_KEY, '1');
    const configSaved = vi.fn();

    app.startPebbleApp({ settingsConfig: page, features: [() => ({ configSaved })] });
    pebble.fire('ready');

    pebble.fire('appmessage', { payload: { SETTINGS_REQUEST: 1, SETTINGS_FRESH: 0, CLOCK_DATE_FORMAT: '%Y-%m-%d' } });

    expect(configSaved).not.toHaveBeenCalled();
  });

  /** A save this run made is a change the features have not refetched for, so a commit the settings reply sends early still owes them their hooks. */
  test('runs the feature hooks for a save of this run that the settings reply commits', async () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y' }));
    const configSaved = vi.fn();

    app.startPebbleApp({ settingsConfig: page, features: [() => ({ configSaved })] });
    pebble.fire('ready');
    await askPage('saveSettings', { values: { APPEARANCE_THEME: '5' } });

    pebble.fire('appmessage', { payload: { SETTINGS_REQUEST: 1, SETTINGS_FRESH: 0, CLOCK_DATE_FORMAT: '%Y-%m-%d' } });

    expect(configSaved).toHaveBeenCalledTimes(1);
  });

  /** A run stopped before its commit leaves the watch to revert the change, so the next launch sends it as a save. */
  test('sends saves an earlier run never committed once the watch settings arrive', () => {
    localStorage.setItem('clay-settings', JSON.stringify({ CLOCK_DATE_FORMAT: '%d.%m.%Y' }));
    localStorage.setItem(UNCOMMITTED_KEY, '1');
    app.startPebbleApp({ settingsConfig: page });
    pebble.fire('ready');

    pebble.fire('appmessage', { payload: { SETTINGS_REQUEST: 1, SETTINGS_FRESH: 0, CLOCK_DATE_FORMAT: '%Y-%m-%d' } });

    const result = settingsSends();

    expect(result).toEqual([{ CLOCK_DATE_FORMAT: '%d.%m.%Y', SETTINGS_FRESH: 0 }]);
  });
});
