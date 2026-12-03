/**
 * The two messages the phone and the watch pass served frames in, the phone's side of
 * c/core/wire/frame_wire.h.
 *
 * FRAME_REQUEST comes from the watch: the chunk size it takes, which platform it is, and the frames it
 * wants. FRAME_DATA goes
 * back, one chunk of one frame at a time, each starting on a multiple of 256 so it lands on whole
 * persist values on the watch. Every number is little-endian.
 */
import { WIRE_CAPS } from '../pkjs/wire';

/** The version both messages open with. */
export const FRAME_WIRE_VERSION = WIRE_CAPS.FRAME_WIRE_VERSION;

/** A chunk's offset is a multiple of this, which is also the most one persist value on the watch holds. */
export const FRAME_WIRE_UNIT = WIRE_CAPS.FRAME_CHUNK_UNIT;

/** The bytes before a chunk's payload. */
export const FRAME_WIRE_HEADER = 12;

/** The bytes before a request's first key. */
export const FRAME_REQUEST_HEADER = 4;

/** The biggest frame the watch keeps, in bytes. */
export const FRAME_MAX_BYTES = WIRE_CAPS.FRAME_SLOT_UNITS * WIRE_CAPS.FRAME_CHUNK_UNIT;

/** The flag on a chunk with no payload, for a frame the phone does not have. */
export const FRAME_WIRE_NOT_AVAILABLE = WIRE_CAPS.FRAME_NOT_AVAILABLE;

/** A frame as both sides name it. */
export interface FrameKey {
  id: number;
  hash: number;
}

/** A FRAME_REQUEST, read. */
export interface FrameRequest {
  /** How big a chunk the watch takes, in 256 byte units. */
  budget: number;
  /** The platform the watch is, such as emery, or null for a code this phone does not know. */
  platform: string | null;
  /** The frames it wants, the one on screen first. */
  want: FrameKey[];
}

/** A little-endian u16, as two bytes. */
function u16(value: number): number[] {
  return [value & 0xff, (value >>> 8) & 0xff];
}

/** A little-endian u32, as four bytes. */
function u32(value: number): number[] {
  return [value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff];
}

/**
 * Reads a FRAME_REQUEST, turning away one that does not hold together.
 *
 * @param value What the watch sent under FRAME_REQUEST, which PebbleKit JS hands over as an array of bytes.
 * @return The request, or null for one that is short, of another version, or not bytes at all.
 */
export function parseRequest(value: unknown): FrameRequest | null {
  if (!Array.isArray(value) || value.length < FRAME_REQUEST_HEADER || value[0] !== FRAME_WIRE_VERSION) {
    return null;
  }

  const bytes = value as number[];
  const wants = bytes[3];
  const end = FRAME_REQUEST_HEADER + wants * 6;

  if (bytes.length < end) {
    return null;
  }

  const keys: FrameKey[] = [];

  for (let at = FRAME_REQUEST_HEADER; at < end; at += 6) {
    keys.push({ id: bytes[at] | (bytes[at + 1] << 8), hash: (bytes[at + 2] | (bytes[at + 3] << 8) | (bytes[at + 4] << 16) | (bytes[at + 5] << 24)) >>> 0 });
  }

  const platforms: readonly string[] = WIRE_CAPS.FRAME_PLATFORMS;

  return { budget: bytes[1], platform: platforms[bytes[2]] ?? null, want: keys };
}

/**
 * Packs one FRAME_DATA message.
 *
 * @param key The frame.
 * @param total Its whole size, 0 for one not available.
 * @param offset Where this chunk starts.
 * @param payload The chunk's bytes.
 * @param flags FRAME_WIRE_NOT_AVAILABLE, or 0.
 * @return The message's bytes.
 */
export function packChunk(key: FrameKey, total: number, offset: number, payload: number[], flags = 0): number[] {
  return [FRAME_WIRE_VERSION, flags, ...u16(key.id), ...u32(key.hash), ...u16(total), ...u16(offset), ...payload];
}

/**
 * Splits a frame into the chunks that carry it, each as big as the watch's budget allows.
 *
 * @param key The frame.
 * @param bytes Its packed PNG.
 * @param budget How big a chunk the watch takes, in 256 byte units. Under 1 reads as 1.
 * @return Each chunk's message, in order.
 */
export function chunksFor(key: FrameKey, bytes: number[], budget: number): number[][] {
  const size = Math.max(1, budget) * FRAME_WIRE_UNIT;
  const chunks: number[][] = [];

  for (let offset = 0; offset < bytes.length; offset += size) {
    chunks.push(packChunk(key, bytes.length, offset, bytes.slice(offset, offset + size)));
  }

  return chunks;
}

/**
 * The message telling the watch the phone has no such frame, so it stops asking for it.
 *
 * @param key The frame it asked for.
 * @return The message's bytes.
 */
export function notAvailable(key: FrameKey): number[] {
  return packChunk(key, 0, 0, [], FRAME_WIRE_NOT_AVAILABLE);
}

/**
 * The FNV-1a hash of some bytes, the same one the watch checks a frame with.
 *
 * @param bytes The bytes.
 * @return The 32-bit hash.
 */
export function fnv1a(bytes: number[]): number {
  let hash = 0x811c9dc5;

  for (const byte of bytes) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }

  return hash;
}

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * Turns base64 into bytes. atob is not in every PebbleKit JS runtime, so this does it by hand.
 *
 * @param text The base64, with or without its = padding.
 * @return The bytes.
 */
export function decodeBase64(text: string): number[] {
  const bytes: number[] = [];
  let bits = 0;
  let held = 0;

  for (const character of text) {
    const value = BASE64.indexOf(character);

    if (value < 0) {
      continue;
    }

    // only the bits not yet handed out are kept, so the number never grows past 16 bits
    bits = ((bits << 6) | value) & 0xffff;
    held += 6;

    if (held >= 8) {
      held -= 8;
      bytes.push((bits >>> held) & 0xff);
    }
  }

  return bytes;
}
