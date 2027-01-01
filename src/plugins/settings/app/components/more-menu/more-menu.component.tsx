/**
 * A ⋯ button with a short menu dropping from it, or rising over it when there is no room under it, kept between the top and bottom bars. Picking an item closes the menu, then does the item. The
 * button wears the shared secondary button's edge at a target square, so every ⋯ on the page looks the same.
 * A tap outside, Escape, or another ⋯ opening closes it.
 */

import { useEffect } from 'preact/hooks';
import { useShell } from '../../context';
import type { ShellState, Toast } from '../../store/shell';
import { dropsForMenu } from '../toast/toast.ts';
import { useMoreMenu } from './more-menu.ts';
import './more-menu.component.scss';

/** One item in the menu. */
export interface MoreItem {
  label: string;
  onPick: () => void;
  disabled?: boolean;
  /** Whether it wipes something out, which draws it in the danger ink. */
  danger?: boolean;
}

interface Props {
  /** What a screen reader says for the ⋯ button. */
  label: string;
  items: MoreItem[];
}

/**
 * A ⋯ button that opens a short menu of actions under it.
 *
 * @param props What a screen reader calls the button, and the menu's items.
 * @return The button and its menu.
 */
export function MoreMenu({ label, items }: Props) {
  const { state, dispatch } = useShell<unknown, unknown, ShellState<unknown, unknown, Toast<unknown>>, never>();
  const menu = useMoreMenu(state.toast !== null && !dropsForMenu(state.toast));

  // a plain line along the foot would sit over the menu's last items until it fades, so it goes as the menu opens
  useEffect(() => {
    if (menu.open && dropsForMenu(state.toast)) {
      dispatch({ type: 'toast', text: null });
    }
  }, [menu.open]);

  return (
    <span class="more-menu" ref={menu.root}>
      <button type="button" class="more-menu-button" data-part="more-button" ref={menu.button} aria-label={label} aria-expanded={menu.open} onClick={menu.toggle}>
        ⋯
      </button>
      {menu.open && (
        // a menu held shorter than its items, on a short window, scrolls
        <span
          class={'more-menu-list' + (menu.place.up ? ' is-up' : '')}
          role="menu"
          ref={menu.list}
          style={menu.place.most === null ? undefined : { maxHeight: menu.place.most, overflowY: 'auto' }}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              class={item.danger ? 'is-danger' : undefined}
              disabled={item.disabled}
              onClick={() => {
                menu.close();
                item.onPick();
              }}
            >
              {item.label}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
