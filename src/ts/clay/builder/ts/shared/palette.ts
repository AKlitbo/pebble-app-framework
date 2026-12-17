/**
 * A builder's palette: a tab per panel size, a row of group tabs under it, the draggable panel
 * tiles, and a status line under them saying which group is showing.
 *
 * The group row keeps each list short, so a panel is never a long drag away from the face above
 * it. A tab opens on its first group rather than on everything for the same reason.
 *
 * The face hands in its groups, its sizes, and its panels, so nothing here knows what a group or a
 * size means on any one face. The classes all start with `pf-palette`, and `css/palette.css` lays
 * them out.
 *
 * This is a Clay builder piece. esbuild bundles it into a component's initialize, which runs in
 * the config webview, so it sticks to browser APIs.
 */

/** What the palette reads off a panel. A face's own panel type can carry more. */
export interface PaletteModule {
  value: number;
  label: string;
  /** What the tile shows when the panel has no screenshot at its size. */
  icon: string;
  /** The tile's fill behind the icon. */
  color: string;
  /** The size keys the panel comes in, such as "1x2". */
  sizes: string[];
  /** The name of its group. A panel with none, or one the face lists no group for, shows under Other. */
  group?: string;
}

/**
 * One group tab: its name, which the status line shows too, and its icon. The palette tells its tabs
 * apart by name, and `All` and `Other` are its own tabs, so a face's group never takes either name.
 */
export interface PaletteGroup {
  name: string;
  /** The emoji the tab shows, and what it falls back on when `iconSvg` is missing or does not parse. */
  icon: string;
  /**
   * The markup that goes inside an `<svg viewBox="0 0 24 24">`, drawn in `currentColor`. A stroke or
   * fill of `var(--pf-icon-cut)` takes the tab's own background, so an icon can cut a shape out of
   * itself. It comes from the face's source, never from saved settings.
   */
  iconSvg?: string;
  /** The SVG icon's colour while its tab is not picked. A picked tab draws it in its own text colour. */
  iconColor?: string;
}

/** The group a panel lands in when the face lists no group for it. */
export const OTHER_GROUP: PaletteGroup = { name: 'Other', icon: '·' };

// the group tab that shows every panel in the size
const ALL = 'All';
const ALL_ICON = '▦';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Turns a group's icon markup into an SVG element, or null when it does not parse.
 *
 * DOMParser reads the markup as XML, which turns away anything not well formed rather than guessing.
 * Chrome marks that with a parsererror element inside the result and Firefox returns a parsererror
 * root, so both are checked. The markup is the face's own, so parsing it is safe.
 */
function parseIcon(markup: string): SVGSVGElement | null {
  const parsed = new DOMParser().parseFromString('<svg xmlns="' + SVG_NS + '" viewBox="0 0 24 24">' + markup + '</svg>', 'image/svg+xml');
  const root = parsed.documentElement;

  if (root.namespaceURI !== SVG_NS || root.getElementsByTagName('parsererror').length > 0) {
    return null;
  }

  const svg = document.importNode(root, true) as unknown as SVGSVGElement;

  svg.setAttribute('class', 'pf-palette-group-svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  return svg;
}

/** A fill as red, green, and blue from 0 to 255 and how much of it shows, from 0 to 1. */
interface Fill {
  red: number;
  green: number;
  blue: number;
  alpha: number;
}

// how many frames the palette waits for Clay to put it on the page before it leaves the cuts to the
// next redraw. that is about a second, which leaves a slow page room
const CUT_FRAMES_MAX = 60;

/**
 * Reads a computed background colour, such as `rgb(22, 22, 28)` or `rgba(255, 170, 85, 0.2)`, or
 * null for one it cannot read, `transparent` included, which then counts as showing nothing.
 */
function parseFill(colour: string): Fill | null {
  const match = /^rgba?\(([^)]*)\)$/.exec(colour.trim());

  if (!match) {
    return null;
  }

  const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);

  if (parts.length < 3 || parts.some(isNaN)) {
    return null;
  }

  return { red: parts[0], green: parts[1], blue: parts[2], alpha: parts.length > 3 ? parts[3] : 1 };
}

/**
 * The colour the eye sees at an element, as `rgb(red, green, blue)`: its fill laid over every fill
 * under it, up to the first that shows in full, with black below the page. A tab with a see-through
 * fill then cuts in the colour it looks, rather than in its own fill at full strength.
 */
function shownFill(element: Element): string {
  const layers: Fill[] = [];
  let node: Element | null = element;

  while (node) {
    const fill = parseFill(window.getComputedStyle(node).backgroundColor);

    if (fill && fill.alpha > 0) {
      layers.push(fill);

      if (fill.alpha >= 1) {
        break;
      }
    }

    node = node.parentElement;
  }

  let red = 0;
  let green = 0;
  let blue = 0;

  // the bottom layer goes down first, and each one above covers what is under it by its alpha
  for (let index = layers.length - 1; index >= 0; index--) {
    const layer = layers[index];

    red = layer.red * layer.alpha + red * (1 - layer.alpha);
    green = layer.green * layer.alpha + green * (1 - layer.alpha);
    blue = layer.blue * layer.alpha + blue * (1 - layer.alpha);
  }

  return 'rgb(' + Math.round(red) + ', ' + Math.round(green) + ', ' + Math.round(blue) + ')';
}

/**
 * Sets `--pf-icon-cut` on each tab in the row that draws an SVG icon, to the colour behind it, so a
 * cut in the icon shows the tab rather than a hole. It reads the face's CSS, so the row has to be on
 * the page.
 */
function setIconCuts(row: HTMLElement): void {
  const tabs = row.querySelectorAll<HTMLElement>('.pf-palette-group');

  for (let index = 0; index < tabs.length; index++) {
    if (tabs[index].querySelector('.pf-palette-group-svg')) {
      tabs[index].style.setProperty('--pf-icon-cut', shownFill(tabs[index]));
    }
  }
}

/** One size tab. A wide size spans the grid, so its shots are twice as wide. */
export interface PaletteSize {
  key: string;
  wide: boolean;
  /** What the tab says, with the key in small text under it. A size with none shows its key alone. */
  label?: string;
}

/** One group as a size tab shows it, with its panels in list order. */
export interface PaletteSection<Module extends PaletteModule = PaletteModule> {
  group: PaletteGroup;
  modules: Module[];
}

/**
 * The groups a size tab shows, in the order the face lists them, each holding its panels in the
 * order the module list has them. A group with no panel at this size is left out, and a name the face
 * lists twice is one group, where it first comes. A panel with no known group lands in Other at the
 * end, so a new panel nobody grouped still shows.
 *
 * @param modules The placeable panels.
 * @param groups The face's groups, in tab order.
 * @param size The size key, such as "1x2".
 * @return The groups with at least one panel at this size.
 */
export function groupsForSize<Module extends PaletteModule>(modules: Module[], groups: PaletteGroup[], size: string): PaletteSection<Module>[] {
  const known: Record<string, boolean> = {};
  const sections: PaletteSection<Module>[] = [];
  const atSize = modules.filter(function (module) {
    return module.sizes.indexOf(size) !== -1;
  });

  for (let index = 0; index < groups.length; index++) {
    const group = groups[index];

    // a name the face lists twice is one group, at its first place and with its first icon, or each
    // panel in it would show twice under All and the two tabs would press together
    if (known[group.name]) {
      continue;
    }

    const members = atSize.filter(function (module) {
      return module.group === group.name;
    });

    known[group.name] = true;

    if (members.length > 0) {
      sections.push({ group: group, modules: members });
    }
  }

  const others = atSize.filter(function (module) {
    return !module.group || !known[module.group];
  });

  if (others.length > 0) {
    sections.push({ group: OTHER_GROUP, modules: others });
  }

  return sections;
}

/** What the palette cannot own itself, handed in by the builder. */
export interface PaletteEnv<Module extends PaletteModule = PaletteModule> {
  /** The element the palette is built into. */
  container: HTMLElement;
  /** The placeable panels, in the order each group lists them. */
  modules: Module[];
  /**
   * The group tabs, in order. A face with one group, or none, gets no group row. `All` and `Other`
   * are the palette's own names. A group called `All` shows every panel when picked. One called
   * `Other` gets a second Other tab beside the palette's. Both show the face's group, so the panels
   * nobody grouped only show under All.
   * A name listed twice is one group, where it first comes.
   */
  groups: PaletteGroup[];
  /** The size tabs, in order. A size no panel comes in gets no tab. */
  sizes: PaletteSize[];
  /** The All tab's icon, the same as a group's. With none it shows a small grid. */
  allIcon?: Pick<PaletteGroup, 'icon' | 'iconSvg' | 'iconColor'>;
  /** Writes each panel's name under its tile. */
  showNames?: boolean;
  /** The panel's screenshot at a size, or null to show its icon on its colour. */
  thumbFor(value: number, size: string): string | null;
  /** Starts a drag from a tile, called on its pointerdown. */
  onPick(module: Module, size: string, event: PointerEvent): void;
}

/** The palette's handle for the builder. */
export interface Palette {
  /** Dims the tiles of the panels already on the face, by panel value. */
  markPlaced(values: number[]): void;
  /**
   * Draws the tiles again, on the same size tab and group, so a change in what thumbFor answers,
   * such as the builder switching to another set of pictures, shows at once.
   */
  redraw(): void;
}

/**
 * Builds the palette into the container.
 *
 * The group picked on each size tab is kept while the page is open, so switching size and back
 * lands on the same group. A size with a single group shows its panels with no group row, since
 * there is nothing to pick between.
 *
 * @param env The container, the panels, the groups, the size tabs, the thumbnail lookup, and what a drag start calls.
 * @return markPlaced, which dims the tiles already on the face, and redraw, which draws the tiles again.
 */
export function createPalette<Module extends PaletteModule>(env: PaletteEnv<Module>): Palette {
  const chosen: Record<string, string> = {};
  let placed: number[] = [];
  let activeSize = '';
  let activeWide = false;
  let cutWaiting = false;

  const wrap = document.createElement('div');

  wrap.className = 'pf-palette';

  const tabBar = document.createElement('div');

  tabBar.className = 'pf-palette-sizes';

  const groupBar = document.createElement('div');

  groupBar.className = 'pf-palette-groups';

  const box = document.createElement('div');

  box.className = 'pf-palette-box';

  const pane = document.createElement('div');

  pane.className = 'pf-palette-pane';
  // the group row sits inside the size tab's box, since its groups belong to that size
  box.appendChild(groupBar);
  box.appendChild(pane);

  function buildTile(module: Module, size: string): HTMLElement {
    const tile = document.createElement('div');
    const shot = env.thumbFor(module.value, size);
    // a tile with a name keeps its fill behind the picture, so the name under it sits on the box
    const face = env.showNames ? document.createElement('div') : tile;

    // a full width block shows a wide shot, so its tile gets twice the room
    tile.className = 'pf-palette-tile ' + (activeWide ? 'wide' : 'narrow');
    tile.dataset.value = String(module.value);
    tile.title = module.label;

    if (shot) {
      const img = document.createElement('img');

      face.style.background = '#000';
      img.className = 'pf-palette-shot';
      img.src = shot;
      img.alt = module.label;
      face.appendChild(img);
    } else {
      const icon = document.createElement('div');

      face.style.background = module.color;
      icon.className = 'pf-palette-icon';
      icon.textContent = module.icon;
      face.appendChild(icon);
    }

    if (env.showNames) {
      const name = document.createElement('div');

      face.className = 'pf-palette-tile-face';
      name.className = 'pf-palette-tile-name';
      name.textContent = module.label;
      tile.appendChild(face);
      tile.appendChild(name);
    }

    tile.addEventListener('pointerdown', function (event) {
      env.onPick(module, size, event as PointerEvent);
    });

    return tile;
  }

  function buildGroupTab(group: PaletteGroup | null, pressed: boolean): HTMLElement {
    const tab = document.createElement('button');
    const icon = document.createElement('span');
    const name = document.createElement('span');
    const look = group || env.allIcon || { icon: ALL_ICON };

    tab.type = 'button';
    tab.className = 'pf-palette-group';
    tab.title = group ? group.name : 'Every panel';
    tab.setAttribute('aria-pressed', String(pressed));
    icon.className = 'pf-palette-group-icon';

    const svg = look.iconSvg ? parseIcon(look.iconSvg) : null;

    if (svg) {
      // a picked tab leaves the colour off, so the icon takes the tab's text colour
      if (!pressed && look.iconColor) {
        svg.style.color = look.iconColor;
      }

      icon.appendChild(svg);
    } else {
      icon.textContent = look.icon;
    }

    name.className = 'pf-palette-group-name';
    name.textContent = group ? group.name : ALL;
    tab.appendChild(icon);
    tab.appendChild(name);
    tab.addEventListener('click', function () {
      chosen[activeSize] = group ? group.name : ALL;
      draw();
    });

    return tab;
  }

  // the cuts read the face's CSS, which only reaches the row once it is on the page. Clay builds the
  // palette in its component's initialize, before the component is on the page, so the first draw
  // waits a frame at a time for it. a wait already running reads the tabs as they stand when it
  // lands, so a redraw before then starts no second one
  function cutIcons(): void {
    if (document.documentElement.contains(groupBar)) {
      setIconCuts(groupBar);
    } else if (!cutWaiting) {
      cutWaiting = true;
      waitForPage(CUT_FRAMES_MAX);
    }
  }

  function waitForPage(framesLeft: number): void {
    window.requestAnimationFrame(function () {
      if (document.documentElement.contains(groupBar)) {
        cutWaiting = false;
        setIconCuts(groupBar);
      } else if (framesLeft > 1) {
        waitForPage(framesLeft - 1);
      } else {
        cutWaiting = false;
      }
    });
  }

  function applyPlaced(): void {
    const tiles = pane.querySelectorAll<HTMLElement>('.pf-palette-tile');

    for (let index = 0; index < tiles.length; index++) {
      const value = parseInt(tiles[index].dataset.value || '', 10);

      tiles[index].classList.toggle('placed', placed.indexOf(value) !== -1);
    }
  }

  // redraws the group row and the list for the active size
  function draw(): void {
    const sections = groupsForSize(env.modules, env.groups, activeSize);
    const single = sections.length < 2;
    let pick = chosen[activeSize];
    let total = 0;

    for (let index = 0; index < sections.length; index++) {
      total += sections[index].modules.length;
    }

    if (single) {
      pick = ALL;
    } else if (pick !== ALL && !sections.some(function (section) { return section.group.name === pick; })) {
      pick = sections[0].group.name;
    }

    while (groupBar.firstChild) {
      groupBar.removeChild(groupBar.firstChild);
    }

    groupBar.hidden = single;

    for (let index = 0; index < sections.length && !single; index++) {
      groupBar.appendChild(buildGroupTab(sections[index].group, sections[index].group.name === pick));
    }

    if (!single) {
      groupBar.appendChild(buildGroupTab(null, pick === ALL));
    }

    cutIcons();

    while (pane.firstChild) {
      pane.removeChild(pane.firstChild);
    }

    const showing = pick === ALL ? null : sections.filter(function (section) {
      return section.group.name === pick;
    })[0];

    const tiles = document.createElement('div');

    tiles.className = 'pf-palette-tiles';

    const listed = showing ? [showing] : sections;

    for (let index = 0; index < listed.length; index++) {
      for (let moduleIndex = 0; moduleIndex < listed[index].modules.length; moduleIndex++) {
        tiles.appendChild(buildTile(listed[index].modules[moduleIndex], activeSize));
      }
    }

    pane.appendChild(tiles);

    // the status line under the tiles is what makes the filter impossible to miss, so it names
    // the group and what is left out, with a way back to every panel
    if (showing) {
      const status = document.createElement('div');
      const what = document.createElement('span');
      const all = document.createElement('button');

      status.className = 'pf-palette-status';
      what.textContent = showing.group.name + ' · ' + showing.modules.length + ' of ' + total;
      all.type = 'button';
      all.className = 'pf-palette-all';
      all.textContent = 'Show all';
      all.addEventListener('click', function () {
        chosen[activeSize] = ALL;
        draw();
      });
      status.appendChild(what);
      status.appendChild(all);
      pane.appendChild(status);
    }

    applyPlaced();
  }

  function selectSize(size: PaletteSize): void {
    const tabs = tabBar.querySelectorAll<HTMLElement>('.pf-palette-size');

    activeSize = size.key;
    activeWide = size.wide;

    for (let index = 0; index < tabs.length; index++) {
      tabs[index].classList.toggle('active', tabs[index].dataset.size === size.key);
    }

    draw();
  }

  let first: PaletteSize | null = null;

  for (let index = 0; index < env.sizes.length; index++) {
    const size = env.sizes[index];

    // a size no panel comes in gets no tab
    if (groupsForSize(env.modules, env.groups, size.key).length === 0) {
      continue;
    }

    const tab = document.createElement('button');

    tab.type = 'button';
    tab.className = 'pf-palette-size';
    tab.dataset.size = size.key;
    tab.textContent = size.label || size.key;

    if (size.label) {
      const key = document.createElement('small');

      key.className = 'pf-palette-size-key';
      key.textContent = size.key;
      tab.appendChild(key);
    }

    tab.addEventListener('click', function () {
      selectSize(size);
    });
    tabBar.appendChild(tab);

    if (!first) {
      first = size;
    }
  }

  wrap.appendChild(tabBar);
  wrap.appendChild(box);
  env.container.appendChild(wrap);

  if (first) {
    selectSize(first);
  }

  return {
    markPlaced: function (values) {
      placed = values.slice();
      applyPlaced();
    },
    redraw: function () {
      // a face with no size tab showing has no tiles to draw
      if (activeSize) {
        draw();
      }
    },
  };
}
