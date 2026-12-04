import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

const CORE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'core');

export default defineConfig({
  plugins: [preact()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'ui',
    emptyOutDir: false,
    sourcemap: false,
    minify: true,
    lib: {
      entry: 'src/ui/main.jsx',
      formats: ['es'],
      fileName: () => 'app.js',
    },
    rollupOptions: {
      // core/ stays out of the bundle: the page imports the very modules the server runs (served at /core/,
      // copied beside the page by `qb snapshot`), so a change there needs no rebuild.
      external: (id, importer, resolved) => resolved && id.startsWith(CORE + path.sep),
      output: {
        paths: (id) => (id.startsWith(CORE + path.sep) ? `../core/${path.relative(CORE, id).split(path.sep).join('/')}` : id),
        codeSplitting: false,
      },
    },
  },
});
