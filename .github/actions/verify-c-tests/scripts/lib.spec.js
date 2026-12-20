/**
 * Specs for reading the host C suite's output.
 *
 * The suite prints nothing but plain lines, so this reader is the only thing that turns them into
 * failures a PR can show. What is worth pinning here is the two build failures whose lines are shaped
 * unlike gcc's usual ones, a missing header and a link that fails. A failing test, an ordinary compiler
 * error, and a crash are pinned through the step, in verify-c-tests.spec.js.
 */
import { describe, expect, test } from 'vitest';
import { readSuite } from './lib.js';

describe('readSuite', () => {
  /** A missing header is gcc's fatal error, and missing it would count a spec that never built as one that crashed. */
  test('reads a fatal error as an error', () => {
    const output = '== ../../../src/c/core/math/pct.spec.c ==\n../../../src/c/core/math/pct.spec.c:3:10: fatal error: pct.h: No such file or directory';

    const [pct] = readSuite(output);

    expect(pct.compiler).toEqual([
      { file: '../../../src/c/core/math/pct.spec.c', line: 3, column: 10, severity: 'error', message: 'pct.h: No such file or directory' },
    ]);
  });

  /** A function declared but never compiled in fails at the link, with no file and line of the usual shape to match. */
  test('reads a link failure as an error against the spec', () => {
    const output = [
      '== ../../../src/c/core/math/pct.spec.c ==',
      "/usr/bin/ld: /tmp/ccX.o: in function `test_x': pct.spec.c:(.text+0x1a): undefined reference to `pct_of'",
      'collect2: error: ld returned 1 exit status',
    ].join('\n');

    const [pct] = readSuite(output);

    expect(pct.compiler).toHaveLength(2);

    // the collect2 line that closes it belongs to the spec too, and landing it on the Makefile blamed the build setup
    for (const note of pct.compiler) {
      expect(note).toMatchObject({ file: '../../../src/c/core/math/pct.spec.c', line: undefined, severity: 'error' });
    }
  });
});
