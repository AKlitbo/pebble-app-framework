/**
 * The loader a face's own settings page opens with, which runs in the Pebble app's web view.
 *
 * The Pebble app opens config.html from the pbw, and this is the script inside it. It holds no face
 * code. It waits for the phone code to be up, asks it for the page's app in chunks over the settings
 * page bridge, joins and unzips them, and runs the app. The app finds the same ask function on
 * `window.ownPageAsk` and uses it for everything after.
 *
 * The phone build bundles it with esbuild into the page's inline script, so it is browser code that
 * never runs under node. The pure pieces are exported, so a spec drives them without a web view.
 */

import { gunzipSync } from 'fflate';

/** How the page asks the phone code for something, which resolves to the host's result. */
export type OwnPageAsk = (method: string, params?: unknown) => Promise<unknown>;

/** What the page sends the phone code for each ask. */
export interface BridgeMessage {
  method: string;
  params: unknown;
}

/** The part of the Pebble app's page-side `Pebble` the loader uses, any of which an old app may lack. */
export interface PageBridge {
  sendMessage?: (target: string, message: BridgeMessage) => Promise<unknown>;
  readyTargets?: () => string[];
  addEventListener?: (type: string, listener: (event: { target?: string }) => void) => void;
}

/** The window as the loader sees it. */
export interface LoaderWindow {
  Pebble?: PageBridge;
  ownPageAsk?: OwnPageAsk;
  document: Document;
  DecompressionStream?: typeof DecompressionStream;
}

/** What the first chunk's reply holds, which says how many more there are. */
interface PageChunk {
  data: string;
  count: number;
}

/** What the loader shows when the Pebble app has no settings page bridge. */
export const NO_BRIDGE = 'Update the Pebble app to change these settings.';

/** What the loader puts ahead of the reason when the page cannot open. */
export const OPEN_FAILED = 'Settings could not open: ';

/** The id of the element the loader writes into and the app draws in. */
export const APP_ID = 'app';

/**
 * Whether a reply means the phone code had no listener yet, which is worth one more ask.
 *
 * The bridge answers `{ error }` with no `ok` field when nothing on the phone heard the message, so
 * that and an empty reply are asked again. The host's own refusals carry `ok: false` and are not.
 *
 * @param reply What the bridge answered.
 * @return True when the ask should go once more.
 */
export function bridgeNotReady(reply: unknown): boolean {
  if (reply === null || reply === undefined) {
    return true;
  }

  return typeof reply === 'object' && 'error' in reply && !('ok' in reply);
}

/** The reason a reply that is not `{ ok: true }` gives, or a plain one when it gives none. */
function replyError(reply: unknown): string {
  const error = reply !== null && typeof reply === 'object' ? (reply as { error?: unknown }).error : undefined;

  return typeof error === 'string' && error ? error : 'no reply';
}

/**
 * Makes the ask function the loader and the app share.
 *
 * Each ask goes once, and once more on a reply that says the phone code was not listening yet. A
 * reply that is still not `{ ok: true, result }` after that throws with the host's reason.
 *
 * @param send Sends one message to the phone code, normally through `Pebble.sendMessage('pkjs', ...)`.
 * @return The ask function.
 */
export function makeAsk(send: (message: BridgeMessage) => Promise<unknown>): OwnPageAsk {
  return async (method, params = {}) => {
    const message = { method, params };
    let reply = await send(message);

    if (bridgeNotReady(reply)) {
      reply = await send(message);
    }

    if (reply === null || typeof reply !== 'object' || (reply as { ok?: unknown }).ok !== true) {
      throw new Error(replyError(reply));
    }

    return (reply as { result?: unknown }).result;
  };
}

/** Refuses a chunk reply that is not the shape the host sends, rather than joining garbage. */
function readChunk(result: unknown): PageChunk {
  const chunk = result as Partial<PageChunk> | null;

  if (!chunk || typeof chunk.data !== 'string' || typeof chunk.count !== 'number' || chunk.count < 1) {
    throw new Error('the page came back in a shape the loader does not know');
  }

  return chunk as PageChunk;
}

/**
 * Asks for every chunk of the page's app in turn and joins them.
 *
 * The first reply says how many chunks there are, so the rest are asked for one at a time after it.
 *
 * @param ask The ask function.
 * @return The app, gzipped, in base64.
 */
export async function fetchPage(ask: OwnPageAsk): Promise<string> {
  const first = readChunk(await ask('page', { chunk: 0 }));
  const parts = [first.data];

  for (let index = 1; index < first.count; index++) {
    parts.push(readChunk(await ask('page', { chunk: index })).data);
  }

  return parts.join('');
}

/**
 * Turns base64 text back into its bytes.
 *
 * @param text The base64 text.
 * @return The bytes.
 */
export function decodeBase64(text: string): Uint8Array {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

/**
 * Unzips gzipped bytes into the text they hold.
 *
 * The web view's own DecompressionStream does it when it has one. The Pebble app runs on iOS 15.6 and
 * later, but Safari's web view only has DecompressionStream from iOS 16.4, so an iPhone on iOS 15.6
 * to 16.3 has none. Nor does an Android web view from before Chrome 80. fflate's inflate, bundled
 * into the loader, does it on those.
 *
 * @param bytes The gzipped bytes.
 * @param Stream The web view's DecompressionStream, or undefined when it has none.
 * @return The text, read as UTF-8.
 */
export async function gunzipText(bytes: Uint8Array, Stream: typeof DecompressionStream | undefined): Promise<string> {
  if (Stream) {
    const body = new Response(bytes as BodyInit).body as ReadableStream<BufferSource>;

    return new Response(body.pipeThrough(new Stream('gzip'))).text();
  }

  return new TextDecoder().decode(gunzipSync(bytes));
}

/** How long the page waits for the phone code to say it is up before it asks anyway. */
export const PKJS_WAIT_MS = 15000;

/**
 * Resolves once the phone code is up and can hear the page.
 *
 * A bridge that can say neither which scripts are up nor when one comes up is asked straight away. One
 * that never says pkjs is up, such as phone code that crashed, is asked after PKJS_WAIT_MS anyway, so
 * the ask fails with a reason the page shows rather than leave the wearer on the loading line.
 *
 * @param bridge The page-side `Pebble`.
 * @return Resolves at once when pkjs is already among the ready targets, otherwise on its ready event or after the wait.
 */
export function whenPkjsUp(bridge: PageBridge): Promise<void> {
  return new Promise((resolve) => {
    if ((bridge.readyTargets && bridge.readyTargets().indexOf('pkjs') !== -1) || (!bridge.readyTargets && !bridge.addEventListener)) {
      resolve();
      return;
    }

    setTimeout(resolve, PKJS_WAIT_MS);
    bridge.addEventListener?.('ready', (event) => {
      if (event.target === 'pkjs') {
        resolve();
      }
    });
  });
}

/**
 * Opens the face's settings page: fetches the app from the phone code and runs it.
 *
 * A Pebble app with no bridge, such as the emulator's or an old one, gets a line saying to update it.
 * Anything that goes wrong after that is written into the page, so the wearer never sits on the
 * loading line.
 *
 * @param win The web view's window.
 * @return Resolves once the app has run, or the page says why it could not.
 */
export async function startLoader(win: LoaderWindow): Promise<void> {
  const root = win.document.getElementById(APP_ID) as HTMLElement;
  const bridge = win.Pebble;

  if (!bridge || typeof bridge.sendMessage !== 'function') {
    root.textContent = NO_BRIDGE;
    return;
  }

  try {
    await whenPkjsUp(bridge);

    const sendMessage = bridge.sendMessage.bind(bridge);
    const ask = makeAsk((message) => sendMessage('pkjs', message));
    const text = await gunzipText(decodeBase64(await fetchPage(ask)), win.DecompressionStream);

    win.ownPageAsk = ask;
    // the app is the face's own bundle, handed over by its own phone code
    new Function(text)();
  } catch (error) {
    root.textContent = OPEN_FAILED + (error instanceof Error ? error.message : String(error));
  }
}
