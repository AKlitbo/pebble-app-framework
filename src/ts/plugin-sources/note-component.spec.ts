// @vitest-environment jsdom
/**
 * Specs for the plugin note Clay component.
 *
 * The one thing the note exists to get right is that the words reach the wearer as text. A plugin
 * names itself, and a name that became markup would run in the settings page, while a name shown with
 * its escapes would read as garbage.
 */
import { describe, test, expect } from 'vitest';
import component from './note-component';
import * as harness from '../clay/builder/ts/testing/harness';
import type { ClayComponentDefinition } from '../clay/builder/ts/testing/harness';

/** Mounts the note the way Clay does, runs initialize, then sets the words as Clay sets a defaultValue. */
function showNote(value: string, config: Record<string, unknown> = {}) {
  const { ctx, root } = harness.mount(component as unknown as ClayComponentDefinition, config);

  ctx.initialize();
  ctx.set(value);

  return root;
}

describe('the words', () => {
  /** page.ts escapes a plugin's name before it reaches the page. A note that kept the escapes would show &lt;img to the wearer, and one that drew it as markup would run its script in the settings page. */
  test('shows escaped words as the text they stand for', () => {
    const root = showNote('&lt;img src=x onerror=alert(1)&gt; sends &quot;Tom&#39;s&quot; weather &amp; more.');

    const result = root.querySelector('.pf-note-text')?.textContent;

    expect(result).toBe('<img src=x onerror=alert(1)> sends "Tom\'s" weather & more.');
  });

  /** Undoing &amp; first would turn an escaped &amp;lt; into a < the name never held. */
  test('undoes each escape once', () => {
    const root = showNote('a &amp;lt; b');

    const result = root.querySelector('.pf-note-text')?.textContent;

    expect(result).toBe('a &lt; b');
  });

  /** page.ts escapes every dollar sign so Clay's replace cannot read it as a pattern, and a note that kept the escape would show &#36; to the wearer. */
  test('shows an escaped dollar sign as the dollar sign it stands for', () => {
    const root = showNote('Rain&#36;&#39;Check &#36;&#36;SETTINGS&#36;&#36; and &amp;#36;');

    const result = root.querySelector('.pf-note-text')?.textContent;

    expect(result).toBe('Rain$\'Check $$SETTINGS$$ and &#36;');
  });
});

describe('the tone', () => {
  /** A warning without its badge reads as a plain line the wearer skims past. */
  test('gives a note the warning style unless it asks for info', () => {
    const root = showNote('Allow Location.');

    const result = root.querySelector('.pf-note')?.className;

    expect(result).toBe('pf-note pf-note-warning');
  });
});
