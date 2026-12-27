/**
 * Specs for the JSON the settings page carries.
 *
 * Clay pastes the page into a script block, so what is worth pinning is each character a plugin could
 * send that would break the block, going in as an escape JSON.parse reads back.
 */

import { describe, test, expect } from 'vitest';
import { pageJson } from './escape';

describe('pageJson', () => {
  /** An Android web view before Chrome 66 reads a raw line separator in a script as a line end, so a plugin name holding one stopped the settings page opening. */
  test('writes the line and paragraph separators as escapes', () => {
    const result = pageJson({ name: 'a\u2028b\u2029c' });

    expect(result).toBe('{"name":"a\\u2028b\\u2029c"}');
  });
});
