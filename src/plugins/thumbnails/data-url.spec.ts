/**
 * Specs for telling a PNG from anything else.
 *
 * A manifest can point at any path, so isPng by signature is what keeps a renamed file or a stray
 * JPEG off the settings page. What is worth pinning here is what it turns away. A real PNG passing and the
 * data url it becomes are pinned through both generators.
 */
import { describe, test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { isPng } from './data-url';
import { tempDir } from '../../ts/testing/temp-dir';

/** Writes bytes to a fresh temp file and gives back its path. */
function writeFile(name: string, bytes: Buffer): string {
  const file = path.join(tempDir('data-url-'), name);

  fs.writeFileSync(file, bytes);
  return file;
}

describe('isPng', () => {
  /** A JPEG renamed to .png would otherwise land in the page as a broken image. */
  test('rejects a file that does not open with the signature', () => {
    const file = writeFile('fake.png', Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]));

    const result = isPng(file);

    expect(result).toBe(false);
  });

  /** A file shorter than the signature cannot be a PNG and must not read past its end. */
  test('rejects a file shorter than the signature', () => {
    const file = writeFile('short.png', Buffer.from([0x89, 0x50]));

    const result = isPng(file);

    expect(result).toBe(false);
  });

  /** A missing path is a manifest slip, not a crash, so it reads as not a PNG. */
  test('returns false for a path that is not there', () => {
    const result = isPng(path.join(tempDir('data-url-'), 'gone.png'));

    expect(result).toBe(false);
  });
});
