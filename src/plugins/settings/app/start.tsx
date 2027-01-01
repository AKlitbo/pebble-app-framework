/**
 * Starts a face's settings app: asks the phone for the page and the saved settings, reads them into the
 * Doc through the face's model, and hands everything to the face to draw.
 */

import { render } from 'preact';
import type { ComponentType, VNode } from 'preact';
import type { PanelCatalogue, SlotAssignment } from '../../../ts/readings/plugin-panels';
import { AppOpening } from './app.component.tsx';
import { ShellProvider } from './context.tsx';
import type { Host } from './host/host.models';
import { openSettings } from './host/open-settings';
import { FRESH_HANDOUT } from './plugins/handouts';
import { readPage } from './rows/page';
import type { Page } from './rows/page';
import type { Doc } from './store/doc';
import type { ShellAction, ShellState, Toast } from './store/shell';
import { readSettings } from './store/values';
import { loadSkinFonts } from './skin-fonts';
import type { FaceModel, Skin } from './app.models';
import { followWide } from './wide';

/** Everything the page opened with, read into the Doc, which the face draws its app from. */
export interface AppOpened<F, C> {
  page: Page;
  platform: string;
  doc: Doc<F>;
  /** The line the page opens with, or null for none. */
  toast: Toast<C> | null;
  /** True when the host cannot keep a save. */
  notKept: boolean;
  /** Where the last save the phone took put each reading. */
  handout: SlotAssignment;
  catalogue: PanelCatalogue;
}

/** What a face hands the start. */
export interface AppSetup<F, C extends { type: string }> {
  /** The face's name, for the title bar and the page's title. */
  name: string;
  /** The row types on the folded page the face draws or keeps itself, such as its builders. */
  keptTypes: string[];
  /** The fonts the face's skin loads, which its stylesheet names. */
  skin?: Skin;
  /**
   * The face's model for the watch the page opened from.
   *
   * @param platform The watch.
   * @return The model.
   */
  model(platform: string): FaceModel<F, C>;
  /**
   * Draws the app once everything is read.
   *
   * @param opened What the page opened with.
   * @return The app, under the face's store.
   */
  draw(opened: AppOpened<F, C>): VNode;
}

/** What a face on the shell's store hands `drawShell`. `T` is its toast, `S` its page state, and `A` its page's own actions. */
export interface ShellApp<F, C extends { type: string }, T extends Toast<C>, S extends ShellState<F, C, T>, A> {
  model: FaceModel<F, C>;
  /** The reducer for the shell's actions and the page's own. */
  reduce: (state: S, action: ShellAction<F, C> | A) => S;
  /**
   * The state the page opens on.
   *
   * @param doc The Doc as it was read.
   * @param toast The line the page opens with, or null.
   * @return The state.
   */
  start: (doc: Doc<F>, toast: T | null) => S;
  /** The phone, or the browser host in a browser, as the face handed it to `startSettingsApp`. */
  host: Host;
  /** The face's app, drawn under the shell's store. */
  App: ComponentType;
}

/**
 * The `draw` for a face on the shell's store: its app under `ShellProvider`, with everything the page opened with.
 *
 * @param app The face's model, reducer, opening state, host, and app.
 * @return The draw to hand `startSettingsApp`.
 */
export function drawShell<F, C extends { type: string }, T extends Toast<C>, S extends ShellState<F, C, T>, A>(app: ShellApp<F, C, T, S, A>): (opened: AppOpened<F, C>) => VNode {
  const { App } = app;

  return (opened) => (
    <ShellProvider
      model={app.model}
      reduce={app.reduce}
      start={() => app.start(opened.doc, opened.toast as T | null)}
      host={app.host}
      platform={opened.platform}
      page={opened.page}
      notKept={opened.notKept}
      assignment={opened.handout}
      catalogue={opened.catalogue}
    >
      <App />
    </ShellProvider>
  );
}

/**
 * Draws the app into an element once the phone has answered.
 *
 * @param setup What the face hands over.
 * @param host The phone, or the browser host in a browser.
 * @param root Where the app goes.
 * @return Resolves once the app is on the page.
 */
export async function startSettingsApp<F, C extends { type: string }>(setup: AppSetup<F, C>, host: Host, root: HTMLElement): Promise<void> {
  // the title bar and a line saying the settings are on their way, while the phone answers
  // textContent rather than replaceChildren, which a web view before Chrome 86 lacks
  root.textContent = '';
  // the wide layout's class goes on before anything draws, so the opening already sits in the wide frame
  followWide();
  render(<AppOpening name={setup.name} />, root);

  const opening = openSettings(host, () => waitForWatch(root, setup.name));

  // the fonts come while the phone answers, after the ask for the settings, and the words swap to each as it lands
  if (setup.skin) {
    loadSkinFonts(setup.skin);
  }

  const opened = await opening;
  const model = setup.model(opened.platform);
  const page = readPage(opened.page, opened.platform, setup.keptTypes);
  const catalogue = await host.readCatalogue();
  const read = model.read(opened.values, page, opened.platform, catalogue);
  const doc = { settings: readSettings(page, opened.values), face: read.face };

  if (page.unknown.length > 0) {
    console.warn('settings: the page has rows the app cannot draw: ' + page.unknown.join(', '));
  }

  document.title = setup.name + ' Settings';
  render(setup.draw({ page, platform: opened.platform, doc, toast: read.toast || null, notKept: Boolean(opened.notKept), handout: read.handout || FRESH_HANDOUT, catalogue }), root);
}

/**
 * Says the watch has not sent its settings in a card under the title bar, and waits for the wearer to try
 * again. No setting can be changed meanwhile, since the app is not drawn.
 */
function waitForWatch(root: HTMLElement, name: string): Promise<void> {
  return new Promise((resolve) => {
    const retry = () => {
      render(<AppOpening name={name} />, root);
      resolve();
    };

    render(<AppOpening name={name} onRetry={retry} />, root);
  });
}
