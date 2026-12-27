// stands in for a sass compiler, handing a .fake file's text back as CSS the way one hands back compiled sass
import fs from 'node:fs';
import type { Plugin } from 'esbuild';

const fakeCss: Plugin = {
  name: 'fake-css',
  setup(build) {
    build.onLoad({ filter: /\.fake$/ }, (args) => ({ contents: fs.readFileSync(args.path, 'utf8'), loader: 'css' }));
  },
};

export default [fakeCss];
