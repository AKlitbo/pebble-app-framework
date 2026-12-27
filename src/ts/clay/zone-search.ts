/**
 * The time zone rows a location search offers on a field marked `timeZone: true`.
 *
 * The geocoder only knows populated places and there is no city called UTC, so a time zone field also
 * matches zone names, the words people use for UTC, and plain offsets such as utc+05:30. The Clay
 * locationsearch row and the place search a face's own settings page asks the phone for both match
 * here, so the two offer the same rows and save the same value for a pick.
 *
 * IMPORTANT: the Clay row writes `zoneSearch` into Clay's webview as source text, through its
 * toString, and the webview reaches nothing outside it. So the function holds everything it uses
 * inside itself and names nothing from this module or any other. It also holds no dollar sign, since
 * Clay pastes the source into the page with a plain string replace that reads one as a pattern.
 */

/** One time zone row a search offers, ready to save as it stands. */
export interface ZoneChoice {
  zone: string;    // the IANA name, or empty for an offset no zone matches
  label: string;   // the word the watch shows
  offset: number;  // minutes ahead of UTC, negative west of it
}

/** What the list shows for a zone row: the name, and the offset beside it when the name does not say. */
export interface ZoneRowText {
  name: string;
  hint: string;
}

/** The zone matching, set up for one runtime. */
export interface ZoneSearch {
  /** The zone rows for what was typed, likeliest first and five at most. */
  matches(query: string): ZoneChoice[];
  /** Minutes ahead of UTC written the way people say it, such as UTC+05:30. */
  offsetText(minutes: number): string;
  /** What the list shows for a row. */
  rowText(choice: ZoneChoice): ZoneRowText;
  /** The JSON a pick of the row saves. */
  value(choice: ZoneChoice): string;
}

/**
 * Intl grew a list of the zones it knows in ES2022, which is newer than the lib this compiles
 * against, so the shape is spelled out here. It is a type and nothing else, which is what lets
 * `zoneSearch` mention it and still serialize clean.
 */
interface IntlWithZones {
  supportedValuesOf?(key: string): string[];
}

/**
 * Sets up the zone matching for a search.
 *
 * Intl names about four hundred zones and costs nothing to ask. A runtime without the call still
 * matches UTC and typed offsets, and a city search still reaches every named zone through the city.
 *
 * @param offsetOf Reads how far ahead of UTC a zone is now, in minutes, or 0 when the runtime cannot
 * read it. It is only ever read for a row's hint and the fallback a pick saves, since the phone reads
 * the real number off the zone again on every send.
 * @param listZones Whether to ask Intl for the zones it knows. The phone passes false where building a
 * formatter would kill its runtime, since the list comes from the same locale data.
 * @return The matching, ready for every keystroke of the search.
 */
export function zoneSearch(offsetOf: (zone: string) => number, listZones: boolean): ZoneSearch {
  let zoneNames: string[] = [];

  if (listZones) {
    try {
      const lister = (Intl as unknown as IntlWithZones).supportedValuesOf;

      if (typeof lister === 'function') {
        zoneNames = lister.call(Intl, 'timeZone').slice();
      }
    } catch (error) {}
  }

  /** Two digits, so an offset reads UTC+05:30 rather than UTC+5:30. */
  function pad(number: number) {
    return number < 10 ? '0' + number : String(number);
  }

  /** Minutes ahead of UTC written the way people say it. */
  function offsetText(minutes: number) {
    const away = Math.abs(minutes);

    return 'UTC' + (minutes < 0 ? '-' : '+') + pad(Math.floor(away / 60)) + ':' + pad(away % 60);
  }

  /**
   * The word the watch shows for a zone. UTC keeps its name, anything else uses the city on the
   * end of it, so Australia/Adelaide reads ADELAIDE in the panel header rather than running off
   * the side of it.
   */
  function zoneLabel(zone: string) {
    if (zone === 'UTC') {
      return 'UTC';
    }

    return zone.substring(zone.lastIndexOf('/') + 1).replace(/_/g, ' ');
  }

  /**
   * A typed offset turned into a row that can be picked. Takes utc+5, +05:30, gmt-8 and -0330
   * alike.
   *
   * A whole hour has a real zone behind it, written Etc/GMT with the sign the other way round,
   * so UTC+5 is stored as Etc/GMT-5. Anything finer has no zone at all, so it keeps the minutes
   * on their own. A fixed offset has no daylight saving to follow, so nothing is lost by that.
   */
  function offsetChoice(needle: string): ZoneChoice | null {
    const parts = /^(?:utc|gmt)?([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(needle);

    if (!parts) {
      return null;
    }

    const hours = Number(parts[2]);
    const minutes = Number(parts[3] || 0);

    if (hours > 14 || minutes > 59) {
      return null;
    }

    const total = (parts[1] === '-' ? -1 : 1) * (hours * 60 + minutes);

    if (total === 0) {
      return { zone: 'UTC', label: 'UTC', offset: 0 };
    }

    return {
      zone: minutes === 0 ? 'Etc/GMT' + (total < 0 ? '+' : '-') + hours : '',
      label: offsetText(total),
      offset: total,
    };
  }

  /** The zone rows for what has been typed, likeliest first and capped so the list stays scannable. */
  function matches(query: string): ZoneChoice[] {
    // spaces and underscores are noise here, so New York, new_york and newyork all match
    const needle = query.toLowerCase().replace(/[\s_]/g, '');
    const found: ZoneChoice[] = [];

    if (!needle) {
      return found;
    }

    const typed = offsetChoice(needle);

    if (typed) {
      found.push(typed);
    }

    // the words people reach for when they mean UTC, none of which is a zone name
    let meansUtc = false;

    ['utc', 'zulu', 'gmt', 'greenwich'].forEach(function(alias) {
      if (alias.indexOf(needle) === 0) {
        meansUtc = true;
      }
    });

    if (meansUtc && !typed) {
      found.push({ zone: 'UTC', label: 'UTC', offset: 0 });
    }

    // the city on the end is the word people type, so those rank first. matching anywhere after
    // that is what makes a query like europe or pacific useful
    const ending: string[] = [];
    const anywhere: string[] = [];

    zoneNames.forEach(function(zone) {
      const lower = zone.toLowerCase().replace(/_/g, '');

      if (lower.substring(lower.lastIndexOf('/') + 1).indexOf(needle) === 0) {
        ending.push(zone);
      } else if (lower.indexOf(needle) !== -1) {
        anywhere.push(zone);
      }
    });

    // UTC already has its own row from the words above, so a runtime that lists it adds no second one
    ending.concat(anywhere).forEach(function(zone) {
      if (found.length >= 5 || zone === 'UTC') {
        return;
      }

      found.push({ zone: zone, label: zoneLabel(zone), offset: offsetOf(zone) });
    });

    return found.slice(0, 5);
  }

  /**
   * The full zone name, since Adelaide on its own does not say which one, with what it reads against
   * UTC beside it. A typed offset and UTC show their UTC label alone, since an Etc/GMT-5 name carries
   * the sign the other way round and the label already says the offset.
   */
  function rowText(choice: ZoneChoice): ZoneRowText {
    if (choice.label.indexOf('UTC') === 0) {
      return { name: choice.label, hint: '' };
    }

    return { name: choice.zone || choice.label, hint: offsetText(choice.offset) };
  }

  /**
   * The JSON a pick saves. No coordinates, since a zone is not a place and nothing reads them back.
   * The minutes are only a fallback for a phone that cannot look a zone up, and fixed says the
   * missing zone on an offset row is meant.
   */
  function value(choice: ZoneChoice): string {
    return JSON.stringify({ label: choice.label, offset: choice.offset, tz: choice.zone, fixed: !choice.zone });
  }

  return { matches: matches, offsetText: offsetText, rowText: rowText, value: value };
}

export default { zoneSearch };
