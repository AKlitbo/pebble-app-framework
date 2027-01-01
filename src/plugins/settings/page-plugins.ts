/**
 * The esbuild plugins a settings page on this plugin builds with, which the dev page and the framework's own
 * settings page build both use. A face whose appinfo names no `settingsPage.plugins` bundles with this file.
 */
import path from 'node:path';
import type { Plugin } from 'esbuild';
import * as sass from 'sass';

/** The shared style partials every stylesheet can use, the app's and the face's alike. */
const STYLES = path.join(import.meta.dirname, 'app', 'styles');

/** Compiles each .scss a component imports, with the shared partials on its load path. */
export const sassPlugin: Plugin = {
  name: 'sass',
  setup(build) {
    build.onLoad({ filter: /\.scss$/ }, (args) => {
      const result = sass.compile(args.path, { loadPaths: [STYLES], style: 'compressed' });

      return { contents: result.css, loader: 'css', watchFiles: result.loadedUrls.map((url) => url.pathname) };
    });
  },
};

export default [sassPlugin];
