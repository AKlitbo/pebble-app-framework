/**
 * Specs for the dev plugin's switches.
 *
 * `--dev` is the only way into a dev build, so what is worth pinning is that a build without it gives a
 * face nothing but `DEV_MODE` 0 whatever the unit's paf.dev.config.json holds, that a build with it
 * gives the clock and the walk the C reads, and that a setting the plugin would quietly misread stops
 * the dev build instead. The file is committed, so a `mode` in it has to stop every build, since it
 * would read as on in a file that cannot turn it on, while any other slip must not stop a release.
 * One file holds a whole lib's harness, so each face's entry has to reach that face alone, and an
 * entry for a face the unit does not have has to stop a dev build. A lib's face can keep a file of its
 * own in its folder, which has to go over the lib's the way an entry does, and a face with both a file
 * and an entry has to stop a dev build, since one of them would never be read.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { tempDir } from '../../ts/testing/temp-dir.ts';
import { DEFAULTS, devDefines, devPanels, isDevDefine, readDate, readDevHarness, switchesFor, unitDevSwitches } from './dev-switches.ts';

const FILE = 'mosaic/paf.dev.config.json';

/** A unit folder holding the two files, each left out when it is undefined. */
function unitWith(config: unknown, devConfig: unknown): string {
  const unit = tempDir('dev-switches-');

  if (config !== undefined) {
    fs.writeFileSync(path.join(unit, 'paf.config.json'), JSON.stringify(config));
  }

  if (devConfig !== undefined) {
    fs.writeFileSync(path.join(unit, 'paf.dev.config.json'), JSON.stringify(devConfig));
  }

  return unit;
}

/**
 * A lib listing the dev plugin, with its two faces in folders of their own beside it, and a
 * paf.dev.config.json for the lib and for each face given one, each left out when it is undefined.
 */
function libWith(libDev: unknown, faceDevs: Record<string, unknown>): string {
  const root = tempDir('dev-switches-lib-');
  const lib = path.join(root, 'libs', 'mosaic');

  fs.mkdirSync(lib, { recursive: true });
  fs.writeFileSync(path.join(lib, 'paf.lib.json'), JSON.stringify({ faces: ['../../watchfaces/gridlock', '../../watchfaces/sidereel'], plugins: { dev: {} } }));

  if (libDev !== undefined) {
    fs.writeFileSync(path.join(lib, 'paf.dev.config.json'), JSON.stringify(libDev));
  }

  for (const face of ['gridlock', 'sidereel']) {
    const dir = path.join(root, 'watchfaces', face);

    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'pebble.appinfo.json'), JSON.stringify({ name: face }));

    if (faceDevs[face] !== undefined) {
      fs.writeFileSync(path.join(dir, 'paf.dev.config.json'), JSON.stringify(faceDevs[face]));
    }
  }

  return lib;
}

describe('readDevHarness', () => {
  const FACES = ['gridlock', 'sidereel'];

  /** An empty file is a harness with nothing picked yet, so a dev build gets no walk and the default clock. */
  test('reads an empty file as no walk on the default clock', () => {
    const result = readDevHarness({}, FILE, () => FACES);

    expect(result).toEqual({ unit: { ...DEFAULTS, walk: null, hour: 8, minute: 0 }, faces: {} });
  });

  /** A clock written with a leading zero reads as a broken octal number in C, so the build hands over the plain number. */
  test('reads the clock as the hour and minute', () => {
    const result = readDevHarness({ walk: 'themes', clock: '09:08' }, FILE, () => FACES);

    expect(result.unit).toEqual({ ...DEFAULTS, walk: 'themes', hour: 9, minute: 8 });
  });

  /** One committed file holds a lib's harness, so a face with a walk and clock of its own needs an entry that keeps the rest. */
  test('reads a face entry over the unit\'s settings', () => {
    const result = readDevHarness({ walk: 'themes', faces: { gridlock: { walk: 'modules', clock: '20:42' }, sidereel: { clock: '10:10' } } }, FILE, () => FACES);

    expect(result.faces).toEqual({ gridlock: { ...DEFAULTS, walk: 'modules', hour: 20, minute: 42 }, sidereel: { ...DEFAULTS, walk: 'themes', hour: 10, minute: 10 } });
  });

  /** A face that takes screenshots without the unit's walk has to be able to turn it off in its own entry. */
  test('takes a face entry\'s null walk as no walk', () => {
    const result = readDevHarness({ walk: 'themes', faces: { gridlock: { walk: null } } }, FILE, () => FACES);

    expect(result.faces.gridlock).toEqual({ ...DEFAULTS, walk: null, hour: 8, minute: 0 });
  });

  /** The file is committed, so a mode in it would read as dev mode on in every build while each one builds with it off. */
  test.each([[true], [false]])('refuses a mode of %j and points at --dev', (mode) => {
    const call = () => readDevHarness({ mode, walk: 'themes' }, FILE, () => FACES);

    expect(call).toThrow("mosaic/paf.dev.config.json sets mode. Dev mode comes from the build's --dev flag, so a committed file never turns it on. Drop mode from the file and build with paf build <face> --dev");
  });

  /** A face entry takes no faces of its own, and a misspelt setting there would leave that face on the unit's walk. */
  test.each([['wlak'], ['faces']])('refuses %s in a face entry', (key) => {
    const call = () => readDevHarness({ faces: { gridlock: { [key]: 'modules' } } }, FILE, () => FACES);

    expect(call).toThrow(`mosaic/paf.dev.config.json sets gridlock's ${key}, which the dev plugin does not read. It reads walk, clock`);
  });

  /** A face renamed or mistyped in the file would quietly take the unit's settings, so the message lists what is there. */
  test('refuses an entry for a face the unit does not have, naming its faces', () => {
    const call = () => readDevHarness({ faces: { gridlok: { walk: 'modules' } } }, FILE, () => FACES);

    expect(call).toThrow('mosaic/paf.dev.config.json has an entry for gridlok, which is not a face in the unit. The unit\'s faces are gridlock, sidereel');
  });

  /** The walk becomes part of a macro name, so anything but a lowercase name would not compile. */
  test.each([['Themes'], ['tap-walk'], [''], [1]])('refuses the walk %j', (walk) => {
    const call = () => readDevHarness({ walk }, FILE, () => FACES);

    expect(call).toThrow(/sets walk to .*It takes the walk's name in lowercase/);
  });

  /** An hour past 23 or a minute past 59 would pin a time the watch can never show, and the docs promise HH:MM. */
  test.each([['24:00'], ['8:00'], ['08:60'], ['8'], ['08:0'], [800], [null]])('refuses the clock %j', (clock) => {
    const call = () => readDevHarness({ clock }, FILE, () => FACES);

    expect(call).toThrow(/sets clock to .*It takes a 24-hour HH:MM/);
  });
});

describe('devDefines', () => {
  /** A face's own C walk by the same name would take the taps too, and the two would fight over every step. */
  test('marks a walk the file lists for the plugin alone', () => {
    const switches = readDevHarness({ walk: 'presets', walks: { presets: { steps: [{ layout: 'a' }, { layout: 'b' }] } } }, FILE, () => []).unit;

    const result = devDefines(switches);

    expect(result).toEqual({ DEV_MODE: 1, DEV_TIME_HOUR: 8, DEV_TIME_MIN: 0, DEV_WALK_FROM_CONFIG: 1 });
  });
});

describe('readDate', () => {
  /** The watch's struct tm carries the weekday and the day of the year, and a date panel draws both. */
  test('works out the weekday and the day of the year', () => {
    const result = readDate('2026-07-13', FILE, '');

    expect(result).toEqual({ year: 2026, month: 7, day: 13, weekday: 1, yearDay: 193 });
  });

  /** A leap day is a real date, and the day after it lands a day later than in any other year. */
  test('takes a leap day', () => {
    const result = readDate('2028-02-29', FILE, '');

    expect(result).toEqual({ year: 2028, month: 2, day: 29, weekday: 2, yearDay: 59 });
  });

  /** A date that does not exist would land on the watch as a day the calendar panels cannot place. */
  test('refuses a day the month does not have', () => {
    const call = () => readDate('2026-02-29', FILE, "gridlock's ");

    expect(call).toThrow(`${FILE} sets gridlock's date to "2026-02-29". It takes a real date as YYYY-MM-DD`);
  });
});

describe('a face entry over the top of the file', () => {
  /** A lib shares one file, so a face that changes one setting or one store must keep the rest of the top's. */
  test('takes each setting, store, and walk it leaves out from the top', () => {
    const file = {
      settings: { APPEARANCE_THEME: 1, CLOCK_TIME_FORMAT: 2 },
      stores: { phone: { battery: 84 }, system: { battery: 64 } },
      walks: { presets: { steps: [{ layout: 'a' }, { layout: 'b' }] } },
      faces: { gridlock: { settings: { CLOCK_TIME_FORMAT: 1 }, stores: { phone: { battery: 20 } }, walks: { night: { steps: [{ layout: 'c' }, { layout: 'd' }] } } } },
    };

    const result = readDevHarness(file, FILE, () => ['gridlock']).faces.gridlock;

    expect(result.settings).toEqual({ APPEARANCE_THEME: 1, CLOCK_TIME_FORMAT: 1 });
    expect([result.stores.phone, result.stores.system]).toEqual([{ battery: 20 }, { battery: 64, charging: false, bluetooth: true, alarmIn: null }]);
    expect(Object.keys(result.walks)).toEqual(['presets', 'night']);
  });

  /** Pictures shot on another clock come from a walk that carries it, so picking the walk is the one edit. */
  test('puts a picked walk\'s own clock, date, and settings over the face\'s', () => {
    const file = { faces: { gridlock: { walk: 'clocks', clock: '20:42', settings: { APPEARANCE_THEME: 1 }, walks: { clocks: { clock: '10:09', date: '2026-07-13', settings: { CLOCK_TIME_FORMAT: 1 }, panels: 'all' } } } } };

    const result = switchesFor(readDevHarness(file, FILE, () => ['gridlock']), 'gridlock');

    expect([result.hour, result.minute, result.date?.day, result.settings]).toEqual([10, 9, 13, { APPEARANCE_THEME: 1, CLOCK_TIME_FORMAT: 1 }]);
  });

  /** A walk nobody has picked yet still has to be right, or the slip only shows the day someone picks it. */
  test('refuses a slip in a walk that is not picked', () => {
    const file = { faces: { gridlock: { walks: { clocks: { clock: '10:9', panels: 'all' } } } } };

    const call = () => readDevHarness(file, FILE, () => ['gridlock']);

    expect(call).toThrow(`${FILE} sets gridlock's walks.clocks.clock to "10:9". It takes a 24-hour HH:MM`);
  });

  /** A step's own readings are only read once its walk is picked, so a slip in them has to stop the build before then. */
  test('refuses a slip in a step\'s own readings in a walk that is not picked', () => {
    const file = { walks: { shots: { steps: [{ layout: 'a' }, { layout: 'b', stores: { system: { battery: 140 } } }] } } };

    const call = () => readDevHarness(file, FILE, () => []);

    expect(call).toThrow(`${FILE} sets walks.shots.steps[1].stores.system.battery to 140. It takes a whole number from 0 to 100`);
  });

  /**
   * The watch dates each HRV reading back from the pinned clock. A walk that pins an earlier clock and
   * takes on the face's log would put it in the future, and was only caught once someone picked it.
   */
  test('refuses a walk not picked whose earlier clock the face\'s HRV log runs past', () => {
    const file = { clock: '20:42', stores: { health: { hrvLog: [{ from: '20:00', ms: [40] }] } }, walks: { clocks: { clock: '10:09', panels: 'all' } } };

    const call = () => readDevHarness(file, FILE, () => []);

    expect(call).toThrow(`${FILE} pins walks.clocks.clock at 10:09, but the HRV log it shows has a reading at 20:00`);
  });

  /** A step that pins an earlier clock and takes on the walk's log would put it in the future the same way. */
  test('refuses a step whose earlier clock the HRV log it takes on runs past', () => {
    const file = { clock: '20:42', stores: { health: { hrvLog: [{ from: '20:00', ms: [40] }] } }, walks: { shots: { steps: [{ layout: 'a' }, { clock: '09:00', layout: 'b' }] } } };

    const call = () => readDevHarness(file, FILE, () => []);

    expect(call).toThrow(`${FILE} pins walks.shots.steps[1].clock at 09:00, but the HRV log it shows has a reading at 20:00`);
  });

  /** The HRV log has to end by the clock the face runs on, which its own entry can move later than the top's. */
  test('checks a face\'s HRV log against the face\'s own clock', () => {
    const file = { faces: { gridlock: { clock: '20:42', stores: { health: { hrvLog: [{ from: '20:00', ms: [40] }] } } } } };

    const result = readDevHarness(file, FILE, () => ['gridlock']).faces.gridlock.stores.health?.hrvLog;

    expect(result).toEqual([{ minute: 1200, ms: 40, state: 'still', asleep: false }]);
  });
});

describe('unitDevSwitches', () => {
  /** The faces of a lib whose one committed file holds every face's harness. */
  const MOSAIC = () => ['gridlock', 'sidereel'];

  /** The C defines a build of the face gets, as the manifest build writes them. */
  const unitDevDefines = (unit: string, face: string, dev: boolean, faces?: () => string[]) => devDefines(unitDevSwitches(unit, face, dev, faces));

  /** The framework checked out on its own has neither file, and its fixtures still have to build. */
  test('gives DEV_MODE 0 for a folder with neither file', () => {
    const result = unitDevDefines(unitWith(undefined, undefined), 'probe', false);

    expect(result).toEqual({ DEV_MODE: 0 });
  });

  /** The harness is committed, so CI and a release build it too, and neither may come out in dev mode. */
  test('gives DEV_MODE 0 without --dev, whatever the harness picks', () => {
    const unit = unitWith({ plugins: { dev: {} } }, { walk: 'themes', clock: '20:42' });

    const result = unitDevDefines(unit, 'probe', false);

    expect(result).toEqual({ DEV_MODE: 0 });
  });

  /** A unit that lists the plugin needs no dev file for a dev build on the default clock. */
  test('takes the defaults with --dev and no paf.dev.config.json', () => {
    const unit = unitWith({ plugins: { dev: {} } }, undefined);

    const result = unitDevDefines(unit, 'probe', true);

    expect(result).toEqual({ DEV_MODE: 1, DEV_TIME_HOUR: 8, DEV_TIME_MIN: 0 });
  });

  /** Without the plugin the harness is never staged, so a dev build would fail far from its cause on a missing header. */
  test.each([[undefined], [false], [null], [true]])('refuses --dev when the dev plugin is listed as %j', (dev) => {
    const unit = unitWith({ plugins: dev === undefined ? { icons: {} } : { dev } }, undefined);

    const call = () => unitDevDefines(unit, 'probe', true);

    expect(call).toThrow(`--dev builds with the dev plugin's harness, but ${path.basename(unit)}/paf.config.json does not list the dev plugin. Add "dev": {} to its plugins and run paf sync`);
  });

  /** A mode in the committed file is a mistake about how dev mode turns on, so it stops every build, a release's included. */
  test.each([[{ mode: true }], [{ faces: { gridlock: { mode: true } } }]])('refuses a mode without --dev in %j', (devConfig) => {
    const unit = unitWith({ plugins: { dev: {} } }, devConfig);

    const call = () => unitDevDefines(unit, 'gridlock', false, MOSAIC);

    expect(call).toThrow(/paf\.dev\.config\.json sets (gridlock's )?mode\. Dev mode comes from the build's --dev flag/);
  });

  /** A slip in the harness only matters to a screenshot session, so it must not stop a release, and it must stop the dev build that would use it. */
  test('builds past a bad face entry without --dev and stops on it with --dev', () => {
    const unit = unitWith({ plugins: { dev: {} } }, { faces: { ridgeline: { walk: 'themes' } } });

    const result = unitDevDefines(unit, 'gridlock', false, MOSAIC);
    const call = () => unitDevDefines(unit, 'gridlock', true, MOSAIC);

    expect(result).toEqual({ DEV_MODE: 0 });
    expect(call).toThrow(`${path.basename(unit)}/paf.dev.config.json has an entry for ridgeline, which is not a face in the unit. The unit's faces are gridlock, sidereel`);
  });

  /** A file that does not parse has no mode to find, and a release has no use for the rest of it. */
  test('builds past a paf.dev.config.json that is not valid JSON without --dev', () => {
    const unit = unitWith({ plugins: { dev: {} } }, undefined);

    fs.writeFileSync(path.join(unit, 'paf.dev.config.json'), '{ "walk": "themes", }');

    const result = unitDevDefines(unit, 'probe', false);

    expect(result).toEqual({ DEV_MODE: 0 });
  });

  /** A broken file would otherwise surface on a dev build as a JSON stack trace that names no file. */
  test('names the unit\'s paf.dev.config.json when it is not valid JSON with --dev', () => {
    const unit = unitWith({ plugins: { dev: {} } }, undefined);

    fs.writeFileSync(path.join(unit, 'paf.dev.config.json'), '{ "walk": "themes", }');

    const call = () => unitDevDefines(unit, 'probe', true);

    expect(call).toThrow(`${path.basename(unit)}/paf.dev.config.json could not be read: `);
  });

  /** A mode left in paf.config.json's block is read nowhere, so it would look on and build off. */
  test('refuses switches left in the plugin\'s block in paf.config.json', () => {
    const unit = unitWith({ plugins: { dev: { mode: true } } }, undefined);

    const call = () => unitDevDefines(unit, 'probe', false);

    expect(call).toThrow(`${path.basename(unit)}/paf.config.json gives the dev plugin settings, which the build reads from paf.dev.config.json beside it`);
  });

  /** The lib's one committed file has to give each face its own walk and clock on a dev build. */
  test('gives each face in a lib its own entry or the unit\'s settings', () => {
    const unit = unitWith({ plugins: { dev: {} } }, { walk: 'themes', faces: { gridlock: { walk: 'modules', clock: '20:42' } } });

    const result = [unitDevDefines(unit, 'gridlock', true, MOSAIC), unitDevDefines(unit, 'sidereel', true, MOSAIC)];

    expect(result).toEqual([
      { DEV_MODE: 1, DEV_TIME_HOUR: 20, DEV_TIME_MIN: 42, DEV_TAP_WALK_MODULES: 1 },
      { DEV_MODE: 1, DEV_TIME_HOUR: 8, DEV_TIME_MIN: 0, DEV_TAP_WALK_THEMES: 1 },
    ]);
  });
});

describe('unitDevSwitches with a face\'s own file', () => {
  /** The faces of the lib libWith lays out. */
  const MOSAIC = () => ['gridlock', 'sidereel'];

  /** A face's own file stands in for its entry, so it has to take the lib's settings it leaves out and reach that face alone. */
  test('lays a face\'s own file over the lib\'s and leaves the other face on the lib\'s', () => {
    const lib = libWith({ walk: 'themes', clock: '20:42' }, { sidereel: { walk: 'reels' } });

    const result = [devDefines(unitDevSwitches(lib, 'gridlock', true, MOSAIC)), devDefines(unitDevSwitches(lib, 'sidereel', true, MOSAIC))];

    expect(result).toEqual([
      { DEV_MODE: 1, DEV_TIME_HOUR: 20, DEV_TIME_MIN: 42, DEV_TAP_WALK_THEMES: 1 },
      { DEV_MODE: 1, DEV_TIME_HOUR: 20, DEV_TIME_MIN: 42, DEV_TAP_WALK_REELS: 1 },
    ]);
  });

  /** A lib whose faces share nothing needs no file of its own, and its faces still get their harness. */
  test('reads a face\'s own file in a lib with no file of its own', () => {
    const lib = libWith(undefined, { gridlock: { clock: '10:09' } });

    const result = devDefines(unitDevSwitches(lib, 'gridlock', true, MOSAIC));

    expect(result).toEqual({ DEV_MODE: 1, DEV_TIME_HOUR: 10, DEV_TIME_MIN: 9 });
  });

  /** One of the two would be passed over without a word, so a dev build has to stop and name both. */
  test('refuses a face with a file of its own and an entry in the lib\'s', () => {
    const lib = libWith({ faces: { gridlock: { walk: 'themes' } } }, { gridlock: { walk: 'clocks' } });

    const call = () => unitDevSwitches(lib, 'gridlock', true, MOSAIC);

    expect(call).toThrow('gridlock has a paf.dev.config.json of its own, and mosaic/paf.dev.config.json has an entry for it too, so one of them would never be read. Move the entry into gridlock/paf.dev.config.json');
  });

  /** An entry list in a face's file would be read as settings for no face, so it has to stop the build rather than drop them. */
  test('refuses faces in a face\'s own file', () => {
    const lib = libWith(undefined, { gridlock: { faces: { sidereel: { walk: 'themes' } } } });

    const call = () => unitDevSwitches(lib, 'gridlock', true, MOSAIC);

    expect(call).toThrow('gridlock/paf.dev.config.json sets faces. A face\'s own file holds that face\'s settings alone');
  });

  /** The face's file is committed too, so a mode in it must stop a release the way one in the lib's does. */
  test('refuses a mode in a face\'s own file without --dev', () => {
    const lib = libWith({}, { sidereel: { mode: true } });

    const call = () => unitDevSwitches(lib, 'sidereel', false, MOSAIC);

    expect(call).toThrow('sidereel/paf.dev.config.json sets mode. Dev mode comes from the build\'s --dev flag');
  });

  /** The lib's tools read a face's panels through here, so a face's own block has to win over the lib's. */
  test('gives a lib\'s tool the face\'s own panels block', () => {
    const panels = (id: string) => ({ sizes: { '1x2': { id, crop: { left: 0, top: 0, width: 1, height: 1 } } }, ids: { steps: 1 } });
    const lib = libWith({ panels: panels('LIB_SIZE') }, { sidereel: { panels: { ...panels('OWN_SIZE'), pictures: 'resources/emery/vibrant' } } });

    const result = [devPanels(lib, 'gridlock', MOSAIC)?.sizes['1x2'].id, devPanels(lib, 'sidereel', MOSAIC)?.sizes['1x2'].id, devPanels(lib, 'sidereel', MOSAIC)?.pictures];

    expect(result).toEqual(['LIB_SIZE', 'OWN_SIZE', 'resources/emery/vibrant']);
  });
});

describe('isDevDefine', () => {
  /** An appinfo define with one of these names would turn dev mode on in a build without --dev. */
  test.each([['DEV_MODE'], ['DEV_TIME_HOUR'], ['DEV_TIME_MIN'], ['DEV_TAP_WALK_THEMES']])('counts %s as the build\'s', (name) => {
    const result = isDevDefine(name);

    expect(result).toBe(true);
  });

  /** A face's own fixture choices, such as which theme a shot forces, stay the face's. */
  test('leaves a face\'s own DEV_ name alone', () => {
    const result = isDevDefine('DEV_FORCE_THEME');

    expect(result).toBe(false);
  });
});
