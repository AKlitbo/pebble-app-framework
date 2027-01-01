/**
 * The check a face's spec calls to make sure every row of its folded page has an owner.
 *
 * The settings page draws the row types it knows, the face draws or keeps the types it names as its own, and
 * a hidden store is written by the face's model. A row in none of those is never drawn and never written, so
 * the wearer cannot change it and a backup has no group to carry it in. This walks the page as the watch
 * would show it and lists every such row.
 */

import type { ClayConfigItem } from '../../../../ts/clay/types';
import { hasCapabilities, KEPT_BY_SHELL, ROW_TYPES } from '../rows/page';

/** What the face says it owns on the page. */
export interface PageOwners {
  /** The row types the face draws or keeps itself, such as its builders. */
  keptTypes: string[];
  /** Every key the face's model writes, its hidden stores included. */
  keys: string[];
}

/** The framework's own rows, which its features fill and read, so a face owes them nothing. */
const FRAMEWORK_ROWS = KEPT_BY_SHELL.filter((type) => type !== 'hiddenStore');

/**
 * Lists every row of a folded page that nobody draws or writes. The page draws rows only inside a section, as
 * `readPage` reads it, so a row out at the top needs an owner however it is drawn elsewhere. The page's own
 * Save button is passed over, and so are a heading or a line of text at the top with no key, such as the
 * page's title and intro, since neither holds a setting.
 *
 * @param page The page items, as the phone folds them for this watch.
 * @param platform The watch, since a row the watch's capabilities leave off is not on its page.
 * @param owners The row types and keys the face owns.
 * @return One line for each row with no owner, empty when every row has one.
 */
export function checkPageKeys(page: ClayConfigItem[], platform: string, owners: PageOwners): string[] {
  const owned = (item: ClayConfigItem) => FRAMEWORK_ROWS.includes(item.type) || owners.keptTypes.includes(item.type) || Boolean(item.messageKey && owners.keys.includes(item.messageKey));
  const problem = (item: ClayConfigItem) => `${item.type} ${item.messageKey || '(no key)'}: not drawn, not kept, and not a key the face writes`;
  const inSection = (items: ClayConfigItem[]): string[] =>
    items.flatMap((item) => {
      if (!hasCapabilities(item, platform)) {
        return [];
      }

      if (item.items) {
        return inSection(item.items);
      }

      return ROW_TYPES.includes(item.type) || owned(item) ? [] : [problem(item)];
    });

  return page.flatMap((item) => {
    if (!hasCapabilities(item, platform) || item.type === 'submit' || (!item.messageKey && (item.type === 'heading' || item.type === 'text'))) {
      return [];
    }

    if (item.type === 'section') {
      return inSection(item.items || []);
    }

    return owned(item) ? [] : [problem(item)];
  });
}
