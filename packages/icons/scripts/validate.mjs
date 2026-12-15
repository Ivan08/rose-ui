#!/usr/bin/env node
/**
 * Проверяет SVG-иконки на соответствие GUIDELINES.md.
 *   node scripts/validate.mjs            — все иконки
 *   node scripts/validate.mjs bell x     — выбранные
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'svg');
const ROOT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">';
const ALLOWED = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
const ALLOWED_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'width',
  'height',
  'x1',
  'y1',
  'x2',
  'y2',
  'points',
  'fill',
  'stroke',
]);

const requested = process.argv.slice(2);
const files = requested.length
  ? requested.map((n) => `${n.replace(/\.svg$/, '')}.svg`)
  : readdirSync(dir).filter((f) => f.endsWith('.svg'));

let failed = 0;
for (const file of files) {
  const errors = [];
  let src;
  try {
    src = readFileSync(join(dir, file), 'utf8');
  } catch {
    errors.push('файл не найден');
  }
  if (src !== undefined) {
    const svg = src.trim();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*\.svg$/.test(file)) errors.push('имя файла не kebab-case');
    if (svg.includes('\n')) errors.push('должна быть одна строка');
    if (!svg.startsWith(ROOT))
      errors.push('корневой <svg> не совпадает с эталоном из GUIDELINES.md');
    if (!svg.endsWith('</svg>')) errors.push('нет закрывающего </svg>');
    const body = svg.slice(ROOT.length, -'</svg>'.length);
    const tags = [...body.matchAll(/<\s*([a-zA-Z]+)([^>]*?)\/?>/g)];
    if (!tags.length) errors.push('пустая иконка');
    if (tags.length > 10) errors.push(`слишком много элементов (${tags.length})`);
    if (/<\/(?!svg)/.test(body)) errors.push('только самозакрывающиеся элементы (<path …/>)');
    for (const [, tag, attrs] of tags) {
      if (!ALLOWED.has(tag)) errors.push(`запрещённый элемент <${tag}>`);
      for (const [, name, value] of attrs.matchAll(/([a-zA-Z-:]+)="([^"]*)"/g)) {
        if (!ALLOWED_ATTRS.has(name)) errors.push(`<${tag}>: запрещённый атрибут ${name}`);
        if ((name === 'fill' || name === 'stroke') && !['none', 'currentColor'].includes(value)) {
          errors.push(`<${tag}>: ${name}="${value}" — только none/currentColor`);
        }
        if (name === 'fill' && value === 'currentColor') {
          const r = Number(/\br="([\d.]+)"/.exec(attrs)?.[1]);
          if (tag !== 'circle' || !(r <= 1.25))
            errors.push('заливка разрешена только для точек r ≤ 1.25');
        }
      }
      const nums = [...attrs.matchAll(/-?\d*\.?\d+/g)].map((m) => Number(m[0]));
      if (tag !== 'path' && nums.some((n) => n < 0 || n > 24))
        errors.push(`<${tag}>: координаты вне 0..24`);
    }
    if (/transform|style=|class=|id=|<g[\s>]|<defs|<text|<!--/.test(body)) {
      errors.push('запрещены transform/style/class/id/g/defs/text/комментарии');
    }
  }
  if (errors.length) {
    failed++;
    console.log(`✗ ${file}\n  - ${[...new Set(errors)].join('\n  - ')}`);
  }
}
console.log(`${files.length - failed}/${files.length} иконок прошли проверку`);
process.exit(failed ? 1 : 0);
