/**
 * Reads and writes the media array in a face's pebble.appinfo.json, leaving the rest of the file as
 * it was. The icons plugin and the frame plugin both rewrite their own entries in it.
 */
import type { MediaEntry } from '../manifest/build-manifests.ts';

/**
 * The media array out of a face's config. It sits under pebble.resources in a generated
 * package.json and under top-level resources in the pebble.appinfo.json the manifests come from,
 * so either is read.
 *
 * @param raw The config file's text.
 * @return The media array, or whatever sits there when it is not one.
 */
export function mediaOf(raw: string): unknown {
  const parsed = JSON.parse(raw);
  const resources = (parsed.pebble && parsed.pebble.resources) || parsed.resources;

  return resources && resources.media;
}

// serialize one media entry. bitmaps ride on a single line for a scannable list
// fonts keep their multi-line block so their extra fields (like characterRegex) stay put.
// every field a bitmap has goes on its line, so a background's memoryFormat or
// targetPlatforms survives. type, name, and file lead so a plain entry reads the same as always
function formatEntry(entry: MediaEntry, indent: string): string {
  if (entry.type === 'bitmap') {
    const lead = ['type', 'name', 'file'].filter((key) => key in entry);
    const keys = [...lead, ...Object.keys(entry).filter((key) => lead.indexOf(key) === -1)];
    const fields = keys.map((key) => `${JSON.stringify(key)}: ${JSON.stringify((entry as Record<string, unknown>)[key])}`);

    return `${indent}{ ${fields.join(', ')} }`;
  }

  return JSON.stringify(entry, null, 2)
    .split('\n')
    .map((line) => indent + line)
    .join('\n');
}

/**
 * Splices the rebuilt media array back into the raw appinfo text and leaves every
 * other byte of the file untouched. Bracket matching steps over array-valued fields
 * inside an entry (like a font's targetPlatforms) and quoted brackets in strings.
 *
 * @param raw The face's pebble.appinfo.json text, unparsed.
 * @param newMedia The media array to splice in, in place of the existing one.
 * @return The same text with its media array replaced.
 */
export function replaceMediaArray(raw: string, newMedia: MediaEntry[]): string {
  // the key followed by its array, since "media" can also sit earlier in the file as a string value
  const key = /"media"\s*:\s*\[/.exec(raw);

  if (!key) {
    throw new Error('no "media" array in pebble.appinfo.json');
  }

  const keyAt = key.index;
  const open = keyAt + key[0].length - 1;
  let depth = 0, close = -1, inString = false, escaped = false;

  for (let i = open; i < raw.length; i++) {
    const char = raw[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === '[') {
      depth++;
    } else if (char === ']') {
      depth--;

      if (depth === 0) {
        close = i;
        break;
      }
    }
  }

  if (close === -1) {
    throw new Error('unterminated "media" array in pebble.appinfo.json');
  }

  const lineStart = raw.lastIndexOf('\n', keyAt) + 1;
  // the pattern matches an empty run too so the fallback only keeps the types honest
  const mediaIndent = (raw.slice(lineStart, keyAt).match(/^\s*/) || [''])[0];
  const entryIndent = mediaIndent + '  ';

  const body = newMedia.map((entry) => formatEntry(entry, entryIndent)).join(',\n');

  return raw.slice(0, open + 1) + '\n' + body + '\n' + mediaIndent + raw.slice(close);
}
