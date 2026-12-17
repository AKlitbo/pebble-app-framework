/**
 * The weather providers the phone can fetch from, by the name the Data Source select saves.
 *
 * The phone build writes its own copy of this file in place of the compiled one, for a face whose
 * appinfo lists its weather providers. That copy requires the listed ones alone, in the face's order,
 * so the rest never reach its bundle. A face with no list keeps this file as it is. An import of one
 * provider's own file anywhere else in the phone code would bring that provider back.
 *
 * That copy writes the named export alone, so this file has no default export. One here would read
 * as undefined on the phone.
 */

import openmeteo from './openmeteo';
import owm from './owm';
import weatherapi from './weatherapi';
import type { RequestFn, DoneFn, WeatherOpts } from '../util';

/** A provider module: the one fetch entry the dispatcher calls. */
export interface WeatherProvider {
  fetch: (opts: WeatherOpts, request: RequestFn, done: DoneFn) => void;
}

/** Each provider by its name. Empty on a face that takes its weather from a plugin alone, which never fetches. */
export const providers: Record<string, WeatherProvider> = { openmeteo, owm, weatherapi };
