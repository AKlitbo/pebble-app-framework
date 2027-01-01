/**
 * The bar along the foot of the screen: home and the pages that open over it, in the face's order. The tab
 * showing wears an accent edge along its top. A tab can carry a count, such as the complications waiting to be
 * placed.
 */

import type { Tab, TabIcon } from './tab-bar.ts';
import './tab-bar.scss';

interface Props {
  tabs: Tab[];
  /** The page showing, or null for home. */
  current: string | null;
  /** Opens a page, or goes back home for null. */
  onGo: (page: string | null) => void;
}

/**
 * The bar along the foot.
 *
 * @param props The tabs, the page showing, and what a tap on a tab does.
 * @return The bar.
 */
export function TabBar({ tabs, current, onGo }: Props) {
  return (
    <nav class="tab-bar" data-part="tab-bar" aria-label="Pages">
      <div class="tab-bar-tabs" data-part="tab-strip" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((tab, index) => {
          const badge = tab.badge && tab.badge.count > 0 ? tab.badge : null;

          return (
            <button key={tab.label} type="button" class="tab-bar-tab" data-part="tab" aria-current={current === tab.page ? 'page' : undefined} onClick={() => onGo(tab.page)}>
              <span class="tab-bar-number" data-part="tab-number" aria-hidden="true">
                {index + 1}
              </span>
              <Icon icon={tab.icon} />
              <span class="tab-bar-label">{tab.label}</span>
              {badge && (
                <>
                  <span class="tab-bar-badge" data-part="tab-badge" aria-hidden="true">
                    {badge.count}
                  </span>
                  <span class="tab-bar-hidden">{', ' + badge.words}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** A tab's line drawing, 20 px square in the tab's ink. */
function Icon({ icon }: { icon: TabIcon }) {
  return (
    <svg class="tab-bar-icon" data-part="tab-icon" viewBox="0 0 24 24" aria-hidden="true">
      {icon === 'build' && (
        <>
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="8" />
          <rect x="3" y="13" width="8" height="8" />
          <rect x="13" y="13" width="8" height="8" />
        </>
      )}
      {icon === 'plugins' && <path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0V8zM12 18v4" />}
      {icon === 'look' && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M12 12l6.4-6.4" />
        </>
      )}
      {icon === 'settings' && (
        <>
          <path d="M4 6h16M4 12h16M4 18h16" />
          <rect class="tab-bar-icon-knob" x="7" y="4" width="4" height="4" />
          <rect class="tab-bar-icon-knob" x="13" y="10" width="4" height="4" />
          <rect class="tab-bar-icon-knob" x="8" y="16" width="4" height="4" />
        </>
      )}
    </svg>
  );
}
