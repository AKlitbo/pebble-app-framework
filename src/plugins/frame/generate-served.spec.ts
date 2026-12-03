/**
 * Specs for splitting a face's frames between the watch and the phone.
 *
 * The ids and hashes the generator writes are all the watch and the phone have to agree on, and the
 * media rewrite decides what ships in the resource pack. Worth pinning are the ids following the
 * names, the bundle refusals, a bundled frame keeping its resource name, and each platform getting
 * its own block in the watch's table. check-served.ts catches a committed table falling behind its
 * sources, in the unit.
 */
import { describe, expect, test } from 'vitest';
import type { MediaEntry } from '../../tools/manifest/build-manifests';
import { buildServedMedia, constantName, planServed, watchTable, type ServedEntry } from './generate-served';

/** Three frames of a face without themes, in the order the bake plans them. */
const BAKES = [
  { frame: 'winter', theme: null, name: 'background' },
  { frame: 'summer', theme: null, name: 'background-summer' },
  { frame: 'seasons/autumn', theme: null, name: 'background-seasons-autumn' },
];

describe('planServed', () => {
  /** Both sides number frames from the sorted names, so a bake order that moved would not move an id. */
  test('numbers the frames in the order of their names', () => {
    const result = planServed(BAKES, ['winter'], 'my-face');

    expect(result.map((entry) => [entry.name, entry.id, entry.bundled])).toEqual([
      ['seasons/autumn', 0, false],
      ['summer', 1, false],
      ['winter', 2, true],
    ]);
  });

  /** A face that bundles nothing has nothing to show until its first frame arrives. */
  test('refuses a bundle with nothing in it', () => {
    const result = () => planServed(BAKES, [], 'my-face');

    expect(result).toThrow(/bundles none/);
  });

  /** A bundled name with no frame would leave the watch without the fallback it was meant to keep. */
  test('refuses a bundled frame the face does not have', () => {
    const result = () => planServed(BAKES, ['spring'], 'my-face');

    expect(result).toThrow(/bundles spring, which it has no frame for/);
  });

  /** On a themed face the frame and the theme together name the frame. */
  test('names a themed frame by its frame and theme', () => {
    const result = planServed([{ frame: 'night', theme: 'mono', name: 'background-night-mono' }], ['night:mono'], 'my-face');

    expect(result[0].name).toBe('night:mono');
  });
});

describe('constantName', () => {
  /** A frame in a folder or under a theme still has to make one C name. */
  test('turns a name into a C identifier', () => {
    const result = constantName('seasons/winter:lower-decks');

    expect(result).toBe('SEASONS_WINTER_LOWER_DECKS');
  });
});

describe('buildServedMedia', () => {
  const entries: ServedEntry[] = planServed(BAKES, ['winter'], 'my-face');

  /** A served frame left in the media would still ship in the resource pack, which is the space serving saves. */
  test('takes the served frames out and keeps everything else in place', () => {
    const media: MediaEntry[] = [
      { type: 'bitmap', name: 'IMAGE_BG', file: 'images/background.png' },
      { type: 'bitmap', name: 'IMAGE_SUMMER', file: 'images/background-summer.png' },
      { type: 'font', name: 'FONT_A', file: 'fonts/a.ttf' },
    ];

    const result = buildServedMedia(media, entries);

    expect(result.media.map((entry) => entry.name)).toEqual(['IMAGE_BG', 'FONT_A']);
  });

  /** The face's code may name the bundled frame's resource, so its name has to stay as the face wrote it. */
  test('keeps a bundled frame under the name the face gave it', () => {
    const media: MediaEntry[] = [{ type: 'bitmap', name: 'IMAGE_BG', file: 'images/background.png' }];

    const result = buildServedMedia(media, entries);

    expect(result.resources.get(2)).toBe('IMAGE_BG');
  });

  /** A bundled frame missing from the media would leave the watch with no fallback to draw. */
  test('adds a bundled frame the media lacks where the frames were', () => {
    const media: MediaEntry[] = [
      { type: 'bitmap', name: 'ICON_A', file: 'icons/a.png' },
      { type: 'bitmap', name: 'IMAGE_SUMMER', file: 'images/background-summer.png' },
      { type: 'font', name: 'FONT_A', file: 'fonts/a.ttf' },
    ];

    const result = buildServedMedia(media, entries);

    expect(result.media.map((entry) => entry.name)).toEqual(['ICON_A', 'FRAME_WINTER', 'FONT_A']);
  });
});

describe('watchTable', () => {
  const entries: ServedEntry[] = planServed(BAKES, ['winter'], 'my-face');

  /** Each platform has its own hashes, so a round watch asks for the round frame. */
  test('writes a block of hashes for each platform', () => {
    const hashes = new Map([
      ['emery', new Map([[0, 0x11], [1, 0x22]])],
      ['gabbro', new Map([[0, 0x33]])],
    ]);

    const result = watchTable(entries, ['emery', 'gabbro'], hashes, new Map([[2, 'IMAGE_BG']]));

    expect(result).toContain('#if defined(PBL_PLATFORM_EMERY)\n    0x00000011, ///< 0\n    0x00000022, ///< 1\n    0x00000000, ///< 2');
    expect(result).toContain('#elif defined(PBL_PLATFORM_GABBRO)\n    0x00000033, ///< 0\n    0x00000000, ///< 1');
  });

  /** A bundled frame is drawn from its resource, so its id has to name the resource the appinfo has. */
  test('lists the bundled frames with their resources', () => {
    const result = watchTable(entries, ['emery'], new Map(), new Map([[2, 'IMAGE_BG']]));

    expect(result).toContain('    {2, RESOURCE_ID_IMAGE_BG}, ///< winter');
  });

  /** The face picks frames by name, so each one gets an id constant the face code can use. */
  test('names each frame with an id constant', () => {
    const result = watchTable(entries, ['emery'], new Map(), new Map([[2, 'IMAGE_BG']]));

    expect(result).toContain('#define SERVED_FRAME_SEASONS_AUTUMN 0 ///< seasons/autumn');
  });
});
