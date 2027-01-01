/**
 * Keeps a settings page's own keys with the page's settings, and off the watch.
 *
 * A settings page has no localStorage it can keep, so what it holds for itself, such as a builder's saved
 * library or whether its watch stays in view, lives in hidden stores the phone saves with the rest of the
 * page's settings. The watch has no use for them, and each one spends room in its inbox on every save, so
 * the save takes them out of what it sends.
 */
import type { Feature } from './feature';

/**
 * The feature a face lists in startPebbleApp, which takes the page's own keys out of every save and restore.
 * A name the face never declared as a message key is passed over.
 *
 * @param names The message keys the page keeps for itself.
 * @return The feature.
 */
export function phoneOnlyKeys(names: readonly string[]): Feature {
  return (context) => ({
    settingsOut: (dict) => {
      names.forEach((name) => {
        const key = context.messageKeys[name];

        if (key !== undefined) {
          delete dict[key];
        }
      });
    },
  });
}
