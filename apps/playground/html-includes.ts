import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

/**
 * Минимальные HTML-партиалы для демо-страниц (не часть библиотеки):
 *   <!-- @include sidebar.html -->
 *   <!-- @include head.html title="Дашборд" -->   → {{ title }} внутри партиала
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
    transformIndexHtml: { order: 'pre', handler: (html) => render(html) },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(dir)) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}
