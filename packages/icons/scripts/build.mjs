#!/usr/bin/env node
/**
 * Собирает svg/*.svg в:
 *   dist/index.js    — ESM: icons (имя → внутренняя разметка), icon(), renderIcons()
 *   dist/index.d.ts  — типы с объединением IconName
 *   dist/sprite.svg  — спрайт <symbol id="rose-<имя>"> для <use href="sprite.svg#rose-bell">
 * Без зависимостей.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svgDir = join(root, 'svg');
const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });

const icons = Object.fromEntries(
  readdirSync(svgDir)
    .filter((f) => f.endsWith('.svg'))
    .sort()
    .map((f) => {
      const svg = readFileSync(join(svgDir, f), 'utf8').trim();
      const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      return [f.replace(/\.svg$/, ''), inner];
    }),
);
const names = Object.keys(icons);

const js = `/* Сгенерировано scripts/build.mjs — не редактировать вручную. */
export const ICON_ATTRS = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.75',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};

export const icons = ${JSON.stringify(icons, null, 2)};

const escape = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** SVG-строка иконки. attrs перекрывают атрибуты по умолчанию (например, { class: 'size-4', 'stroke-width': 2 }). */
export function icon(name, attrs = {}) {
  const body = icons[name];
  if (body === undefined) throw new Error(\`@rose-ui/icons: неизвестная иконка "\${name}"\`);
  const all = { ...ICON_ATTRS, 'aria-hidden': 'true', ...attrs };
  if (all['aria-label']) delete all['aria-hidden'];
  const attrString = Object.entries(all)
    .filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([k, v]) => \`\${k}="\${escape(v)}"\`)
    .join(' ');
  return \`<svg \${attrString}>\${body}</svg>\`;
}

/**
 * Заменяет плейсхолдеры <i data-icon="bell" class="…"></i> на inline-SVG.
 * Переносит class, style, aria-label и title. Возвращает число заменённых элементов.
 */
export function renderIcons(root = document, { selector = '[data-icon]', attrs = {} } = {}) {
  let count = 0;
  for (const el of root.querySelectorAll(selector)) {
    const name = el.getAttribute('data-icon');
    if (!name || !(name in icons)) {
      console.warn(\`@rose-ui/icons: неизвестная иконка "\${name}"\`);
      continue;
    }
    const own = {};
    for (const key of ['class', 'style', 'aria-label', 'title']) {
      const value = el.getAttribute(key);
      if (value) own[key] = value;
    }
    if (own.title) {
      own['aria-label'] ??= own.title;
      delete own.title;
    }
    if (own['aria-label']) own.role = 'img';
    const tpl = document.createElement('template');
    tpl.innerHTML = icon(name, { ...attrs, ...own, 'data-icon': name });
    el.replaceWith(tpl.content);
    count++;
  }
  return count;
}

export const iconNames = Object.keys(icons);
`;

const dts = `/* Сгенерировано scripts/build.mjs — не редактировать вручную. */
export type IconName =
${names.map((n) => `  | '${n}'`).join('\n')};

export declare const ICON_ATTRS: Readonly<Record<string, string>>;
export declare const icons: Readonly<Record<IconName, string>>;
export declare const iconNames: readonly IconName[];
export declare function icon(
  name: IconName,
  attrs?: Record<string, string | number | boolean | null | undefined>,
): string;
export declare function renderIcons(
  root?: ParentNode,
  options?: { selector?: string; attrs?: Record<string, string | number> },
): number;
`;

const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${names
  .map(
    (n) =>
      `<symbol id="rose-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</symbol>`,
  )
  .join('')}</svg>\n`;

writeFileSync(join(dist, 'index.js'), js);
writeFileSync(join(dist, 'index.d.ts'), dts);
writeFileSync(join(dist, 'sprite.svg'), sprite);
console.log(
  `@rose-ui/icons: ${names.length} иконок → dist/index.js, dist/index.d.ts, dist/sprite.svg`,
);
