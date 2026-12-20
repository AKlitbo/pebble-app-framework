/**
 * Specs for the daily goal rows.
 *
 * The goal selects send a menu index, and the watch turns it into a goal from its own tables in
 * `health/goals.c`. Both sides build on their own, so only a spec sees a goal added, dropped, or
 * moved on one side and not the other, and the wearer would then be measured against a goal they
 * never picked. The keys, labels, defaults, and help text are pinned as written, since a face that
 * moves its own goal rows onto these keeps the wearer's saved choices only while they match. The
 * wearer's own vibration pattern is what the watch plays, so it has to fit the watch's buffer whole.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, test, expect } from 'vitest';
import type { ClayConfigItem } from '../clay/types';
import {
  GOAL_ACTIVE_MINUTES,
  GOAL_CALORIES,
  GOAL_DISTANCES,
  GOAL_HR_LIMITS,
  GOAL_SLEEP_HOURS,
  GOAL_STEPS,
  GOAL_VIBE_CUSTOM_MAX_LENGTH,
  goalAlertRows,
  goalRows,
  heartRateLimitRow,
} from './goal-rows';

/** The numbers in one of the watch's goal tables, read from goals.c as text. */
function watchTable(name: string): number[] {
  const source = fs.readFileSync(path.join(import.meta.dirname, '../../c/core/health/goals.c'), 'utf8');
  const match = new RegExp(`static const int16_t ${name}\\[\\] = \\{([^}]*)\\};`).exec(source);

  if (!match) {
    throw new Error(`goals.c has no table named ${name}`);
  }

  return match[1].split(',').map((entry) => Number(entry.trim()));
}

/** The buffer size a KNOWN_* entry keeps its text in, read from settings_catalog.h as text. */
function catalogSize(macro: string): number {
  const source = fs.readFileSync(path.join(import.meta.dirname, '../../c/pebble/system/settings/settings_catalog.h'), 'utf8');
  const match = new RegExp(`#define ${macro}\\([^)]*\\)[^}]*SETTINGS_TEXT_FIELD\\(\\w+, \\w+, (\\d+)\\)`).exec(source);

  if (!match) {
    throw new Error(`settings_catalog.h has no ${macro} with a size`);
  }

  return Number(match[1]);
}

/** A row's key, label, default, and help text, the parts a saved setting and the page depend on. */
function shape(row: ClayConfigItem): Record<string, unknown> {
  return { type: row.type, messageKey: row.messageKey, label: row.label, defaultValue: row.defaultValue, description: row.description };
}

describe('goal tables', () => {
  /** A goal on one side and not the other would measure the wearer against a goal they never picked. */
  test.each([
    ['s_steps', GOAL_STEPS],
    ['s_calories', GOAL_CALORIES],
    ['s_sleep_h', GOAL_SLEEP_HOURS],
    ['s_active_min', GOAL_ACTIVE_MINUTES],
    ['s_hr_limits', GOAL_HR_LIMITS],
  ])('holds the same goals as the watch table %s, in its order', (name, page) => {
    const result = watchTable(name);

    expect(result).toEqual([...page]);
  });

  /** The watch keeps distance in metres, so each page goal in kilometres has to be its entry over 1000. */
  test('holds the same distances as the watch, in kilometres', () => {
    const result = watchTable('s_distance_m');

    expect(result).toEqual(GOAL_DISTANCES.map((goal) => goal.km * 1000));
  });

  /** A label naming another distance than the one the watch aims for would read wrong on every panel. */
  test('labels each distance with its own kilometres', () => {
    const result = GOAL_DISTANCES.map((goal) => goal.label.startsWith(`${goal.km} km `));

    expect(result).toEqual(GOAL_DISTANCES.map(() => true));
  });
});

describe('goal rows', () => {
  /** A saved limit is a place in the watch's table, so a menu sorted without its values would save another limit. */
  test('lists the heart rate limits from low to high, each still naming its place on the watch', () => {
    const result = (heartRateLimitRow().options || []).map((option) => [option.label, option.value]);

    expect(result).toEqual([
      ['120 bpm', 6], ['130 bpm', 7], ['140 bpm', 8], ['150 bpm', 0], ['160 bpm', 1],
      ['170 bpm', 2], ['180 bpm', 3], ['190 bpm', 4], ['200 bpm', 5],
    ]);
  });

  /** Each select sends the index, and the watch reads its table by it, so the values run 0 up with no gap. */
  test('values every goal option by its index', () => {
    const others = ['HEALTH_GOAL_VIBE', 'HEALTH_DISTANCE_UNIT', 'HEALTH_GOAL_HR'];
    const selects = goalRows({ heartRate: {} }).filter((row) => row.type === 'select' && !others.includes(String(row.messageKey)));

    const result = selects.map((row) => (row.options || []).every((option, index) => option.value === index));

    expect(result).toEqual(selects.map(() => true));
  });

  /** These are the keys, labels, defaults, and help text a face keeps its wearers' saved goals under. */
  test('lays out the rows with their keys, labels, defaults, and help text', () => {
    const rows = goalRows({
      heartRate: { description: 'The heart rate line a face gives.' },
      distanceUnit: { description: 'The unit line a face gives.' },
      alerts: { description: 'The buzz line a face gives.', custom: true },
    });

    const result = rows.map(shape);

    expect(result).toEqual([
      { type: 'heading', messageKey: undefined, label: undefined, defaultValue: 'Activity', description: undefined },
      { type: 'select', messageKey: 'HEALTH_GOAL_STEPS', label: 'Step Goal', defaultValue: 2, description: undefined },
      { type: 'select', messageKey: 'HEALTH_GOAL_DISTANCE', label: 'Distance Goal', defaultValue: 2, description: undefined },
      { type: 'select', messageKey: 'HEALTH_DISTANCE_UNIT', label: 'Distance Unit', defaultValue: 0, description: 'The unit line a face gives.' },
      { type: 'select', messageKey: 'HEALTH_GOAL_CALORIES', label: 'Calorie Goal', defaultValue: 3, description: undefined },
      { type: 'select', messageKey: 'HEALTH_GOAL_ACTIVE', label: 'Activity Goal', defaultValue: 1, description: undefined },
      { type: 'heading', messageKey: undefined, label: undefined, defaultValue: 'Sleep', description: undefined },
      { type: 'select', messageKey: 'HEALTH_GOAL_SLEEP', label: 'Sleep Goal', defaultValue: 2, description: undefined },
      { type: 'heading', messageKey: undefined, label: undefined, defaultValue: 'Heart', description: undefined },
      { type: 'select', messageKey: 'HEALTH_GOAL_HR', label: 'Heart Rate Limit', defaultValue: 3, description: 'The heart rate line a face gives.' },
      { type: 'heading', messageKey: undefined, label: undefined, defaultValue: 'Goal Alerts', description: undefined },
      { type: 'select', messageKey: 'HEALTH_GOAL_VIBE', label: 'Goal Met Vibration', defaultValue: '', description: 'The buzz line a face gives.' },
      { type: 'input', messageKey: 'HEALTH_GOAL_VIBE_CUSTOM', label: 'Custom Vibration Pattern', defaultValue: undefined, description: 'On and off times in milliseconds, separated by commas, starting with a buzz.' },
    ]);
  });

  /** A face that keeps no distance unit or never buzzes must not offer rows whose keys it never declared. */
  test('leaves the Distance Unit and Goal Alerts out when the face turns them off', () => {
    const rows = goalRows({ distanceUnit: false, alerts: false });

    const result = rows.map((row) => row.messageKey ?? row.defaultValue);

    expect(result).toEqual(['Activity', 'HEALTH_GOAL_STEPS', 'HEALTH_GOAL_DISTANCE', 'HEALTH_GOAL_CALORIES', 'HEALTH_GOAL_ACTIVE', 'Sleep', 'HEALTH_GOAL_SLEEP']);
  });

  /** A round watch has no heart rate sensor, so the filter has to reach both the row and its heading. */
  test('puts the heart rate filter on the row and its heading', () => {
    const rows = goalRows({ heartRate: { capabilities: ['NOT_PLATFORM_GABBRO'] } });

    const result = rows.filter((row) => row.capabilities).map((row) => row.messageKey ?? row.defaultValue);

    expect(result).toEqual(['Heart', 'HEALTH_GOAL_HR']);
  });
});

describe('goal alert rows', () => {
  /** The Custom box only means something while Custom is picked, so it shows only then. */
  test('shows the Custom box only while Custom is picked', () => {
    const custom = goalAlertRows({ custom: true }).find((row) => row.messageKey === 'HEALTH_GOAL_VIBE_CUSTOM');

    const result = custom?.visibleWhen;

    expect(result).toEqual({ key: 'HEALTH_GOAL_VIBE', in: ['C'] });
  });

  /** A face's own fanfares go after Double and Custom stays last, so the page reads pulses, tunes, then the wearer's own. */
  test('puts the face\'s own picks after Double and Custom last', () => {
    const fanfare = { label: 'Fanfare', value: '50,50,250' };
    const vibe = goalAlertRows({ vibePicks: [fanfare], custom: true }).find((row) => row.messageKey === 'HEALTH_GOAL_VIBE');

    const result = (vibe?.options || []).map((option) => option.value);

    expect(result).toEqual(['', 'S', 'L', 'D', '50,50,250', 'C']);
  });

  /** A face that does not offer Custom keeps no custom pattern, so the page must not send one the watch never declared. */
  test('leaves Custom and its box out unless the face asks', () => {
    const rows = goalAlertRows();
    const vibe = rows.find((row) => row.messageKey === 'HEALTH_GOAL_VIBE');

    const result = { keys: rows.map((row) => row.messageKey ?? row.defaultValue), values: (vibe?.options || []).map((option) => option.value) };

    expect(result).toEqual({ keys: ['Goal Alerts', 'HEALTH_GOAL_VIBE'], values: ['', 'S', 'L', 'D'] });
  });

  /** The Custom box's cap and its end have to fit the watch's buffer, or the tail of a long pattern is lost. */
  test('caps the Custom box at what the watch keeps', () => {
    const size = catalogSize('KNOWN_GOAL_VIBE_CUSTOM');
    const custom = goalAlertRows({ custom: true }).find((row) => row.messageKey === 'HEALTH_GOAL_VIBE_CUSTOM');

    const result = custom?.attributes?.maxlength;

    expect(result).toBe(GOAL_VIBE_CUSTOM_MAX_LENGTH);
    expect(GOAL_VIBE_CUSTOM_MAX_LENGTH + 1).toBeLessThanOrEqual(size);
  });
});
