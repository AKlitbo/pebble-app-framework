/**
 * Checks that every face serving frames has tables that match its baked PNGs and its frame config.
 *
 * A frame re-baked, added, or bundled without a `paf gen <face> served` run leaves the phone serving
 * the old frame, or the watch asking for one under a hash the phone no longer has. A served frame left
 * in the appinfo still ships in the resource pack, which is the room serving was meant to save.
 *
 * It reads what the generator wrote and works the expected tables out from the lock file, so it needs
 * no python and packs nothing.
 *
 * paf check runs this from the unit when it lists the frame plugin.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { MediaEntry } from '../../tools/manifest/build-manifests.ts';
import { mediaOf, replaceMediaArray } from '../../tools/shared/appinfo-media.ts';
import { checkFace, runCheck } from '../../tools/shared/checks.ts';
import { listFaceNames } from '../../tools/shared/faces.ts';
import { readText } from '../../tools/shared/files.ts';
import { isMainScript } from '../../tools/shared/entry.ts';
import { LOCK_FILE, PHONE_TABLE, WATCH_TABLE, buildServedMedia, fnv1a, planFace, readLock, readPhoneTable, watchTable, type ServedPlan } from './generate-served.ts';

/**
 * What is out of date in one face's served frames.
 *
 * @param plan The face's served frames.
 * @return One line per problem, empty when every table is current.
 */
export function servedProblems(plan: ServedPlan): string[] {
  const problems: string[] = [];
  const lock = readLock(path.join(plan.base, LOCK_FILE));
  const phone = readPhoneTable(path.join(plan.base, PHONE_TABLE));
  const hashes = new Map<string, Map<number, number>>();

  for (const platform of plan.platforms) {
    const locked = lock.platforms[platform] ?? {};
    const served = new Map<number, number>();

    for (const entry of plan.entries.filter((one) => !one.bundled)) {
      const source = path.join(plan.base, 'resources', 'images', `${entry.file}~${platform}.png`);
      const was = locked[entry.name];

      if (!fs.existsSync(source)) {
        continue;
      }

      if (!was) {
        problems.push(`${entry.name} on ${platform} has never been packed`);
        continue;
      }

      // the table is checked against the lock, so a changed source is reported once, here
      served.set(entry.id, was.hash);

      if (was.sha256 !== createHash('sha256').update(fs.readFileSync(source)).digest('hex')) {
        problems.push(`${entry.name} on ${platform} changed since it was packed`);
        continue;
      }

      const bytes = phone.get(platform)?.get(entry.id);

      if (!bytes || fnv1a(bytes) !== was.hash) {
        problems.push(`${entry.name} on ${platform} is not in the phone's table as packed`);
      }
    }

    hashes.set(platform, served);
  }

  const raw = readText(plan.appinfo);
  const media = mediaOf(raw);

  if (!Array.isArray(media)) {
    problems.push('its appinfo has no media array to hold its bundled frames');
    return problems;
  }

  const { media: expected, resources } = buildServedMedia(media as MediaEntry[], plan.entries);

  if (replaceMediaArray(raw, expected) !== raw) {
    problems.push('its appinfo media does not hold exactly its bundled frames');
  }

  const table = path.join(plan.base, WATCH_TABLE);

  if (!fs.existsSync(table) || fs.readFileSync(table, 'utf8') !== watchTable(plan.entries, plan.platforms, hashes, resources)) {
    problems.push(`${WATCH_TABLE} is out of date`);
  }

  return problems;
}

/**
 * Every face whose served frames are out of date.
 *
 * @return One line per problem, empty when every face is current.
 */
export async function checkServed(): Promise<string[]> {
  const problems: string[] = [];

  for (const face of listFaceNames()) {
    await checkFace(face, problems, () => {
      const plan = planFace(face);

      if (!plan) {
        return;
      }

      for (const problem of servedProblems(plan)) {
        problems.push(`${face}: ${problem}, run paf gen ${face} served`);
      }
    });
  }

  return problems;
}

if (isMainScript(import.meta)) {
  runCheck('served frames', checkServed);
}
