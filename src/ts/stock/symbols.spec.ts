/**
 * Specs for parsing the ticker list a wearer types.
 *
 * The list decides which quotes a metered provider gets asked for, so a junk entry that slips
 * through spends a call on a ticker that cannot exist. The ticker rules are worth pinning, and so is
 * the cap belonging to the caller, so a plugin serving more tickers keeps them.
 */

import { describe, test, expect } from 'vitest';
import { parseSymbols } from './symbols';

describe('parseSymbols', () => {
  /** Whitespace and case sloppiness in the setting must clean up or the watch gets a bad symbol. */
  test('trims and uppercases each symbol', () => {
    const result = parseSymbols('aapl, msft ,  tsla', 4);

    expect(result).toEqual(['AAPL', 'MSFT', 'TSLA']);
  });

  /** A junk entry (inner spaces, stray symbols, too long) must be dropped so it never reaches the provider. */
  test('drops entries that are not valid tickers', () => {
    const result = parseSymbols('AAPL, BRK B, ,TOOLONGSYMBOLXXXX, A$B, BRK.B', 4);

    expect(result).toEqual(['AAPL', 'BRK.B']);
  });

  /** The longest ticker a provider takes is 15 characters, so 15 is kept and 16 is dropped. */
  test('keeps a 15 character ticker and drops a 16 character one', () => {
    const result = parseSymbols('ABCDEFGHIJKLMNO, ABCDEFGHIJKLMNOP', 4);

    expect(result).toEqual(['ABCDEFGHIJKLMNO']);
  });

  /**
   * The providers sell global coverage, but a letters-only filter left Tokyo, Hong Kong, index,
   * currency, and crypto symbols out, so their slot sat empty with nothing on the settings page to
   * say why.
   */
  test.each([
    ['7203.t', '7203.T'],
    ['0700.HK', '0700.HK'],
    ['^gspc', '^GSPC'],
    ['EURUSD=X', 'EURUSD=X'],
    ['btc/usd', 'BTC/USD'],
    ['BINANCE:BTCUSDT', 'BINANCE:BTCUSDT'],
  ])('keeps %s', (raw, expected) => {
    const result = parseSymbols(raw, 4);

    expect(result).toEqual([expected]);
  });

  /** A punctuation-only entry has no letter, so it must be dropped before it wastes a provider call. */
  test('drops a punctuation-only entry', () => {
    const result = parseSymbols('AAPL, ., -, ...', 4);

    expect(result).toEqual(['AAPL']);
  });

  /** A plugin serves up to 8 tickers, so a cap of 8 must keep 8 rather than a face's 4. */
  test('keeps as many tickers as the caller asks for', () => {
    const result = parseSymbols('A,B,C,D,E,F,G,H,I', 8);

    expect(result).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  });

  /** Crypto from Yahoo is spelled with a dash, and has to get through as a ticker. */
  test('takes a crypto pair as Yahoo spells it', () => {
    const result = parseSymbols('btc-usd, eth-usd', 8);

    expect(result).toEqual(['BTC-USD', 'ETH-USD']);
  });
});
