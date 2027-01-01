/**
 * Specs for the parts a layout builder builds Plugin panels with.
 *
 * What is worth pinning is what a wearer would see go wrong: a field the editor offers that a panel can
 * never show, or one it leaves out that it could, a slot handout that moves another panel's reading or
 * goes past the sixteen the watch has, a shared panel that slips past the checks, a layout from
 * another phone that shows this wearer's panels in its places, and a reopened page or a reinstall that
 * moves or loses the panels the watch already shows, and a plugin's key that does not read as words.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { assignmentFrom, assignSlots, catalogueHas, checkPanel, colourByte, emptyPluginRecords, exportPanels, importPanels, keptPanels, panelPlaces, panelsFromKept, panelReading, panelSettings, pickedFrom, pickOptions, readableKey, readKeptPanels, readPicks, readPlugin, READ_PLUGIN_WAIT_MS, shareComplicationGauge } from './plugin-panels';
import { readReadingsPanels } from '../pkjs/wire';
import type { PanelCatalogue, PanelDef } from './plugin-panels';

const HOME_UUID = '0b5c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d';
const OTHER_UUID = '1c6d2e3f-4051-4b6c-9d7e-8f9a0b1c2d3e';
const PREFERENCES_UUID = '00000000-0000-0000-0001-000000000009';

/** A home panel with the fields given. */
function homePanel(id: string, fields: string[], extra: Partial<PanelDef> = {}): PanelDef {
  return { id, name: 'Garage', size: '2x2', style: 'rows', header: 'name', ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' }, from: { plugin: { uuid: HOME_UUID, name: 'Home' }, source: 'home/entity', instance: { id: 'binary_sensor.garage_door', label: 'Garage Door' }, fields }, ...extra };
}

/** A panel following complication n. */
function complicationPanel(id: string, complication: number): PanelDef {
  return { id, name: `Complication ${complication}`, size: '1x2', style: 'big', header: 'field', ownText: '', colours: { accent: 'theme', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' }, complication };
}

/** A catalogue with one home plugin and the copy given. */
function catalogue(copy: PanelCatalogue['copy'] = {}, properties: Record<string, string[]> = { state: ['shortText'] }, extra: PanelCatalogue['plugins'] = []): PanelCatalogue {
  return {
    plugins: [{ uuid: HOME_UUID.toUpperCase(), name: 'Home', sources: [{ category: 'home', items: ['entity'], properties }] }, ...extra],
    copy,
    complications: [{ number: 1, label: 'Complication 1', value: 'Temperature 18 C' }],
  };
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'Pebble');
});

describe('pickOptions', () => {
  /** The wearer decides what to show, so a preference, a watch reading, and a setup field are all offered. */
  test('offers every category, a setup field included', () => {
    const extra = [{ uuid: OTHER_UUID, name: 'Notes', sources: [{ category: 'preferences', items: ['x'], properties: { configured: ['boolean'] } }, { category: 'watch', items: ['y'], properties: { battery: ['numericValue'] } }] }];

    const result = pickOptions(catalogue({}, undefined, extra)).plugins[1].sources.map((source) => source.instances[0].fields.map((field) => field.property));

    expect(result).toEqual([['configured'], ['battery']]);
  });

  /** A slot holds one value as text, so a property only offered as an icon, an image, or a series would only ever show a dash. */
  test('leaves out a property offered only as an icon, an image, or a series, and keeps one offered as an icon and as text', () => {
    const properties = { glyph: ['icon'], photo: ['image'], hourly: ['series'], condition: ['icon', 'shortText'] };

    const result = pickOptions(catalogue({}, properties)).plugins[0].sources[0].instances[0].fields.map((field) => field.property);

    expect(result).toEqual(['condition']);
  });

  /** A copy instance with no values, from a reply folded in unchecked, threw and left the editor with no list at all. */
  test('lists an instance whose copy holds no values', () => {
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch' }] } } } as unknown as PanelCatalogue['copy'];

    const result = pickOptions(catalogue(copy)).plugins[0].sources[0].instances[0].fields[0].value;

    expect(result).toBe('');
  });

  /** A plugin field named constructor read the function every object carries, so the editor showed code as the value. */
  test('reads a field named like an object built-in as empty', () => {
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: {} }] } } };

    const result = pickOptions(catalogue(copy, { constructor: ['shortText'] })).plugins[0].sources[0].instances[0].fields[0].value;

    expect(result).toBe('');
  });

  /** Every entity the phone has read is listed by its name, so a wearer picks the garage door, not entity 7. */
  test('lists every instance in the copy by name, and falls back to its position', () => {
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: { state: 'ON' } }, { id: 'b', name: '', values: {} }] } } };

    const result = pickOptions(catalogue(copy)).plugins[0].sources[0].instances.map((instance) => instance.label);

    expect(result).toEqual(['Porch', 'Entity 2']);
  });

  /** A field the phone has not read yet still needs every gauge choice, or a wearer could not set a goal before its first reading. */
  test('marks a field it has not read that declares a number as unknown, and one read as text as no number', () => {
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: { state: 'ON' }, kinds: {} }] } } };
    const properties = { state: ['shortText', 'numericValue'], energy: ['numericValue'] };

    const result = pickOptions(catalogue(copy, properties)).plugins[0].sources[0].instances[0].fields.map((field) => field.number);

    expect(result).toEqual([null, 'unknown']);
  });

  /**
   * The Pebble app lists a source's permissions as objects, so a source the phone had not read yet was
   * labelled "Notification 1 (Needs [object Object])".
   */
  test('names a permission listed as an object in the label of a source not read yet', () => {
    const extra = [{ uuid: OTHER_UUID, name: 'Watch', sources: [
      { category: 'notifications', items: ['notification'], properties: { title: ['shortText'] }, callerPermissions: [{ name: 'Notifications', parameters: {} }] },
      { category: 'watch', items: ['settings'], properties: { backlight: ['boolean'] }, callerPermissions: [{ name: 'ReadWatchSettings', required: false }, 'Location'] },
    ] }];

    const result = pickOptions(catalogue({}, undefined, extra)).plugins[1].sources.map((source) => source.instances[0].label);

    expect(result).toEqual(['Notification 1 (Needs Notifications)', 'Settings 1 (Needs Read Watch Settings, Location)']);
  });

  /** A new panel took the label as its name, so it was saved as "Notification 1 (Needs Notificati", cut mid-word. */
  test('names a source not read yet without its permission note', () => {
    const extra = [{ uuid: OTHER_UUID, name: 'Watch', sources: [{ category: 'notifications', items: ['notification'], properties: { title: ['shortText'] }, callerPermissions: [{ name: 'Notifications' }] }] }];

    const result = pickOptions(catalogue({}, undefined, extra)).plugins[1].sources[0].instances[0].name;

    expect(result).toBe('Notification 1');
  });

  /** The panel kept the label, note and all, cut at 32 bytes to Notification 1 (Needs Notificati. */
  test('keeps the instance name without its permission note on a pick', () => {
    const extra = [{ uuid: OTHER_UUID, name: 'Watch', sources: [{ category: 'notifications', items: ['notification'], properties: { title: ['shortText'] }, callerPermissions: [{ name: 'Notifications' }] }] }];
    const watch = pickOptions(catalogue({}, undefined, extra)).plugins[1];

    const result = pickedFrom(watch, watch.sources[0], watch.sources[0].instances[0], ['title']).instance.label;

    expect(result).toBe('Notification 1');
  });

  /** A permission with no name was dropped, so a guarded source read as open and its label never said it needed anything. */
  test('labels a source whose permission has no name as needing a permission', () => {
    const extra = [{ uuid: OTHER_UUID, name: 'Watch', sources: [{ category: 'watch', items: ['settings'], properties: { backlight: ['boolean'] }, callerPermissions: [{ name: 'Location' }, { reason: 'To read your watch settings' }] }] }];

    const result = pickOptions(catalogue({}, undefined, extra as unknown as PanelCatalogue['plugins'])).plugins[1].sources[0].instances[0].label;

    expect(result).toBe('Settings 1 (Needs a permission)');
  });

  /**
   * The built-in Preferences plugin serves the wearer's units, places, and complication picks, which the face's
   * settings and the complications at the top of the list already offer, so a panel of them only repeats them.
   */
  test('leaves out the built-in Preferences plugin, whatever the case of its uuid', () => {
    const extra = [{ uuid: PREFERENCES_UUID.toUpperCase(), name: 'Preferences', sources: [{ category: 'preferences', items: ['units'], properties: { temperature: ['shortText'] } }] }];

    const result = pickOptions(catalogue({}, undefined, extra)).plugins.map((plugin) => plugin.name);

    expect(result).toEqual(['Home']);
  });

  /** A name with a slash would be split wrong where the source is saved, and one past its limit would be cut on the watch. */
  test('leaves out a name holding a slash or past its byte limit, counting a multibyte name by its bytes', () => {
    const properties = { 'a/b': ['shortText'], ['é'.repeat(17)]: ['shortText'], ok: ['shortText'] };

    const result = pickOptions(catalogue({}, properties)).plugins[0].sources[0].instances[0].fields.map((field) => field.property);

    expect(result).toEqual(['ok']);
  });
});

describe('catalogueHas', () => {
  /**
   * The list leaves Preferences out, but the phone still has it and still fills a panel saved on it, so the
   * editor would otherwise tell the wearer the plugin is not on their phone and the watch shows NOT AVAILABLE.
   */
  test('holds a plugin the list leaves out', () => {
    const extra = [{ uuid: PREFERENCES_UUID, name: 'Preferences', sources: [] }];

    const result = catalogueHas(catalogue({}, undefined, extra), PREFERENCES_UUID.toUpperCase());

    expect(result).toBe(true);
  });

  /** A plugin a panel came in with on an import, that the phone does not have, still has to read as missing. */
  test('does not hold a plugin the phone does not have', () => {
    const result = catalogueHas(catalogue(), OTHER_UUID);

    expect(result).toBe(false);
  });
});

describe('readPlugin', () => {
  /** The editor fills a plugin's list from the phone's read, so the wearer sees every entity the first time. */
  test('sends one request and fills the list from the reply', async () => {
    const sent: unknown[] = [];

    (globalThis as Record<string, unknown>).Pebble = { sendMessage: async (target: string, message: unknown) => {
      sent.push([target, message]);
      return { plugin: HOME_UUID, name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: {} }] } };
    } };

    const result = await readPlugin(HOME_UUID, catalogue());

    expect(sent).toEqual([['pkjs', { readPlugin: HOME_UUID }]]);
    expect(result.plugins[0].sources[0].instances[0].label).toBe('Porch');
  });

  /** Phone code that restarted never answers, and the editor would wait on a list that never appears. */
  test('falls back to the list it had once the phone takes too long', async () => {
    vi.useFakeTimers();
    (globalThis as Record<string, unknown>).Pebble = { sendMessage: () => new Promise(() => {}) };
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: {} }] } } };
    const reply = readPlugin(HOME_UUID, catalogue(copy));

    await vi.advanceTimersByTimeAsync(READ_PLUGIN_WAIT_MS);

    await expect(reply).resolves.toMatchObject({ plugins: [{ sources: [{ instances: [{ label: 'Porch' }] }] }] });
    vi.useRealTimers();
  });

  /** An old web view, the emulator, and clay-preview have no bridge, and the editor still lists what the page opened with. */
  test('works from the embedded copy where the bridge is missing', async () => {
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'a', name: 'Porch', values: {} }] } } };

    const result = await readPlugin(HOME_UUID, catalogue(copy));

    expect(result.plugins[0].sources[0].instances[0].label).toBe('Porch');
  });
});

describe('readPicks', () => {
  /** The page opens with only the picks the phone last read, so the wearer's picks have to come over the bridge, and a damaged entry must not reach the list. */
  test('takes the phone\'s picks and leaves out a damaged entry', async () => {
    (globalThis as Record<string, unknown>).Pebble = { sendMessage: async () => ({ complications: [{ number: 1, label: 'Complication 1', value: 'Weather: Pressure' }, { number: 'two' }] }) };
    const listed = catalogue();

    await readPicks(listed);

    expect(listed.complications).toEqual([{ number: 1, label: 'Complication 1', value: 'Weather: Pressure' }]);
  });
});

describe('assignSlots', () => {
  /** A complication and a plugin field share one pool, so whichever is placed first takes the lowest slot. */
  test('gives a complication panel and a plugin field the lowest free slot alike', () => {
    const panels = { c: complicationPanel('c', 2), p: homePanel('p', ['state']) };

    const result = assignSlots([['c', 'p']], panels, null);

    expect(result.slots).toEqual({ 'complication:2': 0, p: 1 });
  });

  /** A layout can only name a panel by its number, so a panel on a spare layout keeps its slots too. */
  test('counts a panel placed on a spare saved layout', () => {
    const panels = { a: homePanel('a', ['state']), b: homePanel('b', ['state', 'last_changed']) };

    const result = assignSlots([['a'], [], [], [], ['b']], panels, null);

    expect(result.used).toBe(3);
  });

  /** Two panels following the same complication show the same reading, so they take one slot between them. */
  test('counts two panels following one complication once', () => {
    const panels = { a: complicationPanel('a', 1), b: complicationPanel('b', 1) };

    const result = assignSlots([['a'], ['b']], panels, null);

    expect(result.used).toBe(1);
  });

  /** An edit to one panel must not move another's reading, or the watch would blink a panel the wearer never touched. */
  test('keeps every slot through an edit to another panel', () => {
    const panels = { a: homePanel('a', ['state']), b: homePanel('b', ['state']) };
    const before = assignSlots([['a', 'b']], panels, null);

    const result = assignSlots([['a', 'b']], { ...panels, a: homePanel('a', ['last_changed']) }, before);

    expect(result.slots.b).toBe(before.slots.b);
  });

  /** A slot nothing reads any more is free for the next panel, or the face would run out of readings it is not showing. */
  test('frees a slot once nothing places its reading', () => {
    const panels = { a: homePanel('a', ['state']), b: homePanel('b', ['state']), c: homePanel('c', ['state']) };
    const before = assignSlots([['a', 'b']], panels, null);

    const result = assignSlots([['b', 'c']], panels, before);

    expect(result.slots.c).toBe(0);
  });

  /** A panel's fields sit in a run of slots, since the watch reads the rest from the first. */
  test('gives a panel a run of consecutive slots and moves a growing one only when the next is taken', () => {
    const panels = { a: homePanel('a', ['state']), b: homePanel('b', ['state']) };
    const before = assignSlots([['a', 'b']], panels, null);

    const result = assignSlots([['a', 'b']], { ...panels, a: homePanel('a', ['state', 'last_changed']) }, before);

    expect(result.slots).toEqual({ a: 2, b: 1 });
  });

  /** Readings scattered across the pool can leave no run for a new panel though the count fits, so every reading is handed out afresh. */
  test('repacks from slot 0 when no run fits but the count does', () => {
    const ids = Array.from({ length: 16 }, (_unused, index) => `p${index}`);
    const panels = Object.fromEntries(ids.map((id) => [id, homePanel(id, ['state'])]));
    const before = assignSlots([ids], panels, null);
    const kept = ids.filter((_id, index) => index % 2 === 0);

    panels.wide = homePanel('wide', ['state', 'last_changed']);

    const result = assignSlots([[...kept, 'wide']], panels, before);

    expect(result.repacked).toBe(true);
    expect(result.slots.wide).toBe(1);
  });

  /** The watch has sixteen slots, so a seventeenth reading has to be refused rather than drawn from a slot that is not there. */
  test('stops at 16 readings', () => {
    const ids = Array.from({ length: 9 }, (_unused, index) => `p${index}`);
    const panels = Object.fromEntries(ids.map((id) => [id, homePanel(id, ['state', 'last_changed'])]));

    const result = assignSlots([ids], panels, null);

    expect(result.over).toBe(true);
  });
});

describe('checkPanel', () => {
  /** The watch keeps own text by its bytes, so sixteen accented letters would be cut on the way there. */
  test('counts own text in UTF-8 bytes', () => {
    const result = checkPanel(homePanel('a', ['state'], { header: 'own', ownText: 'é'.repeat(9) }));

    expect(result).toEqual(['The own header text runs past 16 bytes.']);
  });

  /**
   * A panel a page saved with four colours has no background. Refusing it would stop the wearer saving
   * any edit to it, so the missing background passes as the theme.
   */
  test('takes a panel with no background', () => {
    const fourColours = homePanel('a', ['state'], { colours: { accent: '#00AA55', value: 'theme', icon: 'theme', sub: 'theme' } as PanelDef['colours'] });

    const result = checkPanel(fourColours);

    expect(result).toEqual([]);
  });

  /** A placed panel fills its space on every layout that places it, so its size cannot change under them. */
  test('fixes a placed panel\'s size', () => {
    const before = { ...homePanel('a', ['state']), placed: true };

    const result = checkPanel(homePanel('a', ['state'], { size: '2x4' }), before);

    expect(result).toEqual(['A placed panel keeps its size. Duplicate it to make one at another size.']);
  });

  /** A size every object inherits, such as constructor, would pass a plain `in` check and let any number of fields through. */
  test('refuses a size that is only an inherited name', () => {
    const result = checkPanel(homePanel('a', ['a', 'b', 'c', 'd'], { size: 'constructor' as PanelDef['size'] }));

    expect(result[0]).toBe('A panel comes in 1x2, 1x4, 2x2, 2x4, not constructor.');
  });

  /** Shrinking a panel would drop fields without the wearer seeing which, so it waits until they remove them. */
  test('refuses a smaller size on an unplaced panel with more fields than it holds', () => {
    const result = checkPanel(homePanel('a', ['state', 'last_changed'], { size: '1x2' }));

    expect(result).toEqual(['A 1x2 panel holds 1 field. Remove a field first.']);
  });

  /** A goal of 0 would have the phone divide the value by nothing for the bar. */
  test('refuses a goal of 0', () => {
    const result = checkPanel(homePanel('a', ['state'], { gauges: [{ mode: 'goal', goal: 0, word: 'goal' }] }));

    expect(result).toEqual(["Field 1's gauge has a goal from 0.1 to 999999999."]);
  });

  /** A complication panel returns early from the plugin checks, and a bad gauge there would reach the watch unchecked. */
  test('checks a complication panel\'s gauge too', () => {
    const result = checkPanel({ ...complicationPanel('a', 2), gauges: [{ mode: 'off', word: 'left' }] });

    expect(result).toEqual(["Field 1's gauge is off, so it takes no word."]);
  });
});

describe('shareComplicationGauge', () => {
  /** Panels following one complication share its slot, and two choices for one slot would leave the bar to whichever the watch read last. */
  test('writes the choice to every panel following that complication', () => {
    const library = [complicationPanel('a', 2), complicationPanel('b', 2), complicationPanel('c', 3)];

    const result = shareComplicationGauge(library, 2, { mode: 'goal', goal: 50, word: 'goal' }).map((panel) => panel.gauges);

    expect(result).toEqual([[{ mode: 'goal', goal: 50, word: 'goal' }], [{ mode: 'goal', goal: 50, word: 'goal' }], undefined]);
  });
});

describe('import and export', () => {
  let ids = 0;
  const newId = () => `n${++ids}`;

  /** What one face exports another reads, so a shared panel arrives as it left. */
  test('reads back what it writes', () => {
    const panel = homePanel('a', ['state'], { number: 3 });

    const result = importPanels(exportPanels([panel]), [], newId).library[0];

    expect({ ...result, id: undefined }).toEqual({ ...panel, id: undefined, number: undefined });
  });

  /** A bad panel in a shared list costs only itself, and the wearer is told why. */
  test('takes the good panels and refuses a bad one with its reason', () => {
    const text = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [homePanel('a', ['state']), { ...homePanel('b', ['state']), colours: { accent: '#123456', value: 'theme', icon: 'theme', sub: 'theme', background: 'theme' } }] });

    const result = importPanels(text, [], newId);

    expect(result.taken).toEqual(['Garage']);
    expect(result.refused).toEqual([{ name: 'Garage', reason: 'Each colour is theme or one of the 64 Pebble colours.' }]);
  });

  /** A shared file with no border choice carries no border, and reading that as none would strip every shared panel's border. */
  test('imports a panel with no border as one drawn with its border', () => {
    const text = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [homePanel('a', ['state'])] });
    const library = importPanels(text, [], newId).library;
    const panels = { [library[0].id!]: library[0] };

    const result = panelPlaces(assignSlots([[library[0].id!]], panels, null), panels)[0]?.border;

    expect(result).toBe(true);
  });

  /** A file shared before panels had four colours carries one, and refusing it would lose every panel in it. */
  test('imports a panel shared with one colour as that colour on the accent, value, and icon', () => {
    const old = { ...homePanel('a', ['state']), colour: '#00AA55' } as Record<string, unknown>;

    delete old.colours;

    const result = importPanels(JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [old] }), [], newId).library[0]?.colours;

    expect(result).toEqual({ accent: '#00AA55', value: '#00AA55', icon: '#00AA55', sub: 'theme', background: 'theme' });
  });

  /**
   * A file or library saved with four colours carries no background. Checking it for every channel as
   * it stands would refuse every panel in the file, so it imports with the background on the theme.
   */
  test('imports a panel shared with four colours with the background on the theme', () => {
    const fourColours = { ...homePanel('a', ['state']), colours: { accent: '#00AA55', value: '#FFFFFF', icon: 'theme', sub: '#AAAAAA' } };

    const result = importPanels(JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [fourColours] }), [], newId).library[0]?.colours;

    expect(result).toEqual({ accent: '#00AA55', value: '#FFFFFF', icon: 'theme', sub: '#AAAAAA', background: 'theme' });
  });

  /** A newer face's format may mean something else in the same fields, so the whole text is refused. */
  test('refuses a newer version whole', () => {
    const result = importPanels(JSON.stringify({ format: 'pebble-plugin-panels', version: 2, panels: [] }), [], newId);

    expect(result.error).toBe('This was exported by a newer version of the face.');
  });

  /** The Pebble app compares uuids as lowercase text, so an uppercase one shared by hand would read Not Available for good. */
  test('lowercases the uuid and keeps a panel whose plugin is not installed', () => {
    const panel = homePanel('a', ['state'], { from: { ...homePanel('a', ['state']).from!, plugin: { uuid: OTHER_UUID.toUpperCase(), name: 'Gone' } } });

    const result = importPanels(exportPanels([panel]), [], newId).library[0].from?.plugin.uuid;

    expect(result).toBe(OTHER_UUID);
  });

  /** Importing a panel twice would leave two of one name, which the wearer cannot tell apart in the library. */
  test('names a repeat with (2)', () => {
    const text = exportPanels([homePanel('a', ['state'])]);

    const result = importPanels(text, [homePanel('x', ['state'])], newId).taken;

    expect(result).toEqual(['Garage (2)']);
  });

  /** A repeat's suffix would push a long name past its limit, and the next edit of that panel would then be refused. */
  test('cuts a long repeat\'s name so it still fits', () => {
    const long = 'Upstairs Bathroom Humidity Lvl';
    const text = exportPanels([homePanel('a', ['state'], { name: long })]);

    const result = importPanels(text, [homePanel('x', ['state'], { name: long })], newId).taken[0];

    expect(result).toBe('Upstairs Bathroom Humidity L (2)');
    expect(new TextEncoder().encode(result).length).toBeLessThanOrEqual(32);
  });

  /** A shared file could carry other keys, such as a placed flag or a long blob, into every save of the library, a gauge's included. */
  test('keeps only the fields a panel and its gauges have', () => {
    const gauges = [{ mode: 'goal', goal: 10, word: 'goal', blob: 'x'.repeat(50) }];
    const text = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [{ ...complicationPanel('a', 2), gauges, placed: true, notes: 'x'.repeat(100), from: homePanel('b', ['state']).from }] });

    const result = importPanels(text, [], newId).library[0];

    expect(Object.keys(result).sort()).toEqual(['colours', 'complication', 'gauges', 'header', 'id', 'name', 'ownText', 'size', 'style']);
    expect(result.gauges).toEqual([{ mode: 'goal', goal: 10, word: 'goal' }]);
  });

  /** Two panels on one complication share its slot, and an import that kept its own gauge would change the bar a placed panel draws, by whichever the watch read last. */
  test('gives an imported complication panel the gauge of the one already following it', () => {
    const held = { ...complicationPanel('x', 1), gauges: [{ mode: 'off' as const }] };
    const text = exportPanels([{ ...complicationPanel('a', 1), gauges: [{ mode: 'goal', goal: 10000, word: 'goal' }] }]);

    const result = importPanels(text, [held], newId).library[1].gauges;

    expect(result).toEqual([{ mode: 'off' }]);
  });

  /** A goal riding on a plugin or off gauge in a shared file was carried into the library, though no check ever read it. */
  test('carries no goal on a gauge that is not a goal', () => {
    const raw = { ...homePanel('a', ['state']), gauges: [{ mode: 'plugin', goal: { anything: true } }] };
    const text = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [raw] });

    const result = importPanels(text, [], newId).library[0].gauges;

    expect(result).toEqual([{ mode: 'plugin' }]);
  });

  /** An instance label that was not text went into the library as it was, and the editor then showed an object as the name. */
  test('stores an instance label that is not text as empty', () => {
    const raw = homePanel('a', ['state']);
    const text = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: [{ ...raw, from: { ...raw.from, instance: { id: 'a', label: { a: [1] } } } }] });

    const result = importPanels(text, [], newId).library[0].from?.instance.label;

    expect(result).toBe('');
  });

  /** A paste past the limits would make the page's save too big to land, so it is refused before it is read. */
  test('stops at 32 panels and 32 KB', () => {
    const many = JSON.stringify({ format: 'pebble-plugin-panels', version: 1, panels: Array.from({ length: 33 }, () => homePanel('a', ['state'])) });

    const result = [importPanels(many, [], newId).error, importPanels('x'.repeat(33 * 1024), [], newId).error];

    expect(result).toEqual(['An import takes up to 32 panels.', 'The text runs past 32 KB.']);
  });

  /** The library's cap keeps the page's save inside what the phone keeps, so a panel past it is refused with that reason. */
  test('refuses a panel past 48 in the library', () => {
    const full = Array.from({ length: 48 }, (_unused, index) => homePanel(`l${index}`, ['state'], { name: `L${index}` }));

    const result = importPanels(exportPanels([homePanel('a', ['state'])]), full, newId).refused;

    expect(result).toEqual([{ name: 'Garage', reason: 'The library holds up to 48 panels.' }]);
  });
});

describe('the watch\'s texts', () => {
  /** A number on another phone names a panel this library may not hold, so a layout brought in keeps none of them. */
  test('empties every plugin record from a layout brought in, and counts them', () => {
    const result = emptyPluginRecords('3,0,0,1,2;80,0,2,1,2;95,1,0,2,2;', 80);

    expect(result).toEqual({ layout: '3,0,0,1,2;', emptied: 2 });
  });

  /** Reading the library, a record whose number no panel holds would draw an empty panel the wearer cannot edit. */
  test('empties a record whose number no panel holds', () => {
    const result = emptyPluginRecords('80,0,0,1,2;81,0,2,1,2;', 80, [1]);

    expect(result).toEqual({ layout: '80,0,0,1,2;', emptied: 1 });
  });

  /** A reinstall brings back only the watch's own layouts, so their panels go first into the kept text. */
  test('puts the panels the watch shows first in the kept text', () => {
    const panels = { spare: homePanel('spare', ['state']), shown: homePanel('shown', ['state']) };
    const assignment = assignSlots([['spare'], ['shown']], panels, null);

    const result = keptPanels(assignment, panels, [['shown']]).map((panel) => panel.number);

    expect(result).toEqual([2, 1]);
  });

  /** A panel's record tells the watch which slots to read and how to draw them, so a slip draws another panel's reading. */
  test('writes each placed panel\'s record from the handout', () => {
    const panels = { a: homePanel('a', ['state', 'last_changed'], { colours: { accent: '#00AA55', value: '#FFFFFF', icon: 'theme', sub: '#AAAAAA', background: '#0000AA' }, border: false }), c: complicationPanel('c', 4) };
    const assignment = assignSlots([['a', 'c']], panels, null);

    const result = panelPlaces(assignment, panels).slice(0, 2);

    expect(result).toEqual([
      { fields: 2, complication: 0, firstSlot: 0, style: 'rows', header: 'name', colours: { accent: colourByte('#00AA55'), value: colourByte('#FFFFFF'), icon: 0, sub: colourByte('#AAAAAA'), background: colourByte('#0000AA') }, border: false },
      { fields: 1, complication: 4, firstSlot: 2, style: 'big', header: 'field', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 }, border: true },
    ]);
  });
});

describe('the builder\'s helpers', () => {
  /** A builder greys its tiles by this count, so one that counted a complication twice would refuse a panel the save takes. */
  test('counts one slot for each field and one shared slot for a complication', () => {
    const panels = [homePanel('a', ['state', 'changed']), complicationPanel('b', 2), complicationPanel('c', 2)];

    const result = panels.map((panel) => panelReading(panel.id as string, panel));

    expect(result).toEqual([
      { key: 'a', size: 2 },
      { key: 'complication:2', size: 1 },
      { key: 'complication:2', size: 1 },
    ]);
  });

  /**
   * A weather place's name past 32 bytes went onto the panel whole, so the editor refused every field
   * of it with "The instance's id runs past 64 bytes or its label past 32."
   */
  test('cuts a long place and plugin name so the picked panel passes its checks', () => {
    const plugin = { uuid: HOME_UUID, name: 'Weather from the Bureau of Meteorology', sources: [] };
    const source = { source: 'weather/location', label: 'Weather: Location', needs: [], instances: [] };
    const instance = { id: 'b7f0c2de-4a1b-4c3d-9e8f-0a1b2c3d4e5f', label: 'Llanfairpwllgwyngyll, Isle of Anglesey, Wales', fields: [] };
    const from = pickedFrom(plugin, source, instance, ['temperature']);

    const result = checkPanel({ ...homePanel('a', ['temperature']), from });

    expect(result).toEqual([]);
  });

  /** An Android web view before 73 has neither, and the editor would throw on the first panel placed. */
  test('hands out slots on a web view with no flat or Object.fromEntries', () => {
    const flat = Array.prototype.flat;
    const fromEntries = Object.fromEntries;
    const panels = { a: homePanel('a', ['state']) };

    Reflect.deleteProperty(Array.prototype, 'flat');
    Reflect.deleteProperty(Object, 'fromEntries');

    try {
      const result = assignSlots([['a']], panels, null);

      expect(result.slots).toEqual({ a: 0 });
    } finally {
      Object.defineProperty(Array.prototype, 'flat', { value: flat, writable: true, configurable: true });
      Object.defineProperty(Object, 'fromEntries', { value: fromEntries, writable: true, configurable: true });
    }
  });

  /** A reopened page that handed slots out from nothing would move readings the watch already shows. */
  test('rebuilds the saved handout from each panel\'s number and record', () => {
    const library = [homePanel('a', ['state'], { number: 2 }), complicationPanel('c', 3)];
    const places = new Array(16).fill(null);

    places[1] = { fields: 1, complication: 0, firstSlot: 5, style: 'big', header: 'name', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 } };

    const result = assignmentFrom(library, places);

    expect(result).toEqual({ numbers: { a: 2 }, slots: { a: 5 }, sizes: { a: 1 }, used: 1, over: false, repacked: false });
  });

  /** A record now following a complication belongs to another panel, so taking its slot would show that panel's reading. */
  test('leaves out a panel whose record follows a complication it does not', () => {
    const library = [homePanel('a', ['state'], { number: 1 })];
    const places = new Array(16).fill(null);

    places[0] = { fields: 1, complication: 2, firstSlot: 0, style: 'big', header: 'name', colours: { accent: 0, value: 0, icon: 0, sub: 0, background: 0 } };

    const result = assignmentFrom(library, places).numbers;

    expect(result).toEqual({});
  });

  /** After a reinstall the library is empty, and a panel rebuilt with the wrong look or a blank name is one the wearer has to set up again. */
  test('rebuilds a kept panel with its record\'s look, the layout\'s size, and the instance\'s name', () => {
    const panel = homePanel('a', ['state', 'last_changed'], { colours: { accent: '#00AA55', value: '#FFFFFF', icon: 'theme', sub: '#AAAAAA', background: '#0000AA' }, border: false });
    const settings = panelSettings([['a']], [['a']], [panel], null);
    const copy = { [HOME_UUID]: { name: 'Home', sources: { 'home/entity': [{ id: 'binary_sensor.garage_door', name: 'Garage Door', values: {} }] } } };

    const result = panelsFromKept(readKeptPanels(settings.kept), readReadingsPanels(settings.readingsPanels), { 1: '2x2' }, catalogue(copy), () => 'new');

    expect(result).toEqual([{
      id: 'new', name: 'Garage Door', size: '2x2', style: 'rows', header: 'name', ownText: '', colours: { accent: '#00AA55', value: '#FFFFFF', icon: 'theme', sub: '#AAAAAA', background: '#0000AA' }, border: false, number: 1,
      from: { plugin: { uuid: HOME_UUID, name: 'Home' }, source: 'home/entity', instance: { id: 'binary_sensor.garage_door', label: 'Garage Door' }, fields: ['state', 'last_changed'] },
    }]);
  });

  /** With no catalogue to name them, rebuilt panels need names the wearer can still tell apart in the library. */
  test('names rebuilt panels by complication or by watch number when the catalogue has none', () => {
    const settings = panelSettings([['a', 'c']], [['a', 'c']], [homePanel('a', ['state']), complicationPanel('c', 4)], null);

    const result = panelsFromKept(readKeptPanels(settings.kept), readReadingsPanels(settings.readingsPanels), { 1: '1x2', 2: '1x2' }, null, () => 'new').map((panel) => panel.name);

    expect(result).toEqual(['Panel 1', 'Complication 4']);
  });

  /** A rebuilt panel whose names run past the limits fails the editor's checks, so the wearer can never save or share it again. */
  test('cuts a long instance and plugin name so the rebuilt panel passes the checks', () => {
    const settings = panelSettings([['a']], [['a']], [homePanel('a', ['state'])], null);
    const long = 'Upstairs Hallway Motion Sensor Battery';
    const copy = { [HOME_UUID]: { name: long, sources: { 'home/entity': [{ id: 'binary_sensor.garage_door', name: long, values: {} }] } } };
    const listed: PanelCatalogue = { plugins: [{ uuid: HOME_UUID, name: long, sources: [] }], copy, complications: [] };
    const panel = panelsFromKept(readKeptPanels(settings.kept), readReadingsPanels(settings.readingsPanels), { 1: '1x2' }, listed, () => 'new')[0];

    const result = checkPanel(panel);

    expect(result).toEqual([]);
  });

  /** A kept panel no layout places has no size, and guessing one could put it in a cell it does not fit. */
  test('leaves out a kept panel no layout gives a size', () => {
    const settings = panelSettings([['a']], [['a']], [homePanel('a', ['state'])], null);

    const result = panelsFromKept(readKeptPanels(settings.kept), readReadingsPanels(settings.readingsPanels), {}, null, () => 'new');

    expect(result).toEqual([]);
  });

  /** The driver finds a panel by its number, so a panel taken off every layout that kept its number would show another panel's reading. */
  test('sets each placed panel\'s number in the library and clears an unplaced one\'s', () => {
    const library = [homePanel('a', ['state']), homePanel('b', ['state'], { number: 7 })];

    const result = JSON.parse(panelSettings([['a']], [['a']], library, null).libraryText).panels.map((panel: PanelDef) => panel.number);

    expect(result).toEqual([1, undefined]);
  });
});

describe('readableKey', () => {
  /** A plugin's raw key is what names a reading, so battery_level has to read as words. */
  test.each([
    ['snake case', 'battery_level', false, 'battery level'],
    ['kebab case', 'heart-rate', false, 'heart rate'],
    ['camel case', 'stepCount', true, 'Step Count'],
    ['capitals', 'battery_level', true, 'Battery Level'],
  ])('reads %s', (_name, key, capitals, expected) => {
    const result = readableKey(key, capitals);

    expect(result).toBe(expected);
  });
});
