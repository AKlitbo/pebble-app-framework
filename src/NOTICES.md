# Third-Party Notices

The framework is dual-licensed under the AGPL-3.0-or-later or the PolyForm Noncommercial License 1.0.0, see [LICENSE](LICENSE). It bundles the third-party work below, which keeps its own licence.

## ical.js

The iCal reader, for a plugin app that reads an iCal feed. A face ships none of it, since its calendar comes from a Pebble app plugin.

- **Source:** <https://github.com/kewisch/ical.js>
- **Licence:** Mozilla Public License 2.0, published at <https://www.mozilla.org/en-US/MPL/2.0/>. The full text also ships in the package at `node_modules/ical.js/LICENSE`
- **What a Plugin App Ships:** the package's own prebuilt `dist/ical.es5.min.cjs`, bundled into the plugin's `plugin.js` with the rest of its script, since the Pebble app loads a plugin's script as one file. Its code is not changed, and its licence header stays at the top of it inside `plugin.js`, marked so the bundler keeps it. The source that produced it is the upstream repository above

The MPL covers ical.js and nothing else here. Section 1.10 of that licence says a file carrying none of its code is not a modification of it, so the rest of the framework stays under its own terms. A plugin app's `plugin.js` is a bundle that carries ical.js unchanged beside the plugin's own code, which is distributing ical.js in executable form. Section 3.2 asks that its source be available and its licence named, which the source above and this notice do. The MPL 2.0 is also compatible with the AGPL through its secondary licence provision.

Refer to the source above for the full terms.
