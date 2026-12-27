/**
 * Sends a bitmap to the watch on a key of its own, only when it changed.
 *
 * Now playing art and each Complication slot's icon go this way, each in a message of its own, so a
 * reading that changes with the same picture beside it sends no bitmap, and a picture that arrives
 * after its reading still goes.
 */

import type { QueueSendFn } from './send-queue';
import type { ImageSize } from '../plugin-sources/types';

/** Sends a bitmap to the watch, and forgets what the watch holds so the next one goes even when it matches. */
export interface ArtSender<Art> {
  /** Sends the art, or the clear for none, unless the watch already holds the same. */
  push(art: Art | null | undefined): void;
  /** Forgets what the watch holds, as after it reconnects, asks again, or dropped the art itself. */
  forget(): void;
}

/** How the sender packs and compares the art. */
export interface ArtSenderOptions<Art> {
  /** Packs the art, or the clear for none, into the bytes its key carries. */
  pack(art: Art | null): number[];
  /** What the log calls it, such as `Music art`. */
  label: string;
  /**
   * Whether two pieces of art draw the same. Left out, only the same object counts, which suits art a
   * mapping hands back as the same object while it is unchanged.
   */
  same?(a: Art, b: Art): boolean;
}

// what the sender holds before it has sent anything, which no art is ever the same as
const NOTHING_SENT = {};

/**
 * Makes the sender for one key's art.
 *
 * Art the watch turns away, such as one too big for its inbox, stays turned away until the art
 * changes, since sending it again on every update would wake the watch and hold up every other send
 * for a picture that never lands. The watch's art is cleared in its place, so the last picture never
 * sits beside a new reading. A forget, as after the watch reconnects or asks again, lets the refused
 * art try once more, since a refusal during a dropped link says nothing about the art.
 *
 * @param queueSend The face's send queue.
 * @param key The message key the art rides.
 * @param options How to pack and compare the art, and what to call it in the log.
 * @return The sender.
 */
export function createArtSender<Art>(queueSend: QueueSendFn, key: number, options: ArtSenderOptions<Art>): ArtSender<Art> {
  let sent: unknown = NOTHING_SENT;
  let refused: Art | null = null;

  /** Whether two pieces of art, or two nones, are the same as far as the watch can tell. */
  function matches(a: unknown, b: Art | null): boolean {
    if (a === b) {
      return true;
    }

    return Boolean(options.same && a && b && a !== NOTHING_SENT && options.same(a as Art, b));
  }

  function push(art: Art | null | undefined): void {
    const next = art && !(refused && matches(refused, art)) ? art : null;

    if (matches(sent, next)) {
      return;
    }

    sent = next;
    queueSend(
      { [key]: options.pack(next) },
      () => {
        console.log(`${options.label}: sent to Pebble`);
      },
      () => {
        console.error(`${options.label}: send failed`);
        sent = NOTHING_SENT;

        if (next) {
          refused = next;
          push(null);
        }
      }
    );
  }

  return {
    push,
    forget() {
      sent = NOTHING_SENT;
      refused = null;
    },
  };
}

/**
 * The size a face asked for its art at, each side rounded and held to the cap, or null for a size that
 * is not two numbers from 1 up, which asks for no art.
 *
 * @param size What the face passed, such as `{ w: 40, h: 40 }`.
 * @param cap The most pixels a side the watch takes.
 * @return The size, or null for one that does not read.
 */
export function artSizeFrom(size: unknown, cap: number): ImageSize | null {
  const given = size && typeof size === 'object' ? (size as Record<string, unknown>) : {};
  const sides = [given.w, given.h].map((side) => (typeof side === 'number' && Number.isFinite(side) ? Math.round(side) : NaN));

  if (sides.some((side) => !(side >= 1))) {
    return null;
  }

  return { w: Math.min(cap, sides[0]), h: Math.min(cap, sides[1]) };
}

export default { createArtSender, artSizeFrom };
