# Served Frames

A face with many frames can keep most of them on the phone and send each one the first time the watch wants it. The watch keeps what arrives, so a frame crosses once and draws from the watch after that, with the phone connected or not. The face bundles one or more frames as ordinary resources, and shows one of those while a frame it wants is on its way. A face turns this on in its frame config, and a face that leaves it off bakes every frame onto the watch as before.

It trades the room the frames take in the resource pack for a short wait the first time each one is picked. A full screen frame packs to a few kilobytes, and the SDK caps a face's resources at 256 KB, so a face with a hundred frames or more runs out of room.

The pieces are spread across the framework:

* **[`generate-served.ts`](../../src/plugins/frame/generate-served.ts):** the frame plugin's generator, which packs the served frames and writes the tables both sides read. [`check-served.ts`](../../src/plugins/frame/check-served.ts) catches a table that has fallen behind.
* **[`ts/frames/feature.ts`](../../src/ts/frames/feature.ts):** the phone's feature, which answers the watch's requests.
* **[`io/frame_link.h`](../../src/c/pebble/io/frame_link.h):** the watch's side, which asks for frames, takes them in, loads them, and holds the face on show while one comes. [`io/frame_cache.h`](../../src/c/pebble/io/frame_cache.h) keeps them in persist.
* **[`wire/frame_wire.h`](../../src/c/core/wire/frame_wire.h), [`io/frame_index.h`](../../src/c/core/io/frame_index.h), and [`ui/frame_show.h`](../../src/c/core/ui/frame_show.h):** the plain C under it, with host specs, for the message layout, the cache's table of slots, and what the face shows while a frame is on its way.

```mermaid
flowchart LR
  bake["baked PNGs in resources/images"] --> gen["paf gen served packs them"]
  gen --> phone["the phone's table"]
  gen --> watch["the watch's table and the bundled resources"]
  phone --> feature["the frames feature"]
  feature -- "FRAME_DATA, one chunk at a time" --> link["frame_link on the watch"]
  link -- "FRAME_REQUEST" --> feature
  link --> cache["kept in persist"]
  cache --> face["drawn by the face"]
```

## Turning It On

The face lists the frames to keep on the watch under `serve` in its `frame/frame.config.json`. Every other frame is served:

```json
"serve": { "bundle": ["seasons/winter"] }
```

A frame is named the way the bake names it, by its page's path under `frame/`. On a face with themes, a frame and its theme name it together, as `seasons/winter:mono`. A bundle with nothing in it is refused, since the face would show nothing until its first frame arrived, and so is a name the face has no frame for.

The face then runs the generator, opens the link on the watch, and passes the feature on the phone:

```sh
paf gen my-face served
```

```c
#include "served_frames.g.h"

frame_link_open(&(FrameLinkConfig){
    .hashes = s_served_frame_hashes,
    .count = SERVED_FRAME_COUNT,
    .bundled = s_bundled_frames,
    .bundled_count = SERVED_FRAME_BUNDLED_COUNT,
    .index_key = FRAME_CACHE_INDEX_KEY,
    .chunk_base = FRAME_CACHE_CHUNK_BASE,
    .needs = frames_needed,
    .changed = reload_frame,
});
```

```ts
import { servedFrames, type ServedFrameTable } from '../../paf/ts/frames/feature';
import served from './served-frames.g';

startPebbleApp({
  clayConfig,
  features: [servedFrames({ table: served as unknown as ServedFrameTable })],
});
```

The feature brings `FRAME_REQUEST` and `FRAME_DATA`, and `paf build` adds them to the face's message keys. A new message key needs a `--clean` build, which `paf build` starts on its own when the keys change.

## What the Generator Writes

`paf gen <face> served` reads the frame config, works out every frame the bake makes, and gives each one an id in the order of the names. Every platform uses the same id for the same frame. It writes:

| File | What It Holds |
| :-- | :-- |
| `src/c/served_frames.g.h` | an id constant for each frame, such as `SERVED_FRAME_SEASONS_WINTER`, each served frame's hash by id for each platform, and the bundled frames with their resources |
| `src/pkjs/served-frames.g.js` | each frame's id by name, and each platform's served frames by id, as the hash and the packed PNG |
| `frame/served-frames.lock.g.json` | what each served frame was packed from, its size, and its hash |
| `pebble.appinfo.json` | the bundled frames in its media, and none of the served ones |

**Packed the Way the SDK Packs.** The generator packs each served frame with the Pebble SDK's own converter, so the phone sends the same bytes the resource pack would hold, and a frame looks the same served or bundled. That needs the SDK's python, so a run that has to pack goes in WSL, like a build. A frame whose baked PNG has not changed since the lock was written takes its bytes back from the phone's table, so a run with nothing changed needs no python.

**What It Refuses.** A served frame over 16 colours is refused, since it would pack at 8 bits and take twice the memory once decoded. So is one bigger than the 8 KB a cache slot holds, or one the wrong size for its platform's screen.

**A Small Table on the Watch.** The watch's table holds 4 bytes a frame for the hash, and a short list of the bundled frames with their resources. A Pebble app loads its tables into the same 128 KB as its heap, and a face keeps few frames bundled, so a resource beside every hash would cost a face with a hundred frames 400 bytes of heap for nothing.

**A Bundled Frame Keeps Its Name.** A bundled frame the appinfo already lists keeps its entry and its resource name, so face code that names it keeps working. One it lacks is added as `FRAME_<NAME>`.

**Each Platform Has Its Own Frames.** The bake makes a PNG for each platform the face targets, and the generator packs each platform's served frames apart. The watch's table holds a block for each platform, and the watch says which one it is in every request, so a round watch is sent the round frame. A platform with no page for a frame has no entry for it, and the watch on it never asks.

**Checked by `paf check`.** The frame plugin's check reads the lock and the tables and reports a face whose baked PNGs, phone table, watch table, or appinfo have moved on since the last run. It works from what was written, so it needs no python.

## On the Watch

`frame_link_open` reads the cache back and starts the launch ask. It runs before the face loads its first frame, so a kept frame shows at once, and it can come before `appmessage_open`, since the chunk size is read when a request goes.

The face asks the link what to show with `frame_link_pick`, and loads it with `frame_link_load`, which reads a bundled frame from its resource and a kept one from the cache:

| `frame_link_pick` | When |
| :-- | :-- |
| `FRAME_SHOW_WANTED` | the watch has the frame, bundled or kept |
| `FRAME_SHOW_KEEP` | the frame can come and the phone is connected, so the face on show stays up while it does |
| `FRAME_SHOW_FALLBACK` | the phone is away, nothing is on show yet, the hold ran out, or the frame can never come |

**The Hold.** The watch keeps the face already on show for up to 8 seconds while a new pick's frame comes, so the switch happens in one step rather than flashing the fallback first. A frame usually lands within a second. When the hold runs out, the link calls the face's `changed`, as it does when a frame arrives, and the face shows its fallback until the frame comes. A new pick starts a hold of its own. A frame that can never come gets no hold: one the phone turned down, one this platform has no page for, or one that would not decode. A turn-down that arrives during a hold ends it then.

**When It Asks.** The watch asks 3 seconds after launch, half a second after a settings change through `frame_link_sync`, when the phone link comes back, and when the face picks a frame it lacks. A request carries 3 frames, so once one lands the watch asks straight away for any it still needs. An ask that goes unanswered goes again 15, 60, and 300 seconds later. The outbox queue already sends a nacked request again, so these cover an ask the phone took and never answered. The watch stops asking for a frame the phone says it does not have, until the next launch.

**Only What the Face Needs Is Kept.** The face's `needs` lists the frames it wants on screen and the ones a schedule will swap to, such as a night theme, so those come ahead of time and are never pushed out of the cache. A frame that arrives after the face stopped needing it is not written.

**A Frame That Will Not Decode.** PebbleOS hands back a bitmap with no pixels, rather than NULL, when a PNG fails to decode, so `frame_link_load` checks the pixels and returns NULL. That happens when the heap is short, since a kept frame's hash was checked as it was read. The frame stays kept, and `frame_link_pick` answers with the fallback for it until the settings change, rather than failing on it again at every repaint.

## The Cache

The cache holds 6 frames. Each takes up to 32 persist values of 256 bytes, and one more value holds the table of slots, so the cache can use 48 KB of persist. The face hands over the persist keys, the table's key and the first of `FRAME_CACHE_KEY_SPAN` keys for the chunks, the same way it hands a store its key.

**A Frame Is Kept Whole or Not at All.** The slot is marked empty before its chunks change, each chunk goes into a persist value of its own as it arrives, and the slot is marked kept only once every chunk reads back and its hash matches. A reset partway through leaves the old table, which never names half a frame.

**Room to Run.** On a watch whose persist holds less than 64 KB the cache stays off, and the face draws its bundled frames only. Firmware that predates `persist_get_max_size` gives a face 6 KB, too little for a frame beside its settings.

**Found by Its Hash.** The watch finds a kept frame by its hash alone, so a face update that adds a frame, which renumbers the ones after it, keeps every copy the watch has. An update that changes a frame gives it a new hash and fetches it again. The generator refuses two frames on one platform that share a hash.

## On the Phone

The feature answers each request with the frames it asks for, one chunk at a time through the shared send queue, and sends the next chunk only once the watch acks the last. The watch decides what it needs, so the phone keeps nothing about the face's settings.

**The Chunk Size.** A chunk is a whole number of 256 byte units, so it lands on whole persist values. The watch asks for as many units as its inbox holds, up to 12, which is 3 KB. A bigger frame crosses in more than one chunk.

**The Caps.** The phone sends at most 3 frames for one request, and 12 different frames in any 10 minutes, so a watch that keeps asking, or a wearer flicking through themes, cannot hold the phone link. A frame sent again, its first copy lost, counts once.

**The Platform.** The phone serves from the table for the platform the request names. A platform the table has no frames for gets each one turned down, so the watch stops asking.

## Reading the Log

A dev build logs each ask, each chunk with how long its flash write took, each frame shown and where it came from, and the free heap. A release build leaves the lines out. Add `"FRAMES_LOG": 1` to the defines in `pebble.appinfo.json` to read them on a real watch.

## What the Wearer Sees

The first pick of a frame the watch has not kept shows the face as it was for a moment, then the new frame. A pick made with the phone away shows the fallback until the phone is back and the frame crosses. A frame the watch has kept shows straight away, with the phone or without it.

## Message Formats

[The Message Formats](message-formats.md#served-frames) sets out both messages.
