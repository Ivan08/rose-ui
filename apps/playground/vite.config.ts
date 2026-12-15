import tailwindcss from '@tailwindcss/vite';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { htmlIncludes } from './html-includes.ts';

const root = fileURLToPath(new URL('.', import.meta.url));

// Каждый *.html в корне — отдельная страница.
const pages = Object.fromEntries(
  readdirSync(root)
    .filter((file) => file.endsWith('.html'))
    .map((file) => [file.replace(/\.html$/, ''), resolve(root, file)]),
);

export default defineConfig({
  plugins: [htmlIncludes({ dir: resolve(root, 'partials') }), tailwindcss()],
  resolve: {
    // В разработке берём исходники JS-пакета напрямую, без предварительной сборки.
    alias: { '@rose-ui/js': resolve(root, '../../packages/js/src/index.ts') },
  },
  build: {
    rolldownOptions: { input: pages },
  },
});
