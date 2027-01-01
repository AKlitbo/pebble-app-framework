/**
 * The settings rows that set when a face's night look takes over and hands back.
 *
 * The rows are a mode picker and two clocks. The clocks double as the fixed schedule and as the stand in
 * before the weather has brought the sun's times, so nobody has to be asked what happens before it arrives.
 * The keys and the defaults are the face's, and the words are shared, worded in the face's noun. The
 * values line up with `NightSchedMode` in `core/clock/nightsched.h`, which the watch hands to
 * `night_schedule_active`.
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

/** What a face calls one of its looks, such as { one: 'Setup', many: 'Setups' }. */
export interface NightScheduleNoun {
  one: string;
  many: string;
}

/** The words on the mode picker's choices. */
interface NightScheduleModes {
  never: string;
  sun: string;
  custom: string;
}

/** The rows' words: each label and help line, and the mode picker's choices. */
interface NightScheduleWords {
  labels: NightScheduleParts<string>;
  help: NightScheduleParts<string>;
  modes: NightScheduleModes;
}

/**
 * The rows' shared words, with the face's name for its looks: "Swap Day & Night Layouts" over Never, At
 * Sunset & Sunrise, and At Custom Times, then Night Starts and Night Ends. The wording names both ends of the
 * swap, since naming only sunset reads as a one-way trip into night with no way back.
 */
function nightScheduleWords(noun: NightScheduleNoun): NightScheduleWords {
  return {
    labels: { mode: 'Swap Day & Night ' + noun.many, start: 'Night Starts', end: 'Night Ends' },
    help: {
      mode: 'Switches between your Day and Night ' + noun.many.toLowerCase() + ' on its own. At Sunset & Sunrise uses your weather source, and the Night Starts and Night Ends times until it has them.',
      start: 'When to switch to the Night ' + noun.one.toLowerCase() + '. At Sunset & Sunrise uses it too, until the watch has a sunset time.',
      end: 'When to return to the Day ' + noun.one.toLowerCase() + '. At Sunset & Sunrise uses it too, until the watch has a sunrise time.',
    },
    modes: { never: 'Never', sun: 'At Sunset & Sunrise', custom: 'At Custom Times' },
  };
}

/** What a face hands `nightScheduleRows`. */
export interface NightScheduleSetup {
  /** The message keys the watch reads the mode and the two times from. */
  keys: NightScheduleParts<string>;
  /** What the face calls a look, for the shared words. Left out, a Layout. */
  noun?: NightScheduleNoun;
  /**
   * Each row's first value: a mode, and the two times as half-hour steps from midnight, such as 42 for 21:00.
   * Left out, it is Never from 21:00 to 07:00, so a night look does nothing until the wearer says when.
   */
  defaults?: NightScheduleParts<number>;
}

/** Never, from 21:00 to 07:00. */
const DEFAULTS: NightScheduleParts<number> = { mode: NIGHT_MODE.never, start: 42, end: 14 };

/**
 * The mode picker and the two clocks, in the order they appear, ready to go in a section. The clocks show only
 * while the mode is not Never, since they mean nothing then.
 *
 * @param setup The face's keys, its noun, and its defaults.
 * @return The three rows.
 */
export function nightScheduleRows(setup: NightScheduleSetup): ClayConfigItem[] {
  const { labels, help, modes } = nightScheduleWords(setup.noun || { one: 'Layout', many: 'Layouts' });
  const { keys } = setup;
  const defaults = setup.defaults || DEFAULTS;
  const options: ClayOption[] = [
    { label: modes.never, value: NIGHT_MODE.never },
    { label: modes.sun, value: NIGHT_MODE.sun },
    { label: modes.custom, value: NIGHT_MODE.custom },
  ];
  const notNever: VisibilityCondition = { key: keys.mode, in: [NIGHT_MODE.sun, NIGHT_MODE.custom] };
  const clock = (part: 'start' | 'end'): ClayConfigItem => ({
    type: 'select',
    messageKey: keys[part],
    label: labels[part],
    defaultValue: defaults[part],
    options: [...HALF_HOURS],
    description: help[part],
    visibleWhen: notNever,
  });

  return [
    {
      type: 'select',
      messageKey: keys.mode,
      label: labels.mode,
      defaultValue: defaults.mode,
      options,
      description: help.mode,
    },
    clock('start'),
    clock('end'),
  ];
}
