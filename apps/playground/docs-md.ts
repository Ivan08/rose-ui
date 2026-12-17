import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

/**
 * Документация из Markdown (docs/guide/*.md, формат — в docs/guide/README.md).
 *
 * Страница плейграунда docs/<slug>.html — заглушка из одной строки `<!-- @docs slug -->`;
 * expandDocs() разворачивает её в полную страницу (меню разделов, статья, оглавление, кнопки
 * копирования), дальше html-includes подставляет партиалы и иконки как для любой страницы.
 *
 * Для агентов тот же текст отдаётся как есть:
 *   /docs/<slug>.md  — страница в Markdown;
 *   /llms.txt        — оглавление (формат llmstxt.org);
 *   /llms-full.txt   — вся документация одним файлом.
 */

export interface DocPage {
  slug: string;
  title: string;
  /** Короткое название для меню (по умолчанию — title). */
  nav: string;
  description: string;
  group: string;
  order: number;
  /** Текст без шапки. */
  body: string;
}

const GROUPS = ['Начало', 'Основы', 'Компоненты', 'Шаблоны'];

export function loadDocs(dir: string): DocPage[] {
  if (!existsSync(dir)) return [];
  const pages = readdirSync(dir)
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
    .map((file) => parsePage(file.replace(/\.md$/, ''), readFileSync(resolve(dir, file), 'utf8')));
  const rank = (group: string) => (GROUPS.includes(group) ? GROUPS.indexOf(group) : GROUPS.length);
  return pages.sort(
    (a, b) => rank(a.group) - rank(b.group) || a.order - b.order || a.slug.localeCompare(b.slug),
  );
}

function parsePage(slug: string, source: string): DocPage {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  const meta: Record<string, string> = {};
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const kv = /^([\w-]+):\s*(.*)$/.exec(line);
      if (kv) meta[kv[1]] = kv[2].trim().replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  return {
    slug,
    title: meta.title || slug,
    nav: meta.nav || meta.title || slug,
    description: meta.description || '',
    group: meta.group || 'Основы',
    order: Number(meta.order) || 0,
    body: (match ? source.slice(match[0].length) : source).replace(/^\s+/, ''),
  };
}

/** Страница как Markdown для агентов: заголовок и описание вместо YAML-шапки. */
export function pageMarkdown(page: DocPage): string {
  const lead = page.description ? `> ${page.description}\n\n` : '';
  return `# ${page.title}\n\n${lead}${page.body.trimEnd()}\n`;
}

export function llmsIndex(pages: DocPage[]): string {
  const lines = [
    '# Rose UI',
    '',
    '> Библиотека-шаблон для админ-панелей на Tailwind CSS v4: CSS-классы компонентов (`btn`, `card`, `table`…), поведения на data-атрибутах (`@rose-ui/js`, без зависимостей), свои иконки (`@rose-ui/icons`), два стиля оформления (`data-style="petal|rail"`), светлая и тёмная темы.',
    '',
    'Как пользоваться: разметка — обычный HTML с классами библиотеки и утилитами Tailwind; поведение включается одним вызовом `initRose()` и атрибутами `data-rose-*`; иконки — `<i data-icon="имя"></i>`. Читай оглавление ниже и только страницы нужных компонентов; вся документация одним файлом — /llms-full.txt (большой, для агентов с длинным контекстом).',
  ];
  for (const group of [...new Set(pages.map((p) => p.group))]) {
    lines.push('', `## ${group}`, '');
    for (const page of pages.filter((p) => p.group === group)) {
      const size = `≈${Math.max(1, Math.round(pageMarkdown(page).length / 1000))} тыс. знаков`;
      lines.push(
        `- [${page.title}](/docs/${page.slug}.md): ${page.description ? `${page.description} ` : ''}(${size})`,
      );
    }
  }
  return `${lines.join('\n')}\n`;
}

export function llmsFull(pages: DocPage[]): string {
  const head = llmsIndex(pages).split('\n## ')[0].trimEnd();
  const parts = pages.map((page) => `${pageMarkdown(page)}\nИсточник: /docs/${page.slug}.md`);
  // Заголовки страниц на уровень ниже, чтобы у файла был один корень
  return `${head}\n\n${parts.map((part) => part.replace(/^(#{1,5}) /gm, '#$1 ')).join('\n\n---\n\n')}\n`;
}

/* ─────────────────────────── Markdown → HTML ─────────────────────────── */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text: string): string {
  const codes: string[] = [];
  let out = text.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_m, _t, code: string) => {
    codes.push(`<code>${esc(code.trim() ? code.replace(/^ (.*) $/, '$1') : code)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  out = esc(out.replace(/\\\|/g, '|'));
  out = out
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
      const external = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${href}"${external}>${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>');
  return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codes[Number(i)]);
}

/** id, которые уже заняты каркасом страницы (партиалы, страница документации). */
const RESERVED_IDS = new Set([
  'command',
  'sidebar',
  'rose-ready',
  'row-confirm',
  'docs-source',
  'tb-theme-label',
]);

const LANG_LABEL: Record<string, string> = { text: 'текст', bash: 'терминал' };

export interface Rendered {
  html: string;
  toc: { id: string; text: string }[];
}

export function renderMarkdown(body: string, slug: string): Rendered {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  const toc: Rendered['toc'] = [];
  const ids = new Set<string>();
  let codeIndex = 0;
  let i = 0;

  const codeBlock = (code: string, lang: string) => {
    const id = `code-${slug}-${++codeIndex}`;
    const label = LANG_LABEL[lang] ?? (lang || 'код');
    return (
      `<figure class="code-block"><figcaption class="code-block-header"><span class="code-block-lang">${esc(label)}</span>` +
      `<button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy="#${id}" aria-label="Скопировать код">` +
      `<i data-icon="copy"></i><i data-icon="check"></i><span>Скопировать</span></button></figcaption>` +
      `<pre class="code-block-pre" id="${id}"><code>${highlight(code, lang)}</code></pre></figure>`
    );
  };

  const isBlockStart = (line: string) =>
    /^(\s*`{3,}|#{2,4}\s|>|\s*([-*]|\d+\.)\s|\|)/.test(line) || /^---\s*$/.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    const fence = /^(\s*)(`{3,})\s*([\w-]*)\s*(\w*)\s*$/.exec(line);
    if (fence) {
      const [, indent, ticks, lang, mode] = fence;
      const code: string[] = [];
      i++;
      while (i < lines.length && !new RegExp(`^\\s*${ticks}\\s*$`).test(lines[i])) {
        code.push(
          lines[i].startsWith(indent) ? lines[i].slice(indent.length) : lines[i].trimStart(),
        );
        i++;
      }
      i++;
      const text = code.join('\n');
      if (mode === 'preview') {
        out.push(
          `<div class="docs-example"><div class="docs-preview">${text}</div>${codeBlock(text, lang)}</div>`,
        );
      } else {
        out.push(codeBlock(text, lang));
      }
      continue;
    }

    const heading = /^(#{2,4})\s+(.*?)(?:\s+\{#([\w-]+)\})?\s*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2];
      let id = heading[3] || slugify(text);
      if (RESERVED_IDS.has(id)) {
        throw new Error(
          `docs/guide/${slug}.md: якорь {#${id}} совпадает с id каркаса страницы — выберите другой`,
        );
      }
      while (ids.has(id)) id += '-2';
      ids.add(id);
      if (level === 2) toc.push({ id, text: text.replace(/`/g, '') });
      out.push(
        `<h${level} id="${id}">${inline(text)}<a class="docs-anchor" href="#${id}" aria-label="Ссылка на раздел">#</a></h${level}>`,
      );
      i++;
      continue;
    }

    if (/^---\s*$/.test(line)) {
      out.push('<hr />');
      i++;
      continue;
    }

    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith('>'))
        quote.push(lines[i++].replace(/^>\s?/, ''));
      out.push(callout(quote.join('\n')));
      continue;
    }

    if (line.startsWith('|') && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const rows: string[][] = [];
      const split = (row: string) =>
        row
          .trim()
          .replace(/^\||\|$/g, '')
          .split(/(?<!\\)\|/)
          .map((cell) => cell.trim().replace(/\\\|/g, '|'));
      const header = split(line);
      i += 2;
      while (i < lines.length && lines[i].startsWith('|')) rows.push(split(lines[i++]));
      out.push(
        `<div class="table-wrap"><table class="table table-compact table-static"><thead><tr>${header.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead>` +
          `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      );
      continue;
    }

    if (/^\s*([-*]|\d+\.)\s/.test(line)) {
      const block: string[] = [];
      const item = /^\s*([-*]|\d+\.)\s|^\s{2,}\S/;
      while (i < lines.length) {
        const current = lines[i];
        if (/^\s*`{3,}/.test(current)) break; // блок кода внутри шага списка — отдельным блоком
        if (!current.trim()) {
          if (item.test(lines[i + 1] ?? '') && !/^\s*`{3,}/.test(lines[i + 1] ?? '')) {
            block.push(current);
            i++;
            continue;
          }
          break;
        }
        if (item.test(current) || (!isBlockStart(current) && lines[i - 1]?.trim())) {
          block.push(current);
          i++;
          continue;
        }
        break;
      }
      out.push(list(block));
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i]))
      para.push(lines[i++].trim());
    if (!para.length) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }

  return { html: out.join('\n'), toc };
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/`/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'section'
  );
}

/** Список с вложенностью по отступу (2 пробела). Продолжение пункта — строка с отступом. */
function list(block: string[]): string {
  interface Item {
    text: string[];
    children: string[];
  }
  const baseIndent = /^(\s*)/.exec(block[0])![1].length;
  const ordered = /^\s*\d+\./.test(block[0]);
  const items: Item[] = [];
  for (const raw of block) {
    if (!raw.trim()) continue;
    const indent = /^(\s*)/.exec(raw)![1].length;
    const marker = /^\s*([-*]|\d+\.)\s+(.*)$/.exec(raw);
    if (marker && indent <= baseIndent + 1) items.push({ text: [marker[2]], children: [] });
    else if (items.length) {
      const last = items[items.length - 1];
      if (marker || last.children.length)
        last.children.push(raw.slice(Math.min(indent, baseIndent + 2)));
      else last.text.push(raw.trim());
    }
  }
  const tag = ordered ? 'ol' : 'ul';
  return `<${tag}>${items
    .map(
      (item) =>
        `<li>${inline(item.text.join(' '))}${item.children.length ? list(item.children) : ''}</li>`,
    )
    .join('')}</${tag}>`;
}

const CALLOUTS: Record<string, { tone: string; icon: string }> = {
  'Важно.': { tone: 'tone-warning', icon: 'alert-triangle' },
  'Совет.': { tone: 'tone-info', icon: 'lightbulb' },
  'Агенту.': { tone: 'tone-neutral', icon: 'sparkles' },
};

function callout(text: string): string {
  const kind = /^\*\*([^*]+)\*\*/.exec(text)?.[1] ?? '';
  const { tone, icon } = CALLOUTS[kind] ?? { tone: 'tone-info', icon: 'info' };
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => `<p>${inline(p.replace(/\n/g, ' '))}</p>`)
    .join('');
  return `<div class="alert ${tone}"><i data-icon="${icon}"></i><div class="alert-content">${paragraphs}</div></div>`;
}

/* ─────────────────────────── Подсветка ─────────────────────────── */

const MARKUP = new Set(['html', 'vue', 'svelte', 'astro', 'blade', 'jinja', 'twig', 'xml', 'svg']);
const KEYWORDS =
  /^(?:import|from|export|default|const|let|var|function|return|if|else|for|of|in|await|async|new|class|extends|type|interface|true|false|null|undefined|this|typeof|as|try|catch|throw|while|switch|case|break|void|npm|npx|cd|pnpm|yarn|install|run)$/;

function span(cls: string, text: string): string {
  return `<span class="${cls}">${esc(text)}</span>`;
}

function highlight(code: string, lang: string): string {
  if (MARKUP.has(lang)) return highlightMarkup(code);
  if (
    ['js', 'ts', 'tsx', 'jsx', 'css', 'json', 'bash', 'sh', 'php', 'python', 'yaml'].includes(lang)
  )
    return highlightCode(code, lang);
  return esc(code);
}

function highlightMarkup(code: string): string {
  const re =
    /<!--[\s\S]*?-->|<\/?[\w:-]+(?:\s+(?:[^>"']|"[^"]*"|'[^']*')*)?\/?>|\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|@\w+(?:\([^)]*\))?/g;
  let out = '';
  let last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    const token = m[0];
    if (token.startsWith('<!--')) out += span('tok-com', token);
    else if (token.startsWith('<')) out += highlightTag(token);
    else out += span('tok-key', token);
    last = m.index + token.length;
  }
  return out + esc(code.slice(last));
}

function highlightTag(tag: string): string {
  const name = /^<\/?[\w:-]+/.exec(tag)![0];
  let out = span('tok-tag', name);
  const rest = tag.slice(name.length);
  out += rest.replace(/[^"'=\s/>]+|=|"[^"]*"|'[^']*'|\s+|\/?>|./g, (part) => {
    if (/^["']/.test(part)) return span('tok-str', part);
    if (/^\s+$|^=$/.test(part)) return esc(part);
    if (/^\/?>$/.test(part)) return span('tok-tag', part);
    return span('tok-attr', part);
  });
  return out;
}

function highlightCode(code: string, lang: string): string {
  const comment =
    lang === 'bash' || lang === 'sh' || lang === 'python' || lang === 'yaml'
      ? String.raw`#[^\n]*`
      : String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`;
  const re = new RegExp(
    `(${comment})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d[\\d.]*(?:rem|px|em|%|ms|s|deg)?\\b)|(@[\\w-]+|\\b[A-Za-z_$][\\w$]*\\b)`,
    'g',
  );
  let out = '';
  let last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    const [token, com, str, num, word] = m;
    if (com) out += span('tok-com', token);
    else if (str) out += span('tok-str', token);
    else if (num) out += span('tok-num', token);
    else if (word && (KEYWORDS.test(word) || (lang === 'css' && word.startsWith('@'))))
      out += span('tok-key', token);
    else out += esc(token);
    last = m.index + token.length;
  }
  return out + esc(code.slice(last));
}

/* ─────────────────────────── Страница ─────────────────────────── */

const DOCS_DIRECTIVE = /<!--\s*@docs\s+([\w-]+)\s*-->/;

export function expandDocs(html: string, pages: DocPage[]): string {
  const match = DOCS_DIRECTIVE.exec(html);
  if (!match) return html;
  const index = pages.findIndex((p) => p.slug === match[1]);
  if (index < 0) throw new Error(`docs: нет docs/guide/${match[1]}.md`);
  const page = pages[index];
  const { html: article, toc } = renderMarkdown(page.body, page.slug);
  const attr = (s: string) => s.replace(/"/g, '«');

  const nav = [...new Set(pages.map((p) => p.group))]
    .map(
      (group) =>
        `<p class="nav-heading">${esc(group)}</p><ul class="nav">${pages
          .filter((p) => p.group === group)
          .map(
            (p) =>
              `<li><a class="nav-link" href="/docs/${p.slug}.html"${p.slug === page.slug ? ' aria-current="page"' : ''}><span class="nav-text">${esc(p.nav)}</span></a></li>`,
          )
          .join('')}</ul>`,
    )
    .join('');

  const prev = pages[index - 1];
  const next = pages[index + 1];
  const pager =
    prev || next
      ? `<nav class="docs-pager" aria-label="Соседние страницы">${
          prev
            ? `<a href="/docs/${prev.slug}.html" rel="prev"><small>← Назад</small><span>${esc(prev.title)}</span></a>`
            : ''
        }${next ? `<a href="/docs/${next.slug}.html" rel="next"><small>Дальше →</small><span>${esc(next.title)}</span></a>` : ''}</nav>`
      : '';

  const tocHtml = toc.length
    ? `<aside class="docs-toc" aria-label="На странице"><p class="docs-toc-title">На странице</p><nav data-rose-scrollspy>${toc
        .map((t) => `<a href="#${t.id}">${esc(t.text)}</a>`)
        .join('')}</nav></aside>`
    : '';

  return `<!doctype html>
<html lang="ru">
  <head>
    <!-- @include head.html title="${attr(page.title)} — документация" -->
    <meta name="description" content="${esc(page.description)}" />
    <link rel="alternate" type="text/markdown" href="/docs/${page.slug}.md" title="Markdown для агентов" />
  </head>
  <body>
    <div class="app">
      <!-- @include sidebar.html -->
      <div class="app-content">
        <!-- @include topbar.html -->
        <div class="app-body">
          <aside class="subnav docs-nav" aria-label="Разделы документации">
            <p class="subnav-title">Документация</p>
            ${nav}
          </aside>
          <main class="page docs-page">
            <div class="docs-layout">
              <article class="docs-prose">
                <header class="page-header">
                  <div>
                    <h1 class="page-title">${esc(page.title)}</h1>
                    ${page.description ? `<p class="page-subtitle">${inline(page.description)}</p>` : ''}
                  </div>
                  <div class="page-actions docs-actions">
                    <button type="button" class="btn btn-outline btn-sm tone-neutral copy-btn" data-rose-copy="#docs-source"><i data-icon="copy"></i><i data-icon="check"></i><span>Скопировать для агента</span></button>
                    <a class="btn btn-ghost btn-sm tone-neutral" href="/docs/${page.slug}.md" target="_blank"><i data-icon="file-text"></i>Markdown</a>
                  </div>
                </header>
                ${article}
                ${pager}
              </article>
              ${tocHtml}
            </div>
            <textarea id="docs-source" hidden aria-hidden="true" tabindex="-1">${esc(pageMarkdown(page))}</textarea>
          </main>
        </div>
        <!-- @include footer.html -->
      </div>
    </div>
  </body>
</html>
`;
}

/** Отдаёт .md и llms*.txt в разработке и кладёт их в сборку. */
export function docsFiles({ dir }: { dir: string }): Plugin {
  const files = (): Record<string, string> => {
    const pages = loadDocs(dir);
    const out: Record<string, string> = {
      'llms.txt': llmsIndex(pages),
      'llms-full.txt': llmsFull(pages),
    };
    for (const page of pages) out[`docs/${page.slug}.md`] = pageMarkdown(page);
    return out;
  };

  return {
    name: 'rose:docs-files',
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('change', (file) => {
        if (file.startsWith(dir)) server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\//, '');
        const body = files()[path];
        if (body === undefined) return next();
        res.setHeader(
          'Content-Type',
          `${path.endsWith('.md') ? 'text/markdown' : 'text/plain'}; charset=utf-8`,
        );
        res.end(body);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files())) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}
