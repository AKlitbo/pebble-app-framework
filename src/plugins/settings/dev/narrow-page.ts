/**
 * The dev page's settings page narrowed to the providers the face's appinfo lists, the way the phone narrows
 * it. build-dev.ts hands the lists over as `face:providers`, as the phone build writes them into the bundle.
 */

import { faceProvidersFor } from '../../../ts/face-providers/narrow';
import type { WrittenProviders } from '../../../ts/face-providers/narrow';
import type { ClayConfigItem } from '../../../ts/clay/types';

/** The page the dev page opens on, and the fold it runs each time the page opens. */
export interface NarrowedPage {
  page: ClayConfigItem[];
  fold?: (page: ClayConfigItem[]) => ClayConfigItem[];
}

/**
 * The face's page and the made up phone's fold with the phone's two passes round them. The phone narrows the
 * face's page as it starts, so the defaults and a restore read the narrowed page. Each time the page opens the
 * features fold it, and a last pass drops a picker left with one choice. With no fold, as on the dev page's
 * `?site`, only the first pass runs, since the site's stand in phone adds the plugin choice that keeps such a
 * picker. A face that lists no providers keeps its page as it wrote it, as on the phone.
 *
 * @param config The face's own page. It is never changed.
 * @param written The face's lists, as the phone build writes them.
 * @param fold The made up phone's fold, or undefined for none.
 * @return The page to open on and the fold to run.
 */
export function narrowedPage(config: ClayConfigItem[], written: WrittenProviders, fold?: (page: ClayConfigItem[]) => ClayConfigItem[]): NarrowedPage {
  if (Object.keys(written).length === 0) {
    return { page: config, fold };
  }

  const providers = faceProvidersFor(written);

  return { page: providers.narrow(config), fold: fold && ((page) => providers.page(fold(page))) };
}
