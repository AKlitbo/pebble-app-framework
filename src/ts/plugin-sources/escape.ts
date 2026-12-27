/**
 * Getting words the plugin sources put on the settings page ready to go there, and telling plugins
 * apart by uuid.
 *
 * Clay writes every row of the page into a script block of the settings page as it stands, so a
 * plugin named with a closing script tag would end that block and run whatever its name holds next.
 * Clay puts the rows in with a plain string replace, which reads a `$` followed by `'`, `` ` ``, `&`,
 * or another `$` as a replacement pattern, so a name holding one would break the page script and the
 * settings would never open. Every word a row carries goes through `escapeHtml` first. The plugin
 * source components turn the six escapes back and show the words as text, so they read as written
 * and never become markup.
 */

import { escapeHtml } from '../clay/escape-html';
import type { PluginSummary } from './types';

export { escapeHtml };

/** The longest plugin name the page shows, with an ellipsis standing in for the rest. */
export const NAME_LIMIT = 40;

/**
 * A plugin's uuid in lowercase, so the same uuid written in another case still matches.
 *
 * @param uuid The uuid as the phone gave it, which may be anything.
 * @return The uuid in lowercase, or null when it is not text.
 */
export function uuidKey(uuid: unknown): string | null {
  return typeof uuid === 'string' ? uuid.toLowerCase() : null;
}

/**
 * A plugin's name cut to a length that fits a row, or its uuid when it has none.
 *
 * @param plugin The plugin as the phone lists it.
 * @return The name to show, still to be escaped.
 */
export function shownName(plugin: PluginSummary): string {
  const raw = typeof plugin.name === 'string' && plugin.name ? plugin.name : String(plugin.uuid);
  // counted in whole characters, so an emoji at the cut is never split into half a character
  const characters = Array.from(raw);

  return characters.length > NAME_LIMIT ? characters.slice(0, NAME_LIMIT - 1).join('') + '…' : raw;
}

export default { escapeHtml, shownName, uuidKey, NAME_LIMIT };

/**
 * Writes a value as JSON with `<`, `>`, `&`, and the dollar sign as JSON escapes, for text that goes
 * into the settings page. Clay pastes the page into a script block with a plain string replace, so a
 * `</script>` a plugin sent would end the block and a dollar sign could read as a replace pattern.
 * The line and paragraph separators go as escapes too, since an Android web view before Chrome 66
 * reads either one raw in a script as the end of a line, which breaks the page. JSON.parse turns the
 * escapes back.
 *
 * @param value The value.
 * @return The escaped JSON.
 */
export function pageJson(value: unknown): string {
  return JSON.stringify(value).replace(/[<>&$\u2028\u2029]/g, (char) => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
}

