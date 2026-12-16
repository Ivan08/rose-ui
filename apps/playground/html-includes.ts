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

export function htmlIncludes({ dir }: { dir: string }): Plugin {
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
      handler: (html, ctx) => renderIcons(markActiveNav(render(html), basename(ctx.filename))),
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

/** Пункт меню текущей страницы: aria-current="page" и open у его группы <details>. */
function markActiveNav(html: string, page: string): string {
  // Ищем в самом меню, а не с начала <aside>: там логотип тоже ссылается на /index.html
  const aside = html.indexOf('<aside class="sidebar');
  const start = aside < 0 ? -1 : html.indexOf('<nav', aside);
  if (start < 0) return html;
  const end = html.indexOf('</aside>', start);
  const hrefs = page === 'index.html' ? ['/index.html', '/'] : [`/${page}`];
  for (const href of hrefs) {
    const at = html.indexOf(`href="${href}"`, start);
    if (at < 0 || at > end) continue;
    const tag = html.lastIndexOf('<a ', at);
    let out = `${html.slice(0, tag)}<a aria-current="page" ${html.slice(tag + 3)}`;
    const group = out.lastIndexOf('<details', tag);
    if (group > start && out.indexOf('</details>', group) > tag) {
      out = `${out.slice(0, group)}<details open${out.slice(group + 8)}`;
    }
    return out;
  }
  return html;
}
