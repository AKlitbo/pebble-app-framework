/**
 * Specs for the order the Settings page draws its sections in.
 *
 * The folded page puts Bluetooth ahead of the clock and a face's own sections wherever the face added them, so
 * the order is the one thing here a wearer would notice going wrong: the clock buried under the face's own
 * cards, or Bluetooth in the middle of the page.
 */

import { describe, expect, test } from 'vitest';
import type { Section } from '../page';
import { inSettingsOrder } from './settings-order';

/** A section with no rows, by its id. */
function section(id: string): Section {
  return { id, title: id, rows: [] };
}

describe('inSettingsOrder', () => {
  /** The folded page opens on Bluetooth, which the wearer looks for least, ahead of the clock. */
  test('opens with the clock and the weather and closes with Bluetooth', () => {
    const sections = ['bluetooth', 'clock', 'health', 'weather-location', 'weather'].map(section);

    const result = inSettingsOrder(sections).map((each) => each.id);

    expect(result).toEqual(['clock', 'weather', 'weather-location', 'health', 'bluetooth']);
  });

  /** A face's own section, such as one for its animations, sat after Bluetooth as the last card on the page. */
  test("puts the face's own sections after Health and ahead of Bluetooth, in page order", () => {
    const sections = ['animations', 'bluetooth', 'clock', 'alarms', 'stocks', 'calendar'].map(section);

    const result = inSettingsOrder(sections).map((each) => each.id);

    expect(result).toEqual(['clock', 'calendar', 'stocks', 'animations', 'alarms', 'bluetooth']);
  });

  /** The phone's battery and music sat under Health, the other way round from the reference face's page. */
  test('puts the phone ahead of Health', () => {
    const sections = ['health', 'bluetooth', 'phone', 'clock'].map(section);

    const result = inSettingsOrder(sections).map((each) => each.id);

    expect(result).toEqual(['clock', 'phone', 'health', 'bluetooth']);
  });
});
