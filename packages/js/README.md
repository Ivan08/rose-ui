# @rose-ui/js

Поведения компонентов Rose UI без зависимостей:
- меню, выпадающие списки, модальные окна, вкладки, тосты;
- палитра команд, таблицы с фильтрами и сортировкой;
- канбан, календарь, чат, графики, копирование.

Всё работает на атрибутах `data-rose-*` и делегировании событий, поэтому разметка, добавленная позже, тоже работает.

```bash
npm install @rose-ui/js
```

```ts
import { initRose } from '@rose-ui/js';

initRose(); // один раз, в браузере
```

```html
<button class="btn" data-rose-modal-open="confirm">Удалить</button>
<dialog id="confirm" class="modal">…</dialog>
```

`headScript` из пакета — короткий скрипт для `<head>`, он применяет сохранённую тему до первой отрисовки.
Без сборщика есть файл `@rose-ui/js/rose.iife.js`: глобальный `window.Rose`, Rose запускается сам.

- Документация и JavaScript API: https://ivan08.github.io/rose-ui/docs/js.html
- Подключение к фреймворкам: https://ivan08.github.io/rose-ui/docs/integrations.html

Стили — пакет [`@rose-ui/css`](https://www.npmjs.com/package/@rose-ui/css). Лицензия MIT.
