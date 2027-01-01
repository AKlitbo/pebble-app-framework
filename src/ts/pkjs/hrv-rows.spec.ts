/**
 * Specs for the HRV settings rows.
 *
 * The selects send a menu index, and the watch turns it into a limit from its own tables in
 * `health/hrv_choices.c`. Both sides build on their own, so only a spec sees a limit added, dropped, or
 * moved on one side and not the other, and the watch would then measure by a limit the wearer never
 * picked. The HRV Readings values have to be the watch's `HrvCount` in its order, and the keys and
 * defaults are pinned as written, since a face that moves its own rows onto these keeps the wearer's
 * saved choices only while they match.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, test, expect } from 'vitest';
import { HRV_SETTLE_GAPS, HRV_STILL_MG, HRV_WALK_STEPS, hrvRows } from './hrv-rows';

/** The numbers in one of the watch's HRV tables, read from hrv_choices.c as text. */
function watchTable(name: string): number[] {
  const source = fs.readFileSync(path.join(import.meta.dirname, '../../c/core/health/hrv_choices.c'), 'utf8');
  const match = new RegExp(`static const int16_t ${name}\\[\\] = \\{([^}]*)\\};`).exec(source);

  if (!match) {
    throw new Error(`hrv_choices.c has no table named ${name}`);
  }

  return match[1].split(',').map((entry) => Number(entry.trim()));
}

/** The watch's HrvCount names in order, read from hrv_log.h as text. */
function watchCounts(): string[] {
  const source = fs.readFileSync(path.join(import.meta.dirname, '../../c/core/health/hrv_log.h'), 'utf8');

  return [...source.matchAll(/^\s*(HRV_COUNT_\w+),/gm)].map((match) => match[1]);
}

describe('HRV rows', () => {
  /** A limit on one side and not the other would shift every pick after it to another number. */
  test.each([
    ['s_still_mg', HRV_STILL_MG],
    ['s_walk_steps', HRV_WALK_STEPS],
    ['s_settle_gaps', HRV_SETTLE_GAPS],
  ])('holds the same numbers as the watch table %s, in its order', (name, page) => {
    const result = watchTable(name);

    expect(result).toEqual([...page]);
  });

  /** A reading choice valued out of the watch's order would count walking readings for a wearer who left them out. */
  test('values each HRV Readings choice as the watch\'s HrvCount of the same meaning', () => {
    const count = hrvRows().find((row) => row.messageKey === 'HEALTH_HRV_COUNT');
    const watch = watchCounts();

    const result = count?.options?.map((option) => [option.label, watch[Number(option.value)]]);

    expect(result).toEqual([
      ['Not While Walking', 'HRV_COUNT_NOT_WALKING'],
      ['Only When Still', 'HRV_COUNT_STILL'],
      ['Any Time', 'HRV_COUNT_ANY'],
    ]);
  });

  /** The watch takes its defaults from these rows, so a moved default changes what a fresh watch measures by. */
  test('lays out the subheading and the four keys with their defaults', () => {
    const result = hrvRows().map((row) => [row.messageKey ?? row.id, row.defaultValue]);

    expect(result).toEqual([
      ['hrv-heading', 'Heart Rate Variability'],
      ['HEALTH_HRV_COUNT', 0],
      ['HEALTH_HRV_STILL', 3],
      ['HEALTH_HRV_WALK', 1],
      ['HEALTH_HRV_SETTLE', 3],
    ]);
  });

  /** A face's tuning panel is named only when it has one, or the help would send the wearer to a panel that is not there. */
  test('points each limit at its column only when the face names a tuning panel', () => {
    const named = hrvRows({ tuning: 'the HRV Tuning panel' }).find((row) => row.messageKey === 'HEALTH_HRV_STILL');
    const unnamed = hrvRows().find((row) => row.messageKey === 'HEALTH_HRV_STILL');

    expect(named?.description).toBe('How much your wrist can move and still count as still. A higher number lets more readings in. MOV on the HRV Tuning panel shows the movement in each of yours.');
    expect(unnamed?.description).toBe('How much your wrist can move and still count as still. A higher number lets more readings in.');
  });

  /** A round watch has no heart rate sensor, so the filter has to reach the subheading as well as the rows. */
  test('puts the face\'s filter on the subheading and every row', () => {
    const rows = hrvRows({ capabilities: ['NOT_PLATFORM_GABBRO'] });

    const result = rows.every((row) => row.capabilities?.[0] === 'NOT_PLATFORM_GABBRO');

    expect(result).toBe(true);
  });
});
