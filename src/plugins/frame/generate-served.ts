/**
 * Splits a face's baked frames between the watch and the phone.
 *
 * A face turns it on with serve in its frame/frame.config.json. The frames its bundle lists stay on
 * the watch as resources, and the phone serves every other one the first time the watch wants it. The
 * watch keeps what arrives. A face without serve keeps every frame on the watch and this does nothing.
 *
 *   "serve": { "bundle": ["seasons/winter"] }
 *
 * A frame is named the way the bake names it: its page's path under frame/, as seasons/winter, and on
 * a themed face its frame and theme together, as seasons/winter:mono. The ids number every frame in
 * the order of those names, and every platform the face targets uses the same id for the same frame.
 *
 * Each served frame is packed the way the SDK packs a bitmap resource, by pack.py under the
 * pebble-tool python, so the phone serves the same bytes the resource pack would hold. That needs the
 * Pebble SDK, which lives in WSL. A frame whose source has not changed since the lock file was written
 * reuses its bytes from the phone's table, so a run with nothing changed needs no python.
 *
 * It writes:
 *   src/c/served_frames.g.h            the watch's table, each served frame's hash and the bundled frames
 *   src/pkjs/served-frames.g.js        the phone's table, each platform's served frames by id
 *   frame/served-frames.lock.g.json    what each frame was packed from, which check-served.ts reads
 *   pebble.appinfo.json                the bundled frames in its media, and no served one
 *
 *   paf gen <face> served
 */
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { MediaEntry } from '../../tools/manifest/build-manifests.ts';
import { mediaOf, replaceMediaArray } from '../../tools/shared/appinfo-media.ts';
import { faceDir } from '../../tools/shared/faces.ts';
import { ToolError, reportFailure } from '../../tools/shared/tool-error.ts';
import { isMainScript } from '../../tools/shared/entry.ts';
import { WIRE_CAPS } from '../../ts/pkjs/wire.ts';
import { PLATFORM_DIMS, discoverFrames, discoverThemes, faceDirs, facePlatforms, loadFaceConfig, planBakes, type Bake, type FaceConfig } from './generate-background.ts';

/** The most a frame may pack to, the chunks a cache slot on the watch holds. */
export const FRAME_MAX_BYTES = WIRE_CAPS.FRAME_SLOT_UNITS * WIRE_CAPS.FRAME_CHUNK_UNIT;

/** Where the watch's table goes, from the face's folder. */
export const WATCH_TABLE = 'src/c/served_frames.g.h';

/** Where the phone's table goes, from the face's folder. */
export const PHONE_TABLE = 'src/pkjs/served-frames.g.js';

/** Where the lock file goes, from the face's folder. */
export const LOCK_FILE = 'frame/served-frames.lock.g.json';

/** One frame the face can draw, with the id both sides know it by. */
export interface ServedEntry {
  /** Its name, as the bake names it. */
  name: string;
  /** The file the bake writes it to, without its platform tag or .png. */
  file: string;
  /** Its id. */
  id: number;
  /** Whether the watch keeps it as a resource. */
  bundled: boolean;
}

/** What the lock file holds for one served frame on one platform. */
export interface LockEntry {
  /** The sha256 of the baked PNG it was packed from. */
  sha256: string;
  /** The FNV-1a of the packed PNG. */
  hash: number;
  /** The packed PNG's size. */
  bytes: number;
}

/** The lock file: each platform's served frames, by name. */
export interface ServedLock {
  platforms: Record<string, Record<string, LockEntry>>;
}

/**
 * A bake's name as served frames use it: the frame alone, or the frame and its theme.
 *
 * @param bake The bake.
 * @return The name.
 */
export function servedName(bake: Bake): string {
  return bake.theme === null ? bake.frame : `${bake.frame}:${bake.theme}`;
}

/**
 * Works out every frame the face serves or bundles, with its id.
 *
 * A bundle name the face has no frame for is refused, and so is a bundle with nothing in it, since a
 * face that serves every frame has nothing to show until the first one arrives.
 *
 * @param bakes Every background the face bakes.
 * @param bundle The names the face keeps on the watch.
 * @param face The face's name, for a refusal.
 * @return Every frame, sorted by name, each id its place.
 */
export function planServed(bakes: Bake[], bundle: string[], face: string): ServedEntry[] {
  const names = bakes.map(servedName);

  if (bundle.length === 0) {
    throw new ToolError(`${face} serves its frames but bundles none, so it would show nothing until the first one arrived. List the frame to show meanwhile under serve.bundle in frame/frame.config.json`);
  }

  for (const name of bundle) {
    if (!names.includes(name)) {
      throw new ToolError(`${face} bundles ${name}, which it has no frame for. Its frames are ${names.join(', ')}`);
    }
  }

  return bakes
    .map((bake) => ({ name: servedName(bake), file: bake.name }))
    .sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0))
    .map((entry, id) => ({ ...entry, id, bundled: bundle.includes(entry.name) }));
}

/**
 * A frame's name as a C identifier, such as SEASONS_WINTER_MONO.
 *
 * @param name The frame's name.
 * @return The identifier.
 */
export function constantName(name: string): string {
  return name.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/** The media file a frame's resource names, from resources/. */
function mediaFile(entry: ServedEntry): string {
  return `images/${entry.file}.png`;
}

/**
 * Rewrites the media array so it holds the bundled frames and none of the served ones.
 *
 * A bundled frame the media already names keeps its entry, its name, and its place. One it lacks goes
 * in where the first frame entry was, or at the end. Every other entry stays as it is.
 *
 * @param media The face's media array.
 * @param entries Every frame.
 * @return The new media array, and each bundled frame's resource name by id.
 */
export function buildServedMedia(media: MediaEntry[], entries: ServedEntry[]): { media: MediaEntry[]; resources: Map<number, string> } {
  const byFile = new Map(entries.map((entry) => [mediaFile(entry), entry]));
  const isFrame = (item: MediaEntry) => typeof item.file === 'string' && byFile.has(item.file);
  const first = media.findIndex(isFrame);
  const resources = new Map<number, string>();
  const out: MediaEntry[] = [];

  for (const item of media) {
    const entry = isFrame(item) ? byFile.get(item.file as string) : undefined;

    if (!entry) {
      out.push(item);
    } else if (entry.bundled && !resources.has(entry.id)) {
      resources.set(entry.id, item.name as string);
      out.push(item);
    }
  }

  const missing = entries.filter((entry) => entry.bundled && !resources.has(entry.id));
  const added = missing.map((entry) => ({ type: 'bitmap', name: `FRAME_${constantName(entry.name)}`, file: mediaFile(entry) }));

  missing.forEach((entry, at) => resources.set(entry.id, added[at].name));

  // the added entries go where the first frame entry was. the served entries before it are gone, so
  // its place counts only the entries kept ahead of it
  const at = first === -1 ? out.length : media.slice(0, first).filter((item) => out.includes(item)).length;

  out.splice(at, 0, ...added);
  return { media: out, resources };
}

/**
 * The watch's table: an id constant for each frame, each served frame's hash by id for each platform,
 * and the bundled frames with their resources.
 *
 * @param entries Every frame.
 * @param platforms The platforms the face targets.
 * @param hashes Each platform's served frame hashes, by id.
 * @param resources Each bundled frame's resource name, by id.
 * @return The header's text.
 */
export function watchTable(entries: ServedEntry[], platforms: string[], hashes: Map<string, Map<number, number>>, resources: Map<number, string>): string {
  const ids = entries.map((entry) => `#define SERVED_FRAME_${constantName(entry.name)} ${entry.id} ///< ${entry.name}${entry.bundled ? ', bundled' : ''}`);
  const blocks = platforms.map((platform, at) => {
    const rows = entries.map((entry) => {
      const hash = entry.bundled ? undefined : hashes.get(platform)?.get(entry.id);

      return `    0x${(hash ?? 0).toString(16).padStart(8, '0')}, ///< ${entry.id}`;
    });

    return `${at === 0 ? '#if' : '#elif'} defined(PBL_PLATFORM_${platform.toUpperCase()})\n${rows.join('\n')}`;
  });
  const bundled = entries.filter((entry) => entry.bundled).map((entry) => `    {${entry.id}, RESOURCE_ID_${resources.get(entry.id)}}, ///< ${entry.name}`);

  return `/**
 * @file served_frames.g.h
 * @brief The face's frames, with the id the watch and the phone know each by, each served frame's hash
 * for each platform, and the frames the watch keeps as resources.
 *
 * Include it in the one file that hands the tables to frame_link_open. A bundled frame, or one a
 * platform has no page for, has a hash of 0 there, so the watch never asks for it.
 *
 * Written by the frame plugin. Run paf gen <face> served rather than editing it by hand.
 */
#pragma once

#include <pebble.h>

#include "io/frame_link.h"

/// how many ids the table has
#define SERVED_FRAME_COUNT ${entries.length}

${ids.join('\n')}

/// how many frames the watch keeps
#define SERVED_FRAME_BUNDLED_COUNT ${bundled.length}

/** Each served frame's hash by id. */
static const uint32_t s_served_frame_hashes[SERVED_FRAME_COUNT] = {
${blocks.join('\n')}
#endif
};

/** The frames the watch keeps, with their resources. */
static const BundledFrame s_bundled_frames[SERVED_FRAME_BUNDLED_COUNT] = {
${bundled.join('\n')}
};
`;
}

/**
 * The phone's table: each frame's id by name, and each platform's served frames by id.
 *
 * @param entries Every frame.
 * @param packed Each platform's served frames' packed bytes, by id.
 * @return The module's text.
 */
export function phoneTable(entries: ServedEntry[], packed: Map<string, Map<number, Buffer>>): string {
  const table = {
    ids: Object.fromEntries(entries.map((entry) => [entry.name, entry.id])),
    platforms: Object.fromEntries(
      [...packed].map(([platform, frames]) => [platform, Object.fromEntries([...frames].map(([id, bytes]) => [String(id), [fnv1a(bytes), bytes.toString('base64')]]))])
    ),
  };

  return `// written by the frame plugin. run paf gen <face> served rather than editing it by hand
module.exports = ${JSON.stringify(table)};
`;
}

/**
 * The FNV-1a hash of some bytes, the same one the watch checks a frame with.
 *
 * @param bytes The bytes.
 * @return The 32-bit hash.
 */
export function fnv1a(bytes: Uint8Array): number {
  let hash = 0x811c9dc5;

  for (const byte of bytes) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }

  return hash;
}

/**
 * Checks a packed frame is the size of its platform's screen, 16 colours or fewer, and fits a cache
 * slot. The SDK packs a frame that is only greys as a grey PNG, which the watch decodes all the same.
 *
 * @param label The frame and platform, for the refusal.
 * @param platform The platform it was baked for.
 * @param bytes Its packed PNG.
 */
export function checkPacked(label: string, platform: string, bytes: Buffer): void {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  const depth = bytes[24];
  const colourType = bytes[25];
  const dims = PLATFORM_DIMS[platform];

  if (dims && (width !== dims.w || height !== dims.h)) {
    throw new ToolError(`${label} is ${width} by ${height}, not the ${dims.w} by ${dims.h} of the ${platform} screen`);
  }

  if ((colourType !== 3 && colourType !== 0) || depth > 4) {
    throw new ToolError(`${label} packs at ${depth} bits, where a served frame has to be 16 colours or fewer`);
  }

  if (bytes.length > FRAME_MAX_BYTES) {
    throw new ToolError(`${label} packs to ${bytes.length} bytes, past the ${FRAME_MAX_BYTES} a cache slot on the watch holds`);
  }
}

/** The pebble-tool python, from the shebang of the pebble command, which is what the SDK runs under. */
function pebblePython(): string {
  if (process.env.PEBBLE_PYTHON) {
    return process.env.PEBBLE_PYTHON;
  }

  const pebble = spawnSync('sh', ['-c', 'command -v pebble'], { encoding: 'utf8' }).stdout?.trim();

  if (!pebble) {
    throw new ToolError('packing a served frame needs the Pebble SDK, which lives in WSL. Run this from WSL, or set PEBBLE_PYTHON');
  }

  return fs.readFileSync(pebble, 'utf8').split('\n')[0].replace(/^#!/, '').trim();
}

/** The SDK's own image tools, which pack.py imports. */
function sdkTools(): string {
  const tools = process.env.PEBBLE_SDK_TOOLS ?? path.join(os.homedir(), '.local/share/pebble-sdk/SDKs/current/sdk-core/pebble/common/tools');

  if (!fs.existsSync(path.join(tools, 'png2pblpng.py'))) {
    throw new ToolError(`no png2pblpng.py in ${tools}. Install the Pebble SDK in WSL, or set PEBBLE_SDK_TOOLS`);
  }

  return tools;
}

/**
 * Packs PNGs with the SDK's packer.
 *
 * @param jobs Each source PNG and where its packed copy goes.
 * @param work A folder for the job list.
 */
function packWithSdk(jobs: Array<[string, string]>, work: string): void {
  const jobsFile = path.join(work, 'jobs.json');

  fs.writeFileSync(jobsFile, JSON.stringify(jobs));
  execFileSync(pebblePython(), [path.join(import.meta.dirname, 'pack.py'), sdkTools(), jobsFile], { encoding: 'utf8' });
}

/**
 * Reads the bytes the last run packed, from the phone's table it wrote.
 *
 * @param file The phone's table.
 * @return Each platform's packed bytes by id, or none when there is no table to read.
 */
export function readPhoneTable(file: string): Map<string, Map<number, Buffer>> {
  const out = new Map<string, Map<number, Buffer>>();

  if (!fs.existsSync(file)) {
    return out;
  }

  const text = fs.readFileSync(file, 'utf8');
  const table: { platforms?: Record<string, Record<string, [number, string]>> } = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));

  for (const [platform, frames] of Object.entries(table.platforms ?? {})) {
    out.set(platform, new Map(Object.entries(frames).map(([id, [, base64]]) => [Number(id), Buffer.from(base64, 'base64')])));
  }

  return out;
}

/**
 * Reads the lock file, or an empty one.
 *
 * @param file The lock file.
 * @return What it holds.
 */
export function readLock(file: string): ServedLock {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return { platforms: {} };
  }
}

function sha256(file: string): string {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/**
 * Packs every served frame for every platform, reusing the bytes of each one whose source is unchanged.
 *
 * @param base The face's folder.
 * @param entries Every frame.
 * @param platforms The platforms the face targets.
 * @return Each platform's packed bytes by id, and the lock that records them.
 */
function packServed(base: string, entries: ServedEntry[], platforms: string[]): { packed: Map<string, Map<number, Buffer>>; lock: ServedLock } {
  const lockFile = path.join(base, LOCK_FILE);
  const before = readLock(lockFile);
  const previous = readPhoneTable(path.join(base, PHONE_TABLE));
  const packed = new Map<string, Map<number, Buffer>>();
  const lock: ServedLock = { platforms: {} };
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'served-packed-'));
  const jobs: Array<[string, string]> = [];
  const pending: Array<{ platform: string; entry: ServedEntry; source: string; out: string; sha: string }> = [];

  for (const platform of platforms) {
    packed.set(platform, new Map());
    lock.platforms[platform] = {};

    for (const entry of entries.filter((one) => !one.bundled)) {
      const source = path.join(base, 'resources', 'images', `${entry.file}~${platform}.png`);

      // a platform with no page for this frame has no PNG, so the watch on it never asks
      if (!fs.existsSync(source)) {
        continue;
      }

      const sha = sha256(source);
      const was = before.platforms[platform]?.[entry.name];
      const bytes = previous.get(platform)?.get(entry.id);

      if (was && was.sha256 === sha && bytes && fnv1a(bytes) === was.hash) {
        packed.get(platform)?.set(entry.id, bytes);
        lock.platforms[platform][entry.name] = was;
        continue;
      }

      const out = path.join(work, `${platform}-${entry.id}.png`);

      jobs.push([source, out]);
      pending.push({ platform, entry, source, out, sha });
    }
  }

  try {
    if (jobs.length > 0) {
      packWithSdk(jobs, work);
    }

    for (const job of pending) {
      if (!fs.existsSync(job.out)) {
        throw new ToolError(`${job.entry.name} on ${job.platform} has more than 16 colours, so it would pack at 8 bits and take twice the memory on the watch`);
      }

      const bytes = fs.readFileSync(job.out);

      checkPacked(`${job.entry.name} on ${job.platform}`, job.platform, bytes);
      packed.get(job.platform)?.set(job.entry.id, bytes);
      lock.platforms[job.platform][job.entry.name] = { sha256: job.sha, hash: fnv1a(bytes), bytes: bytes.length };
    }
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }

  return { packed, lock };
}

/**
 * Refuses two different served frames on one platform that share a hash. The watch finds a kept frame
 * by its hash alone, so it survives an update that renumbers the ids, and two frames sharing one would
 * draw one in place of the other.
 *
 * @param packed Each platform's packed bytes by id.
 */
function refuseSharedHashes(packed: Map<string, Map<number, Buffer>>): void {
  for (const [platform, frames] of packed) {
    const seen = new Map<number, Buffer>();

    for (const [id, bytes] of frames) {
      const hash = fnv1a(bytes);
      const other = seen.get(hash);

      if (other && !other.equals(bytes)) {
        throw new ToolError(`two served frames on ${platform} share the hash ${hash}, frame ${id} and another. Change either by a pixel`);
      }

      seen.set(hash, bytes);
    }
  }
}

/** A face's served frames, worked out from its frame config, or null for a face that serves none. */
export interface ServedPlan {
  /** The face's folder. */
  base: string;
  /** Its pebble.appinfo.json. */
  appinfo: string;
  /** The platforms it targets. */
  platforms: string[];
  /** Every frame, with its id. */
  entries: ServedEntry[];
}

/**
 * Works out a face's served frames from its frame config and the pages it has.
 *
 * @param face The face.
 * @return The plan, or null when the face sets no serve.
 */
export function planFace(face: string): ServedPlan | null {
  const dirs = faceDirs(face);

  if (!fs.existsSync(dirs.config)) {
    return null;
  }

  const config: FaceConfig = loadFaceConfig(face, dirs);

  if (!config.serve) {
    return null;
  }

  const platforms = facePlatforms(dirs.appinfo);
  const found = { frames: discoverFrames(dirs.frameDir, platforms), themes: config.supportsTheme ? discoverThemes(dirs.cssDir) : [] };
  const { bakes } = planBakes({ frame: 'all', theme: 'all', scale: config.defaultScale, outOverride: null }, config, face, found);

  return { base: faceDir(face), appinfo: dirs.appinfo, platforms, entries: planServed(bakes, config.serve.bundle ?? [], face) };
}

/** Writes a face's served frame tables from its config. */
function main(): void {
  const face = process.argv[2];

  if (!face) {
    throw new ToolError('usage: paf gen <face> served');
  }

  const plan = planFace(face);

  if (!plan) {
    console.log(`${face} sets no serve in frame/frame.config.json, so every frame stays on the watch`);
    return;
  }

  const { base, entries, platforms } = plan;
  const { packed, lock } = packServed(base, entries, platforms);

  refuseSharedHashes(packed);

  const raw = fs.readFileSync(plan.appinfo, 'utf8');
  const media = mediaOf(raw);

  if (!Array.isArray(media)) {
    throw new ToolError(`${face} has no media array in pebble.appinfo.json to put its bundled frames in`);
  }

  const { media: newMedia, resources } = buildServedMedia(media as MediaEntry[], entries);
  const hashes = new Map([...packed].map(([platform, frames]) => [platform, new Map([...frames].map(([id, bytes]) => [id, fnv1a(bytes)]))]));
  const write = (rel: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(base, rel)), { recursive: true });
    fs.writeFileSync(path.join(base, rel), text);
  };

  fs.writeFileSync(plan.appinfo, replaceMediaArray(raw, newMedia));
  write(WATCH_TABLE, watchTable(entries, platforms, hashes, resources));
  write(PHONE_TABLE, phoneTable(entries, packed));
  write(LOCK_FILE, JSON.stringify(lock, null, 1) + '\n');

  for (const [platform, frames] of packed) {
    const bytes = [...frames.values()].reduce((total, one) => total + one.length, 0);

    console.log(`${platform}: the watch keeps ${entries.filter((entry) => entry.bundled).length} frames and the phone serves ${frames.size} (${bytes} bytes)`);
  }
}

if (isMainScript(import.meta)) {
  try {
    main();
  } catch (error) {
    reportFailure(error);
  }
}
