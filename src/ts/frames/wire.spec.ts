/**
 * Specs for the frame messages, the phone's side.
 *
 * The watch reads these bytes in c/core/wire/frame_wire.c, and both sides compile on their own, so
 * only a spec notices one of them moving a byte. The vectors are the same ones frame_wire.spec.c checks
 * the watch against. A chunk has to start on a multiple of 256 and end exactly at its frame's end, or
 * the watch turns it away and the frame never arrives.
 */
import { describe, expect, test } from 'vitest';
import { chunksFor, decodeBase64, fnv1a, notAvailable, packChunk, parseRequest } from './wire';

describe('parseRequest', () => {
  /**
   * The watch's request lays out its header, then the wants, little-endian. The platform sits third,
   * or a round watch is served the rectangular watch's frames.
   */
  test('reads the bytes frame_wire.spec.c writes', () => {
    const bytes = [1, 8, 6, 2, 7, 0, 0x44, 0x33, 0x22, 0x11, 33, 0, 0xdd, 0xcc, 0xbb, 0xaa];

    const result = parseRequest(bytes);

    expect(result).toEqual({ budget: 8, platform: 'gabbro', want: [{ id: 7, hash: 0x11223344 }, { id: 33, hash: 0xaabbccdd }] });
  });

  /** A platform code from a newer watch reads as unknown, so the phone falls back rather than guessing. */
  test('reads a platform code it does not know as null', () => {
    const result = parseRequest([1, 8, 99, 0]);

    expect(result?.platform).toBeNull();
  });

  /** A request that says it wants more than it carries would read past its end, so it is turned away. */
  test('turns away a request shorter than its counts say', () => {
    const bytes = [1, 8, 4, 2, 7, 0, 0x44, 0x33, 0x22, 0x11];

    const result = parseRequest(bytes);

    expect(result).toBeNull();
  });

  /** Anything that is not a list of bytes, such as a string from an old build, is turned away. */
  test('turns away a value that is not bytes', () => {
    const result = parseRequest('1,8,0,0');

    expect(result).toBeNull();
  });
});

describe('packChunk', () => {
  /** The last chunk of a 515 byte frame, as frame_wire.spec.c reads it. */
  test('lays out the header the watch reads', () => {
    const result = packChunk({ id: 263, hash: 0x11223344 }, 515, 512, [9, 8, 7]);

    expect(result).toEqual([1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x03, 0x02, 0x00, 0x02, 9, 8, 7]);
  });

  /** A frame the phone does not have goes back flagged with no payload, so the watch stops asking. */
  test('flags a frame the phone does not have', () => {
    const result = notAvailable({ id: 263, hash: 0x11223344 });

    expect(result).toEqual([1, 1, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0, 0, 0, 0]);
  });
});

describe('chunksFor', () => {
  /** Each chunk starts on a multiple of 256 and the last one ends at the frame's end, or the watch refuses it. */
  test('splits a frame at the budget and ends exactly at its end', () => {
    const bytes = Array.from({ length: 2969 }, (_, at) => at & 0xff);

    const result = chunksFor({ id: 263, hash: 5 }, bytes, 8);

    expect(result.map((chunk) => chunk[10] | (chunk[11] << 8))).toEqual([0, 2048]);
    expect(result.map((chunk) => chunk.length - 12)).toEqual([2048, 921]);
  });

  /** A small frame fits one chunk, so it crosses in one message. */
  test('sends a small frame in one chunk', () => {
    const bytes = Array.from({ length: 829 }, () => 1);

    const result = chunksFor({ id: 0, hash: 5 }, bytes, 8);

    expect(result).toHaveLength(1);
  });
});

describe('fnv1a', () => {
  /** The phone and the watch both hash with plain FNV-1a, or the watch turns away every frame. */
  test('matches the published value', () => {
    const result = fnv1a([...'foobar'].map((character) => character.charCodeAt(0)));

    expect(result).toBe(0xbf9cf968);
  });
});

describe('decodeBase64', () => {
  /** atob is not in every PebbleKit JS runtime, so the frames decode by hand, padding and all. */
  test.each([
    ['AQID', [1, 2, 3]],
    ['AQI=', [1, 2]],
    ['AQ==', [1]],
    ['/+8=', [255, 239]],
  ])('decodes %s', (text, bytes) => {
    const result = decodeBase64(text);

    expect(result).toEqual(bytes);
  });
});
