/**
 * The tiles to add, drawn from what the face hands over: the starters for an empty page, the tabs, which are
 * usually the sizes, then the kind chips, then the tiles, then the count line. Which tiles exist, what they look like, and what
 * a tap or a drag on one does are the face's.
 */

import type { ComponentChildren } from 'preact';
import './tile-palette.component.scss';

/**
 * A tab over the tiles: its name and the span it reads under it, such as Big over 2×2. A tab that is not a size,
 * such as one for ready made sets, leaves its span out.
 */
export interface PaletteSize {
  key: string;
  label: string;
  span?: string;
}

/** A kind chip, with its drawing or its emoji, and a count of what waits under it. */
export interface PaletteChip {
  name: string;
  /** What the chip reads, which can be shorter than its name. */
  label: string;
  /** The chip's line drawing as SVG markup, drawn in the chip's ink, or in iconColor while not picked. */
  iconSvg?: string;
  iconColor?: string;
  icon?: string;
  /** A count on the chip, with what it counts for a screen reader. */
  count?: { value: number; spoken: string };
}

/** One tile as the palette draws it. */
export interface PaletteTileView {
  key: string;
  /** The name under the picture. */
  title: string;
  /** The whole name a screen reader reads, with why it cannot go on. */
  spoken: string;
  picture: ComponentChildren;
  /** Already on the page, which a mark beside the name says. */
  placed: boolean;
  /** Why the tile cannot go on, which greys it out, or undefined. */
  reason?: string;
  /** The page has no spot for it, which the line over the tiles says. */
  noRoom: boolean;
  /**
   * Whether it is the one picked, for tiles a tap picks from rather than adds, which a mark beside the name
   * says. Left out, the tile is not one that can be picked.
   */
  picked?: boolean;
}

interface Props<T> {
  /** A box over everything for a page with nothing on it yet, with the starters it can begin from. */
  start?: { text: string; items: { id: string; name: string }[]; pick: (id: string) => void };
  /** The tabs, usually the sizes, and the one showing. */
  sizes: PaletteSize[];
  size: string;
  pickSize: (key: string) => void;
  chips: PaletteChip[];
  chip: string;
  pickChip: (name: string) => void;
  /** A button under the chips, such as one that makes a new panel. */
  action?: { label: string; onClick: () => void };
  /** Why nothing at this size can go on, drawn over the tiles while there are some. */
  noRoom: string | null;
  /** Whether the tiles are full width, two across rather than three. */
  wide: boolean;
  /** The width over the height of a tile's picture. */
  aspect: string;
  tiles: T[];
  /** What the box says with no tiles in it. */
  empty: string;
  view: (tile: T) => PaletteTileView;
  onPress: (tile: T, event: PointerEvent) => void;
  onActivate: (tile: T, event: MouseEvent) => void;
  /** The count line along the foot, and a button that shows every tile when a chip holds only some. */
  status: { text: string; all?: { label: ComponentChildren; onClick: () => void } };
}

/**
 * The palette.
 *
 * @param props What it shows, and what a press, a click, a tab, or a chip does.
 * @return The palette.
 */
export function TilePalette<T>(props: Props<T>) {
  const { start, action, status } = props;

  return (
    <div class="palette">
      {start && start.items.length > 0 && (
        <div class="palette-start">
          <p class="palette-start-text">{start.text}</p>
          <div class="palette-start-list" role="group" aria-label="Start from">
            {start.items.map((starter) => (
              <button key={starter.id} type="button" class="palette-start-chip" data-part="chip" onClick={() => start.pick(starter.id)}>
                {starter.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* a face with panels of one size has no tabs, and an empty strip would still be a group a screen reader stops on */}
      {props.sizes.length > 0 && (
        <div class="palette-sizes" data-part="palette-sizes" role="group" aria-label="Panel size">
          {props.sizes.map((each) => (
            <button key={each.key} type="button" class={'palette-size' + (each.key === props.size ? ' is-picked' : '')} data-part="size-tab" aria-pressed={each.key === props.size} onClick={() => props.pickSize(each.key)}>
              {each.label}
              {each.span !== undefined && <span class="palette-size-key">{each.span}</span>}
            </button>
          ))}
        </div>
      )}
      <div class="palette-box" data-part="tab-box">
        <div class="palette-chips" role="group" aria-label="Kind of panel">
          {props.chips.map((chip) => (
            <button key={chip.name} type="button" class="palette-chip" data-part="chip" aria-pressed={chip.name === props.chip} onClick={() => props.pickChip(chip.name)}>
              {/* a chip with neither leaves the slot off, since the chip's gap around an empty one pushes the label off centre */}
              {chip.iconSvg ? (
                <svg class="palette-chip-icon" viewBox="0 0 24 24" aria-hidden="true" style={{ color: chip.name === props.chip ? undefined : chip.iconColor }} dangerouslySetInnerHTML={{ __html: chip.iconSvg }} />
              ) : (
                chip.icon && <span aria-hidden="true">{chip.icon}</span>
              )}
              <span>{chip.label}</span>
              {chip.count && chip.count.value > 0 && (
                <span class="palette-chip-count" aria-label={chip.count.spoken}>
                  {chip.count.value}
                </span>
              )}
            </button>
          ))}
        </div>

        {action && (
          <button type="button" class="palette-new" data-part="button" onClick={action.onClick}>
            {action.label}
          </button>
        )}

        {props.noRoom && props.tiles.length > 0 && <p class="palette-room">{props.noRoom}</p>}

        {/* a held finger starts a drag on a tile, so the phone's own long press menu stays away */}
        <div class={'palette-tiles' + (props.wide ? ' is-wide' : '')} role="group" aria-label="Drag one onto the watch, or tap it to add it" onContextMenu={(event) => event.preventDefault()}>
          {props.tiles.length === 0 && <p class="palette-empty">{props.empty}</p>}
          {props.tiles.map((tile) => {
            const view = props.view(tile);
            const kind = (view.placed ? ' is-placed' : '') + (view.reason ? ' is-disabled' : '') + (view.noRoom ? ' is-no-room' : '') + (view.picked ? ' is-picked' : '');

            return (
              <button key={view.key} type="button" class={'palette-tile' + kind} data-part="tile" aria-label={view.spoken} aria-pressed={view.picked} aria-disabled={view.reason ? 'true' : undefined} title={view.reason} onPointerDown={(event) => props.onPress(tile, event as unknown as PointerEvent)} onClick={(event) => props.onActivate(tile, event as unknown as MouseEvent)}>
                <span class="palette-tile-face" style={{ aspectRatio: props.aspect }}>
                  {view.picture}
                </span>
                <span class="palette-tile-name">
                  <span class="palette-tile-title" data-part="tile-name">{view.title}</span>
                  {/* beside the name rather than over the picture, so it never covers the panel's readout.
                      the tile's name already says it is on the page to a screen reader */}
                  {view.placed && (
                    <span class="palette-tile-on" aria-hidden="true">
                      ✓ On
                    </span>
                  )}
                  {view.picked && (
                    <span class="palette-tile-picked" data-part="tile-picked" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div class="palette-status">
          {/* the line says what the number counts, and the button how many All would show */}
          <span>{status.text}</span>
          {status.all && (
            <button type="button" class="palette-all" data-part="button" onClick={status.all.onClick}>
              {status.all.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
