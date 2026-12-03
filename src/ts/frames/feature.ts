/**
 * Serves a face's frames to the watch.
 *
 * The watch keeps its bundled frames and asks for the rest with FRAME_REQUEST, which it sends at
 * launch, after a settings change, and whenever the face wants a frame it lacks. This answers with
 * FRAME_DATA, one chunk at a time through the queue every send shares, and queues the next chunk only
 * once the watch has acked the last.
 *
 * The frame plugin writes the face's table, with each platform's frames kept apart, since a round
 * screen needs its own. The watch says which platform it is in every request.
 *
 * The sends are capped, so a watch that keeps asking, or a wearer flicking through themes, cannot keep
 * the phone link busy: 3 frames for each request, and 12 different frames in any 10 minutes.
 */
import type { Feature, FeatureContext, FeatureHooks } from '../pkjs/feature';
import type { QueueSendFn } from '../pkjs/send-queue';
import { chunksFor, decodeBase64, notAvailable, parseRequest, type FrameKey } from './wire';

/** The table of frames the frame plugin writes into a face. */
export interface ServedFrameTable {
  /** Each frame's id, by its name in the frame plugin, such as seasons/winter. */
  ids: Record<string, number>;
  /** Each platform's served frames, by id, as the hash of the packed PNG and the PNG in base64. */
  platforms: Record<string, PlatformFrames>;
}

/** One platform's served frames, by id. */
export type PlatformFrames = Record<string, [number, string]>;

/** The most frames one request sends. */
export const REQUEST_FRAME_CAP = 3;

/** The most different frames sent in any WINDOW_MS. */
export const WINDOW_FRAME_CAP = 12;

/** The rolling window WINDOW_FRAME_CAP counts over. */
export const WINDOW_MS = 10 * 60 * 1000;

/** What the sender does with frames. */
export interface FrameSender {
  /**
   * Sends frames, in place of whatever was still waiting to go. A frame the table does not have, or
   * has under another hash, gets a not-available message instead.
   *
   * @param frames The served frames for the watch's platform.
   * @param keys The frames, each with the hash the watch expects.
   * @param budget The chunk size, in 256 byte units.
   */
  send(frames: PlatformFrames, keys: FrameKey[], budget: number): void;
}

/**
 * Makes a sender over the shared queue.
 *
 * One chunk is in flight at a time, and the next goes from the last one's ack. A chunk the queue gives
 * up on after its tries drops the rest of its batch, and the watch asks again for whatever it still
 * lacks. A new batch takes the place of whatever was still waiting.
 *
 * @param queueSend The queue every send shares.
 * @param dataKey The FRAME_DATA message key's number.
 * @param now The time in ms, which the specs pin.
 * @return The sender.
 */
export function createFrameSender(queueSend: QueueSendFn, dataKey: number, now: () => number): FrameSender {
  let waiting: number[][] = [];
  let sending = false;
  // each batch gets a number, so a failure from an older batch does not drop a newer one
  let batch = 0;
  // each frame sent in the window, once, so a retry of one the watch never got does not count twice
  let sent: Array<{ id: number; at: number }> = [];

  function pump(): void {
    if (sending || waiting.length === 0) {
      return;
    }

    const message = waiting.shift() as number[];
    const ours = batch;

    sending = true;
    queueSend(
      { [dataKey]: message },
      () => {
        sending = false;
        pump();
      },
      () => {
        sending = false;

        if (ours === batch) {
          waiting = [];
        }

        pump();
      }
    );
  }

  return {
    send(frames, keys, budget) {
      const at = now();
      const messages: number[][] = [];
      let frameCount = 0;

      sent = sent.filter((one) => at - one.at < WINDOW_MS);

      for (const key of keys) {
        const served = frames[String(key.id)];

        if (!served || key.hash !== served[0]) {
          messages.push(notAvailable(key));
          continue;
        }

        const again = sent.some((one) => one.id === key.id);

        if (frameCount >= REQUEST_FRAME_CAP || (!again && sent.length >= WINDOW_FRAME_CAP)) {
          break;
        }

        messages.push(...chunksFor(key, decodeBase64(served[1]), budget));
        frameCount++;

        if (!again) {
          sent.push({ id: key.id, at });
        }
      }

      batch++;
      waiting = messages;
      pump();
    },
  };
}

/**
 * Starts the frames feature for a face.
 *
 * @param options The table the frame plugin wrote into the face.
 * @return The feature, which needs the FRAME_REQUEST and FRAME_DATA keys.
 */
export function servedFrames(options: { table: ServedFrameTable }): Feature {
  const feature: Feature = (context: FeatureContext): FeatureHooks => {
    const requestKey = context.messageKeys.FRAME_REQUEST;
    const dataKey = context.messageKeys.FRAME_DATA;
    const sender = createFrameSender(context.queueSend, dataKey, () => Date.now());

    return {
      requests: ['FRAME_REQUEST'],

      message(payload: Record<string, unknown>): void {
        if (requestKey === undefined || dataKey === undefined || !(requestKey in payload)) {
          return;
        }

        const request = parseRequest(payload[requestKey]);

        if (!request) {
          console.log('frames: a request that does not read was turned away');
          return;
        }

        // a platform the table has no frames for gets each frame turned down, so the watch stops asking
        sender.send(options.table.platforms[request.platform ?? ''] ?? {}, request.want, request.budget);
      },
    };
  };

  feature.messageKeys = ['FRAME_REQUEST', 'FRAME_DATA'];
  return feature;
}
