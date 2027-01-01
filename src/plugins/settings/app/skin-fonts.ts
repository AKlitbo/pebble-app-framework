/**
 * Loads a skin's fonts. Each file comes by name the way a picture does, so a browser fetches it beside the
 * page and a phone hands it over the settings page bridge, and each lands as a font rule in the page's head.
 */

import { PICTURE_RETRIES, PICTURE_RETRY_MS, pictureAddress } from './pictures/source';
import type { Skin, SkinFont } from './types';

/** A value as a CSS string, quoted, with its backslashes and quotes escaped and its line breaks dropped. */
function cssString(text: string): string {
  return '"' + text.replace(/[\r\n]/g, '').replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}

/**
 * One font's rule, with its file at the address given, a data address on a phone. It swaps in once the file
 * lands, so the words show in the stylesheet's next family meanwhile rather than not at all.
 */
function fontRule(font: SkinFont, address: string): string {
  const weight = font.weight === undefined ? '' : 'font-weight:' + font.weight + ';';
  const style = font.style === undefined ? '' : 'font-style:' + font.style + ';';

  return '@font-face{font-family:' + cssString(font.family) + ';src:url(' + cssString(address) + ');' + weight + style + 'font-display:swap}';
}

/**
 * A font file's address, asked for again a little later when it fails, as many times as a picture is, so a
 * phone busy with the settings costs the font a moment rather than the whole visit.
 */
function fontAddress(name: string, retries: number): Promise<string> {
  return pictureAddress(name).catch((error: unknown) => {
    if (retries <= 0) {
      throw error;
    }

    return new Promise<void>((resolve) => setTimeout(resolve, PICTURE_RETRY_MS)).then(() => fontAddress(name, retries - 1));
  });
}

/**
 * Loads every font a skin names, each on its own, and adds each rule to the page as its file lands. A font
 * the host still could not hand over after its retries is logged and left out, and the stylesheet's next
 * family stands in for it.
 *
 * @param skin The face's skin.
 * @return Resolves once every font has landed or been left out.
 */
export async function loadSkinFonts(skin: Skin): Promise<void> {
  const fonts = skin.fonts || [];

  if (fonts.length === 0) {
    return;
  }

  const sheet = document.createElement('style');

  sheet.setAttribute('data-skin-fonts', '');
  document.head.appendChild(sheet);

  await Promise.all(
    fonts.map((font) =>
      fontAddress(font.asset, PICTURE_RETRIES).then(
        (address) => {
          sheet.appendChild(document.createTextNode(fontRule(font, address) + '\n'));
        },
        () => console.warn('settings: the host did not hand over the font ' + font.asset)
      )
    )
  );
}
