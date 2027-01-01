/**
 * Specs for the icon rasterizer's pure steps.
 *
 * whiten decides whether a glyph comes through visible white or invisible black.
 * buildMedia owns the appinfo media sync: which
 * Pebble id a file maps to, how a manifest's icons fold into an existing media
 * array, and how that array is spliced back without disturbing the rest of the
 * file. iconSourcesDir decides where the SVGs are read from, and renderFace what
 * happens to an icon whose source this machine does not have. svgSource turns an icon's svg name
 * into a file, and holdsAnyIcon catches a sources folder pointed at the wrong place. Everything else
 * in the pipeline is sharp I/O, covered by eyeballing the PNGs.
 *
 * Whether a face's committed media block and icon PNGs still match its icons.json is check-icons.ts,
 * which paf check runs in the face's unit. media.spec.ts covers how it reads a PNG's size.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, test, expect } from 'vitest';
import { whiten, rootTag, iconSourcesDir, packFace, renderFace, holdsAnyIcon, svgSource } from './generate-icons';
import { packSizes } from './icon-pack';
import { buildMedia, iconPacksFolder } from './media';
import type { IconManifest, IconsConfig } from './media';
import { tempDir } from '../../ts/testing/temp-dir';

describe('whiten', () => {
  /** A black fill left untouched renders an invisible glyph on the watch's dark face. */
  test.each([
    ['#000000'],
    ['#000'],
    ['black'],
  ])('recolors a hard-coded fill="%s" to white', (color) => {
    const result = whiten(`<svg><path fill="${color}" d="M0 0"/></svg>`);

    expect(result).toContain('fill="#ffffff"');
    expect(result).not.toContain(`fill="${color}"`);
  });

  /** Upstream SVGs are inconsistent about casing, so BLACK/uppercase hex must match too. */
  test('recolors black regardless of case', () => {
    const result = whiten('<svg><path fill="BLACK" stroke="#000000" d="M0 0"/></svg>');

    expect(result).toContain('fill="#ffffff"');
    expect(result).not.toMatch(/fill="BLACK"/i);
  });

  /** A glyph that never declares a root fill defaults to black, so white must be injected on the root. */
  test('injects white fill and stroke on a root svg that declares no fill', () => {
    const result = whiten('<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>');

    expect(result).toContain('<svg fill="#ffffff" stroke="#ffffff" color="#ffffff" viewBox="0 0 24 24"');
  });

  /** Flooding a stroke icon's fill="none" root with white fills the outline solid, destroying the shape. */
  test('leaves the fill of a root that already declares one', () => {
    const input = '<svg fill="none" stroke="#000" viewBox="0 0 24 24"><path d="M0 0"/></svg>';

    const result = whiten(input);

    expect(rootTag(result)).toContain(' fill="none"');
    expect(result).not.toContain('fill="#ffffff"');
  });

  /**
   * A root that sets its own stroke but no fill would get a second stroke, which is invalid xml.
   * sharp refuses it, so paf gen icons stopped on that glyph.
   */
  test('adds no second stroke to a root that already sets one', async () => {
    const svg = whiten('<svg xmlns="http://www.w3.org/2000/svg" stroke="#000" viewBox="0 0 24 24" width="24" height="24"><path d="M2 2L22 22"/></svg>');

    const result = sharp(Buffer.from(svg)).png().toBuffer();

    await expect(result).resolves.toBeInstanceOf(Buffer);
    expect(rootTag(svg).match(/\sstroke=/g)).toEqual([' stroke=']);
    expect(rootTag(svg)).toContain('stroke="#ffffff"');
  });

  /** A colour set through style counts the same as an attribute, and a black one there is whitened too. */
  test('treats a fill or stroke set in the root style as set, and whitens it', () => {
    const result = whiten('<svg style="fill:none;stroke:#000" viewBox="0 0 24 24"><path d="M0 0"/></svg>');

    expect(rootTag(result)).not.toMatch(/\s(fill|stroke)=/);
    expect(rootTag(result)).toContain('stroke:#ffffff');
  });

  /** A root that sets color to black would leave currentColor black, so that black is whitened like any other. */
  test('whitens a black color so currentColor draws white', () => {
    const result = whiten('<svg color="#000" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M0 0"/></svg>');

    expect(rootTag(result).match(/\scolor=/g)).toEqual([' color=']);
    expect(rootTag(result)).toContain('color="#ffffff"');
  });

  /** A '>' inside a quoted value must not end the root tag, or a stroke after it would look unset and be doubled. */
  test('reads the whole root tag past a > inside a quoted value', () => {
    const result = whiten('<svg aria-label="a > b" stroke="#000" viewBox="0 0 24 24"><path d="M0 0"/></svg>');

    expect(rootTag(result).match(/\sstroke=/g)).toEqual([' stroke=']);
  });

  /** An svg tag written inside a comment before the root is not the root, so the real root still gets its white. */
  test('skips an svg tag inside a comment before the root', () => {
    const result = whiten('<!-- based on <svg fill="none"> --><svg viewBox="0 0 24 24"><path d="M0 0"/></svg>');

    expect(rootTag(result)).toContain('fill="#ffffff"');
    expect(result).toContain('<!-- based on <svg fill="none"> -->');
  });

  /** Only the root counts. A nested svg that sets a stroke must not stop the root getting its white stroke. */
  test('reads only the root tag, not a nested svg', () => {
    const result = whiten('<svg viewBox="0 0 24 24"><svg x="2" stroke="#000"><path d="M0 0"/></svg></svg>');

    expect(rootTag(result)).toContain('stroke="#ffffff"');
  });

  /** A prefixed attribute such as data-stroke is not the stroke, so the root still gets a white one. */
  test('does not mistake a prefixed attribute for the property', () => {
    const result = whiten('<svg data-stroke="x" viewBox="0 0 24 24"><path d="M0 0"/></svg>');

    expect(rootTag(result)).toContain('stroke="#ffffff"');
  });
});

describe('buildMedia', () => {
  const manifest: IconManifest = {
    'wi-night-clear': { svg: 'weather/night-clear', size: [24, 24] },
    'bluetooth': { svg: 'status/bluetooth-on', size: [14, 14] },
  };

  /**
   * Icons render into the face, so the media file paths must point at its own resources/icons dir. The Pebble id
   * is the manifest key in capitals with every dash an underscore, which is the name the face's C loads.
   */
  test('emits a bitmap entry per manifest key pointing at the local resources dir', () => {
    const result = buildMedia([], manifest);

    expect(result).toEqual([
      { type: 'bitmap', name: 'ICON_WI_NIGHT_CLEAR', file: 'icons/wi-night-clear.png' },
      { type: 'bitmap', name: 'ICON_BLUETOOTH', file: 'icons/bluetooth.png' },
    ]);
  });

  /**
   * An icon packed in a set format or only for some platforms loses that on a re-gen otherwise,
   * and the next build packs it in the default format with nothing to say so.
   */
  test('keeps the extra fields an existing icon entry carries', () => {
    const media = [{ type: 'bitmap', name: 'ICON_BLUETOOTH', file: 'icons/bluetooth.png', memoryFormat: '1Bit' }];

    const result = buildMedia(media, manifest);

    expect(result[1]).toEqual({ type: 'bitmap', name: 'ICON_BLUETOOTH', file: 'icons/bluetooth.png', memoryFormat: '1Bit' });
  });

  /**
   * Backgrounds and fonts are not the generator's to touch, so they keep their place around the icon block. The
   * old icons go, wherever their path pointed, rather than leaving a second copy beside the new ones.
   */
  test('keeps non-icon entries in order with icons landing where the first icon sat', () => {
    const media = [
      { type: 'bitmap', name: 'IMAGE_BG', file: 'images/bg.png' },
      { type: 'bitmap', name: 'ICON_OLD', file: '../../../paf/resources/icons/old.png' },
      { type: 'font', name: 'FONT_STM', file: 'fonts/stm.ttf' },
    ];

    const result = buildMedia(media, manifest);

    expect(result.map((entry) => entry.name)).toEqual([
      'IMAGE_BG', 'ICON_WI_NIGHT_CLEAR', 'ICON_BLUETOOTH', 'FONT_STM',
    ]);
  });

  /** A face gaining its first icons should slot them ahead of the fonts, not after them. */
  test('inserts icons before the fonts when the face had none', () => {
    const media = [
      { type: 'bitmap', name: 'IMAGE_BG', file: 'images/bg.png' },
      { type: 'font', name: 'FONT_STM', file: 'fonts/stm.ttf' },
    ];

    const result = buildMedia(media, manifest);

    expect(result.map((entry) => entry.name)).toEqual([
      'IMAGE_BG', 'ICON_WI_NIGHT_CLEAR', 'ICON_BLUETOOTH', 'FONT_STM',
    ]);
  });
});

describe('buildMedia with packs', () => {
  const manifest: IconManifest = {
    bluetooth: { svg: 'status/bluetooth-on', size: [14, 14] },
    'moon-0': { svg: 'moon/new', size: [17, 17], pack: 'moons-sm' },
    'moon-1': { svg: 'moon/full', size: [17, 17], pack: 'moons-sm' },
  };

  /** A set packed to get under the app's 256 resources must count once, not once more on top of its icons. */
  test('gives a pack one raw entry and its icons none', () => {
    const result = buildMedia([], manifest);

    expect(result).toEqual([
      { type: 'bitmap', name: 'ICON_BLUETOOTH', file: 'icons/bluetooth.png' },
      { type: 'raw', name: 'ICONS_MOONS_SM', file: 'icons/moons-sm.g.bin' },
    ]);
  });

  /** A pack for one watch would ship on every watch after a re-gen, and one taken out would stay behind. */
  test('replaces the packs it wrote before and keeps their extra fields', () => {
    const media = [
      { type: 'raw', name: 'ICONS_MOONS_SM', file: 'icons/moons-sm.g.bin', targetPlatforms: ['gabbro'] },
      { type: 'raw', name: 'ICONS_DROPPED', file: 'icons/dropped.g.bin' },
      { type: 'raw', name: 'RING_LETTERS', file: 'data/ring-letters.g.bin' },
    ];

    const result = buildMedia(media, manifest);

    expect(result.map((entry) => entry.name)).toEqual(['ICON_BLUETOOTH', 'ICONS_MOONS_SM', 'RING_LETTERS']);
    expect(result[1].targetPlatforms).toEqual(['gabbro']);
  });

  /**
   * A unit that keeps its packs beside other raw files moves them on the next gen. The old icons/ entry has
   * to go, and the ring letters sharing the folder have to stay, or the face loses a font's letters.
   */
  test('moves a pack into the packs folder and leaves the folder\'s other files alone', () => {
    const media = [
      { type: 'raw', name: 'ICONS_MOONS_SM', file: 'icons/moons-sm.g.bin', targetPlatforms: ['gabbro'] },
      { type: 'raw', name: 'RING_LETTERS', file: 'data/ring-letters.g.bin' },
      { type: 'raw', name: 'ICONS_DROPPED', file: 'data/dropped.g.bin' },
    ];

    const result = buildMedia(media, manifest, 'data');

    expect(result).toEqual([
      { type: 'bitmap', name: 'ICON_BLUETOOTH', file: 'icons/bluetooth.png' },
      { type: 'raw', name: 'ICONS_MOONS_SM', file: 'data/moons-sm.g.bin', targetPlatforms: ['gabbro'] },
      { type: 'raw', name: 'RING_LETTERS', file: 'data/ring-letters.g.bin' },
    ]);
  });

  /** A unit that moves its packs again, or back to icons/, would otherwise list one resource name twice, which the Pebble build refuses. */
  test('moves a pack out of a packs folder the unit has left', () => {
    const media = [{ type: 'raw', name: 'ICONS_MOONS_SM', file: 'data/moons-sm.g.bin' }];

    const result = buildMedia(media, manifest);

    expect(result.filter((entry) => entry.type === 'raw')).toEqual([{ type: 'raw', name: 'ICONS_MOONS_SM', file: 'icons/moons-sm.g.bin' }]);
  });

  /** The name becomes a file and a C name, so a space or a slash would build neither. */
  test('stops on a pack name that cannot be a file and a C name', () => {
    const result = (): unknown => buildMedia([], { moon: { svg: 'moon/new', size: [17, 17], pack: 'Moons/SM' } });

    expect(result).toThrow(/names the pack "Moons\/SM"/);
  });
});

describe('packFace', () => {
  /** The pack is made from the committed PNGs, so it has to hold them in the order icons.json lists them. */
  test('packs a set from its PNGs in order', async () => {
    const face = tempDir('icons-face-');
    const dir = path.join(face, 'resources', 'icons');

    fs.mkdirSync(dir, { recursive: true });

    for (const [name, width] of [['b', 8], ['a', 4]] as const) {
      await sharp({ create: { width, height: 2, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } }).png().toFile(path.join(dir, `${name}.png`));
    }

    await packFace(face, { b: { svg: 'b', size: [8, 2], pack: 'set' }, a: { svg: 'a', size: [4, 2], pack: 'set' } });

    const result = packSizes(fs.readFileSync(path.join(dir, 'set.g.bin')));

    expect(result).toEqual([[8, 2], [4, 2]]);
  });

  /** A unit that keeps its packs elsewhere would otherwise get them written beside the PNGs, where its media does not look. */
  test('writes the packs into the packs folder, making it when it is not there', async () => {
    const face = tempDir('icons-face-');
    const dir = path.join(face, 'resources', 'icons');

    fs.mkdirSync(dir, { recursive: true });
    await sharp({ create: { width: 4, height: 2, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } }).png().toFile(path.join(dir, 'a.png'));

    await packFace(face, { a: { svg: 'a', size: [4, 2], pack: 'set' } }, 'data');

    const result = [fs.existsSync(path.join(face, 'resources', 'data', 'set.g.bin')), fs.existsSync(path.join(dir, 'set.g.bin'))];

    expect(result).toEqual([true, false]);
  });
});

describe('iconPacksFolder', () => {
  /** A unit with no setting keeps its packs where every face has them, so none of its media moves. */
  test('keeps icons when the plugin names no folder', () => {
    const result = iconPacksFolder({ plugins: { icons: { sources: 'vendor' } } }, 'paf.config.json');

    expect(result).toBe('icons');
  });

  /** The generator writes into the folder, so one that climbs out of resources/ would write packs over another face's files. */
  test.each([['../data'], ['/data'], ['data/../icons'], [''], [7]])('refuses a packs folder of %j', (packs) => {
    const call = () => iconPacksFolder({ plugins: { icons: { packs } } } as IconsConfig, 'my-lib/paf.lib.json');

    expect(call).toThrow(`my-lib/paf.lib.json sets plugins.icons.packs to ${JSON.stringify(packs)}. It takes a folder under the face's resources/ with forward slashes`);
  });
});

describe('iconSourcesDir', () => {
  /** A repo that keeps its sources somewhere of its own must not be pointed at a copy fetched for it. */
  test('takes the unit setting over the environment', () => {
    const result = iconSourcesDir(path.join('/work', 'mosaic'), { plugins: { icons: { sources: '../../vendor' } } }, '/cache/icons');

    expect(result).toBe(path.resolve('/vendor'));
  });

  /** A tool that fetched the sources passes them this way, and a unit with no setting has to take them. */
  test('falls back to the environment', () => {
    const result = iconSourcesDir(path.join('/work', 'mosaic'), {}, '/cache/icons');

    expect(result).toBe(path.resolve('/cache/icons'));
  });

  /** A guessed folder that turns out empty fails on every icon, so with nothing named there is no folder. */
  test('gives no folder when nothing names one', () => {
    const result = iconSourcesDir(path.join('/work', 'mosaic'), {}, undefined);

    expect(result).toBeNull();
  });
});

const DOT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>';

/** A face folder holding a committed bt-on.png of the given square size. */
async function faceWithPng(size: number): Promise<string> {
  const face = tempDir('icons-face-');
  const png = path.join(face, 'resources', 'icons', 'bt-on.png');

  fs.mkdirSync(path.dirname(png), { recursive: true });
  await sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toFile(png);
  return face;
}

describe('svgSource', () => {
  /** An svg under a folder the plugin never heard of is the whole point, and was refused as an unknown key. */
  test('reads a name as a path from the sources folder', () => {
    const result = svgSource('/src', 'status/bluetooth-on');

    expect(result).toBe(path.join('/src', 'status', 'bluetooth-on.svg'));
  });

  /** A file found outside the sources folder would pass the wrong-folder check for every other icon. */
  test.each([['../shared/bt'], ['status/../../bt']])('stops on %s, which leads outside the sources folder', (ref) => {
    const result = (): unknown => svgSource('/src', ref);

    expect(result).toThrow(/leads outside the icon sources folder/);
  });
});

describe('holdsAnyIcon', () => {
  /** A machine that fetched only some sets still renders from them, so one svg is enough. */
  test('finds a folder holding one of them', () => {
    const sources = tempDir('icons-src-');

    fs.mkdirSync(path.join(sources, 'weather'));
    fs.writeFileSync(path.join(sources, 'weather', 'day-sunny.svg'), DOT);

    const result = holdsAnyIcon(sources, ['status/bluetooth-on', 'weather/day-sunny']);

    expect(result).toBe(true);
  });

  /**
   * A folder a level off holds none of the svgs, and keeping every PNG passed a run that rendered nothing. An
   * svg straight in the sources folder has the sources folder as its folder, which is always there, so
   * checking folders passed a folder pointed a level too deep.
   */
  test('finds none for svgs straight in a folder that does not hold them', () => {
    const sources = tempDir('icons-src-');

    const result = holdsAnyIcon(sources, ['bluetooth-on']);

    expect(result).toBe(false);
  });
});

describe('renderFace', () => {
  /**
   * A face whose icons.json uses a set this machine never fetched stopped the whole run, so the faces after it
   * were never regenerated. It still has its committed PNGs to build with, so it keeps them and the run carries
   * on.
   */
  test('keeps the PNG it has when the source is missing', async () => {
    const face = await faceWithPng(12);
    const sources = tempDir('icons-src-');

    fs.mkdirSync(path.join(sources, 'weather'));
    fs.writeFileSync(path.join(sources, 'weather', 'dot.svg'), DOT);

    const result = await renderFace(face, { 'bt-on': { svg: 'status/bluetooth-on', size: [12, 12] }, dot: { svg: 'weather/dot', size: [8, 8] } }, sources);

    expect(result).toBe(1);
    expect((await sharp(path.join(face, 'resources', 'icons', 'bt-on.png')).metadata()).width).toBe(12);
  });

  /** A PNG made before icons.json changed its size would draw the old size in the new spot, with only a warning in the log. */
  test('stops when the PNG it would keep is not the size icons.json asks for', async () => {
    const face = await faceWithPng(12);

    const result = renderFace(face, { 'bt-on': { svg: 'status/bluetooth-on', size: [16, 16] } }, tempDir('icons-src-'));

    await expect(result).rejects.toThrow(/resources\/icons\/bt-on.png is 12x12 where icons.json asks for 16x16/);
  });

  /** With no source and no PNG the build would fail on the resource later, so it stops here with the icon named. */
  test('stops when the source is missing and there is no PNG to keep', async () => {
    const face = tempDir('icons-face-');

    const result = renderFace(face, { 'bt-on': { svg: 'status/bluetooth-on', size: [12, 12] } }, tempDir('icons-src-'));

    await expect(result).rejects.toThrow(/Missing source: .*bluetooth-on\.svg \(for bt-on\)/);
  });
});
