/**
 * A builder's warning about placed panels that read a Pebble app plugin the phone cannot serve right
 * now, so the wearer hears what to turn on before the panel sits empty on the watch.
 *
 * The framework records where each plugin kind stands as the page opens, in the row with the
 * `pf-plugin-kinds` class. A face that reads no plugin has no such row, so this shows nothing there.
 * A now playing, phone battery, or crypto panel only ever reads a plugin. A weather, stock, or
 * calendar panel only reads one while its Data Source is the Pebble app plugin. The framework's
 * `builderPluginSources` page code reads those selects and hands the answer to every builder that made
 * one of these, through the `_pfPluginSources` hook on the builder's own element.
 *
 * The face says which kind each of its panels reads. Everything else, the wording included, is the
 * same on every face, except the store plugin a warning suggests. A face names one for a kind as
 * `suggested` in its `pluginTexts`, the page code writes its name and listing beside the states, and
 * the warning ends by naming it, linked to its listing.
 *
 * This is a Clay builder piece. esbuild bundles it into the component's initialize, which runs in the
 * config webview, so it sticks to browser APIs.
 */

import { CALLOUT_BADGE, CALLOUT_BOX } from '../../../callout-style';
import { LINK } from '../../../control-style';

/** A kind of data a panel can read from a plugin, by its name in the face's providers list. */
export type PluginKind = 'weather' | 'stocks' | 'calendar' | 'music' | 'phone' | 'crypto' | 'readings';

/**
 * Where a kind's plugins stand as the page opens, the `PluginKindState` the plugin page records. It
 * is written out here because page.ts brings the phone code's types with it, and a spec checks the two
 * agree.
 */
export type KindState = 'off' | 'missing' | 'served';

/**
 * The class of the framework's plugin kinds row, `PLUGIN_KINDS_CLASS` in kinds-component.ts. It is
 * written out here because importing that file would carry the whole component into the bundle, and
 * a spec checks the two agree.
 */
export const KINDS_ROW_CLASS = 'pf-plugin-kinds';

/**
 * The attribute on the plugin kinds row holding each kind's suggested plugin,
 * `PLUGIN_SUGGESTED_ATTRIBUTE` in kinds-component.ts, written out for the same reason as the class.
 */
export const SUGGESTED_ATTRIBUTE = 'data-pf-suggested';

/** Which kinds read from the plugin, picked as the Data Source or the face's only source. */
export type PickedKinds = Partial<Record<PluginKind, boolean>>;

/** A store plugin a warning suggests, the `SuggestedPlugin` the plugin page writes, and a spec checks the two agree. */
export interface SuggestedPlugin {
  /** The name the store shows it under. */
  name: string;
  /** The address of its store listing. */
  listing: string;
}

/** Each kind's suggested plugin, by the kind's name in the providers list. */
export type SuggestedPlugins = Partial<Record<string, SuggestedPlugin>>;

/**
 * One warning: the panels it names and why they cannot fill. An `off` warning covers every kind at
 * once, since a phone listing no plugins stops them all, so it carries no kind of its own.
 */
export interface PluginWarning {
  state: 'off' | 'missing';
  kind: PluginKind | null;
  panels: string[];
  /** The plugins it suggests, each once, in the order their panels were placed. Left out, it suggests none. */
  suggested?: SuggestedPlugin[];
}

/** A piece of a warning's words, either plain words or a suggested plugin, shown by its name. */
export type WarningPiece = string | SuggestedPlugin;

/**
 * The kinds a wearer picks a source for, so their panels only read a plugin while it is picked. They
 * are the kinds with a source select in the build's plugin kinds table, and a spec checks the two agree.
 */
export const CHOSEN_KINDS: readonly PluginKind[] = ['weather', 'stocks', 'calendar'];

/**
 * The order missing warnings show in, and what each kind needs, for the warning's words. Every kind
 * is here, and a spec checks it against the providers list's kinds.
 */
export const KIND_NEEDS: ReadonlyArray<readonly [PluginKind, string]> = [
  ['phone', 'the Phone plugin'],
  ['music', 'a music plugin'],
  ['weather', 'a weather plugin'],
  ['stocks', 'a stock plugin'],
  ['crypto', 'a crypto plugin'],
  ['calendar', 'a calendar plugin'],
  ['readings', 'the Preferences plugin'],
];

/**
 * Works out which placed panels cannot fill, and why.
 *
 * @param panels The names of the panels on the face, in any order, repeats allowed.
 * @param panelKinds The kind each panel reads, by its name. A panel left out reads no plugin.
 * @param states Where each kind's plugins stand. A kind left out reads no plugin on this face.
 * @param picked Which kinds read from the plugin, picked as the Data Source or the face's only source.
 * @param suggestions Each kind's suggested plugin. A kind left out suggests none.
 * @return The warnings, no plugins first and then one for each kind with no plugin, each naming its
 *   panels once in the order they were first placed. A warning whose kinds suggest a plugin carries
 *   each such plugin once. Empty when every placed panel can fill.
 */
export function pluginWarnings(panels: string[], panelKinds: Partial<Record<string, PluginKind>>, states: Partial<Record<string, KindState>>, picked: PickedKinds, suggestions: SuggestedPlugins = {}): PluginWarning[] {
  const off: string[] = [];
  const offKinds: PluginKind[] = [];
  const missing: Partial<Record<PluginKind, string[]>> = {};

  panels.forEach(function (panel) {
    const kind = panelKinds[panel];

    if (!kind || (CHOSEN_KINDS.indexOf(kind) >= 0 && !picked[kind])) {
      return;
    }

    const state = states[kind];
    let named: string[] | undefined;

    if (state === 'off') {
      named = off;

      if (offKinds.indexOf(kind) < 0) {
        offKinds.push(kind);
      }
    } else if (state === 'missing') {
      named = missing[kind] = missing[kind] || [];
    }

    if (named && named.indexOf(panel) < 0) {
      named.push(panel);
    }
  });

  const warnings: PluginWarning[] = [];

  // two kinds that suggest the same plugin name it once
  const suggest = function (warning: PluginWarning, kinds: PluginKind[]): PluginWarning {
    const plugins: SuggestedPlugin[] = [];

    kinds.forEach(function (kind) {
      const plugin = suggestions[kind];

      if (plugin && !plugins.some((known) => known.listing === plugin.listing)) {
        plugins.push(plugin);
      }
    });

    if (plugins.length) {
      warning.suggested = plugins;
    }

    return warning;
  };

  if (off.length) {
    warnings.push(suggest({ state: 'off', kind: null, panels: off }, offKinds));
  }

  KIND_NEEDS.forEach(function (entry) {
    const named = missing[entry[0]];

    if (named) {
      warnings.push(suggest({ state: 'missing', kind: entry[0], panels: named }, [entry[0]]));
    }
  });

  return warnings;
}

/** The items with the words that run them together as a list between, such as "Stock", " and ", "Weather". */
function listed<T>(items: T[]): Array<T | string> {
  const pieces: Array<T | string> = [];

  items.forEach(function (item, index) {
    if (index > 0) {
      pieces.push(index < items.length - 1 ? ', ' : items.length > 2 ? ', and ' : ' and ');
    }

    pieces.push(item);
  });

  return pieces;
}

/**
 * The words a warning shows, in pieces, so a suggested plugin's name can be drawn as a link.
 *
 * @param warning The warning.
 * @return The pieces: one sentence saying what to do in the Pebble app, then one naming the plugins
 *   it suggests, when it suggests any.
 */
export function warningPieces(warning: PluginWarning): WarningPiece[] {
  const subject = listed(warning.panels).join('') + (warning.panels.length > 1 ? ' need ' : ' needs ');
  let sentence: string;

  if (warning.state === 'off') {
    sentence = subject + 'a newer Pebble app, or its plugins enabled from its Apps list.';
  } else {
    let needs = 'a plugin';

    KIND_NEEDS.forEach(function (entry) {
      if (entry[0] === warning.kind) {
        needs = entry[1];
      }
    });

    sentence = subject + needs + ' in the Pebble app, and your phone has none yet.';
  }

  const suggested = warning.suggested || [];

  if (!suggested.length) {
    return [sentence];
  }

  return [sentence + ' Get ', ...listed<WarningPiece>(suggested), '.'];
}

/**
 * The words a warning shows, as plain text.
 *
 * @param warning The warning.
 * @return One sentence saying what to do in the Pebble app, and one naming the plugins it suggests,
 *   when it suggests any.
 */
export function warningText(warning: PluginWarning): string {
  return warningPieces(warning).map((piece) => typeof piece === 'string' ? piece : piece.name).join('');
}

/** JSON holding an object, read back as that object, or as nothing for anything else. */
function readObject(text: string | null): Record<string, unknown> {
  if (!text) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(text);

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

/** The framework's plugin kinds row, or null on a page without one. */
function kindsRow(): HTMLInputElement | null {
  return document.querySelector('.' + KINDS_ROW_CLASS) as HTMLInputElement | null;
}

/** Reads the framework's plugin kinds row back, as nothing for a page without one or a value that is not an object. */
function readStates(): Partial<Record<string, KindState>> {
  const store = kindsRow();

  return readObject(store ? store.value : null) as Partial<Record<string, KindState>>;
}

/**
 * Reads each kind's suggested plugin back from the plugin kinds row. An entry without a name, or with
 * an address that is not https, is dropped, so a link never runs script or leaves the web.
 */
function readSuggestions(): SuggestedPlugins {
  const store = kindsRow();
  const read = readObject(store ? store.getAttribute(SUGGESTED_ATTRIBUTE) : null);
  const suggestions: SuggestedPlugins = {};

  Object.keys(read).forEach(function (kind) {
    const entry = read[kind] as Partial<SuggestedPlugin> | null;

    if (entry && typeof entry.name === 'string' && entry.name && typeof entry.listing === 'string' && entry.listing.indexOf('https://') === 0) {
      suggestions[kind] = { name: entry.name, listing: entry.listing };
    }
  });

  return suggestions;
}

/** The Pebble app's call for opening an address outside the settings page, there only on a Pebble app with plugins. */
type Opener = { openUrl: (url: string) => unknown };

/** The page's `Pebble.openUrl`, or null where the Pebble app gives the page none. */
function readOpener(): Opener | null {
  const host = (window as unknown as { Pebble?: { openUrl?: unknown } }).Pebble;

  return host && typeof host.openUrl === 'function' ? host as Opener : null;
}

/**
 * Draws a suggested plugin's name into the warning's words.
 *
 * It links to the listing only through `Pebble.openUrl`, which asks the wearer before opening the
 * address in the phone's browser. A plain link would load the listing inside the settings page and
 * lose every unsaved change, so without the call the name stays plain text, and `addressLine` writes
 * the address under the words. The supported plugins panel draws its names the same way, and keeps
 * its own copy since Clay runs it as a serialized function that can reach no shared code.
 */
function pluginName(plugin: SuggestedPlugin, opener: Opener | null): HTMLElement {
  if (!opener) {
    const name = document.createElement('span');

    name.className = 'pf-plugin-name';
    name.textContent = plugin.name;
    return name;
  }

  const link = document.createElement('a');

  link.className = 'pf-plugin-link';
  link.setAttribute('style', LINK);
  link.href = plugin.listing;
  link.textContent = plugin.name;
  link.addEventListener('click', function (event) {
    event.preventDefault();

    // a refusal or a closed bridge leaves the wearer on the page, which is all a link can do
    try {
      const asked = opener.openUrl(plugin.listing) as { then?: (done: unknown, failed: () => void) => unknown } | undefined;

      if (asked && typeof asked.then === 'function') {
        asked.then(null, function () {});
      }
    } catch {
      // nothing to do
    }
  });

  return link;
}

/** The line under a warning's words giving a suggested plugin's listing address, for a page that cannot open it. */
function addressLine(plugin: SuggestedPlugin): HTMLElement {
  const line = document.createElement('span');

  line.className = 'pf-plugin-address';
  line.setAttribute('style', 'display: block; opacity: 0.7; font-size: 0.9em; word-break: break-all;');
  line.textContent = plugin.listing.slice('https://'.length);
  return line;
}

/** A builder's own element, carrying the hook `builderPluginSources` calls with the sources the wearer picked. */
export interface PluginSourcesHost extends HTMLElement {
  _pfPluginSources?: (picked: PickedKinds) => void;
}

/** What a builder hands createPluginWarnings. */
export interface PluginWarningsEnv {
  /** The builder's own element, the row Clay built it in, which the picked sources are handed to. */
  root: PluginSourcesHost;
  /** The element the warnings go straight after, normally the watch and its buttons. */
  after: HTMLElement;
  /** The kind each of the face's panels reads, by the name the builder passes to update. A panel left out reads no plugin. */
  panelKinds: Partial<Record<string, PluginKind>>;
}

/** The warnings on the page, kept in step with the panels on the face and the sources the wearer picked. */
export interface PluginWarningsView {
  /** Redraws the warnings for the panels now on the face, by name. */
  update(panels: string[]): void;
  /** Redraws the warnings for the sources the wearer has picked. `builderPluginSources` calls it through the root's hook. */
  setPicked(picked: PickedKinds): void;
}

/**
 * Puts the warning box on the page, straight after the given element, and returns the handle that
 * keeps it current. The box stays empty and hidden while every placed panel can fill.
 *
 * It also hangs `_pfPluginSources` on the root, so the framework's page code finds the builder and
 * hands it the sources the wearer picked. Until that first lands, no weather, stock, or calendar
 * panel is named, the same as when none of them is picked.
 *
 * @param env The builder's element, where the box goes, and the kind each panel reads.
 * @return The handle to redraw it with.
 */
export function createPluginWarnings(env: PluginWarningsEnv): PluginWarningsView {
  const states = readStates();
  const suggestions = readSuggestions();
  const opener = readOpener();
  const box = document.createElement('div');
  let panels: string[] = [];
  let picked: PickedKinds = {};

  box.className = 'pf-plugin-warnings';
  // the side gutter is the palette's, so the callouts line up with the palette below
  box.setAttribute('style', 'padding: 0 var(--pf-palette-gutter, 12px);');

  if (env.after.parentNode) {
    env.after.parentNode.insertBefore(box, env.after.nextSibling);
  }

  function draw(): void {
    box.innerHTML = '';

    pluginWarnings(panels, env.panelKinds, states, picked, suggestions).forEach(function (warning) {
      // the look of the framework's own plugin notes on the same page. the badge is a span here, since
      // an inline style cannot reach a :before, and its content line is ignored on a span
      const note = document.createElement('div');
      const badge = document.createElement('span');
      const words = document.createElement('span');

      note.className = 'pf-plugin-warning';
      note.setAttribute('style', CALLOUT_BOX);
      badge.setAttribute('style', CALLOUT_BADGE);
      badge.textContent = '!';

      warningPieces(warning).forEach(function (piece) {
        words.appendChild(typeof piece === 'string' ? document.createTextNode(piece) : pluginName(piece, opener));
      });

      if (!opener) {
        (warning.suggested || []).forEach(function (plugin) {
          words.appendChild(addressLine(plugin));
        });
      }

      note.appendChild(badge);
      note.appendChild(words);
      box.appendChild(note);
    });

    box.hidden = !box.firstChild;
  }

  function setPicked(next: PickedKinds): void {
    picked = next;
    draw();
  }

  env.root._pfPluginSources = setPicked;
  draw();

  return {
    update: function (next) {
      panels = next;
      draw();
    },
    setPicked: setPicked,
  };
}
