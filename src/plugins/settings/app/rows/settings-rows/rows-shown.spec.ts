// @vitest-environment jsdom
/**
 * Specs for which settings rows show while the wearer edits the face's own part.
 *
 * A face can write keys of its own that a settings row's visibleWhen names, such as which entry holds the
 * Night job, with the night schedule rows shown only while one does. Those keys live in the face's part, not
 * the settings, so a row read against the settings alone would stay as the page opened and never follow the
 * edit. What is worth pinning is that a row reads the values the next save writes, and that a section whose
 * rows all hide, such as Weather Location while a plugin is the weather's source, is left with none. Rows a
 * change brings out under an open sheet stay where they are, so the page behind the sheet never moves.
 */

import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, test } from 'vitest';
import type { ClayConfigItem } from '../../../../../ts/clay/types';
import { locationSection } from '../../../../../ts/pkjs/config-builder';
import type { SlotAssignment } from '../../../../../ts/readings/plugin-panels';
import type { Host } from '../../host/host.models';
import { ShellProvider, useShell } from '../../context';
import type { ShellStore } from '../../context';
import { makeShellReducer, startShell } from '../../store/shell';
import type { ShellState, Toast } from '../../store/shell';
import type { FaceModel } from '../../app.models';
import { readPage } from '../page';
import type { Section } from '../page';
import { behindSheet, rowsShown, useSettingsRows } from './settings-rows';

interface Toy {
  night: number;
}

type ToyChange = { type: 'night'; entry: number };

type ToyState = ShellState<Toy, ToyChange>;

const NO_HANDOUT: SlotAssignment = { numbers: {}, slots: {}, sizes: {}, used: 0, over: false, repacked: false };

/** Writes which entry holds the Night job as its own key, -1 for none. */
const model: FaceModel<Toy, ToyChange> = {
  read: () => ({ face: { night: -1 } }),
  write: (face) => ({ values: { NIGHT_ENTRY: face.night }, refused: null, readings: 0, assignment: null }),
  apply: (face, change) => ({ face: { ...face, night: change.entry } }),
  offersUndo: () => false,
};

const reduce = makeShellReducer<Toy, ToyChange, Toast<ToyChange>, ToyState, never>(model, { reduce: (state) => state });

/** A night schedule row that shows only while some entry holds the job. */
const SECTION: Section = {
  id: 'night',
  title: 'Night',
  rows: [{ type: 'select', key: 'NIGHT_START', label: 'Night Starts', visibleWhen: { key: 'NIGHT_ENTRY', notIn: [-1] } }],
};

afterEach(() => {
  act(() => render(null, document.body));
});

/** Draws the section's rows over the store, with the key as the page opened it saved in the settings. */
function draw() {
  const host = { saveSettings: () => Promise.resolve(undefined) } as unknown as Host;
  let labels: string[] = [];
  let store: ShellStore<Toy, ToyChange, ToyState, never> | null = null;

  function Probe() {
    store = useShell<Toy, ToyChange, ToyState, never>();
    labels = useSettingsRows(SECTION).rows.map((row) => row.label || '');

    return null;
  }

  const start = () => startShell<Toy, ToyChange, Toast<ToyChange>>({ settings: { NIGHT_ENTRY: -1 }, face: { night: -1 } });

  act(() => render(h(ShellProvider<Toy, ToyChange, Toast<ToyChange>, ToyState, never>, { model, reduce, start, host, platform: 'emery', page: { sections: [SECTION], defaults: {}, unknown: [] }, catalogue: { plugins: [], copy: {}, complications: [] }, assignment: NO_HANDOUT, children: h(Probe, null) }), document.body));

  return {
    labels: () => labels,
    change: (change: ToyChange) => act(() => (store as unknown as ShellStore<Toy, ToyChange, ToyState, never>).change(change)),
  };
}

describe('useSettingsRows', () => {
  /** The settings still hold the key as the page opened, so reading them alone would leave the row hidden. */
  test('shows a row once the face writes the key its visibleWhen names', () => {
    const page = draw();

    page.change({ type: 'night', entry: 2 });

    const result = page.labels();

    expect(result).toEqual(['Night Starts']);
  });
});

describe('rowsShown', () => {
  /** The Weather Location section as the page reads it. */
  function locationCard() {
    return readPage([locationSection({ location: { gpsDefault: true } }) as ClayConfigItem], 'emery').sections[0];
  }

  /** A card the Settings page draws with no row showing stands as a Weather Location header over nothing. */
  test('leaves no Weather Location row while the weather comes from a plugin', () => {
    const result = rowsShown(locationCard(), { WEATHER_PROVIDER: 'plugin', LOCATION_USE_GPS: true });

    expect(result).toEqual([]);
  });

  /** Open-Meteo fetches for the place set here, so its rows have to stay for the wearer to set it. */
  test('keeps the Weather Location rows while Open-Meteo is the source', () => {
    const result = rowsShown(locationCard(), { WEATHER_PROVIDER: 'openmeteo', LOCATION_USE_GPS: true }).map((row) => row.key);

    expect(result).toEqual(['LOCATION_USE_GPS', 'LOCATION_GPS_FALLBACK', 'LOCATION_NAME']);
  });
});

describe('behindSheet', () => {
  /** Draws rows on the page, or inside a sheet, and another sheet over them when asked. */
  function drawRows(inSheet: boolean, sheetOver: boolean): Element {
    document.body.innerHTML = (inSheet ? '<div class="sheet"><div class="rows"></div></div>' : '<main><div class="rows"></div></main>') + (sheetOver ? '<div class="sheet"></div>' : '');

    return document.querySelector('.rows') as Element;
  }

  /** A colour picker's Apply can bring out rows on the page under it, and scrolling those would move the page behind the picker. */
  test('says the page rows sit behind a sheet opened over them', () => {
    const result = behindSheet(drawRows(false, true), document);

    expect(result).toBe(true);
  });

  /** The Setups sheet's own night rows are the ones the wearer is looking at, so they still scroll into view. */
  test('leaves out the sheet that holds the rows', () => {
    const result = [behindSheet(drawRows(true, false), document), behindSheet(drawRows(false, false), document)];

    expect(result).toEqual([false, false]);
  });
});
