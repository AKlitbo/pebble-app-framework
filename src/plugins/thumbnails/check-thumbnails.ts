/**
 * Checks that every face's committed module-thumbnails.g.js, and its module-thumbnail-sets.g.js when
 * the unit names extra sets, match its panel PNGs.
 *
 * A new module or a re-shot PNG without a `paf gen <face> thumbnails` run ships a settings page showing old
 * previews. A PNG naming no module or a size the face does not list, or a module with no PNG,
 * means the previews and the catalogue disagree. A face that commits the asset but has no thumbnails folder is reported too.
 * A face with no Clay page, one that draws its own settings page and keeps no inlined pictures in src/pkjs/clay, is passed
 * over, since nothing there imports the asset.
 * In an extra set, a PNG the face cannot use and a set folder that is not there are problems, and a
 * module the set has no picture for is fine, since the builder shows the main picture in its place.
 *
 * paf check runs this from the unit when it lists the thumbnails plugin.
 */
import fs from 'node:fs';
import { checkFace, runCheck } from '../../tools/shared/checks.ts';
import { hasClayPage } from './clay-page.ts';
import { describeMissing, describeStray, encodeThumbnails, outFile, setProblems, setsOutFile, thumbsDir } from './embed-thumbnails.ts';
import { readText } from '../../tools/shared/files.ts';
import { listFaceNames } from '../../tools/shared/faces.ts';
import { isMainScript } from '../../tools/shared/entry.ts';

/**
 * Every face whose thumbnail assets are stale or disagree with its module list.
 *
 * @return One line per problem, empty when every face is current.
 */
export async function checkThumbnails(): Promise<string[]> {
  const problems: string[] = [];

  for (const face of listFaceNames()) {
    await checkFace(face, problems, () => {
      if (!hasClayPage(face, 'thumbnails')) {
        return;
      }

      const hasFolder = fs.existsSync(thumbsDir(face));
      const committed = fs.existsSync(outFile(face));
      const setsCommitted = fs.existsSync(setsOutFile(face));

      if (!hasFolder) {
        if (committed) {
          problems.push(`${face}: commits module-thumbnails.g.js, but has no resources/thumbnails folder to build it from`);
        }

        if (setsCommitted) {
          problems.push(`${face}: commits module-thumbnail-sets.g.js, but has no resources/thumbnails folder to build it from`);
        }

        return;
      }

      const built = encodeThumbnails(face);
      const current = committed ? readText(outFile(face)) : null;

      if (current !== built.source) {
        problems.push(`${face}: module-thumbnails.g.js is stale, run paf gen ${face} thumbnails`);
      }

      if (built.setsSource === null) {
        if (setsCommitted) {
          problems.push(`${face}: commits module-thumbnail-sets.g.js, but paf.config.json names no thumbnail sets to build it from`);
        }
      } else if ((setsCommitted ? readText(setsOutFile(face)) : null) !== built.setsSource) {
        problems.push(`${face}: module-thumbnail-sets.g.js is stale, run paf gen ${face} thumbnails`);
      }

      for (const stray of built.stray) {
        problems.push(`${face}: ${describeStray(stray, built.sizes)}`);
      }

      for (const slug of built.missing) {
        problems.push(`${face}: ${describeMissing(slug)}`);
      }

      for (const line of setProblems(built.sets, built.sizes)) {
        problems.push(`${face}: ${line}`);
      }
    });
  }

  return problems;
}

if (isMainScript(import.meta)) {
  runCheck('thumbnails', checkThumbnails);
}
