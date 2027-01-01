/**
 * Specs for the dev page's narrowed settings page.
 *
 * The phone narrows a face's page to the providers its appinfo lists, so a dev page that skipped it offered
 * choices no phone shows. What is worth pinning is that the dev page drops them, and keeps the plugin choice
 * its made up phone adds.
 */

import { describe, expect, test } from 'vitest';
import type { ClayConfigItem } from '../../../ts/clay/types';
import { fold } from './fixture';
import { narrowedPage } from './narrow-page';

/** A Weather card offering two providers of the face's own. */
const PAGE: ClayConfigItem[] = [
  {
    type: 'section',
    items: [
      { type: 'heading', defaultValue: 'Weather' },
      {
        type: 'select',
        messageKey: 'WEATHER_PROVIDER',
        label: 'Data Source',
        defaultValue: 'openmeteo',
        options: [
          { label: 'Open-Meteo', value: 'openmeteo' },
          { label: 'OpenWeatherMap', value: 'owm' },
        ],
      },
    ],
  },
];

/** The Data Source's choices on a page, by value. */
function choices(page: ClayConfigItem[]): Array<string | number> {
  const select = (page[0].items || []).find((item) => item.messageKey === 'WEATHER_PROVIDER');

  return select && select.options ? select.options.map((option) => option.value) : [];
}

describe('narrowedPage', () => {
  /** A face listing Open-Meteo and the plugin still offered OpenWeatherMap on the dev page, which its phone drops. */
  test('offers only the listed providers and the plugin', () => {
    const narrowed = narrowedPage(PAGE, { weather: { offered: ['plugin', 'openmeteo'], needsKey: false } }, fold);

    const result = choices((narrowed.fold as typeof fold)(narrowed.page));

    expect(result).toEqual(['openmeteo', 'plugin']);
  });

  /** On the phone a face with no list never reaches the narrowing, so its page has to stay as the face wrote it. */
  test('keeps the page of a face that lists no providers', () => {
    const result = narrowedPage(PAGE, {}, fold);

    expect(result).toEqual({ page: PAGE, fold });
  });
});
