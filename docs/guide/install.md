---
title: Установка и подключение
nav: Установка
description: Как подключить Rose UI в проект на Tailwind CSS v4: пакеты, CSS, шрифты, скрипт в head, JS, иконки, вариант без сборщика и проверка результата.
group: Начало
order: 10
---

Rose UI состоит из трёх пакетов: CSS для Tailwind v4, JS-поведения на data-атрибутах и набор иконок.
Подключение — это шесть шагов: пакеты, CSS, шрифты, скрипт в `<head>`, `<html>` с настройками, JS и иконки.
Для проектов на конкретных стеках готовые проверенные рецепты — на странице [Подключение к фреймворкам](/docs/integrations.html)
(React, Next.js, Vue, Nuxt, Angular, SvelteKit, Astro, Laravel, Symfony, Django). Чистый HTML, Vite без фреймворка и htmx —
на странице [Фреймворки подробно](/docs/frameworks.html).

## Что нужно {#requirements}

| Что | Требование |
| --- | --- |
| Node.js | 20 и новее (`engines` в корневом `package.json` репозитория). Нужен для сборки и инструментов, в браузер не попадает |
| Tailwind CSS | v4: `peerDependencies` пакета `@rose-ui/css` — `tailwindcss ^4.1.0`. С Tailwind v3 библиотека не работает |
| Инструмент сборки Tailwind | один из `@tailwindcss/vite`, `@tailwindcss/postcss`, `@tailwindcss/cli` |
| Браузеры | современные: те же, что у Tailwind v4 (Chrome 111+, Safari 16.4+, Firefox 128+). Стили используют OKLCH, `color-mix()`, `:has()`, `@container`, `<dialog>` |
| Формат модулей | `@rose-ui/js` и `@rose-ui/icons` — только ESM (в `exports` нет условия `require`) |

> **Важно.** Файлы CSS пакета нельзя подключать «как есть» тегом `<link>`: в них директивы Tailwind
> (`@theme`, `@utility`, `@custom-variant`). Их обрабатывает Tailwind. Готовый обработанный файл для
> страниц без сборщика — `rose.css`, см. [Без сборщика](#no-bundler).

## Пакеты {#packages}

| Пакет | Версия | Что даёт | Точки входа | Нужна сборка |
| --- | --- | --- | --- | --- |
| `@rose-ui/css` | 0.1.0 | Токены (палитры из оттенка и насыщенности в OKLCH), базовые стили, все компоненты, два стиля оформления «Лепесток» и «Рельс», утилиты `tone-*` | `@rose-ui/css` (`src/index.css`), `./theme.css`, `./styles.css`, `./base.css`, `./components.css`, `./utilities.css`, `./components/*`, `./styles/*`, `./dist/*` | Нет — Tailwind читает исходники. Только готовый `dist/rose.css` собирается командой `build` |
| `@rose-ui/js` | 0.1.0 | Поведения компонентов: тема, стиль, сайдбар, меню, окна, вкладки, тосты, палитра команд, таблицы, канбан, календарь, чат … | `@rose-ui/js` (ESM + типы), `@rose-ui/js/auto`, `@rose-ui/js/rose.iife.js` | Да — всё лежит в `dist/` |
| `@rose-ui/icons` | 0.1.0 | Rose Icons: 133 иконки 24×24 (132 контурные и знак `rose`), функции `icon()` и `renderIcons()`, спрайт | `@rose-ui/icons` (ESM + типы), `@rose-ui/icons/sprite.svg`, `@rose-ui/icons/svg/*` | Да — `dist/` |

У пакетов нет зависимостей времени выполнения: у `@rose-ui/css` — только peer `tailwindcss`, у `js` и `icons` —
никаких. Страница [JavaScript API](/docs/js.html) описывает `@rose-ui/js` полностью, а [Иконки](/docs/icons.html) — каталог иконок.

## Установка {#install}

> **Важно.** Пакеты версии 0.1.0 **ещё не опубликованы в npm**. Команда `npm install @rose-ui/css …`
> сейчас завершится ошибкой 404. Пока работают два способа: установка из локальной копии репозитория и
> установка из tarball, собранных `npm pack`.

### Целевая команда (после публикации в npm) {#install-target}

```bash
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
```

`@tailwindcss/vite` — для Vite. Для PostCSS (Next.js) нужен `@tailwindcss/postcss`, для голого CLI — `@tailwindcss/cli`.

### Сейчас: из локальной копии репозитория {#install-clone}

Сначала соберите пакеты в клоне: `dist/` не хранится в git, а `@rose-ui/js` и `@rose-ui/icons` без него не импортируются.

```bash
git clone https://github.com/Ivan08/rose-ui.git rose-ui
cd rose-ui
npm install
npm run build -w @rose-ui/icons && npm run build -w @rose-ui/js && npm run build -w @rose-ui/css
```

Затем в своём проекте установите пакеты по пути к папкам. npm создаст ссылки на них:

```bash
cd ../my-admin
npm install ../rose-ui/packages/css ../rose-ui/packages/js ../rose-ui/packages/icons
```

После правок в клоне пересоберите пакет (`npm run build -w @rose-ui/js`) — проект увидит изменения сразу, переустановка не нужна.

> **Совет.** У ссылок на папки вне проекта бывают побочные эффекты. Dev-сервер Vite может ответить 403
> («outside of serving allow list») — добавьте клон в `server.fs.allow`. Turbopack в Next.js может отказаться
> собирать ссылку, указывающую за пределы корня проекта. В обоих случаях используйте tarball.

### Сейчас: из tarball {#install-tarball}

Tarball — обычный архив пакета, как из реестра. Он не зависит от расположения клона и подходит для CI.

```bash
cd rose-ui
npm install
npm run build -w @rose-ui/icons && npm run build -w @rose-ui/js && npm run build -w @rose-ui/css
mkdir -p ../vendor
npm pack -w @rose-ui/css -w @rose-ui/js -w @rose-ui/icons --pack-destination ../vendor
```

В `../vendor` появятся `rose-ui-css-0.1.0.tgz`, `rose-ui-js-0.1.0.tgz` и `rose-ui-icons-0.1.0.tgz`. Установка:

```bash
cd ../my-admin
npm install ../vendor/rose-ui-css-0.1.0.tgz ../vendor/rose-ui-js-0.1.0.tgz ../vendor/rose-ui-icons-0.1.0.tgz
```

В `package.json` проекта появятся записи вида `"@rose-ui/js": "file:../vendor/rose-ui-js-0.1.0.tgz"`. Обновление версии —
новая сборка, новый `npm pack` и повторный `npm install` с теми же путями.

> **Важно.** Запускайте `npm pack` только **после** сборки. В `files` пакетов указан `dist`: tarball без
> него получится пустым для `@rose-ui/js` и `@rose-ui/icons`, а в `@rose-ui/css` не будет готового `rose.css`.

## Подключение CSS {#css}

Один файл стилей приложения. Tailwind первым, Rose после него:

```css
/* src/main.css */
@import 'tailwindcss';
@import '@rose-ui/css';

/* Свой бренд — необязательно: оттенок 0–360 и насыщенность 0–0.3 */
:root {
  --rose-brand-h: 250;
  --rose-brand-c: 0.16;
}
```

`@import '@rose-ui/css'` читает `packages/css/src/index.css`. Он подключает по порядку:

| Файл | Что внутри |
| --- | --- |
| `theme.css` | «Ручки» `--rose-*-h` / `--rose-*-c`, палитры `--color-*-50…950`, семантические цвета, тёмная тема (`data-theme="dark"`), `@custom-variant dark` |
| `styles.css` | Токены обоих стилей оформления: шрифты, радиусы, плотность, цвета панелей — `:root, [data-style='petal']` и `[data-style='rail']` |
| `base.css` | Стили документа: фон, цвет текста, фокус, шрифт, моноширинный шрифт |
| `components.css` | Все компоненты (`btn`, `card`, `table`, `modal` …) в `@layer components` |
| `styles/petal.css`, `styles/rail.css` | Форма компонентов в каждом стиле — после компонентов, чтобы перекрывать их |
| `utilities.css` | Утилиты `tone-brand`, `tone-neutral`, `tone-success`, `tone-warning`, `tone-danger`, `tone-info` и другие |

Оба стиля оформления («Лепесток» и «Рельс») подключены всегда. Какой применять — решает атрибут
`<html data-style>`, см. [Настройки в `<html>`](#html-config). Компоненты лежат в слое `components`, поэтому
любая утилита Tailwind (`rounded-full`, `px-6`) перекрывает их без `!important`.

Выборочное подключение возможно, но порядок тогда ваш: `theme.css` → `styles.css` → `base.css` → компоненты
(`@rose-ui/css/components/button.css`) → `styles/petal.css` и `styles/rail.css` → `utilities.css`. Для старта берите полный `@rose-ui/css`.

Если разметка лежит вне корня проекта (шаблоны Laravel, Django в соседней папке),
Tailwind её не увидит, и утилиты из такой разметки не появятся. Укажите папку явно, путь считается от CSS-файла:

```css
@source '../../templates';
```

> **Совет.** Подключайте CSS ссылкой `<link rel="stylesheet">` в `<head>`, а не импортом из JS: так браузер не рисует
> страницу, пока стили не загружены, и нет вспышки голой разметки. В Vite ссылка вида `href="/src/main.css"`
> в `index.html` обрабатывается плагином Tailwind.

## Шрифты {#fonts}

Библиотека **не включает шрифты** и не требует их: токены ссылаются на семейства, а при их отсутствии браузер берёт
системные из запасного списка. Чтобы страница выглядела как задумано, подключите шрифты сами.

| Стиль | Основной шрифт: `--rose-font-body` | Шрифт заголовков: `--rose-font-display` |
| --- | --- | --- |
| `petal` (по умолчанию) | `'Manrope Variable'`, `'Manrope'`, `ui-sans-serif`, `system-ui` … | `'Lora Variable'`, `'Lora'`, `Georgia`, `'Times New Roman'`, `serif` |
| `rail` | `'Onest Variable'`, `'Onest'`, `ui-sans-serif`, `system-ui` … | то же, что основной |

Моноширинный шрифт — токен `--font-mono`: `'JetBrains Mono'`, `ui-monospace`, `SFMono-Regular`, `Menlo`, `Consolas`, `monospace`.
Файла `JetBrains Mono` в комплекте нет — без его установки работает системный.

Так подключены шрифты в плейграунде (пакеты Fontsource; в них есть кириллица):

```bash
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

```css
/* src/fonts.css — отдельный файл, подключается своим <link> в <head> */
@import '@fontsource-variable/manrope';
@import '@fontsource-variable/lora';
@import '@fontsource-variable/onest';
```

Имена семейств, которые ждут токены, — `Manrope Variable`, `Lora Variable`, `Onest Variable`: именно так их называют
пакеты `@fontsource-variable/*`. Пакеты `@fontsource/*` (не вариативные) называют семейство без `Variable` — оно тоже есть в запасном списке токенов.

**Как заменить шрифты.** Переопределите токены в своём CSS **вне `@layer`**: стили вне слоёв всегда сильнее слоя `base`,
в котором объявлены токены Rose, и вам не нужен ни `!important`, ни разбор специфичности.

```css
/* src/main.css — после @import '@rose-ui/css' */
:root {
  --rose-font-body: 'Inter Variable', system-ui, sans-serif;
  --rose-font-display: 'Inter Variable', system-ui, sans-serif;
}
```

Токены читают оба стиля, поэтому правило на `:root` действует и в `petal`, и в `rail`. Чтобы задать шрифт только одному стилю, перечислите
`[data-style='rail'] { … }` отдельным правилом — тоже вне слоя.

## Скрипт в `<head>` {#head-script}

`headScript` — короткая строка JavaScript из `@rose-ui/js`. Она применяет **сохранённые** выбор темы, стиля оформления
и состояние сайдбара **до первой отрисовки**. Без неё страница сначала рисуется в светлой теме и стиле из `<html>`,
а потом перекрашивается — заметная вспышка у пользователей с тёмной темой.

Что делает скрипт, по шагам:

| Шаг | Действие |
| --- | --- |
| 1 | Читает `localStorage['rose:theme']` (`light` или `dark`). Если там другое или пусто — берёт `prefers-color-scheme`. Результат — в `<html data-theme>` |
| 2 | Если у `<html>` есть `data-style`, копирует значение в `data-style-config` (конфигурация приложения, к ней возвращает сброс выбора) |
| 3 | Читает `localStorage['rose:style']`. Если там `petal` или `rail` и это не текущий `data-style` — ставит его. Заодно, если сайдбар сам не сворачивали, выбирает его состояние по стилю: `rail` — свёрнут, `petal` — развёрнут |
| 4 | Читает `localStorage['rose:sidebar']`: `collapsed` — ставит `<html data-sidebar="collapsed">`, `expanded` — убирает атрибут |

Всё обёрнуто в `try/catch`: без доступа к `localStorage` (приватный режим) скрипт молча ничего не меняет.

**Куда вставлять.** Встроенным `<script>` (без `src`, без `defer`, без `type="module"`) в `<head>`, до `<link rel="stylesheet">`.
Тогда он выполняется сразу и не ждёт загрузки стилей. Внешним файлом или в конце `<body>` скрипт терял бы смысл.

Откуда взять текст. Для проектов со сборщиком проще всего импортировать строку, чтобы не копировать её руками.
Пример для Vite — в разделе [Фреймворки: Vite](/docs/frameworks.html#vite), для Next.js — в
[Next.js](/docs/frameworks.html#nextjs). Для всех остальных готовый текст ниже; актуальную версию всегда можно получить командой:

```bash
node -e "import('@rose-ui/js').then((m) => console.log(m.headScript))"
```

```html
<script>
  (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
</script>
```

В строке нет `{{`, `{%`, `{#` и `@`, поэтому шаблонизаторы (Blade, Jinja, Django, Twig) её не трогают.

> **Важно.** Если на сайте включена Content Security Policy без `'unsafe-inline'`, встроенный скрипт нужно разрешить:
> передайте ему `nonce` или добавьте его хеш в `script-src`.

## Настройки в `<html>` {#html-config}

Конфигурация приложения — это атрибуты корневого элемента. Сервер ставит их из своих настроек.

```html
<html lang="ru" data-style="petal">
```

| Атрибут | Значения | Что значит |
| --- | --- | --- |
| `lang` | `ru`, `en` … | Язык документа. Влияет на скринридеры, переносы и формат чисел в подсказках диаграммы. Тексты, которые добавляет сам JS (подпись «Закрыть» у тоста, «Уведомления», «Убрать …» у чипов), русские и не настраиваются |
| `data-style` | `petal` (по умолчанию, можно не указывать), `rail` | Стиль оформления. Выбор пользователя из `localStorage` (кнопки `data-rose-style-set`) перекрывает его на клиенте, а исходное значение остаётся в `data-style-config` |
| `data-sidebar` | `collapsed` | Сайдбар по умолчанию свёрнут в рельс иконок. Например, `<html data-style="rail" data-sidebar="collapsed">`. Выбор пользователя в `localStorage` сильнее |
| `data-theme` | `light`, `dark` | **Не задавайте вручную.** Ставит скрипт из `<head>`, а затем `initRose()`: любое значение на `<html>` они перезапишут. Принудительно включить тему — `setTheme('dark')` или `localStorage.setItem('rose:theme', 'dark')`. Атрибут `data-theme="dark"` на **вложенном** контейнере работает как тёмный «островок» |
| `data-sidebar-open` | флаг | Ставит JS на узких экранах, пока выдвинут сайдбар. Руками не нужен |

Остальное (тема из двух чисел, токены, `data-style-config`) — на странице [Темы и стили](/docs/theming.html).

## Подключение JS {#js}

Поведения подключаются одним вызовом. Модули ставят **делегированные** слушатели на `document`, поэтому
разметка, добавленная позже, в основном работает без повторной инициализации. Исключение — виджеты со стартовым состоянием
(таблицы, диаграммы, чат …): для них после вставки нужен вызов обновления, см. [Динамическая разметка](/docs/js.html#dynamic).

```ts
// src/main.ts
import { initRose } from '@rose-ui/js';

initRose(); // вернёт функцию очистки: const stop = initRose(); … stop();
```

Тот же эффект одним импортом:

```ts
import '@rose-ui/js/auto'; // сам вызовет initRose() после DOMContentLoaded (или сразу, если документ уже загружен)
```

| Способ | Когда | Параметры |
| --- | --- | --- |
| `initRose(options?)` | Основной. Вы решаете, когда вызвать, и получаете функцию очистки | `root`, `modules` — см. [JavaScript API](/docs/js.html#init-rose) |
| `import '@rose-ui/js/auto'` | Страницы без фреймворка, когда параметры не нужны | Нет. Только в браузере: при импорте обращается к `document` |

Не импортируйте `@rose-ui/js/auto` в код, который выполняется на сервере (SSR): там нет `document`.
Для SSR — `initRose()` внутри эффекта, который выполняется после монтирования.

Повторный вызов `initRose()` для того же корня безопасен: вернётся та же функция очистки, ничего не удвоится.
Подробности, список модулей и событий — на странице [JavaScript API](/docs/js.html).

## Иконки {#icons}

Иконки — это `<svg>` внутри разметки. Есть три способа получить их на странице:

| Способ | Как | Когда |
| --- | --- | --- |
| Заменить заполнители | В разметке `<i data-icon="bell"></i>`, в JS — `renderIcons()` | Страницы с обычным HTML. Просто, но между загрузкой и вызовом места под иконку нет |
| Строка SVG | `icon('bell', { class: 'size-5' })` → строка `<svg …>`; подставьте в шаблон на сервере или при сборке | SSR, компонентные фреймворки (`dangerouslySetInnerHTML`, `v-html`), без мерцания |
| Спрайт | `<svg><use href="/sprite.svg#rose-bell"/></svg>` | Серверные шаблоны без JS-сборки, см. [Иконки без сборщика](#no-bundler-icons) |

```ts
import { renderIcons } from '@rose-ui/icons';

renderIcons(); // <i data-icon="bell"></i> → <svg data-icon="bell" …>; вернёт число заменённых

// Повторный вызов для новой разметки (после вставки фрагмента): только заполнители <i>
renderIcons(fragment, { selector: 'i[data-icon]' });
```

```html
<i data-icon="bell"></i>
<i data-icon="check" class="size-5 text-success-600"></i>
<i data-icon="x" aria-label="Закрыть"></i>
```

API `@rose-ui/icons` (по `dist/index.d.ts`):

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `renderIcons` | `(root?: ParentNode, options?: { selector?: string; attrs?: Record<string, string \| number> }): number` | Заменяет элементы по селектору (по умолчанию `[data-icon]`) внутри `root` (по умолчанию `document`) на `<svg>`. Переносит `class`, `style`, `aria-label`, `title`. Неизвестное имя — предупреждение в консоль и пропуск. Возвращает число замен |
| `icon` | `(name: IconName, attrs?: Record<string, string \| number \| boolean \| null \| undefined>): string` | Возвращает строку `<svg …>…</svg>`. `attrs` перекрывают атрибуты по умолчанию; `false`, `null`, `undefined` убирают атрибут. Неизвестное имя — исключение. С `aria-label` убирает `aria-hidden` |
| `icons` | `Readonly<Record<IconName, string>>` | Внутренняя разметка каждой иконки (без обёртки `<svg>`) |
| `iconNames` | `readonly IconName[]` | Список имён |
| `ICON_ATTRS` | `Readonly<Record<string, string>>` | Атрибуты `<svg>` по умолчанию: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, скругления |
| `IconName` | тип | Объединение всех имён: `'bell' \| 'check' \| …` |

Готовый `<svg>` тоже несёт `data-icon`, поэтому селектор по умолчанию `[data-icon]` при повторном вызове
перерисует и уже готовые иконки (результат тот же, но лишняя работа и сброс анимаций). Для дорисовки добавленной позже разметки
передавайте `{ selector: 'i[data-icon]' }`, как делает плейграунд.

Размер и цвет иконки наследуются: `currentColor` берёт `color` родителя, а размер внутри `.btn` задаёт сам компонент,
вне его — класс (`size-5`) или атрибуты `width`/`height`. Каталог имён — [Иконки](/docs/icons.html).

> **Важно.** `renderIcons()` **заменяет** элементы `<i>` в DOM. Во фреймворках с виртуальным DOM (React, Vue, Svelte)
> не вызывайте его для разметки, которой управляет фреймворк: вместо этого выводите `<svg>` из `icon()` или из `icons` компонентом.
> Готовые компоненты — на странице [Фреймворки](/docs/frameworks.html#react).

Часть стилей библиотеки находит иконки по `svg[data-icon='имя']` (например, смена «копировать» на «галочку» у `.copy-btn`).
`renderIcons()` оставляет `data-icon` на `<svg>`; при ручном выводе из `icon()` передайте его сами: `icon('copy', { 'data-icon': 'copy' })`.

## Минимальная страница {#skeleton}

Со сборщиком (Vite). Каркас приложения (`.app`, `.sidebar`, `.topbar`) описан на странице [Каркас](/docs/layout.html), здесь он опущен.

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>Мой проект</title>
    <!-- 1. Тема, стиль и сайдбар до первой отрисовки: встроенный скрипт до стилей -->
    <script>
      (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
    </script>
    <!-- 2. Шрифты и стили ссылками -->
    <link rel="stylesheet" href="/src/fonts.css" />
    <link rel="stylesheet" href="/src/main.css" />
  </head>
  <body>
    <main class="page">
      <div class="page-header">
        <h1 class="page-title">Привет, Rose</h1>
      </div>
      <div class="card">
        <div class="card-body">
          <button class="btn" data-rose-toast='{"title":"Работает","tone":"success"}'>
            <i data-icon="check"></i>Проверить
          </button>
        </div>
      </div>
    </main>
    <!-- 3. JS: renderIcons() и initRose() -->
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

```ts
// src/main.ts
import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons();
initRose();
```

## Без сборщика {#no-bundler}

Для статичных страниц, прототипов и серверных шаблонов без своей сборки есть два готовых файла:

| Файл | Что это |
| --- | --- |
| `packages/css/dist/rose.css` | Tailwind (preflight и утилиты) вместе со всеми компонентами Rose, обработанные и сжатые |
| `packages/js/dist/rose.iife.js` | Все модули в одном классическом скрипте: глобальный объект `window.Rose` и автозапуск |

Файлов нет в git. Они появляются после сборки (`npm run build -w @rose-ui/css` и `-w @rose-ui/js`) и входят в tarball.
После установки пакетов они лежат в `node_modules/@rose-ui/css/dist/rose.css` и `node_modules/@rose-ui/js/dist/rose.iife.js`.
Скопируйте их в папку статики:

```bash
mkdir -p public/vendor
cp node_modules/@rose-ui/css/dist/rose.css public/vendor/rose.css
cp node_modules/@rose-ui/js/dist/rose.iife.js public/vendor/rose.iife.js
cp node_modules/@rose-ui/icons/dist/sprite.svg public/vendor/sprite.svg
cp node_modules/@rose-ui/icons/dist/index.js public/vendor/rose-icons.js
```

> **Важно.** Утилиты Tailwind в `rose.css` — только те, что встречаются в разметке плейграунда (`standalone.css` собирается
> с `@source` на `apps/playground`). Классы **компонентов** (`btn`, `card`, `table`, `tone-*` …) есть все, а произвольный
> `mt-7` или `grid-cols-5` может отсутствовать. Для продакшена с собственной разметкой соберите CSS сами: Tailwind CLI с
> `@import '@rose-ui/css'` и `@source` на ваши шаблоны, как в разделе [Подключение CSS](#css).

`rose.iife.js` — классический скрипт, не модуль. Он выполняет `initRose()` сам: после `DOMContentLoaded` или сразу, если
документ уже загружен, поэтому `defer` и положение в `<head>` не критичны. Всё, что экспортирует `@rose-ui/js`
(`initRose`, `toast`, `setTheme`, `openModal`, `headScript` …), доступно как `Rose.<имя>`.

Шрифтов в `rose.css` нет. Без них работают системные. Чтобы подключить шрифты Fontsource без сборщика, скопируйте из пакета
`@fontsource-variable/<имя>` файл `index.css` и папку `files/` (пути в CSS относительные, `./files/…`) в `vendor/fonts/<имя>/`
и подключите `index.css` ссылкой `<link rel="stylesheet">`. Или переопределите токены [`--rose-font-body` и `--rose-font-display`](#fonts).

### Иконки без сборщика {#no-bundler-icons}

В `rose.iife.js` иконок **нет**: `window.Rose` не содержит `renderIcons` и `icon`. Выберите один из способов.

**Спрайт.** `dist/sprite.svg` содержит `<symbol id="rose-<имя>">` для каждой иконки (идентификатор с префиксом `rose-`).
Подставляйте иконку через `<use>`:

```html
<svg width="20" height="20" aria-hidden="true" data-icon="bell">
  <use href="/vendor/sprite.svg#rose-bell"></use>
</svg>
```

Внутри `.btn` размер задаёт CSS компонента, вне — атрибуты `width` и `height` (или класс `size-5`, если он есть в вашем CSS). Цвет — `currentColor`.
Внешний `<use>` работает только по `http(s)` и с того же origin, что и страница; со страницы, открытой как `file://`, он не загрузится.

**ES-модуль.** `dist/index.js` — обычный модуль без зависимостей, его можно подключить прямо в браузере:

```html
<script type="module">
  import { renderIcons } from '/vendor/rose-icons.js';
  renderIcons(); // <i data-icon="…"> → <svg>
</script>
```

Модули браузер не загружает с `file://`; нужен любой HTTP-сервер.

**Готовый `<svg>` на сервере.** Файлы `@rose-ui/icons/svg/<имя>.svg` — самостоятельные SVG; их можно вставить в шаблон как есть.

### Страница целиком {#no-bundler-page}

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>Rose UI без сборщика</title>
    <script>
      (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
    </script>
    <link rel="stylesheet" href="/vendor/rose.css" />
  </head>
  <body>
    <main class="page">
      <div class="page-header">
        <h1 class="page-title">Rose UI без сборщика</h1>
      </div>
      <div class="card">
        <div class="card-body">
          <button class="btn" data-rose-toast='{"title":"Работает","tone":"success"}'>Проверить</button>
          <button class="btn btn-outline tone-neutral" data-rose-theme-toggle>Сменить тему</button>
        </div>
      </div>
    </main>
    <script src="/vendor/rose.iife.js"></script>
    <script type="module">
      import { renderIcons } from '/vendor/rose-icons.js';
      renderIcons();
    </script>
  </body>
</html>
```

## Проверка {#verify}

Сразу после подключения откройте страницу и пройдите по списку. Каждый пункт отвечает на один вопрос: что именно не подключено.

| Что проверить | Как | Ожидаемо |
| --- | --- | --- |
| CSS загружен | В консоли: `getComputedStyle(document.documentElement).getPropertyValue('--rose-brand-h')` | Число `12` (или ваше значение). Пустая строка — `@import '@rose-ui/css'` не сработал |
| Стиль оформления | `document.documentElement.dataset.style` | `petal`, `rail` или `undefined` (тогда действует `petal`) |
| Скрипт в `<head>` выполнился | В консоли `document.documentElement.dataset.theme`. Значение должно быть и при временно отключённом JS Rose | `light` или `dark`. Пусто — скрипта нет или он не выполнился |
| Сохранённый выбор не мигает | Нажмите «Сменить тему», перезагрузите | Страница сразу тёмная, без белой вспышки |
| JS подключён | Нажмите кнопку с `data-rose-toast` или `data-rose-theme-toggle` | Появляется уведомление внизу экрана; тема переключается, у `<html>` меняется `data-theme` |
| Иконки | `document.querySelectorAll('i[data-icon]').length` и `document.querySelectorAll('svg[data-icon]').length` | Первое — `0`, второе больше нуля |
| Шрифты | `[...document.fonts].map((f) => f.family + ' ' + f.status)` | Для `petal` — `Manrope Variable` и `Lora Variable`, для `rail` — `Onest Variable`; у использованных на странице начертаний статус `loaded`. Список пуст — шрифты не подключены, работают системные |
| События | `document.addEventListener('rose:theme:change', (e) => console.log(e.detail))` и смена темы | В консоли `{ mode, theme }` |
| Без сборщика | В консоли: `typeof Rose` | `object` |

## Частые ошибки {#mistakes}

- **`npm install @rose-ui/css` отвечает 404.** Пакеты ещё не опубликованы. Установите из клона или из tarball — см. [Установка](#install).
- **«Cannot find module» или «Failed to resolve entry for package '@rose-ui/js'».** В клоне не выполнена сборка: `dist/` не хранится в git.
  Выполните `npm run build -w @rose-ui/icons && npm run build -w @rose-ui/js` и повторите.
- **Стили не применились, в итоговом CSS остались необработанные `@theme` и `@utility`.** CSS Rose не прошёл через Tailwind: нет плагина
  (`@tailwindcss/vite`, `@tailwindcss/postcss`), стоит Tailwind v3 или `@import '@rose-ui/css'` идёт раньше `@import 'tailwindcss'`.
- **Подключены оба: `@import '@rose-ui/css'` и `rose.css`.** Это два набора одних и тех же стилей, они спорят. Выберите один.
- **Нужная утилита Tailwind не работает.** Tailwind не нашёл её в ваших файлах: добавьте `@source` с путём к шаблонам (см. [Подключение CSS](#css)) или, при `rose.css`, соберите CSS сами.
- **Ничего не открывается и не переключается.** `@rose-ui/js` импортирован, но `initRose()` не вызван (импорт сам по себе ничего не делает) или вызван до загрузки скрипта.
  Подключите `@rose-ui/js/auto` или вызовите `initRose()` один раз в точке входа.
- **Пустые места вместо иконок.** Не вызван `renderIcons()`, либо вызван до появления разметки, либо имя неверное (в консоли — «неизвестная иконка»).
  При спрайте — ссылка без префикса: `#bell` вместо `#rose-bell`.
- **Вспышка светлой темы перед тёмной.** Нет скрипта из `<head>`, он стоит в конце `<body>` или подключён внешним файлом с `defer`.
- **Тема не принудительная.** `<html data-theme="dark">` вручную перезаписывается скриптом и `initRose()`. Используйте `setTheme('dark')`.
- **Шрифты не такие, как в демо.** Не установлены `@fontsource-variable/*` или в токенах указано другое имя семейства: у вариативных шрифтов оно оканчивается на `Variable`.
- **Второй вызов `initRose()` с другими параметрами «не сработал».** Для того же корня он возвращает уже созданную функцию очистки и параметры не применяет. Сначала вызовите её.
