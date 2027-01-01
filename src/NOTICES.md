# Third-Party Notices

The framework is dual-licensed under the AGPL-3.0-or-later or the PolyForm Noncommercial License 1.0.0, see [LICENSE](LICENSE). It bundles the third-party work below, which keeps its own licence.

## ical.js

The iCal reader, for a plugin app that reads an iCal feed. A face ships none of it, since its calendar comes from a Pebble app plugin.

- **Source:** <https://github.com/kewisch/ical.js>
- **Licence:** Mozilla Public License 2.0, published at <https://www.mozilla.org/en-US/MPL/2.0/>. The full text also ships in the package at `node_modules/ical.js/LICENSE`
- **What a Plugin App Ships:** the package's own prebuilt `dist/ical.es5.min.cjs`, bundled into the plugin's `plugin.js` with the rest of its script, since the Pebble app loads a plugin's script as one file. Its code is not changed, and its licence header stays at the top of it inside `plugin.js`, marked so the bundler keeps it. The source that produced it is the upstream repository above

The MPL covers ical.js and nothing else here. Section 1.10 of that licence says a file carrying none of its code is not a modification of it, so the rest of the framework stays under its own terms. A plugin app's `plugin.js` is a bundle that carries ical.js unchanged beside the plugin's own code, which is distributing ical.js in executable form. Section 3.2 asks that its source be available and its licence named, which the source above and this notice do. The MPL 2.0 is also compatible with the AGPL through its secondary licence provision.

Refer to the source above for the full terms.

## fflate

The inflate a face's own settings page falls back on, in a web view too old to unzip the page itself. A face on its Clay page ships none of it.

- **Source:** <https://github.com/101arrowz/fflate>
- **Licence:** MIT. The full text ships in the package at `node_modules/fflate/LICENSE`
- **What a Face with Its Own Settings Page Ships:** fflate's `gunzipSync` and the code it reaches, bundled unchanged into the loader script inside the pbw's `config.html`. The script opens with fflate's whole licence as a comment, read from the installed package as the face builds, so the copyright and permission notice travel with the code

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
