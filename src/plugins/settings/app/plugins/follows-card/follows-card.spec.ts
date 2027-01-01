// @vitest-environment jsdom
/**
 * Specs for the card a placed complication or plugin panel's sheet leads with.
 *
 * Every face's sheet says the same through it, so what is worth pinning is that a complication names the one it
 * follows and what the Pebble app assigned there, that a plugin panel says what its editor sets in the face's own
 * word, and that the button opens the editor on that panel and only when the face asks for it there.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { PanelCatalogue, PanelDef } from '../../../../../ts/readings/plugin-panels';
import { FollowsCard } from './follows-card.component.tsx';

const CATALOGUE: PanelCatalogue = { plugins: [], copy: {}, complications: [{ number: 2, label: 'Complication 2', value: 'Phone: Battery' }] };

const READOUT = { one: 'Readout', many: 'Readouts' };

afterEach(() => {
  render(null, document.body);
});

/** A panel saved under an id, following Complication 2 or reading a plugin. */
function panel(complication?: number): PanelDef {
  const made = { id: 'p1', name: 'Garage', size: '1x2', style: 'big', header: 'name', ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' } } as PanelDef;

  return complication === undefined ? made : { ...made, complication };
}

/** The card's lines and its button's words, as drawn. */
function drawn(props: Parameters<typeof FollowsCard>[0]): string[] {
  act(() => render(h(FollowsCard, props), document.body));

  return [...document.querySelectorAll('p, button')].map((each) => each.textContent || '');
}

describe('FollowsCard', () => {
  /** The wearer picks what a complication shows in the Pebble app, so the card names which one and what is there now. */
  test('names the complication a panel follows and what is assigned there', () => {
    const result = drawn({ panel: panel(2), catalogue: CATALOGUE, onEdit: vi.fn() });

    expect(result).toEqual(['Follows Complication 2 · Phone: Battery', 'Pick what it shows in the Pebble app, under Settings, Plugins, Complications.', 'Edit Complication']);
  });

  /** A face whose panels are readouts with only a label says so in its own words, or the card names a part it lacks. */
  test('says what the editor sets on a plugin panel in the face\'s word', () => {
    const result = drawn({ panel: panel(), catalogue: CATALOGUE, noun: READOUT, controls: { header: 'text' }, onEdit: vi.fn() });

    expect(result).toEqual(['A plugin readout. Its reading and label are set in the plugin editor.', 'Edit This Plugin Readout']);
  });

  /** The button is the way into the editor, so it has to hand the face the tap. */
  test('opens the editor through the face on a tap', () => {
    const onEdit = vi.fn();

    drawn({ panel: panel(), catalogue: CATALOGUE, onEdit });
    act(() => (document.querySelector('button') as HTMLButtonElement).click());

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  /** A face that puts the button in its sheet's foot would show two buttons doing the same. */
  test('draws no button when the face gives no edit', () => {
    const result = drawn({ panel: panel(), catalogue: CATALOGUE }).length;

    expect(result).toBe(1);
  });
});
