// @vitest-environment jsdom
/**
 * Specs for loading a skin's fonts.
 *
 * On a phone the page holds no files, so a font rule pointing at the file's name loads nothing and the skin
 * falls back to a system face with no error anywhere. What is worth pinning is that each rule points where
 * the host put the file, that a font the phone drops once is asked for again, and that one font the host
 * never hands over costs only itself.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { PICTURE_RETRIES, PICTURE_RETRY_MS, setPictureSource } from './pictures/source';
import { loadSkinFonts } from './skin-fonts';
import type { Skin } from './types';

/** Loads a skin's fonts and hands back the font rules the loader added to the page. */
async function load(skin: Skin): Promise<string> {
  await loadSkinFonts(skin);

  return Array.from(document.querySelectorAll('style[data-skin-fonts]'), (sheet) => sheet.textContent).join('');
}

describe('loadSkinFonts', () => {
  afterEach(() => {
    vi.useRealTimers();
    setPictureSource(null);
    document.head.textContent = '';
    vi.restoreAllMocks();
  });

  /** A phone hands the file over the bridge, so the rule has to carry the address it handed back, not the name. */
  test('points the rule at the address the host handed over', async () => {
    setPictureSource((name) => Promise.resolve('data:font/woff2;base64,' + name.length));

    const result = await load({ fonts: [{ family: 'Display', asset: 'fonts/display.woff2', weight: 600 }] });

    expect(result).toBe('@font-face{font-family:"Display";src:url("data:font/woff2;base64,19");font-weight:600;font-display:swap}\n');
  });

  /** In a browser the file sits beside the page, so its name is its address. */
  test('uses the file name as the address with no host behind the page', async () => {
    const result = await load({ fonts: [{ family: 'Display', asset: 'fonts/display.woff2', style: 'italic' }] });

    expect(result).toBe('@font-face{font-family:"Display";src:url("fonts/display.woff2");font-style:italic;font-display:swap}\n');
  });

  /** The phone can time out on a font while it is busy opening the settings, which would leave the skin on its fallback all visit. */
  test('asks again for a font the host dropped once', async () => {
    vi.useFakeTimers();
    let asks = 0;

    setPictureSource((name) => (++asks === 1 ? Promise.reject(new Error('busy')) : Promise.resolve('data:' + name)));
    const loading = load({ fonts: [{ family: 'Display', asset: 'display.woff2' }] });

    await vi.advanceTimersByTimeAsync(PICTURE_RETRY_MS);
    const result = await loading;

    expect(result).toBe('@font-face{font-family:"Display";src:url("data:display.woff2");font-display:swap}\n');
  });

  /** A file the host never hands over should leave the others to load, with the stylesheet's next family standing in. */
  test('leaves out a font the host never hands over and keeps the rest', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setPictureSource((name) => (name === 'fonts/bold.woff2' ? Promise.reject(new Error('dropped')) : Promise.resolve('data:' + name)));
    const loading = load({ fonts: [{ family: 'Bold', asset: 'fonts/bold.woff2' }, { family: 'Plain', asset: 'fonts/plain.woff2' }] });

    await vi.advanceTimersByTimeAsync(PICTURE_RETRY_MS * PICTURE_RETRIES);
    const result = await loading;

    expect(result).toBe('@font-face{font-family:"Plain";src:url("data:fonts/plain.woff2");font-display:swap}\n');
  });

  /** A family name with a quote in it would end the rule early and drop every font after it. */
  test('escapes a quote in the family name', async () => {
    const result = await load({ fonts: [{ family: 'My "Face"', asset: 'face.woff2' }] });

    expect(result).toBe('@font-face{font-family:"My \\"Face\\"";src:url("face.woff2");font-display:swap}\n');
  });
});
