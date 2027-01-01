/**
 * Specs for keeping a settings page's own keys off the watch.
 *
 * A key the watch was never built for only spends room in its inbox, so a save that let one through is the
 * bug worth pinning, and so is a face without the keys losing its save to a throw.
 */

import { describe, expect, test } from 'vitest';
import { phoneOnlyKeys } from './phone-only-keys';

/** The feature for two page keys, started with the message keys a face gives it. */
function started(messageKeys: Record<string, number>) {
  return phoneOnlyKeys(['BUILDER_PIN', 'BUILDER_LIBRARY'])({ messageKeys, defaults: {}, queueSend: () => {}, refetchDelayMs: 0, providers: null });
}

describe('phoneOnlyKeys', () => {
  /** A library of several saved entries reaching the watch spent hundreds of bytes of its inbox on every save, on a key no watch code reads. */
  test('takes the page keys out of what a save or restore sends the watch', () => {
    const hooks = started({ BUILDER_PIN: 10071, BUILDER_LIBRARY: 10070, LAYOUT: 10002 });
    const dict: Record<number, string | number> = { 10071: '1', 10070: '{"entries":[]}', 10002: '6,0,0,2,1' };

    hooks.settingsOut?.(dict);

    expect(dict).toEqual({ 10002: '6,0,0,2,1' });
  });

  /** A face that never declared the keys has nothing to take out, and a throw would skip the hook. */
  test('leaves the save alone on a face without the keys', () => {
    const hooks = started({ LAYOUT: 10002 });
    const dict: Record<number, string | number> = { 10002: '6,0,0,2,1' };

    hooks.settingsOut?.(dict);

    expect(dict).toEqual({ 10002: '6,0,0,2,1' });
  });
});
