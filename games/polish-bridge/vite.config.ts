import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  publicDir: resolve(here, '../shared/public'),
  build: {
    outDir: resolve(here, '../../public/polish-games/bridge'),
    emptyOutDir: true,
    assetsDir: '.',
    rollupOptions: {
      output: {
        // Content-hashed filenames bust browser cache on every build.
        entryFileNames: 'bridge.[hash].js',
        chunkFileNames: '[name].[hash].js',
        assetFileNames: '[name].[hash][extname]',
      },
    },
  },
});
