/** The bottom bar's tabs, as a face hands them over. */

/** The line drawings the bar has for its tabs. */
export type TabIcon = 'build' | 'plugins' | 'look' | 'settings';

/** One tab on the bottom bar. */
export interface Tab {
  /** The page the tab opens, or null for home. */
  page: string | null;
  label: string;
  icon: TabIcon;
  /** A count drawn on the tab, and what it counts for a screen reader, such as "2 complications to place". */
  badge?: { count: number; words: string };
}
