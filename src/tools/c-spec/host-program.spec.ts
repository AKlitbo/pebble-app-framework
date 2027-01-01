/**
 * Specs for building a face's C on the computer.
 *
 * A tool reads back what the watch code works out through these, so a colour or a resource number that is wrong
 * here paints the settings page in something the watch never draws. What is worth pinning is that `gcolor.h` holds
 * the SDK's 64 colours as the frame plugin's palette does, that a resource's number is its place in the appinfo
 * counted from 1, and, where the computer has a C compiler, that a program built over `gcolor.h` runs.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { HOST_DIR, resourcesHeader, runHostProgram } from './host-program';

/** The frame plugin's palette, the other copy of the SDK's colours. */
const PALETTE = path.join(import.meta.dirname, '../../plugins/frame/css/pebble-colors.css');

/** Whether the computer has `cc`, which a Windows checkout usually lacks. */
function hasCompiler(): boolean {
  try {
    execFileSync('cc', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

describe('gcolor.h', () => {
  /** Two copies of the SDK's colours that drift apart would paint the page in a colour the watch does not draw. */
  test('holds every colour of the frame plugin\'s palette at the SDK\'s byte', () => {
    const level = (hex: string) => parseInt(hex, 16) / 0x55;
    const palette = [...fs.readFileSync(PALETTE, 'utf8').matchAll(/--(GColor\w+):\s*#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2});/gi)].map(
      ([, name, red, green, blue]) => name + ' ' + (0xc0 | (level(red) << 4) | (level(green) << 2) | level(blue))
    );

    const result = [...fs.readFileSync(path.join(HOST_DIR, 'gcolor.h'), 'utf8').matchAll(/^#define (GColor\w+)\s+\(\(GColor8\)\{\.argb = (0x[0-9a-f]{2})\}\)$/gm)]
      .filter(([, name]) => name !== 'GColorClear')
      .map(([, name, argb]) => name + ' ' + Number(argb));

    expect(result).toEqual(palette);
    expect(result).toHaveLength(64);
  });
});

describe('resourcesHeader', () => {
  /** A tool turns a printed number back into a resource by its place in the appinfo, so the count starts at 1, as the SDK's does. */
  test('numbers the media from 1 in the order the appinfo lists them', () => {
    const result = resourcesHeader([{ name: 'FONT_SMALL' }, { name: 'FRAME' }]);

    expect(result).toBe('#pragma once\n#define RESOURCE_ID_FONT_SMALL 1\n#define RESOURCE_ID_FRAME 2\n');
  });
});

describe.skipIf(!hasCompiler())('runHostProgram', () => {
  /** A stand-in that includes gcolor.h has to build under the framework's flags, or every face tool on it stops. */
  test('builds a program over gcolor.h and hands back what it printed', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'host-program-spec-'));
    const files = {
      'pebble.h': '#pragma once\n#include "gcolor.h"\n',
      'print.c': '#include <stdio.h>\n#include "pebble.h"\nint main(void)\n{\n    printf("%d %d", GColorRed.argb, gcolor_equal(GColorRed, GColorRed));\n    return 0;\n}\n',
    };

    try {
      const result = runHostProgram({ root, sources: ['print.c'], files, flags: ['-O2'] });

      expect(result).toBe('240 1');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
