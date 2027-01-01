# Third-Party Notices

[src/NOTICES.md](src/NOTICES.md) lists what ships with the framework (ical.js, fflate, Preact, and Unity). The third-party work below reaches only the generated docs, and each piece keeps its own licence.

## doxygen-awesome-css

The theme for the framework's Doxygen HTML.

- **Source:** <https://github.com/jothepro/doxygen-awesome-css>, release `v2.5.0`
- **Licence:** MIT. The full text sits beside the files at [docs/doxygen/awesome/LICENSE](docs/doxygen/awesome/LICENSE).
- **What Ships:** `doxygen-awesome.css`, copied in unchanged. The framework's own overrides live in `docs/doxygen/pebble.css`.

## Mermaid

The library that draws the diagrams on the docs site.

- **Source:** <https://github.com/mermaid-js/mermaid>, release `v12.1.0`
- **Licence:** MIT
- **What Ships:** Nothing is copied into the repo. `docs/site/diagrams.js` loads it in the reader's browser from jsDelivr, pinned to that release.

## Shiki

The syntax highlighter for the code blocks on the docs site's Markdown pages.

- **Source:** <https://github.com/shikijs/shiki>, release `v4.5.0`, with the grammars it bundles for each language the site loads
- **Licence:** MIT
- **What Ships:** Nothing is copied into the repo. The site build runs Shiki and writes the coloured code as plain HTML spans with no script.

## Octicons

The GitHub mark in the docs site's top bar, beside the link to this repository.

- **Source:** <https://github.com/primer/octicons>, the `mark-github-16` icon from release `v19.36.0`
- **Licence:** MIT. The full text sits at [docs/site/octicons/LICENSE](docs/site/octicons/LICENSE).
- **What Ships:** The icon's single SVG path, copied unchanged into `docs/site/templates/site-bar.html`.

The mark itself is a GitHub trademark. The site uses it only to link to this repository on GitHub.
