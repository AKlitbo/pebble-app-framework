/**
 * Specs for the phone's copy of what each plugin last served.
 *
 * The Plugin panel editor offers each number field its gauge choices from the copy, so what is worth
 * pinning is that each property's kind of number comes from the same reading the driver draws.
 */

import { describe, test, expect } from 'vitest';
import { copiedInstances, loadCopy } from './plugin-copy';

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
});
