import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

// Serve from ../shared so lessons.js is reachable at ./lessons.js in dev AND
// gets copied into the output in prod. Build output goes into the Astro project's
// public/polish-games/adventure/ so Astro serves the game at /polish-games/adventure/.
export default defineConfig({
  base: './',
  publicDir: resolve(here, '../shared/public'),
  build: {
    outDir: resolve(here, '../../public/polish-games/adventure'),
    emptyOutDir: true,
    assetsDir: '.',
    rollupOptions: {
      output: {
        entryFileNames: 'game.[hash].js',
        chunkFileNames: '[name].[hash].js',
        assetFileNames: '[name].[hash][extname]',
      },
    },
  },
});
