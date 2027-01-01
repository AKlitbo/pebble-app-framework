/**
 * Specs for the Doc's settings half and what a save writes from the whole Doc.
 *
 * The save sends the settings rows with the face's own values laid over them, so a key the face writes has to
 * win over a row that happens to share it, and every other row still has to go. A reset that changes nothing
 * has to hand back the same Doc, or it leaves an undo step that does nothing.
 */

import { describe, expect, test } from 'vitest';
import { applySetting, writeDoc } from './doc';

describe('writeDoc', () => {
  /** A row sharing a key with the face would send the watch the row's stale copy over what the face worked out. */
  test('lays the face\'s values over the settings rows', () => {
    const model = { write: (face: { pin: boolean }) => ({ values: { LAYOUT_PIN: face.pin ? '1' : '0' }, refused: null, readings: 0, assignment: null }) };

    const result = writeDoc(model, { settings: { LAYOUT_PIN: '0', UNITS: 'metric' }, face: { pin: true } }).values;

    expect(result).toEqual({ LAYOUT_PIN: '1', UNITS: 'metric' });
  });
});

describe('applySetting', () => {
  /** A reset with every value already at its default would leave an undo step that changes nothing. */
  test('hands back the same Doc for a reset that changes nothing', () => {
    const doc = { settings: { FACE_COLOUR: 0 }, face: {} };

    const result = applySetting(doc, { type: 'reset', values: { FACE_COLOUR: 0 }, note: 'Reset face colours' }).doc;

    expect(result).toBe(doc);
  });
});
