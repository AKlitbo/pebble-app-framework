/**
 * Specs for the thumbnails tool.
 *
 * Each screenshot is matched to its panel by its place in the walk, so the order of the crops, the
 * rectangle each one cuts, and the check that the walk on the emulator came back to its start are what
 * keep a picture from landing under another panel's name. The pictures are committed, so one that draws
 * what is already there must leave the file alone, which PNG bytes alone cannot tell. A panel the watch
 * being shot does not draw must leave its file alone too, since its shot is a blank. A walk with variants
 * shows each panel once a variant, so each shot has to land in its own variant's folder.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { tempDir } from '../../ts/testing/temp-dir.ts';
import { readDevHarness } from '../../tools/manifest/dev-switches.ts';
import { checkBuild, cropPlan, cropShots, panelWalkOf, parseThumbnailArgs, pixelsOf, samePixels, shootSteps, stepsOnWatch } from './thumbnails.ts';
import type { WalkIo } from './tap-walk.ts';

/** Where a 1x2 and a 2x2 sit on a grid face's screen when a panel is shown on its own. */
const SIZES = {
  '1x2': { crop: { left: 4, top: 94, width: 94, height: 40 } },
  '2x2': { crop: { left: 4, top: 72, width: 94, height: 83 } },
};

/** A screen-sized PNG, black but for one rectangle of colour. */
async function screen(rect: { left: number; top: number; width: number; height: number }, colour: { r: number; g: number; b: number }): Promise<Buffer> {
  const patch = await sharp({ create: { width: rect.width, height: rect.height, channels: 4, background: { ...colour, alpha: 1 } } }).png().toBuffer();

  return sharp({ create: { width: 200, height: 228, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } })
    .composite([{ input: patch, left: rect.left, top: rect.top }])
    .png()
    .toBuffer();
}

/** The colour of a PNG's top left pixel. */
async function corner(file: string): Promise<number[]> {
  const { data } = await sharp(file).raw().toBuffer({ resolveWithObject: true });

  return [data[0], data[1], data[2]];
}

describe('cropPlan', () => {
  /** Step n is shot n, so an order out of step with the walk would name every picture after the wrong panel. */
  test('cuts each step out of its own shot at its size\'s place', () => {
    const steps = [
      { panel: 'phone-battery', size: '1x2', panelId: '75', sizeId: '0', leftOut: [] },
      { panel: 'phone-battery', size: '2x2', panelId: '75', sizeId: '1', leftOut: [] },
    ];

    const result = cropPlan(steps, SIZES);

    expect(result).toEqual([
      { shot: 'shot_000.png', rect: { left: 4, top: 94, width: 94, height: 40 }, file: 'phone-battery-1x2.png' },
      { shot: 'shot_001.png', rect: { left: 4, top: 72, width: 94, height: 83 }, file: 'phone-battery-2x2.png' },
    ]);
  });
});

describe('cropPlan with variants', () => {
  /** A variant left out of the count, or skipped where the watch shows it, puts every later shot in the wrong folder. */
  test('cuts each screen into its variant\'s folder and leaves out a panel a variant skips', () => {
    const steps = [
      { panel: 'steps', size: '1x2', panelId: '6', sizeId: '0', leftOut: [] },
      { panel: 'clock', size: '1x2', panelId: '7', sizeId: '0', leftOut: [] },
    ];
    const variants = [
      { name: 'vibrant', settings: {}, id: null, skip: [] },
      { name: 'bare', settings: {}, id: '1', skip: ['clock-1x2'] },
    ];

    const result = cropPlan(steps, SIZES, variants).map((crop) => `${crop.shot} ${crop.file}`);

    expect(result).toEqual(['shot_000.png vibrant/steps-1x2.png', 'shot_001.png bare/steps-1x2.png', 'shot_002.png vibrant/clock-1x2.png']);
  });
});

describe('cropShots', () => {
  /** The crop has to cut the panel's own rectangle, or the picture shows the screen around it. */
  test('cuts the panel out of its shot', async () => {
    const shots = tempDir('thumbnail-shots-');
    const out = tempDir('thumbnail-out-');

    fs.writeFileSync(path.join(shots, 'shot_000.png'), await screen(SIZES['1x2'].crop, { r: 0, g: 255, b: 0 }));

    const result = await cropShots(cropPlan([{ panel: 'steps', size: '1x2', panelId: '6', sizeId: '0', leftOut: [] }], SIZES), shots, out);

    expect(result).toEqual([{ file: 'steps-1x2.png', status: 'new' }]);
    expect(await corner(path.join(out, 'steps-1x2.png'))).toEqual([0, 255, 0]);
  });

  /** A re-shoot that draws the committed picture, packed into other bytes, must not show as a change in git. */
  test('leaves a picture with the same pixels alone', async () => {
    const shots = tempDir('thumbnail-shots-');
    const out = tempDir('thumbnail-out-');
    const crops = cropPlan([{ panel: 'steps', size: '1x2', panelId: '6', sizeId: '0', leftOut: [] }], SIZES);

    fs.writeFileSync(path.join(shots, 'shot_000.png'), await screen(SIZES['1x2'].crop, { r: 0, g: 255, b: 0 }));
    const committed = await sharp({ create: { width: 94, height: 40, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 1 } } }).png({ compressionLevel: 0 }).toBuffer();

    fs.writeFileSync(path.join(out, 'steps-1x2.png'), committed);

    const result = await cropShots(crops, shots, out);

    expect(result).toEqual([{ file: 'steps-1x2.png', status: 'unchanged' }]);
    expect(fs.readFileSync(path.join(out, 'steps-1x2.png')).equals(committed)).toBe(true);
  });

  /** A crop past the edge would come out short or stop sharp with a message about an extract area. */
  test('refuses a crop that runs past its shot', async () => {
    const shots = tempDir('thumbnail-shots-');

    fs.writeFileSync(path.join(shots, 'shot_000.png'), await screen(SIZES['1x2'].crop, { r: 0, g: 255, b: 0 }));
    const crops = [{ shot: 'shot_000.png', rect: { left: 150, top: 94, width: 94, height: 40 }, file: 'steps-1x2.png' }];

    const call = cropShots(crops, shots, tempDir('thumbnail-out-'));

    await expect(call).rejects.toThrow('the crop for steps-1x2.png runs past the 200 by 228 screenshot');
  });

  /** A walk cut short leaves its last steps with no shot, and their pictures would quietly stay as they were. */
  test('refuses a step with no shot', async () => {
    const crops = cropPlan([{ panel: 'steps', size: '1x2', panelId: '6', sizeId: '0', leftOut: [] }], SIZES);

    const call = cropShots(crops, tempDir('thumbnail-shots-'), tempDir('thumbnail-out-'));

    await expect(call).rejects.toThrow('the walk has a step for steps-1x2.png, but there is no shot_000.png');
  });
});

describe('samePixels', () => {
  /** One pixel is the whole difference a re-shot panel can have, and it must count. */
  test('tells two pictures one pixel apart', async () => {
    const base = sharp({ create: { width: 4, height: 4, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } });
    const dot = await sharp({ create: { width: 1, height: 1, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 1 } } }).png().toBuffer();
    const plain = await base.clone().png().toBuffer();
    const dotted = await base.clone().composite([{ input: dot, left: 3, top: 3 }]).png().toBuffer();

    const result = samePixels(await pixelsOf(plain), await pixelsOf(dotted));

    expect(result).toBe(false);
  });
});

/** A walk on a fake emulator whose screens are the given bytes, one a step, wrapping like the C does. */
function fakeWalk(screens: string[]): { io: WalkIo; saved: string[] } {
  const saved: string[] = [];
  let step = 0;

  return {
    saved,
    io: {
      folder: 'shots',
      screenshot: () => Buffer.from(screens[step % screens.length]),
      tap: () => {
        step++;
      },
      settle: () => {},
      save: (index, png) => {
        saved[index] = png.toString();
      },
    },
  };
}

describe('shootSteps', () => {
  /** Two panels can draw the same, and dropping the second would shift every picture after it onto the wrong name. */
  test('saves every step, even one that draws the same as another', () => {
    const { io, saved } = fakeWalk(['a', 'b', 'b', 'c']);

    shootSteps(io, 4);

    expect(saved).toEqual(['a', 'b', 'b', 'c']);
  });
});

describe('checkBuild', () => {
  /** The header of a build made from the file as it stands, with its .pbw built after it. */
  const HEADER = '#pragma once\n#define DEV_CONFIG_FINGERPRINT "0123456789abcdef" ///< what this build shows\n';

  /** A stale build with a walk of another length or order would put every picture under another panel's name. */
  test('refuses a build whose fingerprint differs from the file\'s', () => {
    const call = () => checkBuild(HEADER, 1000, 2000, 'fedcba9876543210', 'gridlock');

    expect(call).toThrow("gridlock's dev build shows something other than paf.dev.config.json lays out now");
  });

  /** A build that stopped after writing its header leaves the .pbw from the build before, which shows the old walk. */
  test('refuses a .pbw older than its header', () => {
    const call = () => checkBuild(HEADER, 2000, 1000, '0123456789abcdef', 'gridlock');

    expect(call).toThrow("gridlock's .pbw is older than the dev build's header");
  });

  /** A release build takes the header away, and its .pbw has no walk at all. */
  test('refuses a sandbox with no dev header', () => {
    const call = () => checkBuild(null, 0, 2000, '0123456789abcdef', 'gridlock');

    expect(call).toThrow('gridlock has no dev build to install. Build it again with paf build gridlock --dev');
  });

  /** The build made from the file as it stands is the one the tool installs and shoots. */
  test('takes a build made from the file as it stands', () => {
    const call = () => checkBuild(HEADER, 1000, 2000, '0123456789abcdef', 'gridlock');

    expect(call).not.toThrow();
  });
});

describe('panelWalkOf', () => {
  /**
   * The tool has no list of the face's keys, so working out a step walk refused its first setting as
   * undeclared, which sent the reader to the face's keys rather than to the walk it picked.
   */
  test('refuses a step walk by saying to pick a panel walk', () => {
    const file = { walk: 'presets', walks: { presets: { steps: [{ settings: { APPEARANCE_THEME: 1 } }, { settings: { APPEARANCE_THEME: 2 } }] } } };
    const switches = readDevHarness(file, 'paf.dev.config.json', () => []).unit;

    const call = () => panelWalkOf(switches, 'gridlock', []);

    expect(call).toThrow("the thumbnails come from a panel walk, but gridlock's walk in paf.dev.config.json is presets");
  });
});

describe('panelWalkOf with variants', () => {
  /** The tool has no list of the face's keys, so a variant's settings checked here would refuse every variant walk that sets one. */
  test('takes a variant walk whose variants set settings', () => {
    const file = {
      walk: 'masks',
      settings: { APPEARANCE_THEME: 1 },
      walks: { masks: { panels: { '1x2': ['steps'] }, variants: { vibrant: {}, mono: { settings: { APPEARANCE_THEME: 0 } } } } },
      panels: { sizes: { '1x2': { id: 0, crop: { left: 4, top: 94, width: 94, height: 40 } } }, ids: { steps: 6 } },
    };
    const switches = readDevHarness(file, 'paf.dev.config.json', () => []).unit;

    const result = panelWalkOf(switches, 'gridlock', []).variants.map((variant) => variant.settings);

    expect(result).toEqual([{ APPEARANCE_THEME: 1 }, { APPEARANCE_THEME: 0 }]);
  });
});

describe('stepsOnWatch', () => {
  const SPLIT = {
    walk: 'thumbnails',
    walks: { thumbnails: { panels: 'all' } },
    panels: {
      sizes: { '1x2': { id: 0, crop: { left: 4, top: 94, width: 94, height: 40 } } },
      ids: { calories: 1, 'stacked-clock': 2, steps: 3 },
      leftOut: { emery: ['stacked-clock'] },
    },
  };

  /** The walk's steps for a face with the panels named. */
  function stepsFor(panels: string[]) {
    const switches = readDevHarness(SPLIT, 'paf.dev.config.json', () => []).unit;

    return panelWalkOf(switches, 'gridlock', panels.map((panel) => `${panel}-1x2.png`)).steps;
  }

  /**
   * A clock only the round watch draws was shot on emery as a blank, over its good picture. The shots
   * after it have to close up too, since the watch skips the step, or each lands one name late.
   */
  test('leaves the picture of a panel the watch does not draw alone', async () => {
    const shots = tempDir('thumbnails-');
    const out = tempDir('thumbnails-');
    const green = { r: 0, g: 255, b: 0 };

    fs.writeFileSync(path.join(shots, 'shot_000.png'), await screen(SIZES['1x2'].crop, { r: 255, g: 0, b: 0 }));
    fs.writeFileSync(path.join(shots, 'shot_001.png'), await screen(SIZES['1x2'].crop, green));
    fs.writeFileSync(path.join(out, 'stacked-clock-1x2.png'), 'the good picture');

    const result = await cropShots(cropPlan(stepsOnWatch(stepsFor(['calories', 'stacked-clock', 'steps']), 'emery', 'gridlock'), SIZES), shots, out);

    expect(result.map((crop) => crop.file)).toEqual(['calories-1x2.png', 'steps-1x2.png']);
    expect(await corner(path.join(out, 'steps-1x2.png'))).toEqual([0, 255, 0]);
    expect(fs.readFileSync(path.join(out, 'stacked-clock-1x2.png'), 'utf8')).toBe('the good picture');
  });

  /** A walk of one round clock shot on emery would otherwise report no pictures and look like it worked. */
  test('refuses a watch that draws none of the walk', () => {
    const call = () => stepsOnWatch(stepsFor(['stacked-clock']), 'emery', 'gridlock');

    expect(call).toThrow("gridlock's panels block leaves every panel of the walk out of emery");
  });
});

describe('parseThumbnailArgs', () => {
  /** Cropping shots already taken installs nothing, so a target beside it is a mistake. */
  test('refuses --target with --shots', () => {
    const call = () => parseThumbnailArgs(['gridlock', '--target=gridlock-face', '--shots=.tmp/old']);

    expect(call).toThrow('--shots crops screenshots already taken, so it installs no build for --target to pick');
  });
});
