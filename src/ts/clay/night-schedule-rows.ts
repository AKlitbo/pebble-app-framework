/**
 * The settings rows that set when a face's night look takes over and hands back.
 *
 * The rows are a mode picker and two clocks. The clocks double as the fixed schedule and as the stand in
 * before the weather has brought the sun's times, so nobody has to be asked what happens before it arrives.
 * The keys, the words, and the defaults are the face's, and the values line up with `NightSchedMode` in
 * `core/clock/nightsched.h`, which the watch hands to `night_schedule_active`.
 */

import type { ClayConfigItem, ClayOption, VisibilityCondition } from './types';

/** The mode picker's values, as `NightSchedMode` numbers them. */
export const NIGHT_MODE = { never: 0, sun: 1, custom: 2 } as const;

/**
 * Half-hour steps through the day, the value a step from midnight, which the watch multiplies by 30 for its
 * minutes. A free text time would need checks of its own and would meet the loader's empty text rule.
 */
export const HALF_HOURS: readonly ClayOption[] = Array.from({ length: 48 }, (_, slot) => {
  const hour = Math.floor(slot / 2);
  const minute = slot % 2 ? '30' : '00';

  return { label: (hour < 10 ? '0' : '') + hour + ':' + minute, value: slot };
});

/** One word or value for each of the three rows. */
export interface NightScheduleParts<T> {
  mode: T;
  start: T;
  end: T;
}

/** What a face hands `nightScheduleRows`. */
export interface NightScheduleSetup {
  /** The message keys the watch reads the mode and the two times from. */
  keys: NightScheduleParts<string>;
  /** Each row's label. */
  labels: NightScheduleParts<string>;
  /** Each row's help line. */
  help: NightScheduleParts<string>;
  /**
   * The words on the mode picker's choices. Leave `never` out for a face that turns its night look off some
   * other way, and the two clocks then show whenever the rows do.
   */
  modes: { never?: string; sun: string; custom: string };
  /** Each row's first value: a mode, and the two times as half-hour steps from midnight, such as 42 for 21:00. */
  defaults: NightScheduleParts<number>;
  /** A condition every row also waits on, such as only while some entry holds the Night job. */
  visibleWhen?: VisibilityCondition;
}

/**
 * The mode picker and the two clocks, in the order they appear, ready to go in a section.
 *
 * @param setup The face's keys, words, and defaults.
 * @return The three rows.
 */
export function nightScheduleRows(setup: NightScheduleSetup): ClayConfigItem[] {
  const { keys, labels, help, modes, defaults, visibleWhen } = setup;
  const options: ClayOption[] = [
    ...(modes.never === undefined ? [] : [{ label: modes.never, value: NIGHT_MODE.never }]),
    { label: modes.sun, value: NIGHT_MODE.sun },
    { label: modes.custom, value: NIGHT_MODE.custom },
  ];
  // with Never on offer the clocks mean nothing while it is picked
  const notNever: VisibilityCondition | null = modes.never === undefined ? null : { key: keys.mode, in: [NIGHT_MODE.sun, NIGHT_MODE.custom] };
  const clockRules = [visibleWhen, notNever].filter((rule): rule is VisibilityCondition => Boolean(rule));
  const clockShows = clockRules.length > 1 ? { visibleWhen: clockRules } : clockRules.length === 1 ? { visibleWhen: clockRules[0] } : {};
  const clock = (part: 'start' | 'end'): ClayConfigItem => ({
    type: 'select',
    messageKey: keys[part],
    label: labels[part],
    defaultValue: defaults[part],
    options: [...HALF_HOURS],
    description: help[part],
    ...clockShows,
  });

  return [
    {
      type: 'select',
      messageKey: keys.mode,
      label: labels.mode,
      defaultValue: defaults.mode,
      options,
      description: help.mode,
      ...(visibleWhen ? { visibleWhen } : {}),
    },
    clock('start'),
    clock('end'),
  ];
}
