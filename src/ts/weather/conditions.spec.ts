/**
 * Specs for the weather-condition vocabulary.
 *
 * conditions.ts is the single source of truth that the framework repo's tools/build-conditions.ts
 * turns into the C icon and label tables, and that the pkjs producer emits tokens
 * from. The compiler holds each row to its fields, and a face's build fails on an icon name
 * that does not exist. Two rows with one token get past both, so that is what is tested here.
 */

import { describe, test, expect } from 'vitest';
import conditions from './conditions';

describe('condition vocabulary', () => {
  /** A duplicate token generates a dead second branch, so that condition silently shows the first row's icon and label. */
  test('has no duplicate tokens', () => {
    const tokens = conditions.conditions.map((row) => row.token);

    const result = tokens.filter((token, index) => tokens.indexOf(token) !== index);

    expect(result).toEqual([]);
  });
});
