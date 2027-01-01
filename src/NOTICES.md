# Third-Party Notices

The framework is dual-licensed under the AGPL-3.0-or-later or the PolyForm Noncommercial License 1.0.0 (see [LICENSE](LICENSE)). It bundles the third-party work below, and each piece keeps its own licence.

## ical.js

An iCal reader for plugin apps that read an iCal feed. Faces do not ship it, since their calendars come from a Pebble app plugin.

- **Source:** <https://github.com/kewisch/ical.js>
- **Licence:** Mozilla Public License 2.0, published at <https://www.mozilla.org/en-US/MPL/2.0/>. The full text also ships in the package at `node_modules/ical.js/LICENSE`.
- **What a Plugin App Ships:** The prebuilt `dist/ical.es5.min.cjs`, bundled unchanged into the plugin's `plugin.js`, since the Pebble app loads a plugin's script as one file. Its licence header stays at the top of its code inside `plugin.js`, marked so the bundler keeps it, and the upstream repository above holds the source that produced it.

The MPL covers ical.js and nothing else here. Section 1.10 of that licence says a file carrying none of its code is not a modification of it, so the rest of the framework stays under its own terms. A plugin app's `plugin.js` bundles ical.js unchanged beside the plugin's own code, so a plugin app that ships it distributes ical.js in executable form. Section 3.2 requires that its source be available and its licence named, which the source above and this notice provide. The MPL 2.0 is also compatible with the AGPL through its secondary licence provision.

## fflate

A gzip decompressor that a face's own settings page falls back on when the phone's web view is too old to unzip the page itself, such as on an iPhone before iOS 16.4. Clay-based faces do not ship it.

- **Source:** <https://github.com/101arrowz/fflate>
- **Licence:** MIT. The full text ships in the package at `node_modules/fflate/LICENSE`.
- **What Ships:** fflate's `gunzipSync` and the code it calls, bundled unchanged into the loader script inside the `.pbw`'s `config.html`. The build reads fflate's full licence from the installed package and puts it at the top of the script as a comment, so the copyright and permission notice travel with the code.

## Preact

The UI library behind the `settings` plugin's app. A face that does not list the `settings` plugin ships none of it.

- **Source:** <https://github.com/preactjs/preact>
- **Licence:** MIT. The full text ships in the package at `node_modules/preact/LICENSE`.
- **What Ships:** Preact and its hooks, bundled into the face's settings page with the rest of the app.

## Unity

The C test framework for a face's host specs. It runs only in spec programs built on a computer, never in a `.pbw`, since the watch build takes nothing from `tools/`.

- **Source:** <https://github.com/ThrowTheSwitch/Unity>, release `v2.6.1`
- **Licence:** MIT. Each file carries its copyright and permission notice in its own header.
- **What Ships:** `unity.c`, `unity.h`, and `unity_internals.h` in `tools/c-spec/unity/`, copied in unchanged.

Refer to each source above for the full terms.
