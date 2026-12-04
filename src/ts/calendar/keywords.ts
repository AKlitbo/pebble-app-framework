/**
 * Matching an event's title against keywords the wearer types, such as `Lunch, Canceled:`, for a
 * reader that hides or marks events by their title.
 *
 * A keyword matches from the start of a word in the title and runs on from there, so `Lunch` finds
 * "Team Lunch" and "Lunch with Sam" but not "Brunch".
 */

/**
 * Splits a keyword list as the wearer types it into the keywords to match.
 *
 * The list is split on commas. Each keyword loses the spaces at its ends and goes to lower case, and
 * an empty one is left out, so `Lunch, , Canceled:` gives two.
 *
 * @param list The list as typed, which may be missing.
 * @return The keywords, lower case, in the order typed.
 */
export function parseKeywords(list: string | null | undefined): string[] {
  return String(list || '')
    .split(',')
    .map(plainKeyword)
    .filter((keyword) => keyword.length > 0);
}

/** A keyword without the spaces at its ends, in lower case, the form a title is searched for it in. */
function plainKeyword(keyword: string): string {
  return String(keyword || '')
    .trim()
    .toLowerCase();
}

/**
 * Whether a character belongs to a word. A digit does, and so does a letter, which is told apart by
 * having an upper and a lower case. A script with no case, such as Chinese, has no spaces between its
 * words either, so its characters count as breaks and a keyword in it matches anywhere.
 */
function isWordCharacter(character: string): boolean {
  return (character >= '0' && character <= '9') || character.toLowerCase() !== character.toUpperCase();
}

/**
 * Prepares a keyword list once, for a caller that checks many titles against it.
 *
 * Case is ignored, and a keyword matches only where it starts at the start of a word, which is the
 * title's start or a place after anything that is not a letter or a digit. So `Lunch` matches
 * "Team Lunch" but not "Brunch", and `Canceled:` matches "Canceled: Standup".
 *
 * @param keywords The list as the wearer typed it, or a list of keywords, such as the one
 *   `parseKeywords` gave for it. Each keyword in a list is trimmed and lowered too, so a list built by
 *   hand matches the same.
 * @return Says whether any keyword matches a title. An empty list matches nothing.
 */
export function keywordMatcher(keywords: string | readonly string[]): (title: string) => boolean {
  const list = (typeof keywords === 'string' ? parseKeywords(keywords) : keywords.map(plainKeyword)).filter((keyword) => keyword.length > 0);

  return (title) => {
    const lowered = String(title || '').toLowerCase();

    return list.some((keyword) => {
      let at = lowered.indexOf(keyword);

      while (at !== -1) {
        if (at === 0 || !isWordCharacter(lowered.charAt(at - 1))) {
          return true;
        }

        at = lowered.indexOf(keyword, at + 1);
      }

      return false;
    });
  };
}

/**
 * Whether any keyword matches the title, by the rules `keywordMatcher` keeps. A caller checking many
 * titles against one list prepares it once with `keywordMatcher` instead.
 *
 * @param title The event's title.
 * @param keywords The list as the wearer typed it, or a list of keywords.
 * @return True when a keyword matches. An empty list matches nothing.
 */
export function matchesKeyword(title: string, keywords: string | readonly string[]): boolean {
  return keywordMatcher(keywords)(title);
}

/**
 * Cuts every place a keyword matches out of a text, such as an office name a calendar puts in front of
 * every meeting room.
 *
 * A keyword matches as `keywordMatcher` matches it, from the start of a word and ignoring case, and a
 * cut also has to end where a word does. So `Lunch` cuts "Lunch" from "Team Lunch" but leaves
 * "Lunchtime walk" whole rather than "time walk". A keyword that ends in punctuation, such as
 * `Stockholm HQ -` or `Canceled:`, ends a word itself.
 *
 * The text is read from the start, and where more than one keyword matches at the same place the
 * longest is cut, so `Stockholm HQ -` goes whole before `Stockholm` is tried. After a cut the text
 * loses the spaces at its ends and each run of spaces inside closes to one, so "Stockholm HQ - Apollo"
 * with `Stockholm HQ -` reads "Apollo". Punctuation beside a cut stays, so a cut from a list can leave
 * a comma behind. A text nothing is cut from comes back exactly as it was.
 *
 * @param text The text to cut, such as an event's title or location.
 * @param keywords The list as the wearer typed it, or a list of keywords.
 * @return The text with every match cut. It can be empty when keywords covered all of it.
 */
export function removeKeywords(text: string, keywords: string | readonly string[]): string {
  // kept as typed rather than lowered, so the text and the keyword are lowered at the same length
  const list = (typeof keywords === 'string' ? keywords.split(',') : keywords)
    .map((keyword) => String(keyword || '').trim())
    .filter((keyword) => keyword.length > 0)
    .sort((first, second) => second.length - first.length);
  const source = String(text || '');
  let kept = '';
  let cut = false;
  let at = 0;

  const matchesAt = (keyword: string): boolean => {
    const end = at + keyword.length;
    const endsWord = !isWordCharacter(keyword.charAt(keyword.length - 1)) || end >= source.length || !isWordCharacter(source.charAt(end));

    return endsWord && source.slice(at, end).toLowerCase() === keyword.toLowerCase();
  };

  while (at < source.length) {
    const startsWord = at === 0 || !isWordCharacter(source.charAt(at - 1));
    const found = startsWord ? list.find(matchesAt) : undefined;

    if (found) {
      at += found.length;
      cut = true;
    } else {
      kept += source.charAt(at);
      at += 1;
    }
  }

  return cut ? kept.replace(/\s+/g, ' ').trim() : source;
}

export default { parseKeywords, keywordMatcher, matchesKeyword, removeKeywords };
