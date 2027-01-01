/**
 * The warnings about placed panels that read a Pebble app plugin the phone cannot serve right now, so
 * the wearer hears what to turn on before the panel sits empty on the watch.
 *
 * A stock, calendar, now playing, phone battery, or crypto panel only ever reads a plugin. A weather
 * panel only reads one while its Data Source is the Pebble app plugin. The face says which kind each of
 * its panels reads and where each kind stands, and everything else, the wording included, is the same
 * on every face, except the store plugin a warning suggests.
 */

/** A kind of data a panel can read from a plugin, by its kind name. */
export type PluginKind = 'weather' | 'stocks' | 'calendar' | 'music' | 'phone' | 'crypto' | 'readings';

/**
 * Where a kind's plugins stand as the page opens, the `PluginKindState` the plugin page records. It is
 * written out here so a face's own settings page can read it without type checking the phone code that
 * page.ts brings with it, and a spec checks the two agree.
 */
export type KindState = 'off' | 'missing' | 'served';

/** Which kinds read from the plugin, picked as the Data Source or the face's only source. */
export type PickedKinds = Partial<Record<PluginKind, boolean>>;

/** A store plugin a warning suggests, the `SuggestedPlugin` the plugin page writes, and a spec checks the two agree. */
export interface SuggestedPlugin {
  /** The name the store shows it under. */
  name: string;
  /** The address of its store listing. */
  listing: string;
}

/** Each kind's suggested plugin, by the kind's name. */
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
export const CHOSEN_KINDS: readonly PluginKind[] = ['weather'];

/**
 * The order missing warnings show in, and what each kind needs, for the warning's words. Every kind
 * is here, and a spec checks it against the build's plugin kinds.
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
