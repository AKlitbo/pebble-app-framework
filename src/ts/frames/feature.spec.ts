/**
 * Specs for the frame sender.
 *
 * Every chunk goes through the queue all the phone's sends share, so the sender must keep one chunk
 * in flight and let the settings and the weather through between frames. Its caps are what stop a
 * watch that keeps asking from holding the phone link. A new request takes the place of what is still
 * waiting, since the watch only asks for what it lacks right now.
 *
 * The feature serves each platform from its own frames, since a round screen needs its own, so the
 * platform a request names has to pick the table.
 */
import { describe, expect, test } from 'vitest';
import type { FeatureContext } from '../pkjs/feature';
import { WINDOW_MS, createFrameSender, servedFrames, type PlatformFrames, type ServedFrameTable } from './feature';

const DATA_KEY = 99;

/** A served frame of a given size, as base64, each byte its own place. */
function served(size: number, hash: number): [number, string] {
  return [hash, Buffer.from(Array.from({ length: size }, (_, at) => at & 0xff)).toString('base64')];
}

const FRAMES: PlatformFrames = { '1': served(700, 11), '2': served(3000, 22), '3': served(800, 33), '4': served(900, 44) };

/** Thirteen small frames, ids 1 to 13 under hashes 101 to 113, for the window cap. */
const MANY: PlatformFrames = Object.fromEntries(Array.from({ length: 13 }, (_, at) => [String(at + 1), served(300, 101 + at)]));

/** A queueSend that records each send and leaves its ack or nack to the spec. */
function recordingSend() {
  const calls: { dict: AppMessageDict; ok: () => void; fail: () => void }[] = [];
  const send = (dict: AppMessageDict, onOk?: () => void, onFail?: () => void) => {
    calls.push({ dict, ok: () => onOk?.(), fail: () => onFail?.() });
  };

  return { calls, send };
}

/** The id and offset of a recorded chunk. */
function chunkOf(call: { dict: AppMessageDict }): [number, number] {
  const bytes = call.dict[DATA_KEY] as number[];

  return [bytes[2] | (bytes[3] << 8), bytes[10] | (bytes[11] << 8)];
}

describe('createFrameSender', () => {
  /** A second chunk queued before the first is acked would crowd the shared queue and the watch's inbox. */
  test('keeps one chunk in flight', () => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    sender.send(FRAMES, [{ id: 2, hash: 22 }], 8);

    expect(calls.map(chunkOf)).toEqual([[2, 0]]);

    calls[0].ok();

    expect(calls.map(chunkOf)).toEqual([[2, 0], [2, 2048]]);
  });

  /** A chunk the queue gave up on leaves the frame with a gap, so the rest of the batch is not sent. */
  test('drops the batch when a chunk fails', () => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    sender.send(FRAMES, [{ id: 2, hash: 22 }, { id: 1, hash: 11 }], 8);

    calls[0].fail();

    expect(calls).toHaveLength(1);
  });

  /** The watch asks for what it lacks now, so a newer request takes the place of the older one's frames. */
  test('replaces what is waiting with a new request', () => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    sender.send(FRAMES, [{ id: 2, hash: 22 }], 8);

    sender.send(FRAMES, [{ id: 3, hash: 33 }], 8);
    calls[0].ok();

    expect(calls.map(chunkOf)).toEqual([[2, 0], [3, 0]]);
  });

  /** A failure from the older batch must not drop the newer one that took its place. */
  test('keeps a newer batch when an older chunk fails', () => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    sender.send(FRAMES, [{ id: 2, hash: 22 }], 8);
    sender.send(FRAMES, [{ id: 3, hash: 33 }], 8);

    calls[0].fail();

    expect(calls.map(chunkOf)).toEqual([[2, 0], [3, 0]]);
  });

  /** One request sends 3 frames at most, so a watch asking for more waits for its next ask. */
  test('caps a request at three frames', () => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    sender.send(FRAMES, [{ id: 1, hash: 11 }, { id: 3, hash: 33 }, { id: 4, hash: 44 }, { id: 2, hash: 22 }], 8);

    calls[0].ok();
    calls[1].ok();
    calls[2].ok();

    expect(calls.map(chunkOf)).toEqual([[1, 0], [3, 0], [4, 0]]);
  });

  /** Twelve different frames in ten minutes is the most, so flicking through themes cannot hold the link. */
  test('caps the frames in a rolling ten minutes', () => {
    const { calls, send } = recordingSend();
    let now = 0;
    const sender = createFrameSender(send, DATA_KEY, () => now);

    for (let id = 1; id <= 12; id++) {
      sender.send(MANY, [{ id, hash: 100 + id }], 8);
      calls[calls.length - 1].ok();
    }

    sender.send(MANY, [{ id: 13, hash: 113 }], 8);
    const capped = calls.length;

    now = WINDOW_MS;

    sender.send(MANY, [{ id: 13, hash: 113 }], 8);

    expect(capped).toBe(12);
    expect(chunkOf(calls[calls.length - 1])).toEqual([13, 0]);
  });

  /** A frame the watch asks for again, its first copy lost, still goes once the window is full. */
  test('counts a frame sent again only once', () => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    for (let id = 1; id <= 12; id++) {
      sender.send(MANY, [{ id, hash: 100 + id }], 8);
      calls[calls.length - 1].ok();
    }

    sender.send(MANY, [{ id: 1, hash: 101 }], 8);

    expect(chunkOf(calls[calls.length - 1])).toEqual([1, 0]);
  });

  /** A frame the phone does not serve, or serves under another hash, is answered so the watch stops asking. */
  test.each([
    ['an id it does not serve', { id: 9, hash: 1 }],
    ['an older hash', { id: 1, hash: 12 }],
  ])('answers %s with not available', (_, key) => {
    const { calls, send } = recordingSend();
    const sender = createFrameSender(send, DATA_KEY, () => 0);

    sender.send(FRAMES, [key], 8);

    expect((calls[0].dict[DATA_KEY] as number[])[1]).toBe(1);
  });
});

const REQUEST_KEY = 98;

/** Two platforms that share an id and draw it differently, so a mix-up shows in the hash. */
const SERVED: ServedFrameTable = {
  ids: { night: 1, winter: 2 },
  platforms: { emery: { '1': served(300, 11), '2': served(300, 22) }, gabbro: { '1': served(400, 111) } },
};

/** Starts the feature with its keys and a recording queue. */
function startFeature() {
  const { calls, send } = recordingSend();
  const context = {
    messageKeys: { FRAME_REQUEST: REQUEST_KEY, FRAME_DATA: DATA_KEY },
    defaults: {},
    queueSend: send as unknown as FeatureContext['queueSend'],
    refetchDelayMs: 250,
    providers: null,
  } as FeatureContext;
  const hooks = servedFrames({ table: SERVED })(context);

  return { calls, hooks };
}

/** A FRAME_REQUEST as the watch packs it. */
function request(platform: number, want: Array<[number, number]>): Record<string, unknown> {
  const key = ([id, hash]: [number, number]) => [id & 0xff, id >> 8, hash & 0xff, (hash >> 8) & 0xff, (hash >> 16) & 0xff, hash >>> 24];

  return { [REQUEST_KEY]: [1, 12, platform, want.length, ...want.flatMap(key)] };
}

/** The hash a recorded chunk carries. */
function hashOf(call: { dict: AppMessageDict }): number {
  const bytes = call.dict[DATA_KEY] as number[];

  return (bytes[4] | (bytes[5] << 8) | (bytes[6] << 16) | (bytes[7] << 24)) >>> 0;
}

describe('servedFrames', () => {
  /** A round watch sent the rectangular watch's frame would draw it the wrong shape. */
  test('serves the frames for the platform the watch names', () => {
    const { calls, hooks } = startFeature();

    hooks.message?.(request(6, [[1, 111]]) as Record<string, number>);

    expect(calls.map(hashOf)).toEqual([111]);
  });

  /** A platform the face has no frames for gets each one turned down, so the watch stops asking. */
  test('turns down every frame for a platform the table lacks', () => {
    const { calls, hooks } = startFeature();

    hooks.message?.(request(2, [[1, 11]]) as Record<string, number>);

    expect((calls[0].dict[DATA_KEY] as number[])[1]).toBe(1);
  });
});
