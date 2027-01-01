/**
 * The settings rows for heart rate variability: which readings count, and the three limits a reading is
 * measured by.
 *
 * The selects send a menu index rather than the number. The watch keeps the numbers in
 * `health/hrv_choices.h`, and a spec checks the two lists hold the same numbers in the same order. The keys
 * are the ones the watch's `HRV_SETTINGS_FIELDS` reads, and the watch takes its defaults from these rows.
 */

import type { ClayConfigItem, ClayOption } from '../clay/types';
import { select, subheading } from './config-rows';

/** The id the subheading carries, since a heading has no message key for a page to find it by. */
export const HRV_HEADING_ID = 'hrv-heading';

/** The most the wrist may move through a reading and still count as still, in milli-g a sample, in menu order. */
export const HRV_STILL_MG: readonly number[] = [30, 40, 50, 60, 80, 100, 150, 200];

/** The steps through a reading that make it a walk, in menu order. */
export const HRV_WALK_STEPS: readonly number[] = [5, 10, 15, 20, 30];

/** The gaps between heartbeats each reading leaves out at its start, in menu order. */
export const HRV_SETTLE_GAPS: readonly number[] = [3, 5, 8, 10, 12, 15, 20];

/** What a face can change about the HRV rows. */
export type HrvRowOptions = {
  /** Clay's own item filter on the subheading and every row, such as `['NOT_PLATFORM_GABBRO']` to leave them off a watch with no heart rate sensor. */
  capabilities?: string[];
  /**
   * The face's panel that shows each reading's movement, steps, and share of beats kept, in its MOV, STP,
   * and KEPT columns, such as `'the HRV Tuning panel'`. Each limit's help line then points at its column.
   * Left out, the help lines name no panel.
   */
  tuning?: string;
};

/** A list of numbers as options, each valued by its place. */
function places(list: readonly number[], unit: string): ClayOption[] {
  return list.map((amount, place) => ({ label: amount + unit, value: place }));
}

/**
 * The subheading and the four settings, in the order they appear, ready to go in a Health section.
 *
 * @param options The face's filter and its tuning panel.
 * @return The rows.
 */
export function hrvRows(options: HrvRowOptions = {}): ClayConfigItem[] {
  const { capabilities, tuning } = options;
  const column = (name: string, what: string): string => (tuning ? ' ' + name + ' on ' + tuning + ' shows ' + what + '.' : '');
  const rows = [
    { ...subheading('Heart Rate Variability'), id: HRV_HEADING_ID },
    select('HEALTH_HRV_COUNT', 'HRV Readings', [
      { label: 'Not While Walking', value: 0 },
      { label: 'Only When Still', value: 1 },
      { label: 'Any Time', value: 2 },
    ], 0, 'Which readings count toward your HRV. Walking makes it read high, so Not While Walking is a good place to start.'),
    select('HEALTH_HRV_STILL', 'Still Up To', places(HRV_STILL_MG, ''), 3, 'How much your wrist can move and still count as still. A higher number lets more readings in.' + column('MOV', 'the movement in each of yours')),
    select('HEALTH_HRV_WALK', 'Walking From', places(HRV_WALK_STEPS, ' steps'), 1, 'How many steps during a reading count as walking, since typing moves your wrist too.' + column('STP', 'the steps in each of yours')),
    select('HEALTH_HRV_SETTLE', 'Skip at Start', places(HRV_SETTLE_GAPS, ' gaps'), 3, 'How many gaps between heartbeats to skip while the sensor settles. Raise it if your readings start out uneven.' + column('KEPT', 'how much of each reading counted, out of 100')),
  ];

  return capabilities ? rows.map((row) => ({ ...row, capabilities })) : rows;
}
