/**
 * The order the Settings page draws the folded page's sections in, the same on every face, so a wearer finds
 * the clock first and Bluetooth last whichever face they open.
 */

import type { Section } from '../page';

/**
 * The sections that open the page, by the ids readPage makes from their headings: the clock, then each kind
 * of reading that needs a source, the weather with its location under it, then the phone, then Health, whose
 * defaults work untouched.
 */
const OPENS_WITH = ['clock', 'weather', 'weather-location', 'calendar', 'stocks', 'phone', 'health'];

/** The section that closes the page, since its defaults work untouched and it is looked for least. */
const CLOSES_WITH = 'bluetooth';

/** A section's place: one of the opening ones, then every other, then Bluetooth. */
function placeOf(section: Section): number {
  if (section.id === CLOSES_WITH) {
    return OPENS_WITH.length + 1;
  }

  const place = OPENS_WITH.indexOf(section.id);

  return place < 0 ? OPENS_WITH.length : place;
}

/**
 * Sections in the Settings page's order: the clock, the weather and its location, the calendar, stocks, the
 * phone, and Health, then every section the face adds in page order, then Bluetooth.
 *
 * @param sections The sections the Settings page draws, in page order.
 * @return A copy in the Settings page's order.
 */
export function inSettingsOrder(sections: readonly Section[]): Section[] {
  // sort keeps the page's order between sections of one place
  return sections.slice().sort((one, other) => placeOf(one) - placeOf(other));
}
