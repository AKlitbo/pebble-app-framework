/**
 * Adds the Pebble app plugin choice to a face's settings page, along with the rows that go with it.
 *
 * A feature built with plugin sources calls this from its page hook each time the settings page
 * opens. It changes the page it is given and hands it back. The page hook gets its own copy of the
 * page from the app's fold, so the face's own page, which the defaults and the settings restore
 * read, is never changed.
 *
 * The config builder marks its rows on every face, built with plugin sources or not. A
 * `pluginSourceHides` mark sits on a row that means nothing while a plugin is picked, and a face can
 * put a `pluginSource` mark on the select a plugin choice joins. Clay ignores both. This is what acts
 * on them.
 * It adds the "Pebble App: Preferred Source" option, hides the marked rows while it is picked, and
 * puts the feature's warnings under the select. A select with no real choice left on it is dropped,
 * and the rows marked for it then show as they do on a face without plugin sources.
 *
 * The select is found by its mark, or failing that by its message key, since the key is what the
 * feature reads the choice by. The builder's Data Source and a family core's carry no mark and still
 * get the choice.
 *
 * A kind with no source choice, such as now playing or a face whose weather list is the plugin
 * alone, has no select. For it the page only gets the notes, always shown, straight after the row
 * the face marks with `pluginSourceRows` for that kind, or else at the foot of the page.
 */

import { declaresStandard, servesItem } from './standard';
import { escapeHtml, pageJson, shownName, uuidKey } from './escape';
import { addPluginsPanel, PANEL_TITLE, PANEL_TYPE } from './panel';
import { KNOWN_PLUGINS, storeListing } from './directory';
import type { PluginPanelTexts } from './panel';
import { pluginTexts } from '../pkjs/plugin-texts';
import { PLUGIN_KINDS_CLASS, PLUGIN_KINDS_TYPE, PLUGIN_SUGGESTED_ATTRIBUTE } from './kinds-component';
import { allItems, conditionsOf, dropRow, dropRows, findRow, footIndex, listHolding, ruleNames, settleConditions } from '../clay/rows';
import type { StandardReadings } from './standard';
import type { PluginSummary, SourceState } from './types';
import type { ClayConfigItem } from '../clay/types';

/** The value a select saves when the wearer picks the Pebble app plugin. */
export const PLUGIN_VALUE = 'plugin';

/** The label of the option that picks the Pebble app plugin. */
export const PLUGIN_LABEL = 'Pebble App: Preferred Source';

/** The label the option keeps while it is the saved choice and no plugin on the phone serves the item. */
export const PLUGINS_OFF_LABEL = 'Pebble App: Preferred Source (Not Offered)';

/** The row under the select while the saved plugin choice has no plugin on the phone to serve it. */
export const PLUGINS_OFF_TEXT = "The Pebble app is not offering this source right now. Update the Pebble app, or if the plugin that serves it is disabled, open it from the plugins in the Pebble app's Apps list and tap Enable.";

/**
 * Where a kind's plugins stand as the settings page opens.
 *
 * - `off`: the phone lists no plugins at all, which is every plugin disabled in the Pebble app, or a phone
 *   with no plugin calls, such as the build's page probe.
 * - `missing`: the phone lists plugins, and none of them serves the kind.
 * - `served`: a plugin on the phone serves the kind. A list the phone will not give reads as served
 *   too, since the phone may still route to a plugin it does not list, and the page offers the
 *   choice then as well.
 */
export type PluginKindState = 'off' | 'missing' | 'served';

// the plugin kinds row, the class a face's component reads it by, and the attribute holding the
// suggested plugins, from kinds-component.ts, so a page hook's code and the component agree on all three
export { PLUGIN_KINDS_CLASS, PLUGIN_KINDS_TYPE, PLUGIN_SUGGESTED_ATTRIBUTE };

/**
 * Where a kind's plugins stand, from the plugin list.
 *
 * @param plugins The plugin list, or null when the phone's list cannot be read.
 * @param category The category the kind subscribes to, such as `finance`.
 * @param item The item inside it, such as `stock`.
 * @return The kind's state.
 */
export function pluginKindState(plugins: PluginSummary[] | null, category: string, item: string): PluginKindState {
  if (plugins === null) {
    return 'served';
  }

  if (plugins.length === 0) {
    return 'off';
  }

  return servesItem(plugins, category, item) ? 'served' : 'missing';
}

/** Reads a store's states back, starting afresh from anything that is not an object of them. */
function readKindStates(value: unknown): Record<string, PluginKindState> {
  try {
    const parsed: unknown = JSON.parse(String(value));

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, PluginKindState> : {};
  } catch {
    return {};
  }
}

/** A store plugin a kind's builder warnings point the wearer at. */
export interface SuggestedPlugin {
  /** The name the store shows it under, such as `Stocks + Crypto`. */
  name: string;
  /** The address of its store listing. */
  listing: string;
}

/**
 * The store plugin a face suggests for a kind, looked up in known-plugins.json by its `storeSlug`.
 *
 * @param storeSlug The words before the id in the plugin's listing address, such as `stocks-crypto`, or undefined for none.
 * @return The plugin's name and listing, or null for no suggestion or a slug no store plugin in the table has.
 */
export function suggestedPlugin(storeSlug: string | undefined): SuggestedPlugin | null {
  if (!storeSlug) {
    return null;
  }

  const plugin = KNOWN_PLUGINS.find((known) => known.storeSlug === storeSlug);
  const listing = plugin ? storeListing(plugin) : null;

  if (!plugin || !listing) {
    console.warn(`plugin sources: no store plugin in known-plugins.json has the storeSlug ${storeSlug}, so its warnings suggest none`);
    return null;
  }

  return { name: plugin.name, listing };
}

/** Reads a store's suggestions back, starting afresh from anything that is not an object of them. */
function readSuggestions(value: unknown): Record<string, SuggestedPlugin> {
  try {
    const parsed: unknown = JSON.parse(String(value));

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, SuggestedPlugin> : {};
  } catch {
    return {};
  }
}

/** The suggestions as JSON escaped for the page, as `pageJson` writes it. */
function writeSuggestions(suggestions: Record<string, SuggestedPlugin>): string {
  return pageJson(suggestions);
}

/**
 * Writes a kind's state into the page's plugin kinds store, adding the store as the page's first row
 * when no kind has put it there yet. Each kind's page hook runs on the page the hooks before it made,
 * so the one store gathers every kind. A kind the face suggests a plugin for has it written beside.
 */
function recordKindState(page: ClayConfigItem[], kind: string, state: PluginKindState, suggested: SuggestedPlugin | null): void {
  let store = page.find((item) => item.type === PLUGIN_KINDS_TYPE);

  if (!store) {
    store = { type: PLUGIN_KINDS_TYPE, defaultValue: '{}' };
    page.unshift(store);
  }

  store.defaultValue = JSON.stringify({ ...readKindStates(store.defaultValue), [kind]: state });

  if (suggested) {
    store.suggested = writeSuggestions({ ...readSuggestions(store.suggested), [kind]: suggested });
  }
}

/**
 * Takes a kind back out of the plugin kinds store, for a kind left with no select while the face is on
 * a source of its own. Nothing on the page reads the plugin for it then, and a kind with no select
 * that the store still names reads as plugin only, so a builder would warn about a plugin the face is
 * not using.
 */
function forgetKindState(page: ClayConfigItem[], kind: string): void {
  const store = page.find((item) => item.type === PLUGIN_KINDS_TYPE);

  if (!store) {
    return;
  }

  const states = readKindStates(store.defaultValue);

  delete states[kind];
  store.defaultValue = JSON.stringify(states);
}

/** The kind's name, which the plugin kinds store names it by. */
function kindOf(inputs: PluginSourceInputs): string {
  return inputs.rowKind || inputs.category;
}

/** The kinds a face can give its own wording for, by their kind names. */
type OverriddenKind = Exclude<keyof PluginTextOverrides, 'panel' | 'pluginLink'>;

/** The mark in a text that stands for the supported plugins panel's title, as the panel shows it. */
export const PANEL_TITLE_MARK = '{panel}';

/**
 * The inputs with the face's own wording for the kind laid over the feature's, a text at a time, then
 * the extra source line joined on and the panel's title filled in.
 *
 * A face that gives its own `notStandard` and no `notStandardNoSelect` gets its line on a page with no
 * select too, since the feature's own `notStandardNoSelect` would otherwise win there. The extra source
 * line, such as the weather's note on coordinates, joins whichever source line wins, so a face's own
 * source keeps it. The panel's title goes in where a text holds `PANEL_TITLE_MARK`, so a line pointing
 * the wearer at the panel names it as it reads, the face's own title included.
 */
function withOverrides(inputs: PluginSourceInputs): PluginSourceInputs {
  const wording = pluginTexts();
  const own = wording[kindOf(inputs) as OverriddenKind] || {};
  const texts: PluginSourceTexts = { ...inputs.texts, ...own };

  if (own.notStandard && !own.notStandardNoSelect) {
    texts.notStandardNoSelect = own.notStandard;
  }

  if (inputs.sourceExtra) {
    texts.source = [texts.source, inputs.sourceExtra].filter(Boolean).join(' ');
  }

  if (texts.noPlugin) {
    texts.noPlugin = texts.noPlugin.split(PANEL_TITLE_MARK).join((wording.panel && wording.panel.title) || PANEL_TITLE);
  }

  return { ...inputs, texts };
}

/** The warning rows a feature shows under its select while a plugin is picked. A text left out gets no row. */
export interface PluginSourceTexts {
  /** The row for a plugin that answered last but does not declare the standard readings. It gets the plugin's name. */
  notStandard?: (pluginName: string) => string;
  /**
   * The same row on a page with no source choice, which can only point the wearer at the Pebble app.
   * Left out, `notStandard` serves both.
   */
  notStandardNoSelect?: (pluginName: string) => string;
  /** The row for a last error of `PERMISSION_DENIED`. */
  permissionDenied?: string;
  /** The row for a last update that held nothing, drawn in the calmer info look. */
  empty?: string;
  /** The row saying where the plugin's data comes from, which shows whenever a plugin is picked. */
  source?: string;
  /**
   * The select's help line while the plugin choice is on offer, for a select the face gave no help line of its
   * own. It shows while the plugin is not picked, so it can say what picking it does.
   */
  help?: string;
  /**
   * The row for a kind with no source choice while the plugin list read at page open has nothing
   * serving it, which is also what a phone with every plugin disabled reports. It says how to enable them, or
   * for a kind the Pebble app has no plugin of its own for, how to get one. A kind with a source choice
   * shows it under the select too, in place of the line saying how to enable plugins, while the phone lists
   * other plugins. `{panel}` in it stands for the supported plugins panel's title, as `PANEL_TITLE_MARK`
   * describes.
   */
  noPlugin?: string;
  /**
   * The store plugin the face suggests for the kind, by its `storeSlug` in known-plugins.json, such as
   * `stocks-crypto`. A layout builder's warning for the kind ends by naming it, linked to its listing, and
   * the kind's row gets a button to the listing, as `pluginLink` describes. Left out, the warning names no
   * plugin and the row gets no button.
   */
  suggested?: string;
}

/** The mark in `pluginLink` that stands for the suggested plugin's name. */
export const PLUGIN_NAME_MARK = '{plugin}';

/** The label on the button to a kind's suggested plugin when the face gives none. */
export const PLUGIN_LINK_LABEL = 'Get ' + PLUGIN_NAME_MARK;

/**
 * A face's own wording for the plugin rows, which it passes startPebbleApp as `pluginTexts`.
 *
 * Each kind goes by its kind name, and each text it names takes the place of the
 * framework's own for that kind. `panel` holds the supported plugins panel's title and intro, or
 * `false` to leave the panel off the page. A text left out keeps the framework's wording, and an empty
 * one leaves its row off.
 */
export interface PluginTextOverrides {
  weather?: PluginSourceTexts;
  stocks?: PluginSourceTexts;
  calendar?: PluginSourceTexts;
  music?: PluginSourceTexts;
  phone?: PluginSourceTexts;
  crypto?: PluginSourceTexts;
  readings?: PluginSourceTexts;
  panel?: PluginPanelTexts | false;
  /**
   * The label on the button to a kind's suggested plugin, with `PLUGIN_NAME_MARK` standing for the plugin's
   * name, such as `Get Our {plugin} Plugin`. Left out, it is `PLUGIN_LINK_LABEL`.
   */
  pluginLink?: string;
}

/** What a feature's page hook hands pluginSourcePage. */
export interface PluginSourceInputs {
  /**
   * The messageKey of the select the plugin choice joins, such as `WEATHER_PROVIDER`. Left out for a
   * kind with no source choice, which gets its notes alone.
   */
  selectKey?: string;
  /** The category the feature subscribes to, such as `weather`. */
  category: string;
  /**
   * The kind as a face's `pluginSourceRows` mark and the plugin kinds store name it, which is its kind
   * name, such as `stocks`. Left out, the category, which is the same name for every other kind.
   */
  rowKind?: string;
  /** The item inside it, such as `location`. */
  item: string;
  /**
   * The installed plugins, as the subscription's `plugins()` reads them, or null when the phone's list
   * cannot be read. An unreadable list still offers the plugin, since the phone may route to one.
   */
  plugins: PluginSummary[] | null;
  /** The face's message keys, by name. */
  messageKeys: Record<string, number>;
  /** What the subscription saved, from its `state()`. */
  state: SourceState;
  /** The readings a plugin has to declare for the face to read it. */
  standard: StandardReadings;
  /** The feature's own wording for each warning row. */
  texts: PluginSourceTexts;
  /** A line to join on to whichever source line wins, the feature's or the face's, such as a note on coordinates. */
  sourceExtra?: string;
  /** The select's saved value. A saved plugin choice keeps its option while no plugin serves the item. */
  saved?: unknown;
  /**
   * Whether the page opens on the plugin, for a choice the wearer has never saved while a plugin on
   * the phone serves the item. The feature reads such a choice as the plugin too, so the page shows
   * the source the watch is getting, and its first save keeps it.
   */
  pluginByDefault?: boolean;
  /**
   * The messageKey of a row whose section only feeds the other sources, such as `LOCATION_USE_GPS`.
   * While a plugin choice is on offer, that section moves to sit straight after the select's own, so
   * the rows the select hides sit below it rather than above.
   */
  movesBelow?: string;
  /**
   * Whether the page gets the supported plugins panel at its foot, listing the plugins that serve
   * this item. It goes on whenever the face offers the plugin choice, with plugins listed or not.
   */
  panel?: boolean;
}

/** The section a row sits in, and the list holding that section, or undefined for a row in no section. */
function sectionOf(items: ClayConfigItem[], target: ClayConfigItem): { list: ClayConfigItem[]; section: ClayConfigItem } | undefined {
  for (const item of items) {
    if (item.type === 'section' && item.items && item.items.includes(target)) {
      return { list: items, section: item };
    }

    const found = item.items ? sectionOf(item.items, target) : undefined;

    if (found) {
      return found;
    }
  }

  return undefined;
}

/**
 * Moves the section holding the row with the given key to sit straight after the select's section.
 *
 * Picking the plugin hides the moved section's rows. Above the select that makes the page jump under
 * the wearer's finger, and below it the rows simply fold away under the choice that hid them. A
 * section is only moved when every row in it is a heading or a row marked for the select, since
 * moving one that holds anything else would carry an unrelated setting away from where the face put
 * it.
 */
function moveBelowSelect(page: ClayConfigItem[], select: ClayConfigItem, rowKey: string, selectKey: string): void {
  const row = allItems(page).find((item) => item.messageKey === rowKey);
  const moving = row ? sectionOf(page, row) : undefined;
  const target = sectionOf(page, select);

  if (!moving || !target || moving.section === target.section) {
    return;
  }

  const onlyMarked = (moving.section.items || []).every((item) => item.type === 'heading' || item.pluginSourceHides === selectKey);

  if (!onlyMarked) {
    return;
  }

  moving.list.splice(moving.list.indexOf(moving.section), 1);
  target.list.splice(target.list.indexOf(target.section) + 1, 0, moving.section);
}

/**
 * Whether a row leads into the select right above it, so it stays above the select when the select
 * moves up. That is a row marked as the select's lead line, or a text row with no mark.
 */
function leadsInto(item: ClayConfigItem, selectKey: string): boolean {
  return item.pluginSourceLead === selectKey || (item.type === 'text' && item.pluginSourceHides === undefined);
}

/**
 * Puts the select first in its section, so the control that shows and hides rows comes before them.
 *
 * The section's own heading and opening text stay on top, and so does the lead line right above the
 * select. Then comes the select, then the rows that already sat under it, then the rows from above it
 * that belong to it, then the section's other rows in their own order. The rows under it stay next to
 * it, such as a family core's key row with no mark, so a key row stays by the Data Source it is for.
 * The rows from above that belong to it are the ones it hides and the ones whose visibleWhen names
 * it. A select outside any section is left where it is, since moving it would move the page.
 */
function putSelectFirst(page: ClayConfigItem[], select: ClayConfigItem, selectKey: string): void {
  const holder = sectionOf(page, select);

  if (!holder || !holder.section.items) {
    return;
  }

  const rows = holder.section.items;
  const at = rows.indexOf(select);
  let top = 0;

  while (top < at && isLeading(rows[top])) {
    top++;
  }

  let leadStart = at;

  while (leadStart > top && leadsInto(rows[leadStart - 1], selectKey)) {
    leadStart--;
  }

  const below = rows.slice(at + 1);
  const above = rows.slice(top, leadStart);
  const belongs = (item: ClayConfigItem) => {
    return item.pluginSourceHides === selectKey || conditionsOf(item).some((rule) => ruleNames(rule, selectKey));
  };

  rows.splice(0, rows.length, ...rows.slice(0, top), ...rows.slice(leadStart, at), select, ...below, ...above.filter(belongs), ...above.filter((item) => !belongs(item)));
}

/**
 * Whether a row opens its section, so the select goes below it. That is a heading, or a text
 * row with no mark, since a marked text row belongs with the rows it hides along with.
 */
function isLeading(item: ClayConfigItem): boolean {
  return item.type === 'heading' || (item.type === 'text' && item.pluginSourceHides === undefined);
}

/**
 * The select the plugin choice joins, or undefined when the page has none.
 *
 * A select carrying the mark for the item wins. Without one, any row with the select's key and a
 * list of options is taken, since the feature reads the choice by that key whatever row saved it.
 */
function findSelect(page: ClayConfigItem[], inputs: PluginSourceInputs): ClayConfigItem | undefined {
  const rows = allItems(page);
  const marked = rows.find((item) => {
    return item.messageKey === inputs.selectKey && item.pluginSource?.category === inputs.category && item.pluginSource?.item === inputs.item;
  });

  return marked || rows.find((item) => item.messageKey === inputs.selectKey && Array.isArray(item.options));
}

/** Takes every mark naming the select off the page, so each marked row shows as it does on a face without plugin sources. */
function removeMarks(page: ClayConfigItem[], selectKey: string): void {
  allItems(page).forEach((item) => {
    if (item.pluginSourceHides === selectKey) {
      delete item.pluginSourceHides;
    }
  });
}

/**
 * Takes every mark naming a select that is not on the page, and settles every visibleWhen condition
 * naming it. A lead line marked for the select goes with it, since it would ask for a choice over
 * nothing, and so does a section the two leave holding only its heading.
 *
 * A select dropped with one option left saves that value, so each condition is settled against it,
 * and a row the face hid for that value stays hidden. With no value left, every condition comes off
 * and each row shows as it does on a face without plugin sources.
 */
function stripMarks(page: ClayConfigItem[], selectKey: string, onlyValue?: string | number | boolean): void {
  removeMarks(page, selectKey);
  dropRows(page, (item) => item.pluginSourceLead === selectKey);
  settleConditions(page, selectKey, onlyValue);
}

/**
 * Turns each mark naming the select into a visibleWhen on the select's other values, so the row
 * hides while a plugin is picked. A row with a visibleWhen of its own keeps it, and the new condition
 * joins it, since every condition in the list has to hold.
 *
 * Clay draws a section as a card and cannot hide one, so a section whose rows all hide would leave
 * an empty card, as the builder's Weather Location does. Such a section gets `hideWhenEmpty`, and
 * `dependentVisibility` hides the card while every row in it is hidden.
 */
function hideMarkedRows(page: ClayConfigItem[], select: ClayConfigItem, selectKey: string): void {
  const others = (select.options || []).map((option) => option.value).filter((value) => value !== PLUGIN_VALUE);

  allItems(page).forEach((item) => {
    if (item.type === 'section' && item.items && item.items.length && item.items.every((row) => row.pluginSourceHides === selectKey)) {
      item.hideWhenEmpty = true;
    }
  });

  allItems(page).forEach((item) => {
    if (item.pluginSourceHides !== selectKey) {
      return;
    }

    delete item.pluginSourceHides;
    item.visibleWhen = [...conditionsOf(item), { key: selectKey, in: others }];
  });
}

/**
 * The looks a note takes. A warning carries the badge, info is the calmer look for a plain fact, and
 * plain reads as a select's own description.
 */
type NoteTone = 'warning' | 'info' | 'plain';

/** A note drawn by the pluginNote component, always shown. */
function noteRow(text: string, tone: NoteTone = 'warning'): ClayConfigItem {
  return { type: 'pluginNote', tone, defaultValue: escapeHtml(text) };
}

/** A note shown only while a plugin is picked on the select. */
function pluginOnlyRow(text: string, selectKey: string, tone: NoteTone = 'warning'): ClayConfigItem {
  return { ...noteRow(text, tone), visibleWhen: { key: selectKey, in: [PLUGIN_VALUE] } };
}

/**
 * The warning rows the saved state calls for, each made by the given maker. The row for an empty
 * update takes the calmer info look, since an empty week reads the same as a missing permission from
 * here and may need nothing fixed.
 */
function warningRows(inputs: PluginSourceInputs, makeRow: (text: string, tone?: NoteTone) => ClayConfigItem): ClayConfigItem[] {
  const { state, texts } = inputs;
  const rows: ClayConfigItem[] = [];

  // the phone's update and its plugin list can write one uuid in different cases
  const wanted = uuidKey(state.pluginUuid);
  const answered = wanted && inputs.plugins
    ? inputs.plugins.find((plugin) => Boolean(plugin) && typeof plugin === 'object' && uuidKey(plugin.uuid) === wanted)
    : undefined;

  if (answered && texts.notStandard && !declaresStandard(answered, inputs.category, inputs.item, inputs.standard)) {
    rows.push(makeRow(texts.notStandard(shownName(answered))));
  }

  if (state.lastError === 'PERMISSION_DENIED' && texts.permissionDenied) {
    rows.push(makeRow(texts.permissionDenied));
  }

  if (state.lastEmpty && texts.empty) {
    rows.push(makeRow(texts.empty, 'info'));
  }

  return rows;
}

/**
 * Moves the select's own description into a plain note under it, shown whenever the plugin is not
 * picked and the select itself shows. Clay draws a description as part of its select, so it would stay
 * under the plugin choice too, describing providers the plugin has nothing to do with. A select with no
 * description of its own gets the kind's `help` there instead.
 */
function moveDescription(page: ClayConfigItem[], select: ClayConfigItem, selectKey: string, help: string | undefined): void {
  const words = typeof select.description === 'string' && select.description !== '' ? select.description : help;

  if (!words) {
    return;
  }

  const list = listHolding(page, (item) => item === select) as ClayConfigItem[];
  const row = { ...noteRow(words, 'plain'), visibleWhen: [...conditionsOf(select), { key: selectKey, notIn: [PLUGIN_VALUE] }] };

  delete select.description;
  list.splice(list.indexOf(select) + 1, 0, row);
}

/** Offers the plugin choice on a select the face has, with the rows that go with it. Steps 3 to 7 of pluginSourcePage. */
function placeChoice(page: ClayConfigItem[], select: ClayConfigItem, inputs: PluginSourceInputs, selectKey: string): void {
  // a list the phone will not give says nothing about what is installed, and the phone may still
  // route a subscription to a plugin, so the choice is offered as usual. only a list read as having
  // nothing to serve the item keeps a saved plugin as Not Offered
  const listed = inputs.plugins;
  const offersPlugin = listed === null || servesItem(listed, inputs.category, inputs.item);
  const options = select.options || [];

  // a phone that lists other plugins has them on, so a kind with a line of its own for no plugin says
  // that under the select rather than how to enable plugins
  const pluginsOn = listed !== null && listed.length > 0;
  const keptOff = listed !== null && !offersPlugin && inputs.saved === PLUGIN_VALUE;
  const keptText = pluginsOn && inputs.texts.noPlugin ? inputs.texts.noPlugin : PLUGINS_OFF_TEXT;

  if ((offersPlugin || keptOff) && !options.some((option) => option.value === PLUGIN_VALUE)) {
    select.options = [...options, { label: offersPlugin ? PLUGIN_LABEL : PLUGINS_OFF_LABEL, value: PLUGIN_VALUE }];
  }

  // the face's own conditions on a select dropped with one option are settled against the value the
  // feature goes on using, so the rows describe the provider the watch really gets. that is the saved
  // value when there is one, which the feature reads ahead of any default, and otherwise the one
  // option left, which every save from here carries
  if ((select.options || []).length < 2) {
    const left = (select.options || [])[0];
    const saved = inputs.saved;
    const used = (typeof saved === 'string' && saved !== '') || typeof saved === 'number' || typeof saved === 'boolean' ? saved : left?.value;

    dropRow(page, select);
    stripMarks(page, selectKey, used);

    if (used !== PLUGIN_VALUE) {
      forgetKindState(page, kindOf(inputs));
    }

    return;
  }

  // with no plugin on offer and none saved, the marked rows show as they do on a face without plugin
  // sources. the face's own conditions on the select stay, since the select is still there to read
  if (!offersPlugin && !keptOff) {
    removeMarks(page, selectKey);
    return;
  }

  // the page hook gets its own copy of the page, so the face's default stays as it was for the
  // defaults and the settings restore
  if (inputs.pluginByDefault && offersPlugin) {
    select.defaultValue = PLUGIN_VALUE;
  }

  putSelectFirst(page, select, selectKey);

  if (inputs.movesBelow) {
    moveBelowSelect(page, select, inputs.movesBelow, selectKey);
  }

  hideMarkedRows(page, select, selectKey);

  // the note on where the data comes from sits under the select, since the section the hidden rows
  // were in is hidden with them
  const list = listHolding(page, (item) => item === select) as ClayConfigItem[];
  const note = inputs.texts.source ? [pluginOnlyRow(inputs.texts.source, selectKey, 'info')] : [];
  const whilePicked = (text: string, tone?: NoteTone) => pluginOnlyRow(text, selectKey, tone);
  const rows = [...note, ...(keptOff ? [whilePicked(keptText)] : warningRows(inputs, whilePicked))];

  list.splice(list.indexOf(select) + 1, 0, ...rows);

  // last, so the select's own words sit straight under it, ahead of the notes it never shows beside
  moveDescription(page, select, selectKey, inputs.texts.help);
}

/**
 * Adds the feature's kind to the supported plugins panel when the feature asks for the panel and the
 * face has not turned it off with `panel: false` in its `pluginTexts`.
 */
function addPanel(page: ClayConfigItem[], inputs: PluginSourceInputs): void {
  const wording = pluginTexts().panel;

  if (inputs.panel && wording !== false) {
    addPluginsPanel(page, inputs.category, inputs.item, inputs.plugins, wording);
  }
}

/** Whether the supported plugins panel is on the page and opens on its line saying how to enable plugins. */
function panelSaysPluginsOff(page: ClayConfigItem[]): boolean {
  const panel = findRow(page, (row) => row.type === PANEL_TYPE);

  return Boolean(panel && panel.row.panel && panel.row.panel.off);
}

/**
 * Adds the notes for a kind with no source choice, each always shown, and the supported plugins
 * panel when the feature asks for it.
 *
 * The note saying where the data comes from leads, when the kind has one and something on the phone
 * serves it. With nothing serving the kind, the watch shows nothing, so that note is left out and the
 * one note says how to enable plugins. The list is read at page open rather than taken from the saved
 * error, so the note is right on a page opened before the feature has run, and after plugins were
 * turned off since the last subscription. A panel that opens on its own line saying the same takes the
 * place of that note, so the wearer reads the instruction once. That relies on the panel being on the
 * page already, which a kind asking for it makes sure of by passing `panel: true`. When the face turns
 * that panel off, the line saying how to turn plugins on takes the place of the kind's own note. A kind
 * that never asks for the panel, such as the complication readings, keeps its own note, since that
 * note already names the plugin to enable. A list the phone will not give says nothing about what is installed, so it gets the warnings the
 * saved state calls for, as a list serving the kind does, with the not standard wording that points
 * at the Pebble app alone.
 *
 * The notes go straight after the row the face marks for the kind, or else at the foot of the page,
 * in the card holding the supported plugins panel and above it.
 */
function placeNotes(page: ClayConfigItem[], inputs: PluginSourceInputs): void {
  const { texts } = inputs;
  const listed = inputs.plugins;
  const missing = listed !== null && !servesItem(listed, inputs.category, inputs.item);

  addPanel(page, inputs);

  // with plugins off and the face's panel turned off, the note says how to turn them on, as a kept plugin
  // choice does, since the kind's own line points at the panel or only says to install a plugin
  const pluginsOff = Boolean(inputs.panel) && Array.isArray(listed) && listed.length === 0 && !findRow(page, (row) => row.type === PANEL_TYPE);
  const noPluginText = pluginsOff ? PLUGINS_OFF_TEXT : texts.noPlugin;
  const source = texts.source && !missing ? [noteRow(texts.source, 'info')] : [];
  const noPlugin = noPluginText && !panelSaysPluginsOff(page) ? [noteRow(noPluginText)] : [];
  const noSelect = { ...inputs, texts: { ...texts, notStandard: texts.notStandardNoSelect || texts.notStandard } };
  const notes = [...source, ...(missing ? noPlugin : warningRows(noSelect, noteRow))];

  if (!notes.length) {
    return;
  }

  const anchor = findRow(page, (row) => row.pluginSourceRows === (inputs.rowKind || inputs.category));
  const panel = findRow(page, (row) => row.type === PANEL_TYPE);

  if (anchor) {
    anchor.list.splice(anchor.list.indexOf(anchor.row) + 1, 0, ...notes);
  } else if (panel) {
    panel.list.splice(panel.list.indexOf(panel.row), 0, ...notes);
  } else {
    page.splice(footIndex(page), 0, { type: 'section', items: notes });
  }
}

/**
 * Puts a button to the kind's suggested plugin on a row, the select for a kind with a source choice and the row
 * the face marks for the kind otherwise. A row that already carries a link keeps its own, and so does a marked row
 * with no words, such as a mark left only for the notes. A plugin already linked on the page is not linked a
 * second time, so two kinds that suggest the same plugin get one button between them.
 */
function linkSuggested(page: ClayConfigItem[], row: ClayConfigItem | undefined, suggested: SuggestedPlugin | null): void {
  if (!row || !suggested || row.link || (row.type === 'text' && !String(row.defaultValue || '').trim())) {
    return;
  }

  if (allItems(page).some((item) => item.link && item.link.url === suggested.listing)) {
    return;
  }

  const label = (pluginTexts().pluginLink || PLUGIN_LINK_LABEL).split(PLUGIN_NAME_MARK).join(suggested.name);

  row.link = { label, url: suggested.listing };
}

/**
 * Adds a feature's plugin choice to the settings page, with the rows that go with it.
 *
 * 1. It adds the feature's select below the leading rows of the section holding its anchor row, when
 *    the feature brings one and the page has none.
 * 2. It drops the select when the face declares no message key for it, and logs why. Clay would
 *    otherwise put a setting the watch cannot map into the save.
 * 3. It adds the Preferred Source option when a plugin on the phone serves the item, and opens the
 *    select on it when the feature says the choice was never saved. When none does
 *    and the plugin is the saved choice, the option stays as Preferred Source (Not Offered), so a save
 *    keeps the choice and the plugin answers again once the wearer enables it.
 *    A plugin list the phone will not give offers the option as usual.
 * 4. It drops a select left with one option, which is no choice at all.
 * 5. With no select left on the page, it takes the select's marks off every row, drops the lead line
 *    marked for it, and settles the visibleWhen conditions naming it against the value the feature
 *    uses, the saved one or else the one option it had left. A section that dropping the select or
 *    its lead line leaves with only headings goes too. With the select there but no plugin on offer,
 *    it takes the marks off and leaves the conditions.
 * 6. Otherwise it puts the select first in its section, after the heading and its lead line, with
 *    the rows it hides under it and the section's other rows after those. It moves the section the
 *    feature names to sit after the select's own, when that section holds only rows for the other
 *    sources. It hides each marked row while a plugin is picked, and a section whose rows all hide
 *    goes with them.
 * 7. It then puts the feature's note on where the data comes from under the select, and the warning
 *    rows the saved state calls for after it. A plugin choice kept with no plugins listed gets the one row
 *    saying how to enable them in place of the warnings, or the kind's `noPlugin` row while the phone
 *    lists other plugins.
 *
 * Once the select has passed step 2, a feature that asks for it also gets the supported plugins
 * panel at the foot of the page, whatever steps 3 to 7 made of the select.
 *
 * Before any of that, every kind records where its plugins stand in the plugin kinds store at the top
 * of the page, as `PLUGIN_KINDS_CLASS` describes, so a face's own components can read it. A kind left
 * with no select while the face is on a source of its own comes back out of the store, since the
 * face reads no plugin for it. So a kind the store names with no select on the page is one that reads
 * the plugin whatever the page shows.
 *
 * A kind with no source choice passes no select key, and none of the steps above apply. It gets its
 * notes alone, always shown: where its data comes from, then the one saying how to enable plugins while
 * nothing on the phone serves the kind, or else the warnings the saved state calls for. A panel
 * opening on its own line saying how to enable plugins stands in for that note. They go straight after the row
 * the face marks with `pluginSourceRows` for the kind, or at the foot of the page just above the panel.
 *
 * A kind the face suggests a store plugin for gets a button to its listing on the select, or on the row the face
 * marks for the kind, as `linkSuggested` describes. The button goes with the select when the select is dropped.
 *
 * @param page The settings page so far, the page hook's own copy. It is changed in place.
 * Every row and the panel take the face's own wording from `pluginTexts` in `ts/pkjs/plugin-texts.ts`,
 * which faceStart keeps from what the face passed startPebbleApp, laid over the feature's.
 *
 * @param page The settings page so far, the page hook's own copy. It is changed in place.
 * @param given The select, the plugin list, the saved state and value, and the feature's wording.
 * @return The page, changed.
 */
export function pluginSourcePage(page: ClayConfigItem[], given: PluginSourceInputs): ClayConfigItem[] {
  // the face's own wording for the kind lies over the feature's here, once, so every row below reads
  // one set and no page hook has to hand the face's wording on
  const inputs = withOverrides(given);
  const { selectKey } = inputs;
  const suggested = suggestedPlugin(inputs.texts.suggested);

  recordKindState(page, kindOf(inputs), pluginKindState(inputs.plugins, inputs.category, inputs.item), suggested);

  if (selectKey === undefined) {
    placeNotes(page, inputs);
    linkSuggested(page, findRow(page, (row) => row.pluginSourceRows === kindOf(inputs))?.row, suggested);
    return page;
  }

  let select = findSelect(page, inputs);

  if (select && inputs.messageKeys[selectKey] === undefined) {
    console.warn(`plugin sources: the face declares no ${selectKey} message key, so its select is left off the settings page. Add ${selectKey} to the face's messageKeys`);
    dropRow(page, select);
    select = undefined;
  }

  // a select that is gone takes its conditions with it, since a condition on a missing control
  // hides its row for good
  if (!select) {
    stripMarks(page, selectKey);

    if (inputs.saved !== PLUGIN_VALUE) {
      forgetKindState(page, kindOf(inputs));
    }

    return page;
  }

  placeChoice(page, select, inputs, selectKey);

  // a select left with one option is dropped, and its button with it
  if (allItems(page).includes(select)) {
    linkSuggested(page, select, suggested);
  }

  // the panel goes on whenever the face offers the choice, with plugins listed or not, since no plugins
  // is when the wearer most needs to hear what to turn on and where to get it
  addPanel(page, inputs);

  return page;
}

export default { pluginKindState, pluginSourcePage, suggestedPlugin, PLUGIN_KINDS_CLASS, PLUGIN_KINDS_TYPE, PLUGIN_LABEL, PLUGINS_OFF_LABEL, PLUGINS_OFF_TEXT, PLUGIN_VALUE };
