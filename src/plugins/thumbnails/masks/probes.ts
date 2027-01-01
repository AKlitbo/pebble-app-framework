/**
 * The probe search, and the checks it climbs on.
 *
 * A picture is shot under a few probe palettes, each giving the parts of the picture colours of its own. The
 * decoder reads each pixel's run of colours across the decode shots, and that run has to name one formula. The
 * search looks for palettes under which every formula a scheme lists reads as its own run.
 *
 * A face commits the palettes it finds, since every mask is shot under them. A new search would make each
 * committed mask wrong, so it only runs when asked.
 */
import type { MaskFormulas, ProbePalettes, ProbeScheme } from './scheme.ts';

/**
 * A small seeded random source, so a search and an alias check give the same answer on every machine.
 *
 * @param seed The seed.
 * @return A source of numbers from 0 up to 1.
 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);

    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A run of colours packed into one number, the way the decoder compares a pixel's shots with a formula's
 * colours. Eight colours fit before the number loses whole values.
 *
 * @param colours One colour a look.
 * @return The packed key.
 */
export function colourKey(colours: number[]): number {
  return colours.reduce((key, colour) => key * 64 + colour, 0);
}

/**
 * Drops each formula that paints the same as an earlier one in every look given, keeping the first. Two such
 * formulas are one formula under two names. A formula that varies by pixel is always kept.
 *
 * @param formulas The formulas, earliest first.
 * @param scheme How the formulas paint.
 * @param looks Every look the watch can paint in, or enough of them to tell the formulas apart.
 * @return The formulas with the later name of each pair left out.
 */
export function dropAliases<Formula, Look>(formulas: Formula[], scheme: MaskFormulas<Formula, Look>, looks: Look[]): Formula[] {
  const seen = new Set<string>();

  return formulas.filter((formula) => {
    if (scheme.variesByPixel?.(formula)) {
      return true;
    }

    const key = looks.map((look) => scheme.evaluate(formula, look, 0)).join(',');

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

/**
 * The pairs of the scheme's formulas the palettes cannot tell apart, as formula strings. Empty means every pixel
 * the decoder sees names one formula. A formula that varies by pixel is matched pixel by pixel, so it is left out.
 *
 * @param scheme The scheme.
 * @param palettes The palettes.
 * @return Each colliding pair, the earlier formula first.
 */
export function collisions<Formula, Look>(scheme: ProbeScheme<Formula, Look>, palettes: ProbePalettes): Array<[string, string]> {
  const looks = scheme.decodeLooks(palettes);
  const firstByKey = new Map<number, Formula>();
  const pairs: Array<[string, string]> = [];

  for (const formula of scheme.formulas()) {
    if (scheme.variesByPixel?.(formula)) {
      continue;
    }

    const key = colourKey(looks.map((look) => scheme.evaluate(formula, look, 0)));
    const first = firstByKey.get(key);

    if (first) {
      pairs.push([scheme.format(first), scheme.format(formula)]);
    } else {
      firstByKey.set(key, formula);
    }
  }

  return pairs;
}

/** The squared distance between two colours, a channel step counting one. */
function distance(first: number, second: number): number {
  const red = ((first >> 4) & 3) - ((second >> 4) & 3);
  const green = ((first >> 2) & 3) - ((second >> 2) & 3);
  const blue = (first & 3) - (second & 3);

  return red * red + green * green + blue * blue;
}

/**
 * How close each probe's colours sit to each other and to what is already on screen under it, so the search can
 * push them apart. Two colours a squared distance of 3 or more apart cost nothing, and closer ones cost more the
 * closer they are.
 */
function crowding<Formula, Look>(scheme: ProbeScheme<Formula, Look>, palettes: ProbePalettes): number {
  let cost = 0;

  palettes.forEach((palette, probe) => {
    const colours = [...scheme.probes.ground(probe), ...palette];

    for (let first = 0; first < colours.length; first++) {
      for (let second = first + 1; second < colours.length; second++) {
        const gap = Math.max(0, 3 - distance(colours[first], colours[second]));

        cost += gap * gap;
      }
    }
  });

  return cost;
}

/** How many colours one probe holds, the product of its groups. */
function probeSize<Formula, Look>(scheme: ProbeScheme<Formula, Look>): number {
  return scheme.probes.groups.reduce((size, group) => size * group, 1);
}

/** The palettes with one colour of one probe set to a random colour, its place picked one group at a time. */
function changeOne<Formula, Look>(scheme: ProbeScheme<Formula, Look>, palettes: ProbePalettes, random: () => number): ProbePalettes {
  const changed = palettes.map((palette) => [...palette]);
  const probe = Math.floor(random() * changed.length);
  const at = scheme.probes.groups.reduce((place, group) => place * group + Math.floor(random() * group), 0);

  changed[probe][at] = Math.floor(random() * 64);
  return changed;
}

/** What the search found, and how many changes it tried to get there. */
export type SearchResult = { palettes: ProbePalettes; iterations: number };

/** The budget of tries to reach no collisions. */
const CLEAR_TRIES = 20000;

/** Tries spent pushing the colours apart once nothing collides. */
const SPREAD_TRIES = 50000;

/**
 * Searches for palettes with no collisions. It starts from random colours and changes one colour in one probe at
 * a time, keeping the change when it does no worse. Once nothing collides it spends a while longer pushing the
 * colours apart, keeping only changes that collide no more.
 *
 * @param scheme The scheme, whose formulas the palettes have to tell apart.
 * @param seed Seeds the random source, so the same seed finds the same palettes.
 * @return The palettes and the number of changes tried.
 */
export function searchPalettes<Formula, Look>(scheme: ProbeScheme<Formula, Look>, seed: number): SearchResult {
  const random = seededRandom(seed);
  const size = probeSize(scheme);
  let iterations = 0;
  let palettes: ProbePalettes = Array.from({ length: scheme.probes.count }, () => Array.from({ length: size }, () => Math.floor(random() * 64)));
  let collided = collisions(scheme, palettes).length;

  for (let tries = 0; tries < CLEAR_TRIES && collided > 0; tries++) {
    iterations++;

    const changed = changeOne(scheme, palettes, random);
    const changedCollided = collisions(scheme, changed).length;

    if (changedCollided <= collided) {
      palettes = changed;
      collided = changedCollided;
    }
  }

  if (collided > 0) {
    throw new Error('no probe palettes without collisions after ' + iterations + ' tries. Try another seed');
  }

  let crowded = crowding(scheme, palettes);

  for (let tries = 0; tries < SPREAD_TRIES; tries++) {
    iterations++;

    const changed = changeOne(scheme, palettes, random);
    const changedCrowded = crowding(scheme, changed);

    if (changedCrowded <= crowded && collisions(scheme, changed).length === 0) {
      palettes = changed;
      crowded = changedCrowded;
    }
  }

  return { palettes, iterations };
}
