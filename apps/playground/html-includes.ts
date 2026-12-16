import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { icon, icons } from '@rose-ui/icons';

/**
 * Минимальные HTML-партиалы для демо-страниц (не часть библиотеки):
 *   <!-- @include sidebar.html -->
 *   <!-- @include head.html title="Дашборд" -->   → {{ title }} внутри партиала
 *
 * Заодно делает при сборке то, что иначе делал бы скрипт уже после первой отрисовки
 * (и страница «прыгала» бы): вставляет SVG вместо <i data-icon="…"> и отмечает
 * в меню пункт текущей страницы (aria-current, раскрытая группа).
 */
const INCLUDE = /<!--\s*@include\s+([\w./-]+)((?:\s+[\w-]+="[^"]*")*)\s*-->/g;
const PARAM = /([\w-]+)="([^"]*)"/g;

export function htmlIncludes({
  dir,
  expand = (html) => html,
}: {
  dir: string;
  /** Разворачивает страницу до подстановки партиалов (страницы документации из Markdown). */
  expand?: (html: string) => string;
}): Plugin {
  const render = (html: string, depth = 0): string => {
    if (depth > 10) throw new Error('html-includes: слишком глубокая вложенность');
    return html.replace(INCLUDE, (_match, file: string, rawParams: string) => {
      const params = Object.fromEntries([...rawParams.matchAll(PARAM)].map((m) => [m[1], m[2]]));
      const partial = readFileSync(resolve(dir, file), 'utf8').replace(
        /\{\{\s*([\w-]+)\s*\}\}/g,
        (_m, key: string) => params[key] ?? '',
      );
      return render(partial, depth + 1);
    });
  };

  return {
    name: 'rose:html-includes',
    transformIndexHtml: {
      order: 'pre',
      handler: (html, ctx) =>
        renderIcons(markActiveNav(render(expand(html)), pagePath(ctx.path, ctx.filename))),
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(dir)) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

// Атрибуты разбираем по одному: в классах Tailwind бывает «>» ([[aria-pressed=true]>&]:block)
const ICON_TAG = /<i((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*>\s*<\/i>/g;

/** <i data-icon="x" class="…"></i> → <svg …> — те же правила, что у renderIcons() из @rose-ui/icons. */
function renderIcons(html: string): string {
  return html.replace(ICON_TAG, (match, rawAttrs: string) => {
    const name = /\bdata-icon="([\w-]+)"/.exec(rawAttrs)?.[1];
    if (!name || !(name in icons)) return match; // неизвестную оставим скрипту — он предупредит в консоли
    const own: Record<string, string> = {};
    for (const [, key, value] of rawAttrs.matchAll(PARAM)) {
      if (['class', 'style', 'aria-label', 'title'].includes(key)) own[key] = value;
    }
    if (own.title) {
      own['aria-label'] ??= own.title;
      delete own.title;
    }
    if (own['aria-label']) own.role = 'img';
    return icon(name, { ...own, 'data-icon': name });
  });
}

/**
 * Пункт меню текущей страницы: aria-current="page" и open у его группы <details>.
 * Ищем только внутри <nav> (логотип и карточка внизу меню тоже ссылаются на страницы).
 * Ссылки с якорем (/components.html#buttons) при сборке не отмечаем — какой из них
 * текущий, зависит от адреса в браузере; это делает main.ts. Группу при этом раскрываем.
 */
/** Путь страницы от корня сайта: /orders.html, /docs/install.html. */
function pagePath(path: string | undefined, filename: string): string {
  return path && path.endsWith('.html') ? path : `/${basename(filename)}`;
}

function markActiveNav(html: string, page: string): string {
  const aside = html.indexOf('<aside class="sidebar');
  const start = aside < 0 ? -1 : html.indexOf('<nav', aside);
  const end = start < 0 ? -1 : html.indexOf('</nav>', start);
  if (end < 0) return html;
  // Любая страница документации отмечает в меню пункт «Документация»
  const paths =
    page === '/index.html'
      ? ['/index.html', '/']
      : page.startsWith('/docs/')
        ? ['/docs/index.html']
        : [page];
  const links = [...html.slice(start, end).matchAll(/<a\s[^>]*href="([^"]*)"/g)]
    .map((m) => ({ at: start + m.index, href: m[1] }))
    .filter(({ href }) => paths.includes(href.split('#')[0]));
  if (!links.length) return html;
  const exact = links.find(({ href }) => !href.includes('#'));
  const at = (exact ?? links[0]).at;
  let out = exact ? `${html.slice(0, at)}<a aria-current="page" ${html.slice(at + 3)}` : html;
  const group = out.lastIndexOf('<details', at);
  if (group > start && out.indexOf('</details>', group) > at) {
    out = `${out.slice(0, group)}<details open${out.slice(group + 8)}`;
  }
  return out;
}
