/**
 * Specs for reading the SDK list pebble-tool prints.
 *
 * The output below is shaped from a real pebble-tool 5.0.39 run in WSL. What is worth pinning is which SDKs
 * count as installed. The version line and the update notices are pinned through the step, in
 * verify-pebble.spec.js.
 */
import { describe, expect, test } from 'vitest';
import { readSdkList } from './lib.js';

const SDK_LIST = ['Installed SDKs:', '4.17 (active)', '4.4', '', 'Available SDKs:', '4.5', '4.9.127', '4.33.1'].join('\n');

describe('readSdkList', () => {
  /** The available block lists SDKs that are not on the runner, and counting them would make the summary lie. */
  test('reads only the installed SDKs and the one marked active', () => {
    const result = readSdkList(SDK_LIST);

    expect(result).toEqual({ installed: ['4.17', '4.4'], active: '4.17' });
  });
});
