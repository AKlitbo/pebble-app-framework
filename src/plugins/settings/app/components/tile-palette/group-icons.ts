/**
 * The drawings for the palette's kind chips that most faces share, so a face's Weather chip looks like every
 * other face's. Each is drawn on blocks, the way a watch draws its own, in the colour its kind wears while the
 * chip is not picked, with the emoji a chip falls back on.
 */

/** One chip's drawing: the markup inside an `<svg viewBox="0 0 24 24">`, its colour, and its emoji. */
export interface GroupIcon {
  icon: string;
  iconColor: string;
  iconSvg: string;
}

/**
 * One group chip on a face's palette: its name, which the palette tells its chips apart by, and its
 * emoji. `iconSvg` is the markup inside an `<svg viewBox="0 0 24 24">`, drawn in `currentColor`, and the
 * chip falls back on the emoji when it is missing or does not parse. `iconColor` is the drawing's colour
 * while the chip is not picked. The markup comes from the face's source, never from saved settings.
 */
export interface PaletteGroup {
  name: string;
  icon: string;
  iconSvg?: string;
  iconColor?: string;
}

/** The kinds the drawings are for. */
export type GroupIconName = 'Complications' | 'Plugins' | 'Clock' | 'Date' | 'Weather' | 'Sky' | 'Health' | 'Status' | 'All';

/**
 * The shared drawings by kind. A stroke or fill of `var(--pf-icon-cut)` takes the chip's own background, so
 * the Weather and Health drawings cut a shape out of themselves.
 */
export const GROUP_ICONS: Readonly<Record<GroupIconName, GroupIcon>> = {
  // a star in the gold the Pebble app's complications wear
  Complications: {
    icon: '★',
    iconColor: '#ffaa00',
    iconSvg: '<path fill="currentColor" d="M10 2h4v6h8v4h-4v4h2v6h-5v-6h-6v6H4v-6h2v-4H2V8h8z"/>',
  },
  // a plug
  Plugins: {
    icon: '🔌',
    iconColor: '#7fd4ff',
    iconSvg: '<path fill="currentColor" d="M7 2h2.6v5H7zM14.4 2H17v5h-2.4z"/><path fill="currentColor" d="M4 7.6h16v4.2c0 3.6-2.6 6.2-6 6.6V22h-4v-3.6c-3.4-.4-6-3-6-6.6z"/>',
  },
  Clock: {
    icon: '⏰',
    iconColor: '#4cb4db',
    iconSvg: '<path fill="currentColor" fill-rule="evenodd" d="M2 2h20v20H2zM5 5v14h14V5z"/><path fill="currentColor" d="M10.6 7h2.8v4h3.6v2.8h-6.4z"/>',
  },
  Date: {
    icon: '📅',
    iconColor: '#6cb2ea',
    iconSvg: '<path fill="currentColor" d="M6 1h3v3h6V1h3v3h4v6H2V4h4z"/><path fill="currentColor" fill-rule="evenodd" d="M2 11.4h20V22H2zM4.8 14v5.4h14.4V14z"/><path fill="currentColor" d="M13.6 15.2h3.6v3h-3.6z"/>',
  },
  Weather: {
    icon: '🌤',
    iconColor: '#97ecc0',
    iconSvg:
      '<path fill="currentColor" opacity=".65" d="M13 2h5v1.6h2V8.6h-2v1.6h-5V8.6h-2V3.6h2z"/><path fill="currentColor" stroke="var(--pf-icon-cut)" stroke-width="1.6" d="M7 8.2h6.6v2h2v2.2H20v2.2h2.4V20H20v2.2H4V20H1.6v-5.4H4v-2.2h1.2v-2.2H7z"/>',
  },
  Sky: {
    icon: '🌗',
    iconColor: '#ffeeab',
    iconSvg: '<path fill="currentColor" d="M14.5 2.2A10 10 0 1 0 21.8 14.6A8.4 8.4 0 0 1 14.5 2.2z"/><path fill="currentColor" d="M18 3h2.2v2.2H18zM20.5 8.2H22v1.5h-1.5z"/>',
  },
  Health: {
    icon: '❤️',
    iconColor: '#ef7b85',
    iconSvg:
      '<path fill="currentColor" d="M4 3h5v2.2h6V3h5v2.2h2.2V12H20v2.4h-2.4v2.4h-2.4v2.4H13V21.6h-2v-2.4H8.8v-2.4H6.4v-2.4H4V12H1.8V5.2H4z"/><path fill="none" stroke="var(--pf-icon-cut)" stroke-width="2" d="M1.6 10.6h5.8l1.8-3.2 2.8 6.4 1.8-3.2h8.6"/>',
  },
  Status: {
    icon: '🔋',
    iconColor: '#8ee391',
    iconSvg: '<path fill="currentColor" fill-rule="evenodd" d="M1 6h19v12H1zM3.6 8.6v6.8h13.8V8.6z"/><path fill="currentColor" d="M21.2 9.6H23v4.8h-1.8zM5 10h2.8v4H5zM8.9 10h2.8v4H8.9zM12.8 10h1.4v4h-1.4z"/>',
  },
  // a layout with every size of panel in it
  All: {
    icon: '▦',
    iconColor: '#c3c9d3',
    iconSvg: '<path fill="currentColor" d="M2 2h9.2v9.2H2zM12.8 2H22v3.8h-9.2zM12.8 7.4H22v3.8h-9.2zM2 12.8h20v3.8H2zM2 18.2h9.2V22H2zM12.8 18.2H22V22h-9.2z"/>',
  },
};
