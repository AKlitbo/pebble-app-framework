/**
 * Checks that every face's committed ring letters match what the generator would pack now.
 *
 * A font swapped without a `paf gen <face> ring-letters` run would leave the bent words in the old
 * letters. Faces are found by their resources/ring-letters.json.
 *
 * paf check runs this from the unit.
 */
import fs from 'node:fs';
import { faceDir, listFaceNames } from '../shared/faces.ts';
import { checkFace, runCheck } from '../shared/checks.ts';
import { isMainScript } from '../shared/entry.ts';
import { packRingLetters, ringLettersJobs } from './generate-ring-letters.ts';

/**
 * Every stale or missing ring letters resource across the unit's faces.
 *
 * @return One line per problem, empty when every face is current.
 */
export async function checkRingLetters(): Promise<string[]> {
  const problems: string[] = [];

  for (const face of listFaceNames()) {
    await checkFace(face, problems, () => {
      for (const job of ringLettersJobs(faceDir(face))) {
        const committed = fs.existsSync(job.output) ? fs.readFileSync(job.output) : null;

        if (!committed || !packRingLetters(job.font).equals(committed)) {
          problems.push(`${face}: resources/${job.name} is stale, run paf gen ${face} ring-letters`);
        }
      }
    });
  }

  return problems;
}

if (isMainScript(import.meta)) {
  runCheck('Ring letters', checkRingLetters);
}
