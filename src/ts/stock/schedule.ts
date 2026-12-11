/**
 * US-market-hours throttling for the stock providers.
 *
 * Works out the trading phase of the US market, or of a ticker's own market, and from it whether a
 * given provider is worth polling right now. Real-time feeds always fetch, while the quota-limited
 * ones ease off when the market is shut or their data can't have moved yet. New York's sessions follow
 * NYSE's holidays and its 13:00 early closes, worked out from the rules NYSE sets them by.
 */

import { zoneParts } from '../pkjs/timezone';
import stockUtil from './util';
import type { TradingHours } from './util';

/** US markets quote in New York, so every reading here is that zone's clock. */
const ET_ZONE = 'America/New_York';

const MINUTE_MS = 60 * 1000;
// Twelve Data honours the watch's interval while the market is open, floored at 15 minutes. when
// the market is shut its price is frozen, so it drops to one poll every three hours, which still
// catches the next open. a weekday tops out at 34 polls, 27 across the open session
// and 7 while shut, so 4 symbols spend at most 136 of its 800 calls a day
const TD_OPEN_FLOOR_MS = 15 * MINUTE_MS;
const TD_CLOSED_FLOOR_MS = 3 * 60 * MINUTE_MS;
// Alpha Vantage publishes the day's close at no fixed time after the 16:00 ET bell so once the
// market shuts we poll every couple of hours until its trading day catches up then idle till
// tomorrow. it only allows 25 calls a day and spends one per symbol so the whole six hour window
// has to fit 4 symbols with room to spare. two hours gives three tries for 12 calls
const AV_POLL_FLOOR_MS = 120 * MINUTE_MS;

/**
 * The shortest gap between two rounds for Finnhub and Yahoo. A launch asks twice within a few
 * seconds, once on ready and once when the watch tries its ask again, and this holds the second
 * one back without getting in the way of a watch polling every minute.
 */
export const REALTIME_MIN_GAP_MS = 45 * 1000;

/** The first wait after Yahoo or Finnhub answers RATE LIMIT. Each one after it doubles, up to the cap. */
export const BACKOFF_FIRST_MS = 15 * MINUTE_MS;

/** The longest wait after a run of RATE LIMIT answers from Yahoo or Finnhub. */
export const BACKOFF_CAP_MS = 120 * MINUTE_MS;

/** How long to wait after Alpha Vantage's one call a second burst limit, which clears within seconds. */
const AV_BURST_WAIT_MS = 5 * 1000;

/** A market's wall clock at one moment. weekday is 0=Sunday..6=Saturday, and date is its day as "YYYY-MM-DD". */
interface ClockParts {
  weekday: number;
  hour: number;
  minute: number;
  date: string;
}

/** Breaks an instant into a zone's wall-clock parts, with the weekday worked out from its calendar day. */
function partsIn(zone: string, now: number): ClockParts {
  const parts = zoneParts(zone, now);

  if (!parts) {
    // a runtime that cannot read the zone must not read as a weekday inside market hours, or a
    // metered provider gets polled through the weekend. Sunday with a shut clock is the safe answer
    return { weekday: 0, hour: 0, minute: 0, date: '' };
  }

  // work out the weekday from the calendar day itself not a locale short-name string
  // (some engines spell it differently and a bad match would read undefined and let a
  // weekend fall through as an open trading day and over-poll paid providers)
  const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();

  return {
    weekday: weekday,
    hour: parts.hour,
    minute: parts.minute,
    date: parts.date,
  };
}

/** Breaks an instant into New York's wall-clock parts, the zone US markets keep. */
function etParts(now: number): ClockParts {
  return partsIn(ET_ZONE, now);
}

/** The three states a market can be in, so a misspelled comparison stops compiling. */
export type MarketPhase = 'open' | 'postclose' | 'closed';

/** New York's regular session, 09:30 to 16:00. */
const NEW_YORK_HOURS: TradingHours = { zone: ET_ZONE, open: 9 * 60 + 30, close: 16 * 60 };

/** Where NYSE closes on an early close day, at 13:00. */
const EARLY_CLOSE = 13 * 60;

/** How long after the close a market other than NYSE reads `postclose`, as long as New York's evening. */
const POSTCLOSE_SPAN = 6 * 60;

/** Where New York's evening ends, at 22:00, whether NYSE closed at 16:00 or early at 13:00. */
const NEW_YORK_EVENING_END = 22 * 60;

// days NYSE shut outside its holiday rules, such as a national day of mourning. NYSE names one only
// days ahead, so a day still to come goes in here with a framework release
const NYSE_EXTRA_CLOSED = ['2025-01-09'];

/** A day as "YYYY-MM-DD". */
function isoDay(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

/** The day of the month of a month's nth weekday, or of its last one when n is 0. */
function nthWeekday(year: number, month: number, weekday: number, n: number): number {
  if (n === 0) {
    const last = new Date(Date.UTC(year, month, 0));

    return last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7);
  }

  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

  return 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
}

/** Easter Sunday in the Gregorian calendar, as [month, day], by the anonymous Gregorian method. */
function easter(year: number): [number, number] {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return [month, day];
}

/** A fixed date holiday moved off the weekend as NYSE moves it, Saturday back to Friday and Sunday on to Monday. */
function observed(year: number, month: number, day: number): string {
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  return isoDay(year, month, day + (weekday === 6 ? -1 : weekday === 0 ? 1 : 0));
}

const holidayYears: Record<number, string[]> = {};

/**
 * The days NYSE is shut for a holiday in one year. New Year's Day on a Saturday is not moved back into
 * the year before, which is the one fixed date holiday NYSE does not move off a Saturday.
 */
function nyseHolidays(year: number): string[] {
  if (!holidayYears[year]) {
    const newYear = new Date(Date.UTC(year, 0, 1)).getUTCDay();
    const [easterMonth, easterDay] = easter(year);
    const days = [
      isoDay(year, 1, nthWeekday(year, 1, 1, 3)),
      isoDay(year, 2, nthWeekday(year, 2, 1, 3)),
      isoDay(year, easterMonth, easterDay - 2),
      isoDay(year, 5, nthWeekday(year, 5, 1, 0)),
      observed(year, 7, 4),
      isoDay(year, 9, nthWeekday(year, 9, 1, 1)),
      isoDay(year, 11, nthWeekday(year, 11, 4, 4)),
      observed(year, 12, 25),
    ];

    if (newYear !== 6) {
      days.push(observed(year, 1, 1));
    }

    if (year >= 2022) {
      days.push(observed(year, 6, 19));
    }

    holidayYears[year] = days;
  }

  return holidayYears[year];
}

/**
 * Where NYSE's session closes on a day, in minutes past midnight in New York: 16:00 on a normal day,
 * 13:00 on an early close, or 0 for a day with no session. The early closes are July 3, the day after
 * Thanksgiving, and December 24, each when it falls on a weekday that is not itself a holiday.
 */
function nyseClose(et: ClockParts): number {
  if (et.weekday === 0 || et.weekday === 6 || !et.date) {
    return 0;
  }

  const year = Number(et.date.slice(0, 4));

  if (nyseHolidays(year).includes(et.date) || NYSE_EXTRA_CLOSED.includes(et.date)) {
    return 0;
  }

  const thanksgiving = nthWeekday(year, 11, 4, 4);
  const early = [isoDay(year, 7, 3), isoDay(year, 11, thanksgiving + 1), isoDay(year, 12, 24)];

  return early.includes(et.date) ? EARLY_CLOSE : NEW_YORK_HOURS.close;
}

/**
 * The trading phase of a market at the given instant: 'open' during its regular session, 'postclose'
 * for six hours after the close, or 'closed'. Left without hours, the market is New York's, open from
 * 09:30 to 16:00 and 'postclose' until 22:00. A market in New York's zone that opens at 09:30 keeps
 * NYSE's holidays, its early closes, and its evening to 22:00. Any other market keeps weekends only,
 * since its own holidays are not known, and reads a lunch break as open.
 *
 * @param now The instant to check, as epoch milliseconds.
 * @param hours The ticker's market, as its quote carries it. Hours that do not read back mean New York.
 * @return The trading phase, 'open', 'postclose', or 'closed'.
 */
function marketPhase(now: number, hours?: unknown): MarketPhase {
  const market = stockUtil.readHours(hours) || NEW_YORK_HOURS;

  if (market.always) {
    return 'open';
  }

  return phaseOf(partsIn(market.zone, now), market);
}

/**
 * The trading phase for a clock reading already taken, so a caller that needs both the phase and
 * the calendar day reads the zone once rather than twice.
 *
 * @param clock The market's wall clock to judge.
 * @param market The market's session, New York's when left out.
 * @return The trading phase.
 */
function phaseOf(clock: ClockParts, market: TradingHours = NEW_YORK_HOURS): MarketPhase {
  if (clock.weekday === 0 || clock.weekday === 6 || !clock.date) {
    return 'closed';
  }

  // NYSE's calendar holds only for a session that opens at its bell. a future on New York's clock
  // trades through the day and through NYSE's holidays
  const nyse = market.zone === ET_ZONE && market.open === NEW_YORK_HOURS.open;
  // NYSE's own calendar sets the close, so hours kept from an early close day do not shut a full day at 13:00
  const close = nyse ? nyseClose(clock) : market.close;

  if (close <= market.open) {
    return 'closed';
  }

  const minutes = clock.hour * 60 + clock.minute;
  // New York's evening runs to 22:00 even after a 13:00 early close, since Alpha Vantage's close can
  // still land late in it
  const evening = nyse ? NEW_YORK_EVENING_END : close + POSTCLOSE_SPAN;

  if (minutes >= market.open && minutes < close) {
    return 'open';
  }

  if (minutes >= close && minutes < evening) {
    return 'postclose';
  }

  return 'closed';
}

/**
 * Whether a stock poll should be skipped, so a provider only fetches when its data
 * could actually have moved. Finnhub and Yahoo are real-time and always fetch.
 * Twelve Data honours the interval while open and eases off when shut. Alpha
 * Vantage only polls after the close and stops once it has today's trading day.
 *
 * The two Alpha Vantage stamps only bound anything if they outlive a restart, so they are read
 * back off the phone (see cache.ts) rather than starting empty on every run.
 *
 * @param provider The stock provider's id, such as 'alphavantage' or 'finnhub'.
 * @param force True to skip the throttle and always allow the fetch.
 * @param lastFetchMs When the provider was last polled, as epoch milliseconds.
 * @param lastAsOf The trading day of the last Alpha Vantage close held, as "YYYY-MM-DD".
 * @param now The instant to check, as epoch milliseconds.
 * @param retryAtMs When a rate limit said to try again, as epoch milliseconds, or 0 for none. It
 *   decides on its own while it is set, ahead of the floors.
 * @param paid True when the wearer's key is on a paid plan, which leaves the free plan's floors out.
 *   The short gap and a rate limit's wait still hold.
 * @return True if the poll should be skipped.
 */
function shouldThrottleStockFetch(provider: string, force: boolean, lastFetchMs: number, lastAsOf: string, now: number, retryAtMs = 0, paid = false): boolean {
  if (force) {
    return false;
  }

  // a wait from a rate limit is the provider's own word on when a call can land, so it beats the
  // floors both ways. a wait more than a day out means the phone's clock went back, and is let go
  if (retryAtMs > 0 && retryAtMs - now < 24 * 60 * MINUTE_MS) {
    return now < retryAtMs;
  }

  const sinceLast = now - lastFetchMs;

  // a stamp in the future means the phone's clock went back after it was saved. counting it as due
  // costs one fetch, where holding it would shut the gate until the clock caught up
  if (sinceLast < 0) {
    return false;
  }

  if (paid) {
    return sinceLast < REALTIME_MIN_GAP_MS;
  }

  if (provider === 'twelvedata') {
    const floor = marketPhase(now) === 'open' ? TD_OPEN_FLOOR_MS : TD_CLOSED_FLOOR_MS;

    return sinceLast < floor;
  }

  if (provider === 'alphavantage') {
    const et = etParts(now);

    // already holding today's close so nothing new lands until tomorrow
    if (lastAsOf && lastAsOf === et.date) {
      return true;
    }

    // no stamp means this phone has never fetched, such as after its storage was cleared. the last
    // close is worth one call at any hour, where holding it would leave the strip blank until an evening
    if (!lastFetchMs) {
      return false;
    }

    // the close only publishes after the bell so only chase it in the evening window
    if (phaseOf(et) === 'postclose') {
      return sinceLast < AV_POLL_FLOOR_MS;
    }

    return true;
  }

  // finnhub and yahoo and anything unknown are real-time so honour the watch's interval, past a
  // short gap that keeps a launch's two asks to one round
  return sinceLast < REALTIME_MIN_GAP_MS;
}

/**
 * The trading day whose close is the newest Alpha Vantage can have, as "YYYY-MM-DD" on New York's
 * clock. That is today once NYSE has closed on a trading day, and the trading day before otherwise,
 * stepping back over weekends and NYSE's holidays.
 *
 * @param now The instant to check, as epoch milliseconds.
 * @return The trading day, or an empty string when New York's clock cannot be read.
 */
function currentTradingDay(now: number): string {
  const et = etParts(now);

  if (!et.date) {
    return '';
  }

  const close = nyseClose(et);

  if (close > 0 && et.hour * 60 + et.minute >= close) {
    return et.date;
  }

  const [year, month, day] = et.date.split('-').map(Number);

  // the longest run of shut days NYSE has is a long weekend beside a holiday, so two weeks is plenty
  for (let back = 1; back <= 14; back++) {
    const date = new Date(Date.UTC(year, month - 1, day - back));
    const earlier = { weekday: date.getUTCDay(), hour: 0, minute: 0, date: date.toISOString().slice(0, 10) };

    if (nyseClose(earlier) > 0) {
      return earlier.date;
    }
  }

  return '';
}

/** When to try again after a round answered RATE LIMIT, and the backoff to carry to the next one. */
export interface RateLimitWait {
  retryAtMs: number;
  backoffMs: number;
}

/**
 * Works out when a provider is worth asking again after a round's answers.
 *
 * A round with no RATE LIMIT clears both. Twelve Data's minute limit resets on the clock minute and
 * its daily one at midnight UTC, so it waits for whichever its message names. Alpha Vantage's burst
 * limit clears in seconds, and its daily one is left to its own evening window. Yahoo and Finnhub
 * publish nothing, and asking again while Yahoo is blocking can stretch the block, so they wait 15
 * minutes and double each time after, up to two hours.
 *
 * @param provider The stock provider's id.
 * @param results The round's quotes.
 * @param backoffMs The backoff the last rate limited round left, or 0.
 * @param now When the round finished, as epoch milliseconds.
 * @param paid True on a paid plan, where Alpha Vantage has no evening window to fall back on, so a
 *   limit other than its burst one backs off as Yahoo's does.
 * @return When to try again, 0 for no wait, and the backoff to carry forward.
 */
function rateLimitWait(provider: string, results: { status?: string; limit?: string }[], backoffMs: number, now: number, paid = false): RateLimitWait {
  const limited = results.filter((quote) => quote && quote.status === 'RATE LIMIT');

  if (!limited.length) {
    return { retryAtMs: 0, backoffMs: 0 };
  }

  const limits = limited.map((quote) => quote.limit);

  if (provider === 'twelvedata') {
    // a daily limit answered in the first minutes after midnight UTC is the old day's count still
    // being settled, or the phone's clock running a little fast. reading it as the minute limit tries
    // again a minute later rather than waiting a whole day
    const sinceMidnight = now % (24 * 60 * MINUTE_MS);

    if (limits.includes('day') && sinceMidnight >= 5 * MINUTE_MS) {
      const next = new Date(now);

      return { retryAtMs: Date.UTC(next.getUTCFullYear(), next.getUTCMonth(), next.getUTCDate() + 1, 0, 1), backoffMs: 0 };
    }

    if (limits.includes('day') || limits.includes('minute')) {
      // a second past the next clock minute, so the clocks on both ends can be a little apart
      return { retryAtMs: (Math.floor(now / MINUTE_MS) + 1) * MINUTE_MS + 1000, backoffMs: 0 };
    }

    return { retryAtMs: 0, backoffMs: 0 };
  }

  if (provider === 'alphavantage' && limits.every((limit) => limit === 'second')) {
    return { retryAtMs: now + AV_BURST_WAIT_MS, backoffMs: 0 };
  }

  if (provider === 'alphavantage' && !paid) {
    return { retryAtMs: 0, backoffMs: 0 };
  }

  const wait = backoffMs > 0 ? Math.min(backoffMs * 2, BACKOFF_CAP_MS) : BACKOFF_FIRST_MS;

  return { retryAtMs: now + wait, backoffMs: wait };
}

/** The answers a round's calls gave, as `roundWait` reads them. */
export interface RoundCall {
  ok: boolean;
  status?: string;
  limit?: string;
  /** True when the call reached the provider and was counted against its free plan. */
  spent?: boolean;
}

/** The answers that say a provider is not well right now, rather than something the wearer can fix. */
const TRANSIENT = ['NET ERROR', 'TIMEOUT'];

/**
 * Works out the wait a finished round leaves behind, from the answers its calls gave.
 *
 * A round nothing answered, and nothing spent, says nothing about a limit, so the wait already set
 * stands and this answers null. Otherwise a rate limit sets the wait `rateLimitWait` gives. A call
 * that was spent but gave nothing usable, a `TIMEOUT` or a broken answer, sets a wait of its own, or
 * every ask would spend another call on a provider that is not well. With nothing good in the round
 * that wait is 15 minutes, doubling up to two hours. With good quotes beside it the floor already
 * spaces the next fetch, so there is no wait, unless the fetch time was left alone for the next try
 * to ask for the troubled ticker alone, and then the wait stays at 15 minutes.
 *
 * @param provider The stock provider's id.
 * @param calls The answers from the calls the round made, leaving out any slot filled from a held quote.
 * @param answered True when the provider answered at least one call, so the round counts as a fetch.
 * @param timeLeftAlone True when the round left the fetch time alone so the next try asks only for the tickers it lost.
 * @param backoffMs The backoff the last round left, or 0.
 * @param now When the round finished, as epoch milliseconds.
 * @param paid True on a paid plan.
 * @return The wait to set and the backoff to carry, or null to leave both as they are.
 */
function roundWait(provider: string, calls: RoundCall[], answered: boolean, timeLeftAlone: boolean, backoffMs: number, now: number, paid = false): RateLimitWait | null {
  const troubled = calls.some((quote) => !quote.ok && quote.spent && TRANSIENT.includes(quote.status || ''));

  if (!answered && !troubled) {
    return null;
  }

  const wait = rateLimitWait(provider, calls, backoffMs, now, paid);

  if (wait.retryAtMs || !troubled) {
    return wait;
  }

  if (!calls.some((quote) => quote.ok)) {
    const next = backoffMs > 0 ? Math.min(backoffMs * 2, BACKOFF_CAP_MS) : BACKOFF_FIRST_MS;

    return { retryAtMs: now + next, backoffMs: next };
  }

  return timeLeftAlone ? { retryAtMs: now + BACKOFF_FIRST_MS, backoffMs } : wait;
}

export default { marketPhase, shouldThrottleStockFetch, rateLimitWait, roundWait, currentTradingDay };
