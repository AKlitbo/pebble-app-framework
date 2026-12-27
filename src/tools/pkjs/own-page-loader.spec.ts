/**
 * Specs for the loader a face's own settings page opens with.
 *
 * The bridge answers `{ error }` when the phone code was not listening yet, which happens on the first
 * ask after the Pebble app starts the phone code for the page. The loader asks once more for that and
 * for nothing else, since the host's own refusals would only fail again. An old Pebble app has no
 * bridge at all, and the wearer has to be told to update rather than left on the loading line.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { NO_BRIDGE, PKJS_WAIT_MS, makeAsk, startLoader, whenPkjsUp } from './own-page-loader';
import type { BridgeMessage } from './own-page-loader';

/** A send that answers each message with the next reply in turn and counts the messages. */
function scriptedSend(replies: unknown[]): { send: (message: BridgeMessage) => Promise<unknown>; sent: BridgeMessage[] } {
  const sent: BridgeMessage[] = [];

  return {
    sent,
    send: async (message) => {
      sent.push(message);
      return replies[sent.length - 1];
    },
  };
}

describe('makeAsk', () => {
  /** The first ask often lands before the phone code listens, and giving up on it would leave the page failed on every cold open. */
  test('asks once more after the bridge says nothing was listening', async () => {
    const { send, sent } = scriptedSend([{ error: 'no listener' }, { ok: true, result: 'chunk' }]);
    const ask = makeAsk(send);

    const result = [await ask('page', { chunk: 0 }), sent.length];

    expect(result).toEqual(['chunk', 2]);
  });

  /** The host's refusal would come back the same, so asking again only doubles the wait before the wearer sees why. */
  test('does not ask again after the host refuses, and throws its reason', async () => {
    const { send, sent } = scriptedSend([{ ok: false, error: 'no such chunk' }, { ok: true, result: 'chunk' }]);
    const ask = makeAsk(send);

    const result = await ask('page', { chunk: 9 }).catch((error: Error) => [error.message, sent.length]);

    expect(result).toEqual(['no such chunk', 1]);
  });
});

describe('whenPkjsUp', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Phone code that crashed never says it is up, and waiting on it for good would leave the wearer on the loading line. */
  test('asks anyway once the wait passes with no ready', async () => {
    vi.useFakeTimers();
    let up = false;

    whenPkjsUp({ readyTargets: () => [], addEventListener: () => undefined } as never).then(() => {
      up = true;
    });
    await vi.advanceTimersByTimeAsync(PKJS_WAIT_MS);

    const result = up;

    expect(result).toBe(true);
  });
});

describe('startLoader', () => {
  /** The emulator and an old Pebble app have no bridge, so the page has to say what to do rather than sit on its loading line. */
  test('tells the wearer to update the Pebble app when there is no bridge', async () => {
    const root = { textContent: 'Loading settings' };
    const fakeDocument = { getElementById: () => root } as unknown as Document;

    await startLoader({ document: fakeDocument, Pebble: {} });

    const result = root.textContent;

    expect(result).toBe(NO_BRIDGE);
  });
});
