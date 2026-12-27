/**
 * Whether the watch shows a kind, as the phone keeps it between restarts of its code.
 *
 * A kind only a plugin fills subscribes only while the watch shows it, which the watch says with its
 * ask: 1 while a face shows the kind, and 0 once it stops. The phone keeps the last answer, so a
 * restart of the phone code subscribes again unless the watch last said it shows no such panel. The
 * plugin only kinds on the reading driver and the stocks on a plugin only face both follow it.
 */

/**
 * Where the phone keeps whether the watch shows a kind, so the phone code subscribes on a restart
 * only for a watch that does.
 *
 * @param category The kind's category, such as `phone`.
 * @param item The item inside it, such as `phone_state`.
 * @return The localStorage key.
 */
export function wantedKey(category: string, item: string): string {
  return `pf-wanted-${category}/${item}`;
}

/**
 * Whether the watch shows the kind, false only when it last said it does not.
 *
 * @param key The kind's key, from `wantedKey`.
 * @return False only for a watch that last said it shows no such panel. Never said, or storage
 *   failing, reads as shown.
 */
export function readWanted(key: string): boolean {
  try {
    return localStorage.getItem(key) !== '0';
  } catch {
    return true;
  }
}

/**
 * Keeps what the watch last said. A phone that refuses the write keeps it for this session only.
 *
 * @param key The kind's key, from `wantedKey`.
 * @param wanted Whether the watch shows the kind.
 */
export function saveWanted(key: string, wanted: boolean): void {
  try {
    localStorage.setItem(key, wanted ? '1' : '0');
  } catch {
    // the session still follows it, and the next ask from the watch says it again
  }
}

/**
 * What the watch's ask says, or null for a message that holds none.
 *
 * @param ask The ask's value off the message, as the payload holds it.
 * @return True for an ask to show the kind, false for a release, null for no ask at all.
 */
export function askWants(ask: unknown): boolean | null {
  if (ask === undefined || ask === null) {
    return null;
  }

  return Number(ask) !== 0;
}

/**
 * Which slots the watch shows, for a kind it asks for by slot rather than as a whole.
 * @param key The kind's key, from `wantedKey`.
 * @return The mask or the whole ask the watch last sent, as `saveWantedMask` kept it, or null when it
 *   never sent one or storage fails.
 */
export function readWantedMask(key: string): number | null {
  try {
    const kept = localStorage.getItem(key);
    const mask = kept === null ? NaN : Number(kept);

    return Number.isInteger(mask) && mask >= 0 ? mask : null;
  } catch {
    return null;
  }
}

/**
 * Keeps the mask the watch last sent, or the whole ask for a kind that packs more beside the mask,
 * such as the readings' icon size. A phone that refuses the write keeps it for this session only.
 * @param key The kind's key, from `wantedKey`.
 * @param mask The slots the watch shows, bit 0 for the first, or the whole ask.
 */
export function saveWantedMask(key: string, mask: number): void {
  try {
    localStorage.setItem(key, String(mask));
  } catch {
    // the session still follows it, and the next ask from the watch says it again
  }
}

export default { wantedKey, readWanted, saveWanted, askWants, readWantedMask, saveWantedMask };
