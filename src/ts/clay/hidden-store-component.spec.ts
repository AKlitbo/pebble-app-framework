// @vitest-environment jsdom
/**
 * Specs for the hidden store Clay component.
 *
 * The store shows nothing and its value is found by class, so what is worth pinning is that it stays
 * hidden, that two stores on one page can be told apart, and that initialize survives a row with no
 * config. component-text.spec.ts checks the text Clay writes for it, and provider-keys-flow.spec.ts
 * saves through a real one.
 */

import { describe, test, expect } from 'vitest';
import component from './hidden-store-component';
import * as harness from './builder/ts/testing/harness';
import type { ClayComponentDefinition } from './builder/ts/testing/harness';

/**
 * Mounts the component the way Clay does. It rides on Clay's own 'val' manipulator, so the
 * harness binds initialize and nothing else.
 */
function mount(config?: { storeClass?: string }) {
  const { ctx, root } = harness.mount(component as unknown as ClayComponentDefinition, config);

  return { context: ctx, root: root };
}

describe('template', () => {
  /** A visible input would show a raw JSON blob on the settings page, and other components find the store by its class. */
  test('renders a hidden input carrying the pf-hidden-store class', () => {
    const { root } = mount();

    const result = [root.getAttribute('type'), root.className];

    expect(result).toEqual(['hidden', 'pf-hidden-store']);
  });
});

describe('initialize', () => {
  /**
   * A page with two stores would otherwise have both answer to .pf-hidden-store, and a querySelector
   * would keep finding the first, so the second store's value is read as the first one's.
   */
  test('stamps the configured storeClass onto the input', () => {
    const { context, root } = mount({ storeClass: 'gl-layouts' });

    context.initialize();

    expect(root.classList.contains('gl-layouts')).toBe(true);
  });

  /** The only store on a page needs no extra class, and adding "undefined" would break selectors. */
  test('leaves the classes alone when no storeClass is configured', () => {
    const { context, root } = mount();

    context.initialize();

    expect(root.className).toBe('pf-hidden-store');
  });

  /** A throw inside initialize takes the whole settings page down, so a missing config must be survivable. */
  test('does not throw when the config is absent', () => {
    const { context } = mount();

    // Clay can hand over an item with no config at all, which the harness type does not allow for
    (context as { config?: unknown }).config = undefined;

    const result = () => context.initialize();

    expect(result).not.toThrow();
  });
});
