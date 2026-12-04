/**
 * Specs for matching titles against the keywords a wearer types.
 *
 * A reader hides or marks events by these keywords, so a keyword matching too much hides a meeting
 * the wearer wanted, and one matching too little leaves on show what they asked to hide. What is
 * worth pinning is how the typed list is read and where in a title a keyword counts. Cutting keywords
 * out of a text follows the same rules, and a cut in the wrong place leaves the watch showing half a
 * word or the very prefix the wearer asked to lose.
 */

import { describe, test, expect } from 'vitest';
import { keywordMatcher, matchesKeyword, parseKeywords, removeKeywords } from './keywords';

describe('parseKeywords', () => {
  /** An empty entry would match every title, so a stray comma would hide the whole agenda. */
  test('drops empty entries and the spaces at the ends', () => {
    const result = parseKeywords(' Lunch, , Canceled: ,,');

    expect(result).toEqual(['lunch', 'canceled:']);
  });

  /** A setting never filled in has to read as no keywords rather than throw. */
  test('reads a missing list as no keywords', () => {
    const result = parseKeywords(undefined);

    expect(result).toEqual([]);
  });
});

describe('matchesKeyword', () => {
  /** A keyword matches at the start of any word, whatever the case. */
  test.each([
    ['Team Lunch', true],
    ['lunch with Sam', true],
    ['Lunchtime walk', true],
    ['(Lunch)', true],
    ['Brunch', false],
    ['Sunday Brunch', false],
  ])('matches Lunch against %j as %s', (title, expected) => {
    const result = matchesKeyword(title, 'Lunch');

    expect(result).toBe(expected);
  });

  /** A keyword ending in punctuation, as calendars mark a cancelled meeting, has to match as typed. */
  test('matches a keyword with punctuation in it', () => {
    const result = matchesKeyword('Canceled: Standup', 'Holiday, canceled:');

    expect(result).toBe(true);
  });

  /** A keyword found first inside a word still has to match where it later starts one. */
  test('keeps looking past a match inside a word', () => {
    const result = matchesKeyword('Brunch then lunch', 'lunch');

    expect(result).toBe(true);
  });

  /** A list parsed once has to match the same as the list as typed. */
  test('takes a parsed list', () => {
    const result = matchesKeyword('Team Lunch', parseKeywords('Gym, Lunch'));

    expect(result).toBe(true);
  });

  /** A list a plugin builds by hand keeps the wearer's capitals, and it matched nothing until lowered. */
  test('lowers the keywords of a list built by hand', () => {
    const result = matchesKeyword('Team lunch', [' Lunch ']);

    expect(result).toBe(true);
  });

  /** An empty list must hide nothing. */
  test('matches nothing against an empty list', () => {
    const result = matchesKeyword('Team Lunch', ' , ');

    expect(result).toBe(false);
  });
});

describe('keywordMatcher', () => {
  /** A plugin hiding events checks every title against one list, and a prepared list has to match the same as the list as typed. */
  test('matches each title against the list prepared once', () => {
    const matches = keywordMatcher('Lunch, CANCELED:');

    const result = ['Team Lunch', 'Brunch', 'canceled: Standup', 'Review'].map(matches);

    expect(result).toEqual([true, false, true, false]);
  });

  /** A hand-built list with blank entries would otherwise hold an empty keyword, which matches every title. */
  test('drops blank entries from a list built by hand', () => {
    const result = keywordMatcher(['  ', ''])('Team Lunch');

    expect(result).toBe(false);
  });
});

describe('removeKeywords', () => {
  /** The case it exists for. A location that opens with the office name shows only the office on a narrow watchface. */
  test('cuts an office prefix off a meeting room', () => {
    const result = removeKeywords('Stockholm HQ - Apollo', 'Stockholm HQ -');

    expect(result).toBe('Apollo');
  });

  /** A meeting booked in two rooms names the office twice, and leaving the second one would fill the line again. */
  test('cuts every match, not only the first', () => {
    const result = removeKeywords('Stockholm HQ - Apollo; Stockholm HQ - Zeus', 'stockholm hq -');

    expect(result).toBe('Apollo; Zeus');
  });

  /** A keyword inside a word is not a match, so cutting Lunch must leave "Brunch" whole rather than "Br". */
  test('leaves a keyword inside a word alone', () => {
    const result = removeKeywords('Brunch with Sam', 'Lunch');

    expect(result).toBe('Brunch with Sam');
  });

  /** A shorter keyword tried first would cut "Stockholm" and leave "HQ - Apollo" behind. */
  test('cuts the longest keyword that matches at a place', () => {
    const result = removeKeywords('Stockholm HQ - Apollo', 'Stockholm, Stockholm HQ -');

    expect(result).toBe('Apollo');
  });

  /** A text the keywords cover whole comes back empty, so the caller can choose what to show instead. */
  test('gives an empty text when the keywords cover all of it', () => {
    const result = removeKeywords('Microsoft Teams Meeting', ['Microsoft Teams Meeting']);

    expect(result).toBe('');
  });

  /** A text nothing is cut from must come back as it was, or every location would lose its spacing for nothing. */
  test('leaves a text alone when nothing is cut', () => {
    const result = [removeKeywords('Room  A,  Floor 2', ' , '), removeKeywords('Room  A,  Floor 2', 'Lunch')];

    expect(result).toEqual(['Room  A,  Floor 2', 'Room  A,  Floor 2']);
  });

  /** Cutting the start of a longer word would leave half of it, such as "time walk" from "Lunchtime walk". */
  test('leaves a word that only starts with the keyword', () => {
    const result = removeKeywords('Lunchtime walk', 'Lunch');

    expect(result).toBe('Lunchtime walk');
  });

  /** A letter whose lower case is longer, such as the Turkish dotted I, has to be cut like any other. */
  test('cuts a keyword with a letter whose lower case is longer', () => {
    const result = removeKeywords('İstanbul Office - Room 4', 'İstanbul Office -');

    expect(result).toBe('Room 4');
  });
});
