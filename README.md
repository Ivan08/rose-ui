# Rose UI

Шаблон-библиотека для админ-панелей на **Tailwind CSS v4**. Идеологический ориентир — TailAdmin,
но код, дизайн-токены, компоненты и иконки свои.

- **CSS-first.** Компоненты — обычные классы (`btn`, `card`, `table` …) поверх Tailwind; любую деталь
  можно поправить утилитой прямо в разметке.
- **Не привязана к фреймворку.** Работает с чистым HTML, серверными шаблонами (Blade, Twig, Jinja, Go
  templates), htmx, React/Vue — разметка одинаковая.
- **Два стиля оформления** — «Лепесток» (парящие панели, засечки, таблетки) и «Рельс» (тёмная панель-рельс,
  строгие рамки, Ctrl K). Выбирается в конфигурации атрибутом `<html data-style="petal|rail">`, по желанию —
  пользователем.
- **Тема из двух чисел.** Палитры считаются в OKLCH из оттенка и насыщенности; ребрендинг —
  это `--rose-brand-h` / `--rose-brand-c`. Светлая и тёмная темы — из коробки.
- **JS без зависимостей** : меню, выпадашки, модалки, вкладки, тема, тосты, палитра команд (Ctrl K), чипы, загрузка файлов — на data-атрибутах и
  делегировании событий, поэтому работают и для разметки, вставленной позже.
- **Свой набор иконок** — 133 иконки: 132 контурные 24×24 и фирменный знак `rose`.

## Пакеты

| Пакет | Что внутри |
| --- | --- |
| [`@rose-ui/css`](packages/css) | Токены (`theme.css`), базовые стили, компоненты, утилиты `tone-*` |
| [`@rose-ui/js`](packages/js) | Поведения: theme, style, sidebar, dropdown, modal, tabs, dismiss, toast, command, range, chips, dropzone, toggle, table, columns, kanban, calendar, chat, chart, scrollspy, copy |
| [`@rose-ui/icons`](packages/icons) | Rose Icons: SVG-исходники, ESM-модуль, спрайт |
| [`apps/playground`](apps/playground) | Демо-страницы: дашборд, витрина компонентов, формы, таблица, заказы, товары, скидки, канбан, календарь, чат, настройки, счёт, тарифы, вход, 404, иконки; `preview.html` — просмотр в рамке телефона/планшета/ноутбука |

## Быстрый старт

```bash
npm install
npm run dev        # плейграунд на http://localhost:5173
npm run build      # сборка всех пакетов и плейграунда
npm run prod       # сборка + собранный плейграунд на http://localhost:4173 (как в продакшене)
npm test           # тесты JS + проверка иконок
```

## Подключение в проект

```css
/* app.css */
@import 'tailwindcss';
@import '@rose-ui/css';

/* свой бренд — необязательно */
:root {
  --rose-brand-h: 250; /* оттенок, 0–360 */
  --rose-brand-c: 0.16; /* насыщенность, 0–0.3 */
}
```

```ts
import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons(); // <i data-icon="bell"></i> → <svg>
initRose(); // поведения компонентов
```

Чтобы тема и свёрнутое меню применились до первой отрисовки, вставьте в `<head>` строку
`headScript` из `@rose-ui/js` (готовый вариант — в `apps/playground/partials/head.html`).

Без сборщика: `packages/css/dist/rose.css` + `packages/js/dist/rose.iife.js` (глобальный `window.Rose`).

## Пример разметки

```html
<div class="card">
  <div class="card-header">
    <h2 class="card-title">Заказы</h2>
    <button class="btn btn-sm"><i data-icon="plus"></i>Создать</button>
  </div>
  <div class="card-body">
    <span class="badge badge-dot tone-success">Оплачен</span>
    <button class="btn btn-outline tone-neutral">Отмена</button>
    <button class="btn tone-danger" data-rose-modal-open="confirm">Удалить</button>
  </div>
</div>
```

## Документация

Документация — в плейграунде: `/docs/index.html` (установка, фреймворки, все компоненты с живыми примерами
и кнопками копирования). Для ИИ-агентов тот же текст отдаётся как `/llms.txt` (оглавление), `/llms-full.txt`
(всё одним файлом) и `/docs/<страница>.md`. Исходники страниц — `docs/guide/*.md`, формат — в
[docs/guide/README.md](docs/guide/README.md).

Внутренние заметки для разработчиков библиотеки — [docs/architecture.md](docs/architecture.md) и
[docs/components.md](docs/components.md).
