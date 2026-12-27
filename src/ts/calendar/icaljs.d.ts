/**
 * The seam between our code and ical.js.
 *
 * ical.js is MPL 2.0 and is reached through `./icaljs` rather than by name (see NOTICES.md). The
 * package is ESM with an `exports` map, and a plugin app's bundle and the specs both want the
 * package's prebuilt ES5 CommonJS file, so each maps `./icaljs` to that file. A plugin app's bundle
 * does so in tools/pkjs/build-plugin.ts, and the specs in vitest.config.ts.
 *
 * There is no icaljs.js in the source tree, only this declaration. tsc reads the types through it.
 */
import ICAL from 'ical.js';

export default ICAL;
