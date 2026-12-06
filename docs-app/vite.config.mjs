import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { highlight } from './highlight.mjs';

const kit = resolve(import.meta.dirname, '..');

// The docs app at /react/. Examples import the kit by its published paths; here they resolve to src/.
export default defineConfig({
  root: import.meta.dirname,
  base: '/react/',
  publicDir: resolve(import.meta.dirname, 'public'),
  // The docs shell imports the main site's logo, icons and kit list from ../../landing/src.
  server: {
    port: 4910,
    strictPort: true,
    fs: { allow: [kit, resolve(kit, '../../landing/src'), resolve(kit, '../../core/src')] },
  },
  resolve: {
    alias: [
      { find: /^@wovenui\/react\/(components|services|utils)\/(.*)$/, replacement: resolve(kit, 'src/$1/$2') },
      { find: /^@wovenui\/react$/, replacement: resolve(kit, 'src/index.ts') },
    ],
  },
  plugins: [highlight(), react()],
  build: {
    outDir: resolve(kit, 'dist-docs'),
    emptyOutDir: true,
  },
});
