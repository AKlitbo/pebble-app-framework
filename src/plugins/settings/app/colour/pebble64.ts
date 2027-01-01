/**
 * The Pebble 64 colour gamut and the little colour math around it, with the colour forms the settings rows
 * save. The CSV here is the official SDK list and the one palette source in the repo. The vibrant generator
 * and the masks tools read it too, so it imports nothing node cannot run.
 */

/** One of the 64 colours: its GColor8 argb byte, its css hex, and its SDK name. */
export interface PaletteEntry {
  argb: number;
  css: string;
  name: string;
}

// "HEX Name" pairs. every channel is 00/55/AA/FF so two hex digits map
// straight onto a GColor8 argb byte
export const PEBBLE_COLORS_CSV =
  '000000 Black,000055 Oxford Blue,0000AA Duke Blue,0000FF Blue,' +
  '005500 Dark Green,005555 Midnight Green,0055AA Cobalt Blue,0055FF Blue Moon,' +
  '00AA00 Islamic Green,00AA55 Jaeger Green,00AAAA Tiffany Blue,00AAFF Vivid Cerulean,' +
  '00FF00 Green,00FF55 Malachite,00FFAA Medium Spring Green,00FFFF Cyan,' +
  '550000 Bulgarian Rose,550055 Imperial Purple,5500AA Indigo,5500FF Electric Ultramarine,' +
  '555500 Army Green,555555 Dark Gray,5555AA Liberty,5555FF Very Light Blue,' +
  '55AA00 Kelly Green,55AA55 May Green,55AAAA Cadet Blue,55AAFF Picton Blue,' +
  '55FF00 Bright Green,55FF55 Screamin Green,55FFAA Medium Aquamarine,55FFFF Electric Blue,' +
  'AA0000 Dark Candy Apple Red,AA0055 Jazzberry Jam,AA00AA Purple,AA00FF Vivid Violet,' +
  'AA5500 Windsor Tan,AA5555 Rose Vale,AA55AA Purpureus,AA55FF Lavender Indigo,' +
  'AAAA00 Limerick,AAAA55 Brass,AAAAAA Light Gray,AAAAFF Baby Blue Eyes,' +
  'AAFF00 Spring Bud,AAFF55 Inchworm,AAFFAA Mint Green,AAFFFF Celeste,' +
  'FF0000 Red,FF0055 Folly,FF00AA Fashion Magenta,FF00FF Magenta,' +
  'FF5500 Orange,FF5555 Sunset Orange,FF55AA Brilliant Rose,FF55FF Shocking Pink,' +
  'FFAA00 Chrome Yellow,FFAA55 Rajah,FFAAAA Melon,FFAAFF Rich Brilliant Lavender,' +
  'FFFF00 Yellow,FFFF55 Icterine,FFFFAA Pastel Yellow,FFFFFF White';

/**
 * The palette as { argb, css, name } entries, in the CSV's order so an
 * entry's index is its 64 colour index.
 *
 * @param csv "HEX Name" pairs split by commas, as PEBBLE_COLORS_CSV holds them.
 * @return The colours in that order.
 */
export function buildPalette(csv: string): PaletteEntry[] {
  const entries = csv.split(',');
  const palette: PaletteEntry[] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const css = '#' + entry.substr(0, 6);

    palette.push({ argb: argbOfCss(css), css: css, name: entry.substr(7) });
  }

  return palette;
}

// the four levels a Pebble colour's red, green, and blue each take, as css hex
const LEVELS = ['00', '55', 'AA', 'FF'];

/**
 * Turns a Pebble 64 colour's css hex into its argb byte, the kind GColor8 holds.
 *
 * @param css The colour, such as "#FF5500", in any case.
 * @return The byte, or 0 for a colour outside the Pebble 64. Every byte it gives carries the two alpha bits,
 *   so 0 never names a colour.
 */
export function argbOfCss(css: string): number {
  const match = /^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/.exec(css.toUpperCase());
  const levels = match ? match.slice(1).map((part) => LEVELS.indexOf(part)) : [-1];

  if (levels.includes(-1)) {
    return 0;
  }

  return 0xc0 | (levels[0] << 4) | (levels[1] << 2) | levels[2];
}

/**
 * Turns an argb byte, the kind GColor8 holds, into its css hex colour.
 *
 * @param argb The byte, whose alpha is ignored.
 * @return The colour, such as "#FF5500".
 */
export function argbToCss(argb: number): string {
  return '#' + LEVELS[(argb >> 4) & 3] + LEVELS[(argb >> 2) & 3] + LEVELS[argb & 3];
}

/** The 64 colours, in the order the picker lays them out. */
export const PALETTE: PaletteEntry[] = buildPalette(PEBBLE_COLORS_CSV);

/**
 * A colour's css hex by its palette name.
 *
 * @param name The palette name, such as `Malachite`.
 * @return The css hex, or null for a name the palette lacks.
 */
export function cssByName(name: string | undefined): string | null {
  const entry = name ? PALETTE.find((each) => each.name === name) : undefined;

  return entry ? entry.css : null;
}

/**
 * A colour's palette entry by its css hex, any case.
 *
 * @param css The css hex.
 * @return The entry, or undefined for a colour outside the Pebble 64.
 */
export function entryByCss(css: string): PaletteEntry | undefined {
  const wanted = css.toLowerCase();

  return PALETTE.find((each) => each.css.toLowerCase() === wanted);
}

/**
 * A channel's byte as css in capitals, the form the swatches and the picker compare.
 *
 * @param byte The byte, or null or undefined for a channel left unset.
 * @return The css hex in capitals, or null for an unset channel.
 */
export function byteCss(byte: number | null | undefined): string | null {
  return byte === null || byte === undefined ? null : argbToCss(byte);
}

/**
 * The colour Clay's colour row saves, a 24 bit number such as 0xFF0000, as css.
 *
 * @param value The saved number, or its text.
 * @return The css hex.
 */
export function cssOfInt(value: unknown): string {
  const number = typeof value === 'number' ? value : parseInt(String(value), 10);

  return '#' + (isNaN(number) ? 0 : number).toString(16).padStart(6, '0').slice(-6);
}

/**
 * A css hex as the number Clay's colour row saves.
 *
 * @param css The css hex.
 * @return The number.
 */
export function intOfCss(css: string): number {
  return parseInt(css.replace('#', ''), 16);
}

/**
 * The colour a mark on a swatch takes, black on a bright colour and white on a dark one, weighed the way the
 * watch weighs a header's label over its accent.
 *
 * @param css The swatch's css hex.
 * @return The mark's css colour.
 */
export function markOn(css: string): string {
  const argb = argbOfCss(css);
  const [red, green, blue] = [(argb >> 4) & 3, (argb >> 2) & 3, argb & 3];

  return red * 21 + green * 72 + blue * 7 >= 150 ? '#000000' : '#FFFFFF';
}
