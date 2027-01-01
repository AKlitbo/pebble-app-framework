/**
 * What a face hands the mask machinery: its formulas, its probes, and where its shots and masks go.
 *
 * A mask names the formula behind each pixel of a picture. A formula is whatever a face says it is, such as a
 * panel's accent or one colour blended over another. The machinery shoots nothing and knows no face. It reads
 * a picture's shots, finds the one formula that paints each pixel's run of colours, checks the mask paints the
 * reference shots back, and writes it. Everything it needs to know about a face comes through these types.
 *
 * Each type builds on the one before it. A settings page painting a mask needs only MaskFormulas, the probe
 * search a ProbeScheme, and the decoder and the runner the whole MaskScheme.
 *
 * Every colour is a 6 bit rgb value from 0 to 63, packed as r << 4 | g << 2 | b with each channel 0 to 3.
 */

/** A picture as one 6 bit rgb value a pixel, row by row. */
export type Picture = { width: number; height: number; rgb: Uint8Array };

/** A mask: each pixel's index, and the formula string each index stands for. */
export type Mask = { width: number; height: number; formulas: string[]; indices: Uint8Array };

/** Each probe's colours, [probe][colour], laid out the way the scheme's ProbeShape says. */
export type ProbePalettes = number[][];

/** How a face's formulas read, write, and paint. Nothing here touches node, so a settings page can paint with it. */
export interface MaskFormulas<Formula, Look> {
  /**
   * The colour a formula paints in a look.
   *
   * @param formula The formula.
   * @param look The colours to paint in.
   * @param pixel The pixel's place in the picture, row by row. Only a formula that varies by pixel reads it.
   * @return The 6 bit rgb colour.
   */
  evaluate(formula: Formula, look: Look, pixel: number): number;

  /**
   * A formula as the short string a mask file's index keeps.
   *
   * @param formula The formula.
   * @return Its string. Two formulas that paint differently never share one.
   */
  format(formula: Formula): string;

  /**
   * Reads a string format wrote back into its formula.
   *
   * @param text The string.
   * @return The formula. A string format would not write throws.
   */
  parse(text: string): Formula;

  /**
   * Whether a formula's colour changes from pixel to pixel in one look, such as a frame layer another renderer
   * draws. The decoder matches one of these pixel by pixel rather than by its run of colours. Left out, no
   * formula varies.
   *
   * @param formula The formula.
   * @return True when it varies.
   */
  variesByPixel?(formula: Formula): boolean;
}

/** How the probe palettes are laid out, for the search. */
export type ProbeShape = {
  /** How many probes are shot. */
  count: number;
  /**
   * How a probe's colours are grouped, outermost first, such as four slots of four picks. A probe holds their
   * product. The search picks a place in each group in turn when it changes a colour, so the same seed finds the
   * same palettes for the same groups.
   */
  groups: number[];
  /**
   * The colours already on screen under a probe, such as its background. The search keeps the probe's own
   * colours away from them as well as from each other.
   *
   * @param probe The probe's place, from 0.
   * @return The colours.
   */
  ground(probe: number): number[];
};

/** What the probe search needs on top of the formulas. */
export interface ProbeScheme<Formula, Look> extends MaskFormulas<Formula, Look> {
  /**
   * Every formula the probes have to tell apart, in the order a match is preferred. A pixel whose run of colours
   * one of these paints is named by it.
   *
   * @return The formulas.
   */
  formulas(): Formula[];

  /**
   * The looks the decode shots are taken in, in shot order. Probe palettes give some of them their colours, and
   * a scheme can add a look no palette moves, such as a theme's own colours.
   *
   * @param palettes The probe palettes.
   * @param picture The picture being decoded, such as `battery-1x2.png`, for a look that differs by picture, such
   *   as a frame layer drawn for its layout. The probe search leaves it out, since it only compares the formulas
   *   that do not vary by pixel.
   * @return One look a decode shot.
   */
  decodeLooks(palettes: ProbePalettes, picture?: string): Look[];

  /** How the probe palettes are laid out. */
  probes: ProbeShape;
}

/** A part of a picture the wearer can turn off, such as a panel's border. */
export type Toggle = {
  /** What goes after the formula of a pixel the part draws, in the mask's index. */
  mark: string;
  /** The part, as a refusal names it, such as `the border`. */
  part: string;
  /** The formula string a pixel the part draws paints with the part off. */
  leaves: string;
  /** What leaves paints, as a refusal names it, such as `the background`. */
  leavesName: string;
};

/** One folder of masks the runner writes, and the variant shots it reads for each. */
export type MaskSet = {
  /** The variant folders the decode reads, in the order of the scheme's decode looks. */
  shots: string[];
  /** A part the wearer can turn off, with the variant shot in the first decode look with that part off. */
  toggle?: Toggle & { shot: string };
  /** The reference variants a decoded mask has to paint back pixel for pixel, in the order they are tried. */
  checks: string[];
};

/** Everything the decoder and the runner need from a face. */
export interface MaskScheme<Formula, Look> extends ProbeScheme<Formula, Look> {
  /**
   * The formulas to try for a pixel none of formulas() paints, such as two parts the picture shows blended at a
   * soft edge, in the order a match is preferred.
   *
   * @param shown Every formula the decoder found for the picture's other pixels, once each, in the order each
   *   first appears.
   * @return The formulas to try.
   */
  mixes(shown: Formula[]): Formula[];

  /**
   * The committed probe palettes every probe shot is taken under.
   *
   * @return The palettes.
   */
  palettes(): ProbePalettes;

  /** The mask folders the runner writes, by folder name. Each set's first shot folder lists its pictures. */
  sets: Record<string, MaskSet>;

  /** Where the runner copies each reference variant's shots, as a folder inside its output. */
  references: Record<string, string>;

  /**
   * The look each reference variant of a picture was shot in, for the check.
   *
   * @param picture The picture's file name, such as `battery-1x2.png`.
   * @return Each reference variant's look. A picture the scheme cannot work out the colours of throws.
   */
  referenceLooks(picture: string): Record<string, Look>;
}

/** What the masks tool tells a face's scheme module about the run. */
export type MaskRun = {
  /** The face paf tool was given. */
  face: string;
  /** Whether the crops are the round watch's, which `--round` says. */
  round: boolean;
};

/** What a face's scheme module hands the masks tool for one run. */
export type FaceMasks<Formula, Look> = {
  /** The scheme the run decodes, checks, and searches with. */
  scheme: MaskScheme<Formula, Look>;
  /** The folder the masks, masks.json, and the reference shots go in. */
  out: string;
  /**
   * Keeps palettes the probe search found where the scheme's palettes() reads them.
   *
   * @param palettes The palettes.
   */
  savePalettes(palettes: ProbePalettes): void;
};

/**
 * The default export of a face's scheme module, which the thumbnails plugin's `masks` setting names.
 *
 * @param run The face and the watch the run is for.
 * @return What the run needs from the face.
 */
export type FaceMasksModule<Formula, Look> = (run: MaskRun) => FaceMasks<Formula, Look>;
