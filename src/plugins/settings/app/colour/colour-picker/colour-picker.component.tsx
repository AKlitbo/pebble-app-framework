/**
 * The colour picker: an example panel that repaints as colours stage, a tab for each channel wearing the
 * colour staged on it, the picked colour's name with Reset beside it, the unset choice and the 64 Pebble
 * colours in a grid of seven, then Cancel and Apply. A tap outside does nothing while a pick is staged. On a phone
 * on its side the example and Reset All sit in a column beside the tabs and the grid, so the example stays in view
 * while the grid scrolls.
 */

import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { markOn } from '../pebble64';
import { SHORT_WIDE_QUERY } from '../../wide';
import { Sheet } from '../../components/sheet/sheet.component.tsx';
import { allReset, channelTabs, fitScale, gridMove, hasStaged, pickedName, swatchFor, swatchesOf, useColourPicker } from './colour-picker.ts';
import './colour-picker.component.scss';

interface Props<K extends string> {
  title: string;
  channels: { key: K; label: string }[];
  /** Each channel as it stands, a css hex or UNSET. */
  values: Record<K, string>;
  first: K;
  /**
   * What the unset swatch says, Theme for a channel that follows the theme or Mono for one left mono, or
   * nothing for a colour that is always set.
   */
  unsetLabel?: string;
  /** Draws the example from the staged colours. */
  example: (staged: Record<K, string>) => ComponentChildren;
  onApply: (values: Record<K, string>) => void;
  onClose: () => void;
  /** Whether a swatch tap applies and closes, for a picker with one channel and nothing to stage between. */
  applyOnTap?: boolean;
}

/**
 * Moves the focus to a swatch without scrolling the page, then scrolls the sheet's own body just enough
 * to show it, so an arrow key never leaves the focus out of sight. A stuck example covers the body's top, so
 * the swatch has to come out from under it.
 */
function focusSwatch(button: HTMLElement) {
  button.focus({ preventScroll: true });

  const body = button.closest('.sheet-body');

  if (!body) {
    return;
  }

  const box = button.getBoundingClientRect();
  const view = body.getBoundingClientRect();
  const example = body.querySelector('.colour-picker-example');
  const covered = example && getComputedStyle(example).position === 'sticky' ? Math.max(view.top, example.getBoundingClientRect().bottom) : view.top;

  if (box.top < covered) {
    body.scrollTop -= covered - box.top;
  } else if (box.bottom > view.bottom) {
    body.scrollTop += box.bottom - view.bottom;
  }
}

/**
 * Shrinks the example to fit its column on a phone on its side, where the column holds it and Reset All in the
 * sheet's height beside the swatches. Anywhere else it keeps its own size. The face draws the example at
 * whatever size it likes, so it is measured with no zoom first, then zoomed down to the room left over.
 */
function fitExample(fit: HTMLElement) {
  fit.style.removeProperty('zoom');

  const example = fit.parentElement;
  const column = example?.parentElement;
  const body = fit.closest('.sheet-body');

  if (!example || !column || !body || !window.matchMedia(SHORT_WIDE_QUERY).matches) {
    return;
  }

  const inBody = getComputedStyle(body);
  const inExample = getComputedStyle(example);
  const room = body.clientHeight - parseFloat(inBody.paddingTop) - parseFloat(inBody.paddingBottom);
  const drawn = { width: fit.offsetWidth, height: fit.offsetHeight };
  const scale = fitScale({ width: example.clientWidth - parseFloat(inExample.paddingLeft) - parseFloat(inExample.paddingRight), height: drawn.height + room - column.offsetHeight }, drawn);

  if (scale < 1) {
    fit.style.setProperty('zoom', String(scale));
  }
}

/**
 * A colour picker sheet: a tab per channel, the 64 colours, and Reset All to Theme, staged until Apply.
 *
 * @param props The channels and their values, the example to draw, and what Apply and closing do.
 * @return The sheet.
 */
export function ColourPicker<K extends string>({ title, channels, values, first, unsetLabel, example, onApply, onClose, applyOnTap }: Props<K>) {
  const picker = useColourPicker(channels.map((channel) => channel.key), values, first);
  const fit = useRef<HTMLDivElement>(null);

  // the example draws again with each pick, so it is fitted again after every draw
  useLayoutEffect(() => {
    if (fit.current) {
      fitExample(fit.current);
    }
  });

  // it is fitted again as the phone turns, and whenever the face's example changes size on its own, such as a
  // picture that lands after the sheet opens. the zoom it sets gives the same size each time, so the
  // observer goes quiet after one more call
  useEffect(() => {
    const box = fit.current;

    if (!box) {
      return;
    }

    const refit = () => fitExample(box);
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refit);

    watch?.observe(box);
    window.addEventListener('resize', refit);

    return () => {
      watch?.disconnect();
      window.removeEventListener('resize', refit);
    };
  }, []);

  const swatches = swatchesOf(unsetLabel);
  const tabs = channelTabs(channels, picker.staged, swatches);
  const label = (channels.find((channel) => channel.key === picker.channel) || channels[0]).label;
  const picked = swatchFor(swatches, picker.staged[picker.channel]);
  const apply = () => {
    onApply(picker.staged);
    onClose();
  };
  const pick = (value: string) => {
    if (applyOnTap) {
      onApply({ ...picker.staged, [picker.channel]: value });
      onClose();
    } else {
      picker.pick(value);
    }
  };
  // the arrow keys walk the grid of seven, and the focus moves without scrolling the page
  const onGridKey = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    const index = Number((event.target as HTMLElement).dataset.index);
    const next = Number.isNaN(index) ? null : gridMove(index, event.key, swatches.length, Boolean(unsetLabel));
    const button = next === null ? null : event.currentTarget.querySelector<HTMLElement>('[data-index="' + next + '"]');

    if (button) {
      event.preventDefault();
      focusSwatch(button);
    }
  };

  return (
    <Sheet
      title={title}
      onClose={onClose}
      roomy
      // a tap outside keeps the picker up while it holds picks Apply has not landed, so reaching for the
      // page above never drops them. Cancel, the close button, and the phone's back still close it
      holdOnTapOutside={hasStaged(picker.staged, values)}
      foot={
        <>
          <button type="button" class="colour-picker-button" data-part="button" onClick={onClose}>
            Cancel
          </button>
          {!applyOnTap && (
            <button type="button" class="colour-picker-button is-primary" data-part="button-primary" onClick={apply}>
              Apply
            </button>
          )}
        </>
      }
    >
      {/* the parts sit in two groups, the example with Reset All and the tabs with the grid, so a phone on its side
          can set them in two columns. anywhere else the groups take no box and the parts stack as one column */}
      <div class="colour-picker-layout">
        <div class="colour-picker-side">
          <div class="colour-picker-example">
            <div class="colour-picker-fit" ref={fit}>
              {example(picker.staged)}
            </div>
          </div>
          {/* the reset clears every channel, so with several it sits over the tabs rather than beside one channel's name. with
              nothing left to reset it only looks disabled, so the focus stays on it after a press */}
          {unsetLabel && channels.length > 1 && (
            <div class="colour-picker-all">
              <button type="button" class="colour-picker-reset" data-part="reset-button" aria-disabled={allReset(picker.staged)} onClick={picker.reset}>
                Reset All to {unsetLabel}
              </button>
            </div>
          )}
        </div>
        <div class="colour-picker-main">
          {channels.length > 1 && (
            <div class={'colour-picker-channels' + (channels.length > 4 ? ' is-five' : '')} data-part="colour-tabs" role="group" aria-label="Colour to edit">
              {tabs.map((tab) => (
                <button key={tab.key} type="button" class="colour-picker-channel" data-part="colour-tabs-tab" aria-pressed={tab.key === picker.channel} aria-label={tab.label + ', ' + tab.name} onClick={() => picker.setChannel(tab.key)}>
                  <span class={'colour-picker-chip' + (tab.css ? '' : ' is-unset')} style={tab.css ? { background: tab.css } : undefined} aria-hidden="true" />
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          <div class={channels.length > 1 ? 'colour-picker-box' : undefined} data-part={channels.length > 1 ? 'tab-box' : undefined}>
            <div class="colour-picker-picked">
              <span class="colour-picker-name" aria-live="polite">
                {channels.length > 1 && <span class="colour-picker-name-channel">{label}: </span>}
                {pickedName(swatches, picker.staged[picker.channel])}
              </span>
              {unsetLabel && channels.length === 1 && (
                <button type="button" class="colour-picker-reset" data-part="reset-button" aria-disabled={allReset(picker.staged)} onClick={picker.reset}>
                  Reset to {unsetLabel}
                </button>
              )}
            </div>
            <div class="colour-picker-grid" role="group" aria-label={label + ' colour'} onKeyDown={onGridKey}>
              {swatches.map((swatch, index) => {
                const isPicked = picked !== null && swatch.value === picked.value;

                return (
                  <button key={swatch.value} type="button" data-index={index} class={'colour-picker-swatch' + (swatch.css ? '' : ' is-unset')} style={swatch.css ? { background: swatch.css, color: markOn(swatch.css) } : undefined} aria-label={swatch.name} aria-pressed={isPicked} title={swatch.name} onClick={() => pick(swatch.value)}>
                    {swatch.css ? isPicked && <span aria-hidden="true">✓</span> : swatch.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
