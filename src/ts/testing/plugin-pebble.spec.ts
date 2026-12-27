/**
 * Specs for the fake plugin runtime's `invoke`.
 *
 * A plugin app's specs run its action handler through `invoke` the way the watch does when the
 * wearer picks a `pluginAction`. What is worth pinning is that the fake answers the way the Pebble
 * app does: a second answer is ignored, and a handler that fails before answering is answered
 * `UNKNOWN`.
 */

import { describe, test, expect } from 'vitest';
import { fakePluginPebble } from './plugin-pebble';

describe('fakePluginPebble invoke', () => {
  /** The Pebble app ignores a second answer, so a spec must see the first. */
  test('keeps the first answer', async () => {
    const phone = fakePluginPebble();

    phone.pebble.registerActionHandler((request, respond) => {
      respond.ok({ text: 'first' });
      respond.error('UNKNOWN', 'second');
    });

    const result = await phone.invoke('complete');

    expect(result).toEqual({ ok: { text: 'first' } });
  });

  /** The Pebble app answers a handler that throws or rejects before answering as UNKNOWN, with the error as text. */
  test.each([
    ['throws', () => { throw new Error('boom'); }],
    ['rejects', () => Promise.reject(new Error('boom'))],
  ])('answers UNKNOWN for a handler that %s before answering', async (label, handler) => {
    const phone = fakePluginPebble();

    phone.pebble.registerActionHandler(handler);

    const result = await phone.invoke('complete');

    expect(result).toEqual({ error: { code: 'UNKNOWN', message: 'Error: boom' } });
  });
});
