# Pebble App Framework Docs

Everything that builds the framework's docs site, with a package of its own so a repo of faces never installs those tools.

The site is the C docs from Doxygen, the TypeScript docs from TypeDoc, a coverage report for each test suite, a home page that links into each of them, the How It Works pages, pages on the `paf` command, and pages for the changelog, the notices, and the licences. The README is not on the site, and the home page links it on GitHub. Main and each release tag publish it to [GitHub Pages](https://aklitbo.github.io/pebble-app-framework/), and a picker in the shared bar moves between the versions.

## Layout

* **`Doxyfile`**: the Doxygen settings. Doxygen runs from the repo root, so every path inside it is from there.
* **`typedoc.json`**: the TypeDoc settings, with its paths from this folder.
* **`doxygen/`**: the Doxygen theme in `pebble.css`, the header template, the main page, the logo and favicon, and the copied-in doxygen-awesome files under `awesome/`.
* **`typedoc/`**: the look laid over TypeDoc's default theme.
* **`site/`**: the site's own parts. `templates/` holds the home page, the shell every other page uses, the page a missing address lands on, the footer, the shared bar, and the theme toggle. `tokens.css` holds the colours and fonts every page shares, the settings site's in the dark theme, and `site.css`, `site-bar.css` and `coverage.css` are the stylesheets that read them. `theme.js` is the light and dark switch every page loads, `versions.js` fills the version picker, `site-bar.js` folds the bar's sections on a narrow screen, and `diagrams.js` draws the Mermaid diagrams.
* **`how/`**: the markdown for the How It Works pages, one file per page.
* **`paf/`**: the markdown for the pages on the `paf` command, one file per page.
* **`tools/`**: `render.ts` turns the repo's markdown into HTML and `build-site.ts` writes the pages, then puts the shared bar on every page the other tools wrote.
* **`site/dist/`**: the built site, which git ignores.

The package here holds TypeDoc, marked, Shiki and Prettier, alongside `tsconfig.json`, `vitest.config.ts`, `eslint.config.ts` and the two Prettier files. The framework's own `package.json` carries none of them, so a repo of faces mounting the framework installs nothing from this folder.

## Building It

Run these from the repo root in this order, since the home page reads both coverage reports. Doxygen, `make` and gcovr need WSL or Linux. The first `npm ci` is the framework's own, which the coverage run and the checks below need, since Vitest and ESLint come from it.

```sh
npm ci
npm ci --prefix docs
doxygen docs/Doxyfile
npm --prefix docs run ts
npx vitest run --coverage --coverage.reportsDirectory=docs/site/dist/coverage/ts
make -C tests/c/spec coverage
npm --prefix docs run site
```

Open the result through a local server rather than as a `file://` path, so the relative links and TypeDoc's search both work.

CI does the same through the `build-docs-site` action, which runs after `build-doxygen` and installs this package itself.

## Checks

```sh
npm --prefix docs run test          # the renderer specs
npm --prefix docs run lint          # the browser scripts in site/, which the framework's own lint leaves out
npm --prefix docs run typecheck
npm --prefix docs run format:check  # or format to fix the templates, stylesheets and theme script
```

The framework's own Vitest run and typecheck skip this folder, since what is here needs the packages installed above.

## The Shared Bar

Every page on the site carries the same bar across the top, with the name in an orange block linking home, a link to each part of the site, the version picker, a GitHub link and the one theme toggle. At 1000px and under the links fold into a Sections button. The home page and the pages built from `templates/` carry it from the template. `build-site.ts` puts it into each page Doxygen, TypeDoc and the two coverage reports write, and swaps the one already there on a rebuild, so a page never ends up with two.

## The Doxygen Header

`doxygen/header.html` is Doxygen's own header for 1.18.0, made with `doxygen -w html header.html footer.html style.css`, with these changes:

* The scripts at the end of the head load the site's `theme.js` and `versions.js`, and the fix for Doxygen's double escaped outline links.
* The mermaid line after the dark mode one is left out, since no page draws a diagram and it would load mermaid from a CDN on every page.
* The title area keeps only the line naming this part of the site, to match the title TypeDoc shows. Its logo, brief and search cells are gone, because the site's shared bar already links home and the search box is in Doxygen's own menu.

Doxygen copies the header into every page it writes, so these notes live here rather than in the file. When Doxygen moves up a version, make the header again the same way and put these changes back.

## Versions

`docs-site-publish.yml` publishes onto the `gh-pages` branch through the `publish-docs-site` action, and GitHub Pages serves that branch. Each version is a folder of its own at the top of the branch. A push to main replaces `main/`, and a pushed `v*` tag adds a folder named for it, such as `v2.0.0/`. A pre-release tag such as `v6.0.0-beta.1` publishes nothing. The action swaps only its own folder, so the docs for older releases stay as they were published, coverage reports included. When main and a tag publish at the same moment, the one whose push loses starts over from a fresh copy of the branch, so both land.

Each publish also rewrites `versions.json` and `index.html` at the top of the branch. `versions.json` lists main and then the releases newest first, and `versions.js` reads it to fill the picker. Switching version keeps the reader on the same page when the other version has it, and opens that version's home page when it does not. `index.html` sends a visitor to the latest release, which skips release candidates, or to main before the first release. That version's `404.html` is copied to the top as well, since GitHub Pages reads the page for a missing address only from there. Its links start from the site's own path, so it works whichever folder the missing address was in.

A build has no `versions.json` beside it locally or in a PR's upload, so the picker stays disabled and shows only the branch the build came from.
