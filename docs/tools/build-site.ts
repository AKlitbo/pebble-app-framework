#!/usr/bin/env node
/**
 * Builds the docs site's own pages into docs/site/dist and puts the shared bar on every page.
 *
 * Doxygen, TypeDoc, and both coverage runs have already written their parts into dist by the time this
 * runs. This adds the home page, the changelog, the notices, the licence pages, the paf pages, and the page
 * a missing address lands on around them, plus the stylesheets, scripts, and logo they share. The README is not rendered. The home page links it on
 * GitHub instead. Then it goes back through every page those tools wrote
 * and adds the shared bar, so each one has a way home and the same theme toggle. It never clears dist.
 *
 * A coverage summary or a tool's folder that is missing is skipped, so the site still builds on a machine
 * that skipped part of the build.
 *
 * Run via `npm --prefix docs run site`, or as the last part of the build-docs-site action.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createCssVariablesTheme, createHighlighter } from 'shiki';
import {
  HOW_GROUPS,
  HOW_INDEX,
  HOW_PAGES,
  PAF_GROUPS,
  PAF_INDEX,
  PAF_PAGES,
  PAGES,
  REPO_URL,
  addSiteBar,
  escapeHtml,
  fillTemplate,
  pixelStrip,
  readDoxygenFiles,
  readGcovrSummary,
  readVitestSummary,
  renderGroupLinks,
  renderLicenceText,
  renderMarkdown,
  renderPageSteps,
  renderSectionIndex,
  renderSideNav,
  renderSiteBar,
  rootFor,
  SITE_NOTICES,
  SITE_PATH,
  splitTitle,
  type GeneratedPage,
  type SiteSection,
} from './render.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const SITE = path.join(ROOT, 'docs', 'site');
const DIST = path.join(SITE, 'dist');

// the two full licence texts, which the licence page lists
const LICENCES = [PAGES.agpl, PAGES.polyform];

// files the pages share, copied into dist as they are, by their path from the repo root
const SHARED_FILES = [
  'docs/site/tokens.css',
  'docs/site/site.css',
  'docs/site/site-bar.css',
  'docs/site/site-bar.js',
  'docs/site/coverage.css',
  'docs/site/theme.js',
  'docs/site/versions.js',
  'docs/site/diagrams.js',
  'docs/site/side-nav.js',
  'docs/doxygen/logo.svg',
  'docs/doxygen/favicon.svg',
];

// the folders other tools write, with the section each belongs to and the tags each page needs in its head
// every page takes tokens.css, which holds the colours and fonts the tool's own restyle and the bar read.
// the Doxygen header already loads the tab icon, theme.js, and versions.js. the coverage reports bring none
// of it, and they get the site's look from coverage.css
const GENERATED: { folder: string; kind: GeneratedPage; section: SiteSection; head: (root: string) => string }[] = [
  {
    folder: 'c',
    kind: 'doxygen',
    section: 'c',
    head: (root) => `<link rel="stylesheet" href="${root}tokens.css">\n<link rel="stylesheet" href="${root}site-bar.css">\n`,
  },
  {
    folder: 'ts',
    kind: 'typedoc',
    section: 'ts',
    head: sharedHead,
  },
  {
    folder: 'coverage/c',
    kind: 'report',
    section: 'coverage-c',
    head: coverageHead,
  },
  {
    folder: 'coverage/ts',
    kind: 'report',
    section: 'coverage-ts',
    head: coverageHead,
  },
];

// Doxygen writes a bare list of links for web crawlers, with no header and nobody reading it, so it gets no bar
const SKIPPED = new Set(['c/doxygen_crawl.html']);

/** The tab icon, the two scripts, the colours, and the bar's stylesheet, which every page Doxygen did not write takes. */
function sharedHead(root: string): string {
  return `<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">\n<script src="${root}theme.js"></script>\n<script src="${root}versions.js"></script>\n<link rel="stylesheet" href="${root}tokens.css">\n<link rel="stylesheet" href="${root}site-bar.css">\n`;
}

/** The shared tags plus the coverage stylesheet, which the coverage reports bring none of. */
function coverageHead(root: string): string {
  return `${sharedHead(root)}<link rel="stylesheet" href="${root}coverage.css">\n`;
}

/**
 * Reads a repo file with Windows line endings folded, so a checkout on either system renders the same. A
 * byte order mark a Windows editor left at the start is dropped too, since marked would read it as part of
 * the first line and miss the title heading.
 */
function read(relative: string): string {
  return fs.readFileSync(path.join(ROOT, relative), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

function template(name: string): string {
  return read(path.join('docs', 'site', 'templates', name));
}

/** A summary a coverage run did not write, or wrote badly, reads as null. */
function readSummary(relative: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIST, relative), 'utf8'));
  } catch {
    return null;
  }
}

/** The C file pages from the tag file Doxygen writes beside the C docs, or none when it did not run. */
function readApiPages(): Map<string, string> {
  try {
    return readDoxygenFiles(fs.readFileSync(path.join(DIST, 'c', 'framework.tag'), 'utf8'), 'c/');
  } catch {
    return new Map();
  }
}

function git(...args: string[]): string {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

/** Runs git with its stderr kept out of the build's output, for a call that is expected to fail sometimes. */
function gitQuiet(...args: string[]): string {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/**
 * Names a local build the way CI names it. A checkout on a branch is the branch. A detached one, such as an
 * old release checked out to look at its docs, reads HEAD from git, so it is named by the tag it sits on or
 * else its short commit.
 */
function localRef(): string {
  const name = git('rev-parse', '--abbrev-ref', 'HEAD');

  if (name !== 'HEAD') {
    return name;
  }

  try {
    // a commit with no tag on it fails here, and git's own complaint about that is not worth printing
    return gitQuiet('describe', '--tags', '--exact-match', 'HEAD');
  } catch {
    return git('rev-parse', '--short', 'HEAD');
  }
}

function write(relative: string, html: string): void {
  const file = path.join(DIST, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

/** Every html page under a folder of dist, by its path from dist with forward slashes. */
function pagesUnder(folder: string): string[] {
  const start = path.join(DIST, folder);

  if (!fs.existsSync(start)) {
    return [];
  }

  return fs.readdirSync(start, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .map((file) => `${folder}/${file.split(path.sep).join('/')}`)
    .filter((relative) => !SKIPPED.has(relative));
}

const version = (JSON.parse(read('src/package.json')) as { version: string }).version;
// a PR build checks out the merge commit GitHub makes, which is on no branch, so the PR's own head goes first
const commit = process.env.PR_HEAD_SHA || process.env.GITHUB_SHA || git('rev-parse', 'HEAD');
// a PR build's ref name is its merge ref, so the branch it came from is tried first
const branch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME || localRef();
const built = new Date().toISOString().slice(0, 10);

const themeToggle = template('theme-toggle.html');
const siteBarTemplate = template('site-bar.html');

// in CI the branch is main or the tag being built, which is also the folder the site is published into
function siteBar(root: string, section: SiteSection): string {
  return renderSiteBar(siteBarTemplate, { root, section, themeToggle, version: branch });
}

// the settings site, which links back to these docs from its own footer
const SETTINGS_SITE = 'https://aklitbo.github.io/pebble-watchface-configuration/';

// the footer closes with the build line, the one place the version, commit, and build date show
function footer(root: string): string {
  return fillTemplate(template('footer.html'), {
    changelog: root + PAGES.changelog.folder,
    notices: root + PAGES.notices.folder,
    settingsSite: SETTINGS_SITE,
    agpl: root + PAGES.agpl.folder,
    polyform: root + PAGES.polyform.folder,
    repoUrl: REPO_URL,
    version: escapeHtml(version),
    branch: escapeHtml(branch),
    commitShort: commit.slice(0, 7),
    built,
  });
}

/**
 * Where a page sits in the site: the section the bar marks, the sidebar of the section's pages, and the
 * previous and next links under its text.
 */
interface PagePlace {
  section?: SiteSection;
  side?: string;
  steps?: string;
}

function page(relative: string, title: string, body: string, place: PagePlace = {}): void {
  const root = rootFor(relative);

  write(relative, fillTemplate(template('page.html'), {
    root,
    title: escapeHtml(title),
    sideNav: place.side ?? '',
    pageSteps: place.steps ?? '',
    body,
    siteBar: siteBar(root, place.section ?? null),
    footer: footer(root),
  }));
}

// the home page, the cards into each part of the site with the README a link away on GitHub
// the README link is pinned to the build's commit like every other repo link, so an older version's site
// shows the setup steps that match its docs
write('index.html', fillTemplate(template('landing.html'), {
  siteBar: siteBar('', null),
  readmeUrl: `${REPO_URL}/blob/${commit}/README.md`,
  coverageC: pixelStrip(readGcovrSummary(readSummary('coverage/c/summary.json'))),
  coverageTs: pixelStrip(readVitestSummary(readSummary('coverage/ts/coverage-summary.json'))),
  howGroups: renderGroupLinks(HOW_GROUPS, ''),
  footer: footer(''),
}));

// the page GitHub Pages shows for an address it has nothing at. the publish step copies the latest release's
// copy to the root of the branch, where it answers for every version's folder, so its links start from the
// site's own path rather than from wherever the missing address was
const missingRoot = escapeHtml(`${SITE_PATH}${encodeURI(branch)}/`);

write('404.html', fillTemplate(template('404.html'), {
  root: missingRoot,
  siteBar: siteBar(missingRoot, null),
  latest: SITE_PATH,
  changelog: missingRoot + PAGES.changelog.folder,
  footer: footer(missingRoot),
}));

// the page Doxygen wrote for each C file, so a link to one from the markdown opens its reference on the
// site. a build that skipped Doxygen has no tag file, and those links go to GitHub like any other file
const apiPages = readApiPages();

// colours the code blocks on the markdown pages. the colours are css variables, so site.css picks them
// from the site's own palette and they follow the light and dark switch with everything else. a
// language not loaded here stays a plain block
const CODE_THEME = createCssVariablesTheme({ name: 'site', variablePrefix: '--code-' });
const highlighter = await createHighlighter({
  themes: [CODE_THEME],
  langs: ['c', 'typescript', 'javascript', 'json', 'shellscript', 'yaml', 'python', 'html', 'css'],
});
const loadedLanguages = new Set<string>(highlighter.getLoadedLanguages());

function highlight(code: string, language: string): string | null {
  return loadedLanguages.has(language) ? highlighter.codeToHtml(code, { lang: language, theme: 'site' }) : null;
}

const changelog = splitTitle(read(PAGES.changelog.file));
const changelogPage = `${PAGES.changelog.folder}index.html`;

page(changelogPage, changelog.title || PAGES.changelog.title, renderMarkdown(changelog.body, { root: rootFor(changelogPage), commit, apiPages, highlight, folder: path.posix.dirname(PAGES.changelog.file) }));

// the notices page is the notices that ship with the framework, then the docs site's own from the root
// file. each half's links are read from its own file's folder
// each half numbers its own heading ids, so a heading the two files shared would get the same id twice
const shippedNotices = splitTitle(read(PAGES.notices.file));
const siteNotices = splitTitle(read(SITE_NOTICES));
const noticesPage = `${PAGES.notices.folder}index.html`;
const noticesLinks = { root: rootFor(noticesPage), commit, apiPages, highlight };

page(
  noticesPage,
  shippedNotices.title || PAGES.notices.title,
  renderMarkdown(shippedNotices.body, { ...noticesLinks, folder: path.posix.dirname(PAGES.notices.file) })
    + renderMarkdown(siteNotices.body, { ...noticesLinks, folder: path.posix.dirname(SITE_NOTICES) })
);

// each full text's link is its folder worked out from the licence page's own folder, so either can move
const licenceLinks = LICENCES.map((licence) => `<li><a href="${path.posix.relative(PAGES.licence.folder, licence.folder)}/">${escapeHtml(licence.title)}</a></li>`).join('\n');

page(`${PAGES.licence.folder}index.html`, PAGES.licence.title, `${renderLicenceText(read(PAGES.licence.file))}\n<h2 id="full-texts">Full Texts</h2>\n<ul>\n${licenceLinks}\n</ul>`);

for (const licence of LICENCES) {
  page(`${licence.folder}index.html`, licence.title, renderLicenceText(read(licence.file)));
}

// the paf pages, each with the sidebar of every paf page beside it and the CLI tab marked in the bar
for (const pafPage of PAF_PAGES) {
  const relative = `${pafPage.folder}index.html`;
  const root = rootFor(relative);
  const markdown = splitTitle(read(pafPage.file));

  page(relative, markdown.title || pafPage.title, renderMarkdown(markdown.body, { root, commit, apiPages, highlight, folder: path.posix.dirname(pafPage.file) }), {
    section: 'paf',
    side: renderSideNav(PAF_INDEX, PAF_GROUPS, pafPage, root),
    steps: renderPageSteps(PAF_PAGES, pafPage, root),
  });
}

// the how it works index, its opening from the markdown with the grouped list of pages under it
const howIndexPage = `${HOW_INDEX.folder}index.html`;
const howIndexRoot = rootFor(howIndexPage);
const howIndex = splitTitle(read(HOW_INDEX.file));

page(
  howIndexPage,
  howIndex.title || HOW_INDEX.title,
  renderMarkdown(howIndex.body, { root: howIndexRoot, commit, apiPages, highlight, folder: path.posix.dirname(HOW_INDEX.file) }) + renderSectionIndex(HOW_GROUPS, howIndexRoot),
  { section: 'how' }
);

// each how it works page, with the sidebar of every page in the section beside it
for (const howPage of HOW_PAGES) {
  const relative = `${howPage.folder}index.html`;
  const root = rootFor(relative);
  const markdown = splitTitle(read(howPage.file));

  page(relative, markdown.title || howPage.title, renderMarkdown(markdown.body, { root, commit, apiPages, highlight, folder: path.posix.dirname(howPage.file) }), {
    section: 'how',
    side: renderSideNav(HOW_INDEX, HOW_GROUPS, howPage, root),
    steps: renderPageSteps(HOW_PAGES, howPage, root),
  });
}

for (const file of SHARED_FILES) {
  fs.copyFileSync(path.join(ROOT, file), path.join(DIST, path.basename(file)));
}

// the shared bar on every page the other tools wrote
let barred = 0;

for (const generated of GENERATED) {
  for (const relative of pagesUnder(generated.folder)) {
    const file = path.join(DIST, relative);
    const html = fs.readFileSync(file, 'utf8');
    const root = rootFor(relative);
    const result = addSiteBar(html, generated.kind, generated.head(root), siteBar(root, generated.section));

    if (result !== html) {
      fs.writeFileSync(file, result);
      barred++;
    }
  }
}

console.log(`built the docs site pages into ${path.relative(ROOT, DIST)} from ${branch} @ ${commit.slice(0, 7)}, and put the bar on ${barred} generated page(s)`);
