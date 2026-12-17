import tailwindcss from '@tailwindcss/vite';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { htmlIncludes } from './html-includes.ts';
import { docsFiles, expandDocs, loadDocs } from './docs-md.ts';
import { basePath } from './base-path.ts';

const root = fileURLToPath(new URL('.', import.meta.url));

const guide = resolve(root, '../../docs/guide');

/**
 * Базовый путь сайта. Локально — корень; для GitHub Pages сборка получает подпапку репозитория
 * (ROSE_BASE=/rose-ui/, см. .github/workflows/pages.yml).
 */
const base = process.env.ROSE_BASE || '/';

// Каждый *.html в корне — отдельная страница; docs/*.html — страницы документации (заглушки `<!-- @docs slug -->`).
const htmlIn = (dir: string, prefix = '') =>
  readdirSync(resolve(root, dir))
    .filter((file) => file.endsWith('.html'))
    .map((file) => [prefix + file.replace(/\.html$/, ''), resolve(root, dir, file)]);
const pages = Object.fromEntries([...htmlIn('.'), ...htmlIn('docs', 'docs/')]);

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
        if (req.url?.includes('/assets/')) {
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
  base,
  plugins: [
    htmlIncludes({
      dir: resolve(root, 'partials'),
      expand: (html) => expandDocs(html, loadDocs(guide)),
    }),
    docsFiles({ dir: guide }),
    tailwindcss(),
    immutableAssets(),
    basePath(base),
  ],
  resolve: {
    // В разработке берём исходники JS-пакета напрямую, без предварительной сборки.
    alias: { '@rose-ui/js': resolve(root, '../../packages/js/src/index.ts') },
  },
  build: {
    rolldownOptions: { input: pages },
  },
});
