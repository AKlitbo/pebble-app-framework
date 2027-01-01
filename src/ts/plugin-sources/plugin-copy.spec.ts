/**
 * Specs for the phone's copy of what each plugin last served.
 *
 * The Plugin panel editor offers each number field its gauge choices from the copy, so what is worth
 * pinning is that each property's kind of number comes from the same reading the driver draws, and that a
 * moment keeps its epoch, since its text is the watch's to write.
 */

import { describe, test, expect } from 'vitest';
import { copiedInstances, loadCopy, saveCopy } from './plugin-copy';
import { copiedText } from '../readings/plugin-panels';

describe('copiedInstances', () => {
  /** A kind worked out any other way than the driver's own reading would offer a choice the watch cannot draw. */
  test('marks a range, a bare percentage, and a plain number, and leaves text unmarked', () => {
    const envelope = {
      instances: [{
        instanceId: 'a',
        properties: {
          humidity: { numericValue: { value: 44, min: 0, max: 100, unit: '%' } },
          battery: { numericValue: { value: 80, unit: '%' } },
          steps: { numericValue: { value: 8423 } },
          state: { shortText: { text: 'ON' } },
        },
      }],
    };

    const result = copiedInstances(envelope)[0].kinds;

    expect(result).toEqual({ humidity: 'range', battery: 'percent', steps: 'number' });
  });
});

describe('loadCopy', () => {
  /** A damaged copy holding a plugin entry that was not one threw where the page was built, so the settings page would not open. */
  test('keeps only the plugin entries shaped like a copy', () => {
    const storage = { getItem: () => JSON.stringify({ a: null, b: 'text', c: { name: 'Home', sources: {} } }), setItem: () => undefined };

    const result = Object.keys(loadCopy(storage));

    expect(result).toEqual(['c']);
  });

  /** A saved instance with no values threw on the next update to its source, and on every one after it. */
  test('reads a saved instance with no values as having none', () => {
    const store: Record<string, string> = { 'readings:pluginCopy': JSON.stringify({ u: { name: 'Home', sources: { 'home/room': [{ id: 'a', name: 'Den' }] } } }) };
    const storage = { getItem: (key: string) => store[key] ?? null, setItem: (key: string, value: string) => { store[key] = value; } };

    saveCopy('u', 'Home', 'home/room', [{ id: 'a', name: '', values: { temp: '21 C' } }], storage);

    const result = loadCopy(storage).u.sources['home/room'][0];

    expect(result).toEqual({ id: 'a', name: 'Den', values: { temp: '21 C' }, kinds: {} });
  });
});

describe('a moment in the copy', () => {
  /** A timestamp field read as empty text, so the editor listed it as -- and the preview drew no time. */
  test('keeps the epoch, shows it as a time, and keeps it through an update that left it out', () => {
    const at = Math.floor(new Date(2026, 11, 28, 14, 59).getTime() / 1000);
    const envelope = { instances: [{ instanceId: 'a', properties: { start: { timestamp: { value: at } }, title: { shortText: { text: 'Standup' } } } }] };
    const store: Record<string, string> = {};
    const storage = { getItem: (key: string) => store[key] ?? null, setItem: (key: string, value: string) => { store[key] = value; } };

    saveCopy('u', 'Cal', 'calendar/events', copiedInstances(envelope), storage);
    saveCopy('u', 'Cal', 'calendar/events', [{ id: 'a', name: '', values: { title: 'Retro' } }], storage);
    const kept = loadCopy(storage).u.sources['calendar/events'][0];

    const result = [kept.epochs, copiedText(kept, 'start'), copiedText(kept, 'title')];

    expect(result).toEqual([{ start: at }, '14:59', 'Retro']);
  });

  /** A property read once as text and then as a moment kept showing the old words, while the watch drew the new time. */
  test('drops the old text of a property sent as a moment', () => {
    const at = Math.floor(new Date(2026, 11, 28, 14, 59).getTime() / 1000);
    const store: Record<string, string> = {};
    const storage = { getItem: (key: string) => store[key] ?? null, setItem: (key: string, value: string) => { store[key] = value; } };

    saveCopy('u', 'Markets', 'finance/stock', [{ id: 'a', name: '', values: { updated: '4:00 PM' } }], storage);
    saveCopy('u', 'Markets', 'finance/stock', copiedInstances({ instances: [{ instanceId: 'a', properties: { updated: { timestamp: { value: at } } } }] }), storage);

    const result = copiedText(loadCopy(storage).u.sources['finance/stock'][0], 'updated');

    expect(result).toBe('14:59');
  });
});
