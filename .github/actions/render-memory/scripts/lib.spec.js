/**
 * Specs for ranking the memory rows and laying out the report.
 *
 * The table exists to answer one question at a glance, which face is closest to failing its build. So what
 * is worth pinning is that the ranking follows whichever limit a row is closest to rather than raw size, that
 * a row nobody could measure goes first, that the marks land at the right thresholds, and that each row is
 * measured against its own platform.
 */
import { describe, expect, test } from 'vitest';
import { rankRows, renderReport } from './lib.js';

function row(fields) {
  return { face: 'face', target: 'face', platform: 'emery', image: 1000, virtualSize: 1000, resources: 0, footprint: 0, free: 0, ...fields };
}

describe('rankRows', () => {
  /** Ranking on the bigger image would put a face with room to spare above one about to run out of static memory. */
  test('ranks on whichever limit a row is closest to', () => {
    const roomy = row({ face: 'roomy', image: 100000, virtualSize: 60000 });
    const tight = row({ face: 'tight', image: 80000, virtualSize: 124000 });

    const result = rankRows([roomy, tight]);

    expect(result.map((entry) => entry.face)).toEqual(['tight', 'roomy']);
    expect(result[0].tighter).toBe('static size');
  });

  /**
   * A binary that was missing or too short for its header read a static size of 0, so a face that may be near
   * a limit ranked as the safest when nobody knew its size.
   */
  test('puts a row with a static size of 0 first, as not measured', () => {
    const tight = row({ face: 'tight', virtualSize: 124000 });
    const short = row({ face: 'short', image: 40, virtualSize: 0 });

    const result = rankRows([tight, short]);

    expect(result.map((entry) => entry.face)).toEqual(['short', 'tight']);
    expect(result[0].measured).toBe(false);
  });
});

describe('the limits', () => {
  /**
   * Emery and gabbro give an app twice the memory of the older platforms, and aplite far less. A row measured
   * against the wrong one reads as half full when it is about to fail, or the other way round.
   */
  test.each([
    ['emery', 65536, 50],
    ['gabbro', 65536, 50],
    ['basalt', 65536, 100],
    ['aplite', 12288, 50],
    ['some-new-watch', 32768, 50],
  ])('measures a static size on %s against its own limit', (platform, virtualSize, expected) => {
    const [result] = rankRows([row({ platform, virtualSize })]);

    expect(result.staticPct).toBe(expected);
  });

  /** An app image limit off by a factor of two would hide a face about to stop building, or flag one with room to spare. */
  test.each([
    ['emery', 65536, 50],
    ['gabbro', 65536, 50],
    ['basalt', 65536, 100],
    ['aplite', 32768, 50],
    ['some-new-watch', 32768, 50],
  ])('measures an app image on %s against its own limit', (platform, image, expected) => {
    const [result] = rankRows([row({ platform, image })]);

    expect(result.imagePct).toBe(expected);
  });
});

describe('renderReport', () => {
  /** A mark that fires too late gives no warning before a build starts failing, and one that fires too early gets ignored. */
  test.each([
    [104800, ''],
    [104900, ' :warning:'],
    [118000, ' :rotating_light:'],
  ])('marks a static size of %i bytes with "%s"', (virtualSize, mark) => {
    const ranked = rankRows([row({ virtualSize })]);

    const result = renderReport(ranked);

    const cells = result.split('\n').find((text) => text.startsWith('| **face**')).split(' | ');

    expect(cells[4]).toMatch(new RegExp(`%\\)${mark}$`));
  });

  /** The mark always sat on Static, so a face near its app image cap sent the reader to the wrong column. */
  test('marks the app image when that is the tighter limit', () => {
    const ranked = rankRows([row({ image: 120000, virtualSize: 40000 })]);

    const result = renderReport(ranked);

    const cells = result.split('\n').find((text) => text.startsWith('| **face**')).split(' | ');

    expect(cells[3]).toContain(':rotating_light:');
    expect(cells[4]).not.toContain(':rotating_light:');
  });
});
