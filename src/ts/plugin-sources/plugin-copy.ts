/**
 * The phone's copy of what each plugin last served: its name, and for each of its sources the
 * instances it sent with their names and values as text.
 *
 * The settings page cannot read a source itself, and `enumeratePlugins` lists what a plugin declares
 * rather than what it holds, so the Plugin panel editor lists instances and values from this copy. The
 * placed panels' own subscriptions keep it fresh, and a read the editor asks for over the config page
 * bridge fills in the rest. It lives in localStorage, so it outlasts a restart of the phone code.
 */

import type { SourceEnvelope } from './types';
import { instancesOf, propertiesOf, textShape } from '../plugin-shapes/shapes';
import { hasRange, isBarePercent, readingOf } from './reading-text';
import { WIRE_CAPS } from '../pkjs/wire';
import type { ReadingText } from './reading-text';

/** The key the copy is saved under. */
export const PLUGIN_COPY_KEY = 'readings:pluginCopy';

/** The most instances kept for one source, which is about as many as a wearer scrolls through. */
export const COPY_INSTANCES_MAX = 60;

/** The most characters a value is kept at, which is more than a slot shows. */
const COPY_VALUE_MAX = 24;

/**
 * What kind of number a property is, which decides the gauge choices the editor offers: a number with
 * a range, a bare percentage that counts as 0 to 100, or a plain number with neither.
 */
export type NumberKind = 'number' | 'range' | 'percent';

/** One instance as the copy keeps it. */
export interface CopiedInstance {
  /** Its `instanceId`, or `#n` for its position when it has none. */
  id: string;
  /** Its `name` property, or empty. */
  name: string;
  /** Each property it sent, as the text a slot would show, unit included. */
  values: Record<string, string>;
  /**
   * Each property that is a number, and what kind. A property missing here was read and is not a
   * number. A saved copy can have none at all.
   */
  kinds?: Record<string, NumberKind>;
  /**
   * Each property that is a moment, in epoch seconds. Its text is the watch's to write, from its own clock
   * setting, so the copy keeps the moment and no text for it. A copy saved before it read one has none.
   */
  epochs?: Record<string, number>;
}

/**
 * What kind of number a reading is, from the same reading the driver draws, so the editor never offers
 * a choice the watch cannot draw.
 *
 * @param reading The reading from `readingOf`.
 * @return The kind, or undefined for a reading that is not a number.
 */
export function numberKind(reading: ReadingText): NumberKind | undefined {
  if (!reading.number) {
    return undefined;
  }

  if (hasRange(reading.number)) {
    return 'range';
  }

  return isBarePercent(reading.number) ? 'percent' : 'number';
}

/** What the copy keeps for one plugin. */
export interface CopiedPlugin {
  /** The plugin's name as last listed. */
  name: string;
  /** Each source it served, by `category/item`. */
  sources: Record<string, CopiedInstance[]>;
}

/** The whole copy, by plugin uuid, lowercase. */
export type PluginCopy = Record<string, CopiedPlugin>;

/** The storage the copy lives in, which a spec hands in. */
export interface CopyStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** The phone's localStorage, or null where there is none. */
function phoneStorage(): CopyStorage | null {
  return typeof localStorage === 'undefined' ? null : localStorage;
}

/** A saved source's instances, dropping any that is not one and reading one with no values as having none. */
function savedInstances(instances: unknown): CopiedInstance[] {
  const saved = (Array.isArray(instances) ? instances : []) as (Partial<CopiedInstance> | null)[];

  return saved
    .filter((instance): instance is Partial<CopiedInstance> => Boolean(instance) && typeof instance === 'object')
    .map((instance) => (instance.values && typeof instance.values === 'object' ? instance : { ...instance, values: {} }) as CopiedInstance);
}

/**
 * Reads the copy, falling back to empty for anything that does not look like one.
 *
 * @param storage Where it lives, normally localStorage.
 * @return The copy.
 */
export function loadCopy(storage: CopyStorage | null = phoneStorage()): PluginCopy {
  try {
    const parsed: unknown = storage ? JSON.parse(storage.getItem(PLUGIN_COPY_KEY) || '{}') : {};

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    // each plugin's entry is kept only when it has the shape the copy writes, and each of its instances
    // only when it is one, so a damaged one cannot throw where the page is built or on the next update
    const copy: PluginCopy = {};

    for (const [uuid, plugin] of Object.entries(parsed as Record<string, unknown>)) {
      const entry = plugin as Partial<CopiedPlugin> | null;

      if (entry && typeof entry === 'object' && entry.sources && typeof entry.sources === 'object' && !Array.isArray(entry.sources)) {
        const sources = Object.fromEntries(Object.entries(entry.sources).map(([source, instances]) => [source, savedInstances(instances)]));

        copy[uuid] = { ...entry, sources } as CopiedPlugin;
      }
    }

    return copy;
  } catch (error) {
    return {};
  }
}

/**
 * Turns an update into the instances the copy keeps, each value as the text a slot would show.
 *
 * @param envelope The update.
 * @return Up to COPY_INSTANCES_MAX instances.
 */
export function copiedInstances(envelope: SourceEnvelope | null): CopiedInstance[] {
  return instancesOf(envelope).slice(0, COPY_INSTANCES_MAX).map((instance, position) => {
    const properties = propertiesOf(instance) || {};
    const values: Record<string, string> = {};
    const kinds: Record<string, NumberKind> = {};
    const epochs: Record<string, number> = {};

    for (const property of Object.keys(properties)) {
      const reading = readingOf(properties[property], { uppercase: false });
      const text = [reading.value, reading.unit].filter((part) => part !== '').join(' ');
      const kind = numberKind(reading);

      if (text !== '') {
        values[property] = text.slice(0, COPY_VALUE_MAX);
      }

      if (kind) {
        kinds[property] = kind;
      }

      if (reading.kind === WIRE_CAPS.READINGS_KIND_TIMESTAMP && reading.epoch > 0) {
        epochs[property] = reading.epoch;
      }
    }

    const id = typeof instance.instanceId === 'string' && instance.instanceId !== '' ? instance.instanceId : `#${position}`;
    const copied: CopiedInstance = { id, name: textShape(properties.name, 'shortText') || '', values, kinds };

    return Object.keys(epochs).length > 0 ? { ...copied, epochs } : copied;
  });
}

/**
 * Keeps one source's latest instances for a plugin, and the plugin's name.
 *
 * @param uuid The plugin's uuid.
 * @param name Its name, or empty to keep the one saved.
 * @param source The source, as `category/item`.
 * @param instances What it sent.
 * @param storage Where the copy lives, normally localStorage.
 */
export function saveCopy(uuid: string, name: string, source: string, instances: CopiedInstance[], storage: CopyStorage | null = phoneStorage()): void {
  if (!storage || !uuid) {
    return;
  }

  const copy = loadCopy(storage);
  const key = uuid.toLowerCase();
  const plugin = copy[key] || { name: '', sources: {} };

  // a placed panel's subscription asks for only the fields it shows, and a plugin may send only those,
  // so each instance keeps the values it had and takes the new ones over them, rather than losing the
  // fields the editor listed from a full read
  const before = new Map((plugin.sources[source] || []).map((instance) => [instance.id, instance]));

  plugin.name = name || plugin.name;
  plugin.sources[source] = instances.map((instance) => {
    const old = before.get(instance.id);

    if (!old) {
      return instance;
    }

    // a property the new update sent decides its own kind and moment, and one it left out keeps the old ones
    const sent = new Set([...Object.keys(instance.values), ...Object.keys(instance.epochs || {})]);
    const kept = Object.fromEntries(Object.entries(old.kinds || {}).filter(([property]) => !sent.has(property)));
    const keptEpochs = Object.fromEntries(Object.entries(old.epochs || {}).filter(([property]) => !sent.has(property)));
    const epochs = { ...keptEpochs, ...(instance.epochs || {}) };
    // a property sent as a moment drops the text it had, so the old words never stand in for the new time
    const keptValues = Object.fromEntries(Object.entries(old.values).filter(([property]) => !Object.prototype.hasOwnProperty.call(instance.epochs || {}, property)));
    const merged: CopiedInstance = { id: instance.id, name: instance.name || old.name, values: { ...keptValues, ...instance.values }, kinds: { ...kept, ...(instance.kinds || {}) } };

    return Object.keys(epochs).length > 0 ? { ...merged, epochs } : merged;
  });
  copy[key] = plugin;

  try {
    storage.setItem(PLUGIN_COPY_KEY, JSON.stringify(copy));
  } catch (error) {
    // a full storage costs only the copy, which the next read in the editor fills again
    console.log('Readings: no room to keep the plugin copy');
  }
}

export default { loadCopy, saveCopy, copiedInstances, numberKind, PLUGIN_COPY_KEY, COPY_INSTANCES_MAX };
