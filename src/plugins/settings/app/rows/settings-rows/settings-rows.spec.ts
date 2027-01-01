/**
 * Specs for the settings rows' logic.
 *
 * A location row reads back both forms a place is kept in, and its search shows
 * only the reply to the latest ask, since the phone can answer an older one last. A note's store link
 * has to reach the phone's openLink with its own address, and stop the page loading the store in its place.
 * A plain note is the help the phone moved out of a select, so it goes back under the select rather than
 * in the warning box, and a real warning keeps its box. A switch shown the other way round has to save the
 * value its released key means, or a watch already reading it would do the opposite of what the page shows.
 * A pick that brings rows out names them, so the section can scroll them into view, and the scroll keeps the
 * first of them in sight.
 */

import { describe, expect, test } from 'vitest';
import { followLink, inputWarning, linkName, placeLabel, placeSearch, revealShift, rowsRevealed, switchSaved, switchShown, withPlainHelp } from './settings-rows.ts';
import type { Place, SearchState } from './settings-rows.ts';
import { readPage } from '../page.ts';
import type { RowLink } from '../page.ts';
import type { ClayConfigItem } from '../../../../../ts/clay/types';
import { nightScheduleRows } from '../../../../../ts/clay/night-schedule-rows';

describe('placeLabel', () => {
  /** A weather location is kept as JSON, and showing the raw blob would bury the city's name. */
  test('reads the label out of a saved place', () => {
    const result = placeLabel(JSON.stringify({ lat: 43.65, lon: -79.38, label: 'Toronto, Ontario' }));

    expect(result).toBe('Toronto, Ontario');
  });

  /** A time zone row picked on the Clay page is kept as "offset,label", so the offset alone would show. */
  test('reads the label after the offset of a time zone kept as text', () => {
    const result = placeLabel('-300,New York');

    expect(result).toBe('New York');
  });

  /** An empty value is no place, so the row has to say none is picked rather than show a blank. */
  test('reads nothing for an empty value', () => {
    const result = placeLabel('');

    expect(result).toBe('');
  });
});

/** A search whose replies the test hands back by hand, in whatever order it likes. */
function heldSearch() {
  const asks: { text: string; answer: (places: Place[]) => void; fail: () => void }[] = [];
  const states: SearchState[] = [];
  const search = (text: string) =>
    new Promise<Place[]>((resolve, reject) => {
      asks.push({ text, answer: resolve, fail: () => reject(new Error('no reply')) });
    });

  return { asks, states, searcher: placeSearch(search, (state) => states.push(state)) };
}

const TORONTO: Place = { label: 'Toronto, Ontario', value: '{"label":"Toronto, Ontario"}' };
const VANCOUVER: Place = { label: 'Vancouver, British Columbia', value: '{"label":"Vancouver, British Columbia"}' };

describe('placeSearch', () => {
  /** The places the wearer asked for have to land once the phone answers. */
  test('shows searching and then the places found', async () => {
    const { asks, states, searcher } = heldSearch();

    searcher.find('Tor');
    asks[0].answer([TORONTO]);
    await Promise.resolve();

    expect(states).toEqual([{ kind: 'searching' }, { kind: 'found', places: [TORONTO] }]);
  });

  /** An older reply landing last would cover the newer search's places with the ones the wearer moved on from. */
  test('drops the reply to an older ask that lands after a newer one', async () => {
    const { asks, states, searcher } = heldSearch();

    searcher.find('Tor');
    searcher.find('Van');

    asks[1].answer([VANCOUVER]);
    asks[0].answer([TORONTO]);
    await Promise.resolve();

    const result = states[states.length - 1];

    expect(result).toEqual({ kind: 'found', places: [VANCOUVER] });
  });

  /** A failed ask has to say so, or the row sits on Searching for good. */
  test('shows a failed ask', async () => {
    const { asks, states, searcher } = heldSearch();

    searcher.find('Tor');

    asks[0].fail();
    await Promise.resolve();
    await Promise.resolve();

    const result = states[states.length - 1];

    expect(result).toEqual({ kind: 'failed' });
  });

  /** Once a place is picked the list closes, and a reply still out must not open it again. */
  test('ignores a reply that lands after the results were cleared', async () => {
    const { asks, states, searcher } = heldSearch();

    searcher.find('Tor');
    searcher.clear();

    asks[0].answer([TORONTO]);
    await Promise.resolve();

    const result = states[states.length - 1];

    expect(result).toEqual({ kind: 'idle' });
  });
});

const CALENDAR_STORE = 'https://apps.repebble.com/calendar-ical_22c2e12ca01244bfac7e2660';

/** A page with one section whose note carries the given link. */
function pageWithLink(link: unknown): ClayConfigItem[] {
  return [
    {
      type: 'section',
      items: [{ type: 'heading', defaultValue: 'Calendar' }, { type: 'text', defaultValue: 'Next Event shows your calendar.', link } as ClayConfigItem],
    },
  ];
}

describe('store links', () => {
  /** A note's link that never reaches the phone leaves the wearer tapping a button that opens nothing. */
  test("hands a note item's link to the host to open", () => {
    const row = readPage(pageWithLink({ label: 'Get Our Calendar Enhanced + iCal Plugin ›', url: CALENDAR_STORE }), 'emery').sections[0].rows[0];
    const opened: string[] = [];
    let stopped = false;

    followLink((url) => opened.push(url), row.link as RowLink)({ preventDefault: () => (stopped = true) });

    expect(opened).toEqual([CALENDAR_STORE]);
    expect(stopped).toBe(true);
  });

  /** A link to anything but a web page, such as a script, must never become a button on the page. */
  test('drops a link that is not a web address', () => {
    const result = readPage(pageWithLink({ label: 'Get It', url: 'javascript:alert(1)' }), 'emery').sections[0].rows[0].link;

    expect(result).toBeUndefined();
  });

  /** The arrow alone does not tell a screen reader the tap leaves the settings for the store. */
  test('names the link as opening the store page, without its arrow', () => {
    const result = linkName({ label: 'Get Our Stocks + Crypto Plugin ›', url: 'https://apps.repebble.com/stocks-crypto' });

    expect(result).toBe("Get Our Stocks + Crypto Plugin, opens the plugin's store page");
  });
});

describe('withPlainHelp', () => {
  /** The Data Source as the phone's weather fold leaves it: the select with its link, and its help moved into a plain note. */
  function dataSourceRows(tone: string) {
    const page: ClayConfigItem[] = [
      {
        type: 'section',
        items: [
          { type: 'heading', defaultValue: 'Weather' },
          { type: 'select', messageKey: 'WEATHER_PROVIDER', label: 'Data Source', options: [{ label: 'Open-Meteo', value: 'openmeteo' }], link: { label: 'Get It', url: CALENDAR_STORE } } as ClayConfigItem,
          { type: 'pluginNote', tone, defaultValue: 'Where the weather comes from.' } as ClayConfigItem,
        ],
      },
    ];

    return readPage(page, 'emery').sections[0].rows;
  }

  /** Drawn on its own, the help lands in the warning box under the store link, as if something were wrong. */
  test('puts a plain note back under the select as its help', () => {
    const result = withPlainHelp(dataSourceRows('plain')).map((row) => [row.type, row.help]);

    expect(result).toEqual([['select', 'Where the weather comes from.']]);
  });

  /** A warning folded into help would read as a hint and lose the box that says something needs doing. */
  test('keeps a warning note as a row of its own', () => {
    const result = withPlainHelp(dataSourceRows('warning')).map((row) => row.type);

    expect(result).toEqual(['select', 'pluginNote']);
  });
});

describe('inputWarning', () => {
  const box = { type: 'input', key: 'HEALTH_GOAL_VIBE_CUSTOM' };

  /**
   * The Custom Vibration Pattern box took abc, 100,,200, or 99999,1 without a word. The watch skips what is not
   * a digit and holds each step to 10 to 10000 ms, so the wearer felt nothing, or a rhythm they never wrote.
   */
  test.each([
    ['abc', false],
    ['100,,200', false],
    ['99999,1', false],
    ['100,80,300', true],
    ['100, 80, 300', true],
    ['', true],
  ])('says what form %j takes when the watch would not play it as written', (text, fine) => {
    const result = inputWarning(box, text);

    expect(result === null).toBe(fine);
  });
});

describe('an inverted switch', () => {
  /** The page as folded, with one switch a face shows the other way round from the key it saves. */
  function invertedRow() {
    const page: ClayConfigItem[] = [{ type: 'section', items: [{ type: 'heading', defaultValue: 'Animations' }, { type: 'toggle', messageKey: 'APPEARANCE_REDUCE_MOTION', label: 'Animations', defaultValue: false, inverted: true }] }];

    return readPage(page, 'emery').sections[0].rows[0];
  }

  /** Reduce Motion off means the reel moves, so the Animations switch has to read on then. */
  test('shows on while its saved value is off, in any form a switch is kept in', () => {
    const row = invertedRow();

    const result = [switchShown(row, false), switchShown(row, '0'), switchShown(row, true)];

    expect(result).toEqual([true, true, false]);
  });

  /** Turning Animations off has to save Reduce Motion on, the value a released watch reads as a still reel. */
  test('saves the opposite of what the wearer turned it to', () => {
    const row = invertedRow();

    const result = [switchSaved(row, false), switchSaved(row, true)];

    expect(result).toEqual([true, false]);
  });

  /** Every other switch saves what it shows. */
  test('leaves a switch without the mark as it is', () => {
    const row = { ...invertedRow(), inverted: undefined };

    const result = [switchShown(row, true), switchSaved(row, true)];

    expect(result).toEqual([true, true]);
  });
});

describe('rowsRevealed', () => {
  const KEYS = { mode: 'NIGHT_MODE', start: 'NIGHT_START', end: 'NIGHT_END' };
  const section = readPage([{ type: 'section', items: [{ type: 'heading', defaultValue: 'Night' }, ...nightScheduleRows({ keys: KEYS })] }], 'emery').sections[0];

  /** Night Starts and Night Ends open below the fold when the schedule leaves Never, so both have to be named to be scrolled to. */
  test('names both clocks when the schedule leaves Never', () => {
    const result = rowsRevealed(section, { NIGHT_MODE: 0 }, 'NIGHT_MODE', '2');

    expect(result).toEqual(['NIGHT_START', 'NIGHT_END']);
  });

  /** A move between two modes that both show the clocks opens nothing, so the sheet stays where the wearer left it. */
  test('names nothing for a move between two modes that both show the clocks', () => {
    const result = rowsRevealed(section, { NIGHT_MODE: 1 }, 'NIGHT_MODE', '2');

    expect(result).toEqual([]);
  });

  /** Going back to Never hides the clocks, and a hidden row is nothing to scroll to. */
  test('names nothing when the change hides rows', () => {
    const result = rowsRevealed(section, { NIGHT_MODE: 2 }, 'NIGHT_MODE', '0');

    expect(result).toEqual([]);
  });
});

describe('revealShift', () => {
  const VIEW = { top: 100, bottom: 700 };

  /** Night Starts and Night Ends opened under the fold, so the sheet moves just far enough to show the last one. */
  test('moves just far enough to show the last row brought out', () => {
    const result = revealShift(VIEW, 500, 820);

    expect(result).toBe(120);
  });

  /** Rows taller than the view would scroll their first one away, so the move stops with it at the top to read down from. */
  test('stops with the first row at the top when the rows run taller than the view', () => {
    const result = revealShift(VIEW, 400, 1500);

    expect(result).toBe(300);
  });

  /** Rows that already show need no move, so the page stays where the wearer left it. */
  test('stays put when the rows already show', () => {
    const result = revealShift(VIEW, 300, 650);

    expect(result).toBe(0);
  });
});
