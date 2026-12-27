/**
 * Specs for writing the media array back into a face's appinfo.
 *
 * The icons plugin and the frame plugin both rewrite their own entries through this, so it has to find
 * the real media key, keep every field an entry has, and leave the rest of the file byte for byte.
 */
import { describe, expect, test } from 'vitest';
import { replaceMediaArray } from './appinfo-media';

describe('replaceMediaArray', () => {
  /** A "media" string earlier in the file was taken for the key, and the icons went over another array. */
  test('finds the media key past a string that reads media', () => {
    const raw = [
      '{',
      '  "displayName": "media",',
      '  "targetPlatforms": ["emery"],',
      '  "resources": {',
      '    "media": []',
      '  }',
      '}',
    ].join('\n');
    const media = [{ type: 'bitmap', name: 'ICON_WI_CLEAR', file: 'icons/wi-clear.png' }];

    const result = JSON.parse(replaceMediaArray(raw, media));

    expect(result.targetPlatforms).toEqual(['emery']);
    expect(result.resources.media).toEqual(media);
  });

  /** Bitmaps ride on one line for a scannable list. Fonts keep their multi-line block so extra fields survive. */
  test('renders bitmaps inline and fonts as blocks', () => {
    const raw = [
      '{',
      '  "resources": {',
      '    "media": [',
      '      { "type": "bitmap", "name": "ICON_OLD", "file": "resources/icons/old.png" }',
      '    ]',
      '  }',
      '}',
    ].join('\n');
    const media = [
      { type: 'bitmap', name: 'ICON_WI_CLEAR', file: 'icons/wi-clear.png' },
      { type: 'font', name: 'FONT_STM', file: 'fonts/stm.ttf', characterRegex: '[0-9]' },
    ];

    const result = replaceMediaArray(raw, media);

    expect(result).toContain('      { "type": "bitmap", "name": "ICON_WI_CLEAR", "file": "icons/wi-clear.png" },');
    expect(result).toContain('        "characterRegex": "[0-9]"');
    expect(JSON.parse(result)).toHaveProperty('resources.media');
  });

  /**
   * A bitmap that is not an icon keeps every field it had. Writing only type, name, and file would
   * drop a background's memoryFormat and targetPlatforms on every icons run, so it would come back
   * at the wrong colour depth or on platforms it was never meant for.
   */
  test('keeps the extra fields on a bitmap that is not an icon', () => {
    const raw = '{ "media": [] }';
    const background = { type: 'bitmap', name: 'IMAGE_BG', file: 'bg.png', memoryFormat: 'Smallest', targetPlatforms: ['emery'] };

    const result = replaceMediaArray(raw, [background]);

    expect(JSON.parse(result).media).toEqual([background]);
  });

  /** The splice must survive an array-valued field inside an entry rather than closing the media array early. */
  test('does not stop at a nested array inside an entry', () => {
    const raw = '{ "media": [ { "type": "font", "name": "F", "file": "f.ttf", "targetPlatforms": ["emery"] } ] }';
    const media = [{ type: 'bitmap', name: 'ICON_A', file: 'icons/a.png' }];

    const result = replaceMediaArray(raw, media);

    expect(JSON.parse(result).media).toEqual(media);
  });

  /**
   * Only the media array is the generator's to rewrite. Text on either side must come through byte
   * for byte, and a bracket inside a string, such as a font's character list, must not end the array
   * early and leave half the old entries in the file.
   */
  test('leaves surrounding text untouched', () => {
    const raw = [
      '{',
      '  "uuid": "keep-me",',
      '  "media": [',
      String.raw`    { "type": "font", "name": "FONT_A", "file": "a.ttf", "characterRegex": "[\\]\"]" }`,
      '  ],',
      '  "trailing": true',
      '}',
    ].join('\n');

    const result = replaceMediaArray(raw, [{ type: 'bitmap', name: 'ICON_A', file: 'icons/a.png' }]);

    expect(result).toBe([
      '{',
      '  "uuid": "keep-me",',
      '  "media": [',
      '    { "type": "bitmap", "name": "ICON_A", "file": "icons/a.png" }',
      '  ],',
      '  "trailing": true',
      '}',
    ].join('\n'));
  });
});
