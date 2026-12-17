import type { Plugin } from 'vite';

/**
 * Сайт в подпапке (GitHub Pages: https://<owner>.github.io/<repo>/).
 *
 * Ссылки в разметке и в документации написаны от корня сайта (`/orders.html`, `/docs/install.html`).
 * Свои ресурсы (`/src/main.ts` → `/assets/…`) Vite переписывает сам по опции `base`, а ссылки
 * между страницами — нет. Этот плагин дописывает базовый путь в готовые файлы сборки:
 * HTML-страницы, Markdown документации и llms.txt. При `base: '/'` ничего не делает.
 */
export function basePath(base: string): Plugin {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  // Путь от корня: один «/», дальше не «/» (не //cdn…) и ещё не начинается с базового пути.
  const rooted = (path: string) => !path.startsWith('//') && !path.startsWith(prefix);
  const withBase = (path: string) => prefix + path.slice(1);

  const html = (source: string) =>
    source
      // href="/…", src="/…", action="/…", data-…="/…"
      .replace(
        /(\s(?:href|src|action|poster|data-[\w-]+)=)(["'])(\/[^"']*)\2/g,
        (match, attr: string, quote: string, path: string) =>
          rooted(path) ? `${attr}${quote}${withBase(path)}${quote}` : match,
      )
      // Правила предзагрузки страниц: { "href_matches": "/*" }
      .replace(/("href_matches":\s*")(\/[^"]*)"/g, (match, head: string, path: string) =>
        rooted(path) ? `${head}${withBase(path)}"` : match,
      );

  // Markdown-ссылки [текст](/docs/…) в .md и llms.txt
  const markdown = (source: string) =>
    source.replace(/\]\((\/[^)\s]*)\)/g, (match, path: string) =>
      rooted(path) ? `](${withBase(path)})` : match,
    );

  return {
    name: 'rose:base-path',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      if (prefix === '/') return;
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || typeof file.source !== 'string') continue;
        // В HTML страниц документации лежит и исходный Markdown (кнопка «Скопировать для агента»)
        if (file.fileName.endsWith('.html')) file.source = markdown(html(file.source));
        else if (/\.(md|txt)$/.test(file.fileName)) file.source = markdown(file.source);
      }
    },
  };
}
