/**
 * The picker an open spot on the watch opens, holding only what fits there, one size at a time. Opened from
 * a placed panel's Swap, it holds what fits in that panel's place, and a tap swaps it in.
 */

import { sizeText } from '../model';
import { onThisLook, pickerOf, usePlugins } from '../ports';
import { Sheet } from '../../components/sheet/sheet.component.tsx';
import { PLUGINS_SECTION, isOnLayoutRow, usePickSheet } from './pick-sheet.ts';
import type { PickRow } from '../ports';
import './pick-sheet.component.scss';

/**
 * The picker sheet for the open spot or the panel being swapped.
 *
 * @return The sheet.
 */
export function PickSheet() {
  const sheet = usePickSheet();
  const { ports } = usePlugins();
  const onLook = onThisLook(ports);
  const picker = pickerOf(ports);
  const picture = (row: PickRow) => picker.pickPicture(row);

  return (
    <Sheet title={sheet.swap ? 'Swap Panel' : 'Add a Panel'} onClose={sheet.back}>
      {sheet.sizes.length === 0 && <p class="pick-sheet-empty">Nothing fits in this slot. Remove or move a panel beside it to make room.</p>}
      {sheet.sizes.length > 1 && (
        <div class="pick-sheet-sizes" data-part="palette-sizes" role="group" aria-label="Panel size">
          {sheet.sizes.map((each) => (
            <button key={each.key} type="button" class="pick-sheet-size" data-part="size-tab" aria-pressed={each.key === sheet.size} onClick={() => sheet.pickSize(each.key)}>
              {each.label}
            </button>
          ))}
        </div>
      )}
      <div class={sheet.sizes.length > 1 ? 'pick-sheet-box' : undefined} data-part={sheet.sizes.length > 1 ? 'tab-box' : undefined}>
        {sheet.sections.map((section) => (
          <section key={section.name} class="pick-sheet-group" aria-label={section.name}>
            <h3 class="pick-sheet-title" data-part="set-in-title">{section.name}</h3>
            <ul class="pick-sheet-list">
              {section.rows.map((row) => {
                const on = isOnLayoutRow(row, onLook);
                const line = [row.line, on ? '' : row.reason].filter(Boolean).join(' · ');

                return (
                  <li key={row.key}>
                    <button type="button" class={'pick-sheet-row' + (on ? ' is-on' : '')} disabled={!row.tile} onClick={() => sheet.pick(row)}>
                      <span class="pick-sheet-picture" aria-hidden="true">
                        {picture(row)}
                        {on && <span class="pick-sheet-on">✓ On</span>}
                      </span>
                      <span class="pick-sheet-text">
                        <span class="pick-sheet-name">{sizeText(row.title)}</span>
                        {line && <span class="pick-sheet-line">{line}</span>}
                        {/* the badge says it to the eye, and these words say it to a screen reader */}
                        {on && <span class="pick-sheet-hidden">, {row.reason || onLook}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {section.name === PLUGINS_SECTION && sheet.newHere && (
              <>
                <button type="button" class="pick-sheet-new" data-part="button" disabled={Boolean(sheet.newHere.reason)} aria-describedby={sheet.newHere.reason ? 'pick-sheet-new-reason' : undefined} onClick={sheet.startNew}>
                  + New Plugin Panel Here
                </button>
                {sheet.newHere.reason && (
                  <p class="pick-sheet-line" id="pick-sheet-new-reason">
                    {sheet.newHere.reason}
                  </p>
                )}
              </>
            )}
          </section>
        ))}
      </div>
    </Sheet>
  );
}
