import tailwindcss from '@tailwindcss/vite';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { htmlIncludes } from './html-includes.ts';

const root = fileURLToPath(new URL('.', import.meta.url));

// Каждый *.html в корне — отдельная страница.
const pages = Object.fromEntries(
  readdirSync(root)
    .filter((file) => file.endsWith('.html'))
    .map((file) => [file.replace(/\.html$/, ''), resolve(root, file)]),
);

/**
 * `vite preview` отдаёт всё с `Cache-Control: no-cache`, и браузер на каждом переходе заново
 * проверяет и разбирает CSS (в Firefox это +10–17 мс на страницу). Файлы в /assets/ содержат
 * хэш в имени и не меняются — их можно кэшировать навсегда, как на настоящем сервере.
 */
function immutableAssets(): Plugin {
  return {
    name: 'rose:immutable-assets',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/assets/')) {
          const set = res.setHeader.bind(res);
          res.setHeader = (name, value) =>
            name.toLowerCase() === 'cache-control'
              ? set(name, 'public, max-age=31536000, immutable')
              : set(name, value);
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [htmlIncludes({ dir: resolve(root, 'partials') }), tailwindcss(), immutableAssets()],
  resolve: {
    // В разработке берём исходники JS-пакета напрямую, без предварительной сборки.
    alias: { '@rose-ui/js': resolve(root, '../../packages/js/src/index.ts') },
  },
  build: {
    rolldownOptions: { input: pages },
  },
});
