# Rose UI

[![CI](https://github.com/Ivan08/rose-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/Ivan08/rose-ui/actions/workflows/ci.yml)
[![Pages](https://github.com/Ivan08/rose-ui/actions/workflows/pages.yml/badge.svg)](https://ivan08.github.io/rose-ui/)
[![License: MIT](https://img.shields.io/badge/license-MIT-a8475a.svg)](LICENSE)

Шаблон-библиотека для админ-панелей на **Tailwind CSS v4**: компоненты-классы, поведения на data-атрибутах
без зависимостей, свой набор иконок, два стиля оформления, светлая и тёмная темы.

**[Демо](https://ivan08.github.io/rose-ui/)** ·
**[Документация](https://ivan08.github.io/rose-ui/docs/)** ·
**[Подключение к фреймворкам](https://ivan08.github.io/rose-ui/docs/integrations.html)** ·
**[llms.txt для ИИ-агентов](https://ivan08.github.io/rose-ui/llms.txt)**

- **CSS-first.** Компонент — обычный класс (`btn`, `card`, `table` …) поверх Tailwind. Любую деталь можно поправить
  утилитой прямо в разметке.
- **Не привязана к фреймворку.** Одна и та же разметка работает:
  - в чистом HTML;
  - в серверных шаблонах (Blade, Twig, Jinja);
  - с htmx;
  - в React, Vue, Angular, Svelte и Astro.

  Для десяти популярных стеков есть проверенные рецепты подключения.
- **Два стиля оформления.**
  - «Лепесток» — парящие панели, засечки, таблетки.
  - «Рельс» — тёмная панель-рельс и строгие рамки.

  Стиль задаётся атрибутом `<html data-style="petal|rail">`, по желанию его выбирает пользователь.
- **Тема из двух чисел.** Палитры считаются в OKLCH из оттенка и насыщенности: ребрендинг — это `--rose-brand-h`
  и `--rose-brand-c`.
- **JS без зависимостей.** Всё работает на data-атрибутах и делегировании событий:
  - меню, модальные окна, вкладки, тосты, палитра команд (Ctrl K);
  - таблицы с фильтрами, сортировкой и колонками;
  - канбан, календарь, чат, графики.
- **Свой набор иконок.** 132 контурные иконки 24×24 и фирменный знак `rose`.
- **Документация для людей и агентов.** У каждой страницы есть Markdown-версия и кнопка «Скопировать для агента».

## Пакеты

| Пакет | Что внутри |
| --- | --- |
| [`@rose-ui/css`](packages/css) | Токены, базовые стили, компоненты, утилиты `tone-*`, стили «Лепесток» и «Рельс» |
| [`@rose-ui/js`](packages/js) | Поведения: тема, стиль, сайдбар, меню, окна, вкладки, тосты, палитра команд, таблицы, колонки, канбан, календарь, чат, графики, scrollspy, копирование |
| [`@rose-ui/icons`](packages/icons) | Rose Icons: SVG-исходники, ESM-модуль, спрайт |
| [`apps/playground`](apps/playground) | Демо-страницы и документация — то, что опубликовано на GitHub Pages |

## Подключение

```css
/* app.css */
@import 'tailwindcss';
@import '@rose-ui/css';
```

```ts
import { initRose } from '@rose-ui/js';

initRose(); // один раз, в браузере
```

```html
<div class="card">
  <div class="card-header">
    <h2 class="card-title">Заказы</h2>
    <span class="badge badge-dot tone-success">Оплачен</span>
  </div>
  <div class="card-body">
    <button class="btn btn-outline tone-neutral">Отмена</button>
    <button class="btn tone-danger" data-rose-modal-open="confirm">Удалить</button>
  </div>
</div>
```

Полная настройка описана в документации: скрипт темы в `<head>`, иконки, шрифты и рецепты для React, Next.js, Vue, Nuxt,
Angular, SvelteKit, Astro, Laravel, Symfony и Django — [Подключение к фреймворкам](https://ivan08.github.io/rose-ui/docs/integrations.html).

> Пакеты `@rose-ui/*` готовятся к публикации в npm. Пока их ставят из архивов, собранных в клоне репозитория, —
> [как это сделать](https://ivan08.github.io/rose-ui/docs/install.html#install-tarball).

## Разработка

Нужен Node.js 20.19+ (в CI — 22, см. `.nvmrc`).

```bash
npm install
npm run dev        # демо и документация на http://localhost:5173
npm run build      # сборка пакетов и демо
npm run prod       # сборка + собранное демо на http://localhost:4173
npm test           # тесты JS и проверка иконок
npm run check      # всё, что проверяет CI: форматирование, сборка, типы, тесты
```

Как устроен проект и как присылать изменения — [CONTRIBUTING.md](CONTRIBUTING.md).

## Документация

Исходники страниц — `docs/guide/*.md`, формат описан в [docs/guide/README.md](docs/guide/README.md). При сборке
из них получаются HTML-страницы с живыми примерами, `/docs/<страница>.md`, `/llms.txt` и `/llms-full.txt`.
Внутренние заметки для разработчиков библиотеки — [docs/architecture.md](docs/architecture.md) и
[docs/components.md](docs/components.md).

## Лицензия

[MIT](LICENSE)
