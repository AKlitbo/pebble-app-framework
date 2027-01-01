/** The pill at the start of the top bar that names the open entry and its jobs, and opens the library sheet. */

import { useShell } from '../context';
import type { ShellState } from '../store/shell';
import type { Noun } from './role-library';

interface Props {
  noun: Noun;
  /** The open entry's name, as the watch would call it. */
  name: string;
  /** Its jobs joined, such as "Day, Night", or empty for a spare entry. */
  roles: string;
  /** The sheet the pill opens. */
  sheet: string;
}

/**
 * The library pill.
 *
 * @param props What the face calls an entry, the open one's name and jobs, and the sheet the pill opens.
 * @return The pill.
 */
export function LibraryPill({ noun, name, roles, sheet }: Props) {
  const { state, dispatch } = useShell<unknown, never, ShellState<unknown, never>, never>();
  const sheetOpen = state.sheet === sheet;

  return (
    <button type="button" class={'status-bar-pill' + (sheetOpen ? ' is-open' : '')} data-part="library-pill" aria-haspopup="dialog" aria-expanded={sheetOpen} onClick={() => dispatch({ type: 'sheet', sheet })}>
      <span class="status-bar-hidden">{noun.one + ': '}</span>
      <span class="status-bar-pill-text">
        <span class="status-bar-pill-name" data-part="library-name">{name}</span>
        {/* the jobs sit on their own line under the name, so a narrow phone has room for both */}
        {roles && (
          <span class="status-bar-pill-roles" data-part="library-jobs">
            <span class="status-bar-hidden">, </span>
            {roles}
          </span>
        )}
      </span>
      <span class="status-bar-pill-caret" data-part="library-caret" aria-hidden="true">
        {sheetOpen ? '▴' : '▾'}
      </span>
    </button>
  );
}
