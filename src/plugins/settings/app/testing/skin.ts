/**
 * The contrast check a face's skin spec calls once for its tokens.
 *
 * A skin sets the shell's `--sa-*` colours over the defaults in app.component.scss. A pair the shell draws as text,
 * such as help in `ink-muted` on a `card`, has to read at 4.5 to 1, and a control's edge has to stand out from
 * the ground it sits on at 3 to 1. This works out each pair from the skin's colours, falling back on the
 * shell's own for any the skin leaves alone, and lists every pair that falls short. It runs under node in a
 * spec, since it reads the defaults out of app.component.scss.
 */

import fs from 'node:fs';
import path from 'node:path';

/** A skin's colours by token name, without the `--sa-` in front, as `{ accent: '#ff6a1f' }`. */
export type SkinColours = Record<string, string>;

/** One pair to check: the colour drawn and the colour under it, each a token name or a `#` colour. */
export interface ContrastPair {
  ink: string;
  ground: string;
  /** The least contrast the pair needs, 4.5 for text unless given. */
  min?: number;
}

/**
 * Text the shell draws, and the grounds it draws it on. The page itself carries no words, so a skin can set it
 * to any colour that keeps the accent's edge in view. Words that sit on the page rather than on a card take
 * the strip's ground.
 */
const TEXT_PAIRS: ContrastPair[] = [
  ...['ink', 'ink-2', 'ink-muted'].flatMap((ink) => ['strip', 'card', 'panel'].map((ground) => ({ ink, ground }))),
  { ink: 'on-accent', ground: 'accent' },
  // a pushed page's header block, with its back button, sits on the page, so its edge has to show there
  { ink: 'accent', ground: 'page', min: 3 },
  { ink: 'accent-ink', ground: 'card' },
  { ink: 'danger-ink', ground: 'card' },
  // the strip under the top bar and the editor's readings bar, amber while near the limit and red once full
  { ink: 'warn', ground: 'strip' },
  { ink: 'danger-ink', ground: 'strip' },
  // the save state's block
  { ink: 'ink-2', ground: 'raise' },
  { ink: 'on-warn', ground: 'warn' },
  { ink: 'on-danger', ground: 'danger-ink' },
];

/** A field's or an outlined button's edge, on each fill it sits on. */
const EDGE_PAIRS: ContrastPair[] = ['strip', 'card', 'panel', 'inset'].map((ground) => ({ ink: 'line-control', ground, min: 3 }));

/** The tokens the shell leaves unset, by what shows through in their place. */
const UNSET: SkinColours = { strip: 'var(--sa-page)' };

/** The shell's own stylesheet, whose first :root block holds the default of every token. */
const APP_SCSS = path.join(import.meta.dirname, '..', 'app.component.scss');

/**
 * The shell's default colours, read out of app.component.scss so the check always holds the tokens a face would wear.
 *
 * @return Each token's default value, by name.
 */
export function defaultTokens(): SkinColours {
  const text = fs.readFileSync(APP_SCSS, 'utf8');
  const block = /:root\s*\{([\s\S]*?)\n\}/.exec(text);
  const tokens: SkinColours = {};

  for (const match of (block ? block[1] : '').matchAll(/--sa-([a-z0-9-]+):\s*([^;]+);/g)) {
    tokens[match[1]] = match[2].trim();
  }

  return tokens;
}

/** A colour as its red, green, and blue, from `#rgb` or `#rrggbb`, following `var(--sa-*)` to another token. */
function rgbOf(value: string, tokens: SkinColours, seen: string[] = []): number[] {
  const named = /^var\(--sa-([a-z0-9-]+)\)$/.exec(value.trim());

  if (named) {
    const next = tokens[named[1]];

    if (next === undefined || seen.includes(named[1])) {
      throw new Error(`checkSkin cannot follow ${value}`);
    }

    return rgbOf(next, tokens, [...seen, named[1]]);
  }

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());

  if (!hex) {
    throw new Error(`checkSkin reads only #rgb and #rrggbb colours, not ${value}`);
  }

  const digits = hex[1].length === 3 ? hex[1].replace(/./g, '$&$&') : hex[1];

  return [0, 2, 4].map((at) => parseInt(digits.slice(at, at + 2), 16));
}

/** A colour's relative luminance, as WCAG works it out. */
function luminance([red, green, blue]: number[]): number {
  const linear = (channel: number) => {
    const share = channel / 255;

    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

/** The contrast between two colours, from 1 to 21, the lighter's luminance over the darker's with 0.05 added to each. */
function ratioOf(first: number[], second: number[]): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);

  return (light + 0.05) / (dark + 0.05);
}

/**
 * Checks a skin's colours against every pair the shell draws, and any pairs of the face's own.
 *
 * @param skin The skin's colours, by token name. A token it leaves out keeps the shell's default.
 * @param pairs The face's own pairs, such as a tab bar's blocks, each a token name or a `#` colour.
 * @return One line for each pair under its minimum, empty when every pair reads.
 */
export function checkSkin(skin: SkinColours, pairs: ContrastPair[] = []): string[] {
  const tokens = { ...UNSET, ...defaultTokens(), ...skin };
  const colourOf = (name: string) => (name.startsWith('#') ? name : `var(--sa-${name})`);

  return [...TEXT_PAIRS, ...EDGE_PAIRS, ...pairs].flatMap(({ ink, ground, min = 4.5 }) => {
    const ratio = ratioOf(rgbOf(colourOf(ink), tokens), rgbOf(colourOf(ground), tokens));

    return ratio < min ? [`${ink} on ${ground}: ${ratio.toFixed(2)} to 1, under ${min} to 1`] : [];
  });
}
