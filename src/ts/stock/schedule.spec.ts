/**
 * Specs for the US-market-hours stock throttling.
 *
 * The phase boundaries and the per-provider polling floors decide how much of a
 * paid provider's quota the watch spends, so the session edges (the 09:30 and
 * 16:00 bells, the weekend, the post-close window) are pinned down here.
 */

import { describe, test, expect, vi, afterEach } from 'vitest';
import schedule from './schedule';

// build an epoch ms for a given US Eastern wall-clock time. July is EDT (UTC-4) so the
// ET hour maps to UTC by adding 4 (Date.UTC folds any overflow into the next day). In
// 2026 July 1 is a Wednesday and July 4 a Saturday so the phase can be steered by day
function etMs(day: number, hourEt: number, minuteEt = 0): number {
  return Date.UTC(2026, 6, day, hourEt + 4, minuteEt);
}

const FIFTEEN_MIN = 15 * 60 * 1000;
const THREE_HOURS = 3 * 60 * 60 * 1000;
const TWO_HOURS = 2 * 60 * 60 * 1000;
const TODAY_ET = '2026-07-01';

describe('marketPhase', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /** The 09:30 bell is the open edge, so it must count as open not pre-market. */
  test('counts the 09:30 open bell as open', () => {
    const result = schedule.marketPhase(etMs(1, 9, 30));

    expect(result).toBe('open');
  });

  /** The 16:00 bell flips the session into the post-close window Alpha Vantage waits on. */
  test('counts the 16:00 close bell as postclose', () => {
    const result = schedule.marketPhase(etMs(1, 16, 0));

    expect(result).toBe('postclose');
  });

  /**
   * The weekend has no session, so even midday must read closed. NYSE's own calendar shuts its weekend
   * as well, so a market outside New York is the one that would read open.
   */
  test.each([
    ['New York on a Saturday', etMs(4, 12), undefined],
    ['London on a Saturday', etMs(4, 7), { zone: 'Europe/London', open: 480, close: 990 }],
    ['London on a Sunday', etMs(5, 7), { zone: 'Europe/London', open: 480, close: 990 }],
  ])('reads midday in %s as closed', (_market, now, hours) => {
    const result = schedule.marketPhase(now, hours);

    expect(result).toBe('closed');
  });

  /**
   * The weekday comes from the market's date parts, not the locale weekday name. An engine that
   * spells the short weekday differently would read undefined and let a weekend fall through
   * as an open session that over-polls paid providers.
   *
   * The moment is a Wednesday noon in Paris, and the stubbed engine answers with its own day. A
   * Sunday that read open, or a Wednesday that read closed, means the stub was never asked or its
   * day was not the one used. Each row has its own zone, since a zone's formatter is built once and
   * kept.
   */
  test.each([
    ['Sunday', 'Europe/Paris', 'dimanche', '05', 'closed'],
    ['Wednesday', 'Europe/Brussels', 'mercredi', '08', 'open'],
  ])('reads a %s from its date even when the engine spells the weekday differently', (_day, zone, weekday, day, expected) => {
    const formatter = function () {
      return {
        formatToParts: () => [
          { type: 'weekday', value: weekday },
          { type: 'year', value: '2026' },
          { type: 'month', value: '07' },
          { type: 'day', value: day },
          { type: 'hour', value: '12' },
          { type: 'minute', value: '00' },
        ],
      };
    };

    formatter.supportedLocalesOf = () => ['en'];
    vi.stubGlobal('Intl', { DateTimeFormat: formatter });

    const result = schedule.marketPhase(Date.UTC(2026, 6, 8, 10, 0), { zone, open: 540, close: 1050 });

    expect(result).toBe(expected);
  });
});

describe('marketPhase across daylight saving', () => {
  /**
   * The session is Eastern wall-clock, so the UTC offset it sits at is -4 in summer and -5 in winter.
   * A fixed summer offset would run the whole winter session an hour out: Alpha Vantage would burn
   * quota chasing a close that has not rung, and Twelve Data would spend the last open hour on its
   * closed floor.
   */
  test('puts the same UTC time on opposite sides of the bell in summer and winter', () => {
    // 2026-01-05 is a Monday, and 13:45 UTC is 08:45 in New York that day
    const summer = schedule.marketPhase(Date.UTC(2026, 6, 1, 13, 45));
    const winter = schedule.marketPhase(Date.UTC(2026, 0, 5, 13, 45));

    expect(summer).toBe('open');
    expect(winter).toBe('closed');
  });
});

describe('shouldThrottleStockFetch', () => {
  describe('twelvedata', () => {
    /** While the market is open Twelve Data honours the interval down to the 15-min quota floor, and past it a poll must go or the quote sits stale. */
    test('holds an open poll until the 15-minute floor has passed', () => {
      const now = etMs(1, 10, 0);

      const result = [
        schedule.shouldThrottleStockFetch('twelvedata', false, now - (FIFTEEN_MIN - 1), '', now),
        schedule.shouldThrottleStockFetch('twelvedata', false, now - FIFTEEN_MIN, '', now),
      ];

      expect(result).toEqual([true, false]);
    });

    /**
     * A stamp saved while the phone's clock ran ahead sits in the future once the clock is put
     * right. Held against it, every poll stayed throttled until the real clock passed the stamp.
     */
    test('lets a poll through when the last fetch is stamped in the future', () => {
      const now = etMs(1, 10, 0);

      const result = schedule.shouldThrottleStockFetch('twelvedata', false, now + 3 * 60 * 60 * 1000, '', now);

      expect(result).toBe(false);
    });

    /** With the market shut the price is frozen, so it eases back to the 3-hour floor, and past it a poll goes so it catches the next open. */
    test('holds a closed-market poll until the 3-hour floor has passed', () => {
      const now = etMs(1, 3, 0);

      const result = [
        schedule.shouldThrottleStockFetch('twelvedata', false, now - (THREE_HOURS - 1), '', now),
        schedule.shouldThrottleStockFetch('twelvedata', false, now - THREE_HOURS, '', now),
      ];

      expect(result).toEqual([true, false]);
    });
  });

  describe('alphavantage', () => {
    /** The close only publishes after the bell, so an in-session poll must not spend quota. */
    test('idles during the open session', () => {
      const now = etMs(1, 10, 0);

      const result = schedule.shouldThrottleStockFetch('alphavantage', false, now - TWO_HOURS, '', now);

      expect(result).toBe(true);
    });

    /**
     * The floor is what keeps the 16:00-22:00 window inside the 25-a-day allowance: at two hours
     * it fits three tries, and 4 symbols spend a call each, so 12 of 25. Drop it back to an hour
     * and the same window fits six tries for 24 of 25, which one forced fetch tips over.
     */
    test('throttles a post-close poll inside the two-hour floor', () => {
      const now = etMs(1, 18, 0);

      const result = schedule.shouldThrottleStockFetch('alphavantage', false, now - (TWO_HOURS - 1), '', now);

      expect(result).toBe(true);
    });

    /** Once the floor has passed it tries again, or it might never see the close land. */
    test('lets a post-close poll through once the two hours have passed', () => {
      const now = etMs(1, 18, 0);

      const result = schedule.shouldThrottleStockFetch('alphavantage', false, now - TWO_HOURS, '', now);

      expect(result).toBe(false);
    });

    /** Once it holds today's trading day there is nothing new until tomorrow, so it stops. */
    test('idles after it has captured today\'s close', () => {
      const now = etMs(1, 18, 0);

      const result = schedule.shouldThrottleStockFetch('alphavantage', false, 0, TODAY_ET, now);

      expect(result).toBe(true);
    });

    /** Overnight, before the next session, there is still nothing new to fetch. */
    test('idles overnight', () => {
      const now = etMs(1, 3, 0);

      const result = schedule.shouldThrottleStockFetch('alphavantage', false, now - TWO_HOURS, '', now);

      expect(result).toBe(true);
    });

    /**
     * A phone whose storage was cleared has no stamp, and the watch only forces a fetch on a save.
     * Holding it outside the evening window left the strip blank until the next weekday close.
     */
    test('lets the first poll through at any hour when it has never fetched', () => {
      const now = etMs(1, 10, 0);

      const result = schedule.shouldThrottleStockFetch('alphavantage', false, 0, '', now);

      expect(result).toBe(false);
    });
  });

  describe('real-time providers', () => {
    /** Finnhub and Yahoo are real-time, so throttling either would make the user's chosen refresh interval a lie. */
    test.each(['finnhub', 'yahoo'])('never throttles a %s poll', (provider) => {
      const result = schedule.shouldThrottleStockFetch(provider, false, 0, '', etMs(1, 3, 0));

      expect(result).toBe(false);
    });
  });

  /** A settings change may have swapped the ticker or provider so a forced fetch ignores the gate. */
  test('lets a forced fetch through even when the gate would hold it', () => {
    const now = etMs(1, 18, 0);

    const result = schedule.shouldThrottleStockFetch('alphavantage', true, 0, TODAY_ET, now);

    expect(result).toBe(false);
  });
});

describe('the wait after a rate limit', () => {
  // Wednesday 1 July 2026, 14:30:20 UTC, mid-session in New York
  const NOW = Date.UTC(2026, 6, 1, 14, 30, 20);
  const limited = (limit?: string) => [{ status: 'RATE LIMIT', limit }];

  /** Twelve Data's minute limit resets on the clock minute, and waiting out the 15-minute floor left RATE LIMIT up for no reason. */
  test('waits a Twelve Data minute limit out to just past the next clock minute', () => {
    const result = schedule.rateLimitWait('twelvedata', limited('minute'), 0, NOW);

    expect(result.retryAtMs).toBe(Date.UTC(2026, 6, 1, 14, 31, 1));
  });

  /** Twelve Data's daily credits come back at midnight UTC, and asking before then is refused every time. */
  test('waits a Twelve Data daily limit out to midnight UTC', () => {
    const result = schedule.rateLimitWait('twelvedata', limited('day'), 0, NOW);

    expect(result.retryAtMs).toBe(Date.UTC(2026, 6, 2, 0, 1));
  });

  /** Alpha Vantage's one call a second limit clears in seconds, so its tickers are worth asking for again soon. */
  test('waits an Alpha Vantage burst limit out for a few seconds', () => {
    const result = schedule.rateLimitWait('alphavantage', limited('second'), 0, NOW);

    expect(result.retryAtMs).toBe(NOW + 5000);
  });

  /** Alpha Vantage's daily cap is left to its own evening window, which already spaces the tries two hours apart. */
  test('sets no wait for an Alpha Vantage daily limit', () => {
    const result = schedule.rateLimitWait('alphavantage', limited('day'), 0, NOW);

    expect(result.retryAtMs).toBe(0);
  });

  /** Asking Yahoo again every minute while it blocks can stretch the block, so each limit in a row waits twice as long. */
  test('backs Yahoo off from 15 minutes, doubling up to two hours', () => {
    const first = schedule.rateLimitWait('yahoo', limited(), 0, NOW);
    const second = schedule.rateLimitWait('yahoo', limited(), first.backoffMs, NOW);
    const capped = schedule.rateLimitWait('yahoo', limited(), 120 * 60 * 1000, NOW);

    const result = [first.retryAtMs - NOW, second.retryAtMs - NOW, capped.retryAtMs - NOW];

    expect(result).toEqual([15 * 60 * 1000, 30 * 60 * 1000, 120 * 60 * 1000]);
  });

  /** A round that got through has to clear the wait and the backoff, or the next limit starts at two hours. */
  test('clears the wait and the backoff after a round with no rate limit', () => {
    const result = schedule.rateLimitWait('yahoo', [{ status: 'NO SYMBOL' }], 60 * 60 * 1000, NOW);

    expect(result).toEqual({ retryAtMs: 0, backoffMs: 0 });
  });
});

describe('the gate with a rate limit wait', () => {
  // Wednesday 1 July 2026, 14:30 UTC, mid-session in New York
  const NOW = Date.UTC(2026, 6, 1, 14, 30);

  /** A wait from a rate limit holds even a provider with no floor, or Yahoo is asked again while it blocks. */
  test('holds Yahoo until its wait is up', () => {
    const result = [
      schedule.shouldThrottleStockFetch('yahoo', false, 0, '', NOW, NOW + 1000),
      schedule.shouldThrottleStockFetch('yahoo', false, 0, '', NOW + 1000, NOW + 1000),
    ];

    expect(result).toEqual([true, false]);
  });

  /** Twelve Data's minute wait is shorter than its 15-minute floor, and the wait is the one that decides. */
  test('lets Twelve Data through once its minute wait is up, inside the floor', () => {
    const result = schedule.shouldThrottleStockFetch('twelvedata', false, NOW - 60 * 1000, '', NOW, NOW - 1);

    expect(result).toBe(false);
  });

  /** A wait more than a day out means the phone's clock went back, and holding to it would shut the gate for days. */
  test('lets go of a wait more than a day away', () => {
    const result = schedule.shouldThrottleStockFetch('yahoo', false, 0, '', NOW, NOW + 25 * 60 * 60 * 1000);

    expect(result).toBe(false);
  });

  /** A launch asks on ready and again five seconds later, and the second must not spend a second round. */
  test('holds Finnhub inside the short gap after a round', () => {
    const result = [
      schedule.shouldThrottleStockFetch('finnhub', false, NOW - 5000, '', NOW),
      schedule.shouldThrottleStockFetch('finnhub', false, NOW - 60 * 1000, '', NOW),
    ];

    expect(result).toEqual([true, false]);
  });
});

describe('currentTradingDay', () => {
  /** Alpha Vantage's free key has yesterday's close until today's is out, so a quote from yesterday is current in the morning. */
  test.each([
    ['a weekday morning', Date.UTC(2026, 6, 1, 14, 0), '2026-06-30'],
    ['a weekday evening', Date.UTC(2026, 6, 1, 21, 0), '2026-07-01'],
    ['a Monday morning', Date.UTC(2026, 6, 13, 14, 0), '2026-07-10'],
    ['a Sunday', Date.UTC(2026, 6, 12, 18, 0), '2026-07-10'],
    ['the Monday after the Friday NYSE keeps for July 4', Date.UTC(2026, 6, 6, 14, 0), '2026-07-02'],
    ['the Monday after Good Friday', Date.UTC(2026, 3, 6, 14, 0), '2026-04-02'],
    ['the afternoon of an early close, after 13:00', Date.UTC(2026, 10, 27, 18, 30), '2026-11-27'],
    ['the morning of an early close', Date.UTC(2026, 10, 27, 15, 0), '2026-11-25'],
  ])('reads %s as the close a quote has to be from', (_name, now, day) => {
    const result = schedule.currentTradingDay(now);

    expect(result).toBe(day);
  });
});

/** An instant at a New York wall-clock time, on a day whose offset from UTC is given in hours. */
function nyMs(date: string, hour: number, minute: number, offsetHours: number): number {
  const [year, month, day] = date.split('-').map(Number);

  return Date.UTC(year, month - 1, day, hour + offsetHours, minute);
}

describe('NYSE holidays', () => {
  /**
   * Every holiday NYSE lists for 2026 to 2028, as worked out from its rules. A holiday read as a
   * trading day has Twelve Data poll at the open rate and leaves a face's market reading open.
   * 16:00 UTC is midday in New York in summer and winter alike.
   */
  test.each([
    '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25', '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
    '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24',
    '2028-01-17', '2028-02-21', '2028-04-14', '2028-05-29', '2028-06-19', '2028-07-04', '2028-09-04', '2028-11-23', '2028-12-25',
  ])('reads %s as closed', (date) => {
    const [year, month, day] = date.split('-').map(Number);

    const result = schedule.marketPhase(Date.UTC(year, month - 1, day, 16, 0));

    expect(result).toBe('closed');
  });

  /** New Year's Day 2028 is a Saturday, and NYSE does not move it back into 2027, so the last day of 2027 trades. */
  test('keeps the Friday before a Saturday New Year open', () => {
    const result = schedule.marketPhase(nyMs('2027-12-31', 11, 0, 5));

    expect(result).toBe('open');
  });

  /** July 2, 2026 sits before the Friday NYSE keeps for July 4, and only July 3 itself closes early, so it runs to 16:00. */
  test('runs the Thursday before an observed July 4 to the full close', () => {
    const result = schedule.marketPhase(nyMs('2026-07-02', 15, 0, 4));

    expect(result).toBe('open');
  });

  /** A day NYSE shut outside its rules is closed like any holiday. */
  test('reads a day shut outside the rules as closed', () => {
    const result = schedule.marketPhase(nyMs('2025-01-09', 11, 0, 5));

    expect(result).toBe('closed');
  });
});

describe('NYSE early closes', () => {
  /** Each early close NYSE lists for 2026 to 2028 shuts at 13:00, so the afternoon reads as the evening after the close. */
  test.each([
    ['2026-11-27', 5],
    ['2026-12-24', 5],
    ['2027-11-26', 5],
    ['2028-07-03', 4],
    ['2028-11-24', 5],
  ])('closes %s at 13:00', (date, offset) => {
    const result = [schedule.marketPhase(nyMs(date, 12, 59, offset)), schedule.marketPhase(nyMs(date, 13, 0, offset))];

    expect(result).toEqual(['open', 'postclose']);
  });
});

describe('the evening after an early close', () => {
  /** Alpha Vantage chases the close until 22:00, and an evening that ended at 19:00 after a 13:00 close left the close out all weekend. */
  test('keeps New York postclose until 22:00 after a 13:00 close', () => {
    const result = [schedule.marketPhase(nyMs('2026-11-27', 21, 59, 5)), schedule.marketPhase(nyMs('2026-11-27', 22, 0, 5))];

    expect(result).toEqual(['postclose', 'closed']);
  });
});

describe('marketPhase for a ticker\'s own market', () => {
  // London's regular session, 08:00 to 16:30. July is BST, an hour ahead of UTC
  const LONDON = { zone: 'Europe/London', open: 8 * 60, close: 16 * 60 + 30 };

  /** A London ticker read on New York's clock reads shut through its whole morning session. */
  test('reads London open at 10:00 London time', () => {
    const result = schedule.marketPhase(Date.UTC(2026, 6, 1, 9, 0), LONDON);

    expect(result).toBe('open');
  });

  /** The evening after a market's own close reads postclose, as New York's does. */
  test('reads London postclose after its own close', () => {
    const result = schedule.marketPhase(Date.UTC(2026, 6, 1, 16, 0), LONDON);

    expect(result).toBe('postclose');
  });

  /** Crypto trades every hour, so a Saturday night must not read shut. */
  test('reads a market marked always as open on a Saturday night', () => {
    const result = schedule.marketPhase(Date.UTC(2026, 6, 4, 23, 0), { zone: 'UTC', always: true });

    expect(result).toBe('open');
  });

  /** Yahoo sends a 13:00 close with a quote taken on an early close day, and a kept quote read on a normal day must still trade to 16:00. */
  test('takes the close from NYSE\'s calendar, not from hours kept on an early close', () => {
    const result = schedule.marketPhase(nyMs('2026-11-30', 14, 0, 5), { zone: 'America/New_York', open: 570, close: 780 });

    expect(result).toBe('open');
  });

  /** Gold futures report New York's zone and trade through the day and through NYSE's holidays, so NYSE's calendar must not shut them. */
  test('leaves a future on New York\'s clock open through an NYSE holiday', () => {
    const result = schedule.marketPhase(nyMs('2026-11-26', 11, 0, 5), { zone: 'America/New_York', open: 0, close: 1439 });

    expect(result).toBe('open');
  });

  /** Hours kept on the phone can come back damaged, and a session that cannot be judged falls back to New York's. */
  test.each([
    ['a session that closes before it opens', { zone: 'Europe/London', open: 990, close: 480 }],
    ['a zone that is not a zone name', { zone: '../x', open: 480, close: 990 }],
    ['a time past the end of the day', { zone: 'Europe/London', open: 480, close: 2000 }],
  ])('reads %s as New York', (_name, hours) => {
    const result = schedule.marketPhase(Date.UTC(2026, 6, 1, 9, 0), hours);

    expect(result).toBe('closed');
  });
});

describe('a Twelve Data daily limit just after midnight UTC', () => {
  /** A phone clock a little fast read the old day's refusal as a new day's, and waited a whole day for nothing. */
  test('tries again after the next minute rather than the next midnight', () => {
    const now = Date.UTC(2026, 6, 2, 0, 0, 30);

    const result = schedule.rateLimitWait('twelvedata', [{ status: 'RATE LIMIT', limit: 'day' }], 0, now);

    expect(result.retryAtMs).toBe(Date.UTC(2026, 6, 2, 0, 1, 1));
  });
});

describe('the gate on a paid plan', () => {
  // Wednesday 1 July 2026, 14:30 UTC, mid-session in New York
  const NOW = Date.UTC(2026, 6, 1, 14, 30);

  /** A wearer paying for Twelve Data or Alpha Vantage was held to the free plan's floors, a quote every 15 minutes or once an evening. */
  test('leaves the free plan floors out and keeps the short gap', () => {
    const result = [
      schedule.shouldThrottleStockFetch('twelvedata', false, NOW - 60 * 1000, '', NOW, 0, true),
      schedule.shouldThrottleStockFetch('alphavantage', false, NOW - 60 * 1000, '2026-07-01', NOW, 0, true),
      schedule.shouldThrottleStockFetch('twelvedata', false, NOW - 5000, '', NOW, 0, true),
    ];

    expect(result).toEqual([false, false, true]);
  });

  /** A paid plan has limits of its own, so a RATE LIMIT's wait still holds. */
  test('still holds to a rate limit wait', () => {
    const result = schedule.shouldThrottleStockFetch('twelvedata', false, 0, '', NOW, NOW + 30 * 1000, true);

    expect(result).toBe(true);
  });
});

describe('the wait after an Alpha Vantage limit on a paid plan', () => {
  /** A free key with Paid Plan on has no evening window to fall back on, and spent four refused calls on every poll. */
  test('backs off from 15 minutes', () => {
    const now = Date.UTC(2026, 6, 1, 14, 30);

    const result = schedule.rateLimitWait('alphavantage', [{ status: 'RATE LIMIT', limit: 'day' }], 0, now, true);

    expect(result).toEqual({ retryAtMs: now + 15 * 60 * 1000, backoffMs: 15 * 60 * 1000 });
  });
});

describe('roundWait', () => {
  const NOW = Date.UTC(2026, 6, 1, 14, 30);
  const broken = { ok: false, status: 'NET ERROR', spent: true };
  const good = { ok: true };

  /** A round that never reached the provider says nothing about a limit, so a wait already set must stand. */
  test('leaves the wait alone after a round nothing answered and nothing spent', () => {
    const result = schedule.roundWait('twelvedata', [{ ok: false, status: 'NET ERROR' }], false, false, 0, NOW);

    expect(result).toBeNull();
  });

  /** A provider answering every call with a broken page is not well, and asking each minute would spend its day. */
  test('waits 15 minutes and then doubles when nothing in the round was good', () => {
    const first = schedule.roundWait('twelvedata', [broken], false, false, 0, NOW);
    const second = schedule.roundWait('twelvedata', [broken], false, false, first?.backoffMs || 0, NOW);

    const result = [first?.retryAtMs, second?.retryAtMs];

    expect(result).toEqual([NOW + 15 * 60 * 1000, NOW + 30 * 60 * 1000]);
  });

  /** One broken ticker beside good ones doubled the wait for the whole list, so the good ones refreshed every 2 hours. */
  test('sets no wait for a broken ticker beside good ones', () => {
    const result = schedule.roundWait('twelvedata', [good, broken], true, false, 0, NOW);

    expect(result).toEqual({ retryAtMs: 0, backoffMs: 0 });
  });

  /** When the time was left alone for the lost ticker, the next try still has to wait a little, or it asks every minute. */
  test('waits a flat 15 minutes when the time was left alone for the troubled ticker', () => {
    const result = schedule.roundWait('alphavantage', [good, broken], true, true, 30 * 60 * 1000, NOW);

    expect(result).toEqual({ retryAtMs: NOW + 15 * 60 * 1000, backoffMs: 30 * 60 * 1000 });
  });
});
