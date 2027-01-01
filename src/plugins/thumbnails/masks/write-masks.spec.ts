/**
 * Specs for how the masks tool finds a face's scheme module.
 *
 * The tool knows no face, so everything it decodes with comes from the module the unit names. A unit that names
 * it wrong has to be told how to name it, rather than the tool loading some other file or failing on an import
 * with no word on the setting. The decode and the check themselves are pinned by the specs beside them, and by
 * a face's own masks matching its shots.
 */
import { describe, expect, test } from 'vitest';
import { maskSchemeSetting } from './write-masks.ts';

describe('maskSchemeSetting', () => {
  /** A unit with no setting would otherwise fail on a missing import that says nothing of paf.config.json. */
  test.each([
    ['no setting', { plugins: { thumbnails: {} } }],
    ['an absolute path', { plugins: { thumbnails: { masks: '/tools/masks/scheme.ts' } } }],
    ['a setting that is not a path', { plugins: { thumbnails: { masks: { scheme: 'tools/masks/scheme.ts' } } } }],
  ])('refuses %s with how to name it', (_case, config) => {
    const call = () => maskSchemeSetting(config);

    expect(call).toThrow('"plugins": { "thumbnails": { "masks": "<file>" } }');
  });
});
