import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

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
      output: {
        codeSplitting: false,
      },
    },
  },
});
