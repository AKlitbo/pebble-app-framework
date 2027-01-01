// @vitest-environment jsdom
/**
 * Specs for the theme preview Clay component.
 *
 * A wearer picks a palette by its picture, so what is worth pinning is that every theme reaches the
 * dropdown, that the preview swaps to the chosen theme's pictures, and that the shots drawn are the
 * ones for the watch in hand, masked to the shape they were taken on.
 */
import { describe, test, expect } from 'vitest';
import component from './theme-preview-component';
import * as harness from '../testing/clay-component';
import type { ClayComponentDefinition } from '../testing/clay-component';

const DAY = 'data:image/png;base64,AAAA';
const NIGHT = 'data:image/png;base64,BBBB';
const EMERY = 'data:image/png;base64,CCCC';
const GABBRO = 'data:image/png;base64,DDDD';

/** A picker's previews for the one scene its sibling holds, `0`, as the generator nests them. */
function oneScene(previews: Record<string, unknown>): Record<string, unknown> {
  return { 0: previews };
}

const themeConfig = {
  label: 'Palette',
  options: [{ label: 'Paper', value: 0 }, { label: 'Forest', value: 4 }],
  previewsByKey: 'APPEARANCE_SCENE',
  previews: oneScene({ 0: [DAY, NIGHT], 4: [DAY] }),
};

const platformConfig = {
  label: 'Palette',
  options: [{ label: 'Paper', value: 0 }],
  previewsByKey: 'APPEARANCE_SCENE',
  previews: oneScene({ 0: { emery: [EMERY], gabbro: [GABBRO] } }),
};

const gabbroOnlyConfig = {
  label: 'Palette',
  options: [{ label: 'Paper', value: 0 }],
  previewsByKey: 'APPEARANCE_SCENE',
  previews: oneScene({ 0: { gabbro: [GABBRO] } }),
};

/**
 * Clay hands initialize the config instance second, whose meta names the watch the page opened from,
 * here with the scene control holding `0` and a build that fires once initialize has run.
 */
function clayOn(platform = '') {
  const built: Array<() => void> = [];

  return {
    meta: { activeWatchInfo: { platform } },
    EVENTS: { AFTER_BUILD: 'AFTER_BUILD' },
    on: (_event: string, handler: () => void) => {
      built.push(handler);
    },
    getItemByMessageKey: () => ({ get: () => '0', on: () => {} }),
    build: () => built.forEach((handler) => handler()),
  };
}

/** Runs initialize the way Clay does, passing the lodash build and the config instance, then builds the page. */
function run(context: { initialize(): void }, clay: { build?: () => void } = clayOn()): void {
  (context.initialize as unknown as (minified: unknown, clay: unknown) => void)(undefined, clay);
  clay.build?.();
}

/**
 * Mounts the component the way Clay does, and stubs the ClayItem's own change subscription so the
 * handler initialize registers can be fired by hand.
 */
function mount(config?: Record<string, unknown>) {
  const { ctx, root } = harness.mount(component as unknown as ClayComponentDefinition, config);
  const handlers: Record<string, () => void> = {};

  (ctx as unknown as { on: (event: string, handler: () => void) => void }).on = (event, handler) => {
    handlers[event] = handler;
  };

  return { context: ctx, root, handlers };
}

/** The src of every preview image currently drawn. */
function previewSrcs(root: HTMLElement): string[] {
  return [...root.querySelectorAll('.pf-theme-preview img')].map((img) => (img as HTMLImageElement).src);
}

/** Whether a preview image carries the round mask class. */
function previewRounded(root: HTMLElement): boolean[] {
  return [...root.querySelectorAll('.pf-theme-preview img')].map((img) => (img as HTMLElement).classList.contains('pf-theme-round'));
}

describe('the dropdown', () => {
  /** Every theme has to reach the dropdown, or a palette the face offers cannot be picked. */
  test('builds one option per theme with the value as a string', () => {
    const { context, root } = mount(themeConfig);

    context.initialize();

    const result = [...root.querySelectorAll('.pf-theme-select option')].map((option) => (option as HTMLOptionElement).value);

    expect(result).toEqual(['0', '4']);
  });

  /** Clay's value manipulator reads the select, so without the target the chosen theme never saves. */
  test('marks the select as the manipulator target', () => {
    const { root } = mount(themeConfig);

    const result = (root.querySelector('.pf-theme-select') as HTMLElement).getAttribute('data-manipulator-target');

    expect(result).not.toBeNull();
  });
});

describe('the picture frames', () => {
  /**
   * A face whose page is not dark sets these on :root to frame its shots, so each one has to be read
   * through its variable, with the black backing, grey border, and 8rem width as the fallbacks a face
   * that sets none still gets.
   */
  test.each([
    ['backing', 'background: var(--pf-preview-backing, #000)'],
    ['border', 'border: 2px solid var(--pf-preview-border, #3d434d)'],
    ['size', 'width: var(--pf-preview-size, 8rem)'],
  ])('reads the %s from its variable with the plain value as the fallback', (_name, rule) => {
    const result = component.style;

    expect(result).toContain(rule);
  });
});

describe('the preview', () => {
  /** The selected theme's pictures are what the wearer compares, so both its shots have to render. */
  test('draws every picture for the chosen theme', () => {
    const { context, root } = mount(themeConfig);

    run(context);

    const result = previewSrcs(root);

    expect(result).toEqual([DAY, NIGHT]);
  });

  /** Picking another theme swaps the pictures, or the preview sticks on the theme first shown. */
  test('redraws the pictures when the theme changes', () => {
    const { context, root, handlers } = mount(themeConfig);

    run(context);
    (root.querySelector('.pf-theme-select') as HTMLSelectElement).value = '4';
    handlers.change();

    const result = previewSrcs(root);

    expect(result).toEqual([DAY]);
  });

  /** A preview that is not a data url is a page or manifest slip, so the row shows no broken image. */
  test('skips a preview that is not a data url', () => {
    const { context, root } = mount({ options: [{ label: 'A', value: 0 }], previewsByKey: 'APPEARANCE_SCENE', previews: oneScene({ 0: ['https://example.com/x.png'] }) });

    run(context);

    const result = previewSrcs(root).length;

    expect(result).toBe(0);
  });
});

describe('platform-keyed previews', () => {
  /**
   * A round watch has to show its round shots. Each is a square framebuffer with the corners outside
   * the circle, so without the round mask it shows corners the watch never displays.
   */
  test('draws the gabbro shots, rounded, when the page is opened from a gabbro', () => {
    const { context, root } = mount(platformConfig);

    run(context, clayOn('gabbro'));

    const result = previewSrcs(root);

    expect(result).toEqual([GABBRO]);
    expect(previewRounded(root)).toEqual([true]);
  });

  /** A theme that left this watch's platform out still shows something, so the row is never blank
   * when the theme carries pictures for any platform at all. */
  test('falls back to another platform when the watch is not in the map', () => {
    const { context, root } = mount(platformConfig);

    run(context, clayOn('chalk'));

    const result = previewSrcs(root);

    expect(result).toEqual([EMERY]);
  });

  /** The mask follows the shot, not the watch. A round chalk opening a map with no chalk shots draws
   * the emery fallback, a rectangular screenshot, so rounding it off its corners would be wrong. */
  test('does not round a rectangular fallback shot shown on a round watch', () => {
    const { context, root } = mount(platformConfig);

    run(context, clayOn('chalk'));

    const result = previewRounded(root);

    expect(result).toEqual([false]);
  });

  /** The mirror. A rectangular emery opening a gabbro-only theme draws the round gabbro framebuffer,
   * so it still masks to the circle even though the watch viewing it is square. */
  test('rounds a round fallback shot shown on a rectangular watch', () => {
    const { context, root } = mount(gabbroOnlyConfig);

    run(context, clayOn('emery'));

    const result = previewRounded(root);

    expect(result).toEqual([true]);
  });

  /** A flat value carries no platform, so its shape is unknown and it keeps a square box rather than
   * being clipped to a circle that may chop its edges. */
  test('leaves a flat value square even on a round watch', () => {
    const { context, root } = mount(themeConfig);

    run(context, clayOn('gabbro'));

    const result = previewRounded(root);

    expect(result).toEqual([false, false]);
  });
});

describe('previews keyed by a sibling control', () => {
  const RIDGE = 'data:image/png;base64,EEEE';
  const SHORE = 'data:image/png;base64,FFFF';

  // one palette picker owning APPEARANCE_THEME, its shots nested by the scene the sibling holds
  const sceneNestedConfig = {
    label: 'Palette',
    options: [{ label: 'Paper', value: 0 }, { label: 'Forest', value: 4 }],
    previewsByKey: 'APPEARANCE_SCENE',
    previews: {
      0: { 0: [RIDGE], 4: [DAY] },
      1: { 0: [SHORE], 4: [NIGHT] },
    },
  };

  /** Holds a value and fires its change handlers when picked, the way the scene select does. */
  function sceneControl(initial: string) {
    let value = initial;
    const changeHandlers: Array<() => void> = [];

    return {
      get: () => value,
      on: (_event: string, handler: () => void) => {
        changeHandlers.push(handler);
      },
      pick: (next: string) => {
        value = next;
        changeHandlers.forEach((handler) => handler());
      },
    };
  }

  /** A Clay page that lists one sibling by messageKey and fires AFTER_BUILD when told to build. */
  function clayWithSibling(control: { get(): string; on(event: string, handler: () => void): void }) {
    const builtHandlers: Array<() => void> = [];

    return {
      EVENTS: { AFTER_BUILD: 'AFTER_BUILD' },
      on: (event: string, handler: () => void) => {
        if (event === 'AFTER_BUILD') {
          builtHandlers.push(handler);
        }
      },
      getItemByMessageKey: (wanted: string) => (wanted === 'APPEARANCE_SCENE' ? control : undefined),
      build: () => {
        builtHandlers.forEach((handler) => handler());
      },
    };
  }

  /**
   * The whole point of previewsByKey, and the fix for the bug it was added for. The palette is one
   * control saving under one key, and the shots it draws are the chosen scene's. Four separate pickers
   * sharing a key, one per scene, had three of them shadowed out of Clay's messageKey map, so the
   * palette saved from one scene only and silently did nothing on the other three.
   */
  test('draws the scene the sibling holds once the page is built', () => {
    const scene = sceneControl('1');
    const clay = clayWithSibling(scene);
    const { context, root } = mount(sceneNestedConfig);

    run(context, clay);
    clay.build();

    const result = previewSrcs(root);

    expect(result).toEqual([SHORE]);
  });

  /** Picking another scene has to swap the palette shots, or the preview sticks on the first scene. */
  test('redraws when the sibling scene changes', () => {
    const scene = sceneControl('1');
    const clay = clayWithSibling(scene);
    const { context, root } = mount(sceneNestedConfig);

    run(context, clay);
    clay.build();
    scene.pick('0');

    const result = previewSrcs(root);

    expect(result).toEqual([RIDGE]);
  });

  /** Picking a palette still swaps its shots within the scene the sibling holds. */
  test('redraws when the palette changes, keeping the sibling scene', () => {
    const scene = sceneControl('1');
    const clay = clayWithSibling(scene);
    const { context, root, handlers } = mount(sceneNestedConfig);

    run(context, clay);
    clay.build();
    (root.querySelector('.pf-theme-select') as HTMLSelectElement).value = '4';
    handlers.change();

    const result = previewSrcs(root);

    expect(result).toEqual([NIGHT]);
  });

  /** A previewsByKey that names no control on the page draws nothing rather than throwing. */
  test('draws nothing when the named sibling is absent', () => {
    const clay = clayWithSibling(sceneControl('0'));
    const { context, root } = mount({ ...sceneNestedConfig, previewsByKey: 'MISSING' });

    run(context, clay);
    clay.build();

    const result = previewSrcs(root).length;

    expect(result).toBe(0);
  });
});

describe('a picker with no sibling', () => {
  /** The previews are keyed by the sibling's value, so a picker that names none has no set to draw from. */
  test('draws no pictures without previewsByKey', () => {
    const { context, root } = mount({ ...themeConfig, previewsByKey: undefined });

    run(context);

    const result = previewSrcs(root);

    expect(result).toEqual([]);
  });
});

describe('robustness', () => {
  /** A throw in initialize takes the whole settings page down, so a missing config must survive. */
  test('does not throw without options, previews, or config', () => {
    const { context } = mount();

    (context as { config?: unknown }).config = undefined;

    const result = () => context.initialize();

    expect(result).not.toThrow();
  });

  /** A platform value that is a bare string instead of a list is malformed, so initialize treats it
   * as no pictures rather than calling forEach on a string and taking the whole settings page down. */
  test('does not throw when a platform value is not a list', () => {
    const { context } = mount({ options: [{ label: 'A', value: 0 }], previewsByKey: 'APPEARANCE_SCENE', previews: oneScene({ 0: { gabbro: 'data:image/png;base64,AAAA' } }) });

    const result = () => run(context, clayOn('gabbro'));

    expect(result).not.toThrow();
  });
});
