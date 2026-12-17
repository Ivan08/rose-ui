---
title: Фреймворки подробно
nav: Фреймворки подробно
description: Rose UI в чистом HTML, Vite, React, Next.js, Vue, Nuxt, Svelte, Astro, Laravel, Django и htmx — компоненты с окнами и событиями rose:*, иконки, обновление виджетов после рендера, шрифты и спрайт.
group: Начало
order: 12
---

Разметка Rose UI одинакова везде: классы CSS и `data-rose-*` атрибуты. Фреймворк нужен только для четырёх вещей: подключить
Tailwind и CSS, вставить скрипт в `<head>`, один раз вызвать `initRose()` в браузере и (если нужно) дать иконки и обновить
виджеты после рендера. Ниже — полный набор файлов для каждого стека с примером компонента: карточка, окно подтверждения, события `rose:*`.
Короткие рецепты подключения, проверенные на текущих версиях десяти стеков, — на странице [Подключение к фреймворкам](/docs/integrations.html).
Если рецепт там и здесь расходится, верен рецепт со страницы подключения. Общие понятия — на странице [Установка и подключение](/docs/install.html),
всё про `@rose-ui/js` — в [JavaScript API](/docs/js.html).

> **Важно.** Пакеты `@rose-ui/*` версии 0.1.0 пока не опубликованы в npm. В примерах ниже установка написана так, как она будет
> после публикации (`npm install @rose-ui/css …`). Сейчас замените её установкой из tarball или из папки клона —
> [как это сделать](/docs/install.html#install).

## Общие правила {#common}

Что одинаково для всех стеков:

| Шаг | Что делать | Подробнее |
| --- | --- | --- |
| CSS | В одном файле: `@import 'tailwindcss';` затем `@import '@rose-ui/css';`. Подключает плагин Tailwind: `@tailwindcss/vite` для Vite-проектов, `@tailwindcss/postcss` для Next.js, `@tailwindcss/cli` для проектов без JS-сборки | [Подключение CSS](/docs/install.html#css) |
| Шрифты | `npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest` и импорт; без них работают системные | [Шрифты](/docs/install.html#fonts) |
| Скрипт в `<head>` | Встроенный `<script>` с `headScript` до стилей: тема, стиль оформления и сайдбар применяются до первой отрисовки | [Скрипт в head](/docs/install.html#head-script) |
| `<html>` | `lang="ru"` и при необходимости `data-style="petal\|rail"`. `data-theme` не задавать: его ставит скрипт | [Настройки в html](/docs/install.html#html-config) |
| JS | `initRose()` **один раз**, только в браузере, после монтирования приложения | [`initRose`](/docs/js.html#init-rose) |
| Иконки | `<i data-icon="…">` + `renderIcons()` в обычном HTML; в React, Vue и Svelte — компонент `Icon`, который выводит `<svg>` | [Иконки](/docs/install.html#icons) |
| Виджеты | После рендера таблицы, вкладок, диаграммы, чата и канбана вызвать функцию обновления | [Что обновлять после рендера](#after-render) |

Правила, на которых чаще всего ошибаются:

- **Значение атрибута — это данные.** У некоторых атрибутов в значении лежит селектор или идентификатор: `data-rose-table`
  (селектор строк), `data-rose-dismiss` (селектор цели), `data-rose-columns` (`#id` таблицы), `data-rose-modal-close`
  (`returnValue`). Если значение не нужно, оно должно быть **пустой строкой**. Шаблоны Vue и Svelte выводят `data-rose-table=""`.
  JSX для голого `<div data-rose-table>` выводит `data-rose-table="true"`. Таблица понимает `"true"` как «включено», но у `data-rose-dismiss`, `data-rose-columns` и `data-rose-modal-close` такое значение станет селектором или `returnValue` — поэтому в JSX единообразно пишите пустую строку: `data-rose-table=""`.
- **Не оборачивайте `initRose()` в компонент, который монтируется много раз.** Он идемпотентен по корню: второй вызов вернёт ту же функцию
  очистки, и размонтирование любого из компонентов снимет поведения у всех.
- **`@rose-ui/js/auto` и `rose.iife.js` обращаются к `document` при загрузке.** В коде, который выполняется на сервере (SSR), их нельзя импортировать.
- **Rose пишет в DOM сам.** В контейнеры, которые заполняет Rose, не выводите детей из фреймворка: пагинацию и токены фильтров таблицы
  (`[data-rose-table-pagination]`, `[data-rose-table-active]`, `[data-rose-sort-levels]`), ленту чата (`[data-rose-chat-log]`), сетки календаря,
  столбики диаграммы, карточки канбана после переноса. Меняйте их императивным API (`appendChatMessage()`, `moveKanbanCard()`, `addCalendarEvent()`), а не пересборкой разметки.

### Что обновлять после рендера {#after-render}

Модули ставят слушатели на `document` (делегирование), поэтому кнопки, окна, меню, тосты, переключатели и копирование работают для разметки,
которую фреймворк вывел позже. Но часть виджетов читает разметку **при запуске** (`initRose()`): расставляет `aria`, считает строки, рисует пагинацию.
Для такого виджета, появившегося после запуска, вызовите функцию обновления:

| Виджет | Корень | Что вызвать после вставки или изменения | Что без этого |
| --- | --- | --- | --- |
| Таблица-список | `[data-rose-table]` | `refreshTable(root)` — сам корень; вызывайте и после смены набора строк | Все строки видны сразу, нет пагинации, счётчики и «Показано a–b из n» не посчитаны |
| Скрытие столбцов | `th[data-col]` | `refreshColumns(root)` — корень или любой предок таблицы | Не применяется сохранённое состояние, новые строки не получают `data-col-off` |
| Вкладки | `[data-rose-tabs]` | `initTabs(container)` — контейнер **вокруг** виджета | Нет `aria-labelledby` и `tabindex`, не выбрана вкладка по якорю адреса. Клики и стрелки работают |
| Диаграмма | `[data-rose-chart]` | `initChart(container)` — контейнер вокруг | Не согласована с выбранной вкладкой периода, нет подсказок над столбиками |
| Чат | `[data-rose-chat]` | `initChat(container)` — контейнер вокруг | Не выбран первый диалог, не посчитаны «без звука» и пустые состояния |
| Канбан | `[data-rose-kanban]` | `refreshKanban(scope)` — сама доска или контейнер | У карточек нет `tabindex` (не взять с клавиатуры), счётчики колонок не пересчитаны |
| Ползунок | `input.range` | `syncRange(input)` | Не залита дорожка (`--value`), не выведено `<output>` |
| Иконки | `i[data-icon]` | `renderIcons(root, { selector: 'i[data-icon]' })` — **не** для разметки, которой управляет React, Vue или Svelte | Пустые места вместо иконок |
| Календарь | `[data-rose-calendar]` | Ничего не вызывать: отдайте разметку первого экрана готовой | Пустые контейнеры сами не заполнятся |
| Scrollspy | `[data-rose-scrollspy]` | Подробности в [JavaScript API](/docs/js.html#dynamic) | Подсветка не следует за прокруткой |

Все функции экспортируются из `@rose-ui/js`. Шпаргалка по ним, помощник `refreshRose()` и разбор каждого модуля — в разделе
[Динамическая разметка](/docs/js.html#dynamic).

## Чистый HTML без сборщика {#plain-html}

Готовые файлы из сборки пакетов; Node.js на стороне сайта не нужен. Подходит для статичных страниц, прототипов и серверных шаблонов.

**Файлы.** В клоне репозитория после сборки (см. [установку](/docs/install.html#install-clone)) скопируйте готовые файлы в папку сайта:

```bash
mkdir -p site/vendor
cp rose-ui/packages/css/dist/rose.css       site/vendor/rose.css
cp rose-ui/packages/js/dist/rose.iife.js    site/vendor/rose.iife.js
cp rose-ui/packages/icons/dist/index.js     site/vendor/rose-icons.js
cp rose-ui/packages/icons/dist/sprite.svg   site/vendor/sprite.svg
```

**`site/index.html`** — страница целиком: скрипт темы в `<head>`, CSS, окно подтверждения, тост, иконки.

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>Заказы</title>
    <script>
      (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
    </script>
    <link rel="stylesheet" href="/vendor/rose.css" />
  </head>
  <body>
    <main class="page">
      <div class="page-header">
        <h1 class="page-title">Заказы</h1>
        <div class="page-actions">
          <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle>
            <i data-icon="moon"></i>Тема
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Заказ №1048</h2>
          <span class="badge badge-dot tone-success">Оплачен</span>
        </div>
        <div class="card-body">
          <p>Анна Ковалёва</p>
          <button type="button" class="btn btn-outline tone-danger" data-rose-modal-open="confirm-1048">
            <i data-icon="trash"></i>Удалить
          </button>
          <button type="button" class="btn btn-sm" data-rose-toast='{"title":"Сохранено","tone":"success"}'>Тост</button>
        </div>
      </div>

      <dialog id="confirm-1048" class="modal modal-sm" aria-labelledby="confirm-1048-title">
        <div class="modal-header">
          <h2 class="modal-title" id="confirm-1048-title">Удалить заказ?</h2>
          <button type="button" class="modal-close" data-rose-modal-close aria-label="Закрыть"><i data-icon="x"></i></button>
        </div>
        <div class="modal-body"><p>Действие нельзя отменить.</p></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
          <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
        </div>
      </dialog>
    </main>

    <!-- window.Rose + автозапуск initRose() -->
    <script src="/vendor/rose.iife.js"></script>
    <!-- Иконки: в IIFE их нет, подключаем ES-модуль пакета иконок -->
    <script type="module">
      import { renderIcons } from '/vendor/rose-icons.js';
      renderIcons();
    </script>
  </body>
</html>
```

Запуск — любой HTTP-сервер: `python3 -m http.server -d site 8080`. Модуль иконок и внешний `<use>` не работают со страницы `file://`.

Свой код с Rose — в классическом скрипте после `rose.iife.js`:

```html
<script>
  Rose.toast({ title: 'Загружено', tone: 'info' });
  document.addEventListener('rose:modal:close', (event) => {
    if (event.detail.returnValue === 'delete') console.log('удалить', event.target.id);
  });
</script>
```

> **Важно.** В `rose.css` Tailwind-утилиты только те, что есть в разметке плейграунда, а классы компонентов — все. Для своей разметки с множеством
> утилит соберите CSS Tailwind CLI (см. раздел [Django](#django): там это сделано без Node.js на сервере).

## Vite (vanilla) {#vite}

```bash
npm create vite@latest my-admin -- --template vanilla-ts
cd my-admin
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

Из шаблона удалите `src/style.css` и `src/counter.ts`.

**`vite.config.ts`** — плагин Tailwind и плагин, который кладёт `headScript` первым в `<head>`. Строку не нужно копировать в HTML руками: она берётся из пакета.

```ts
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

const roseHead = (): Plugin => ({
  name: 'rose-head-script',
  transformIndexHtml: () => [{ tag: 'script', children: headScript, injectTo: 'head-prepend' }],
});

export default defineConfig({
  plugins: [tailwindcss(), roseHead()],
});
```

**`src/fonts.css`** и **`src/main.css`** — шрифты и стили отдельными файлами:

```css
/* src/fonts.css */
@import '@fontsource-variable/manrope';
@import '@fontsource-variable/lora';
@import '@fontsource-variable/onest';
```

```css
/* src/main.css */
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`index.html`** — стили ссылками в `<head>`: так страница не мигает голой разметкой.

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rose UI</title>
    <link rel="stylesheet" href="/src/fonts.css" />
    <link rel="stylesheet" href="/src/main.css" />
  </head>
  <body>
    <main class="page" id="app"></main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`src/main.ts`** — иконки, поведения и маленький «компонент» как функция, возвращающая разметку:

```ts
import { initRose } from '@rose-ui/js';
import { icon } from '@rose-ui/icons';

const trash = icon('trash', { 'data-icon': 'trash' });

const orderCard = (id: number, client: string) => `
  <div class="card">
    <div class="card-header">
      <h2 class="card-title">Заказ №${id}</h2>
      <span class="badge badge-dot tone-success">Оплачен</span>
    </div>
    <div class="card-body">
      <p>${client}</p>
      <button type="button" class="btn btn-outline tone-danger" data-rose-modal-open="confirm-${id}">${trash}Удалить</button>
    </div>
  </div>
  <dialog id="confirm-${id}" class="modal modal-sm" aria-labelledby="confirm-${id}-title">
    <div class="modal-header"><h2 class="modal-title" id="confirm-${id}-title">Удалить заказ?</h2></div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
      <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
    </div>
  </dialog>`;

document.querySelector('#app')!.innerHTML = orderCard(1048, 'Анна Ковалёва');

initRose();
```

Карточка и окно добавлены в DOM скриптом и работают — это делегирование, `initRose()` можно вызвать и до вставки разметки.
Повторный вызов нужен только виджетам из [таблицы выше](#after-render), и это не `initRose()`, а их функции обновления. Иконки здесь выведены через `icon()`; для `<i data-icon>` в статичной разметке добавьте `renderIcons()`.

## React (Vite) {#react}

```bash
npm create vite@latest my-admin -- --template react-ts
cd my-admin
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

Удалите `src/index.css` и `src/App.css`.

**`vite.config.ts`**:

```ts
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

const roseHead = (): Plugin => ({
  name: 'rose-head-script',
  transformIndexHtml: () => [{ tag: 'script', children: headScript, injectTo: 'head-prepend' }],
});

export default defineConfig({
  plugins: [react(), tailwindcss(), roseHead()],
});
```

**`index.html`** — только `<html>`; остальное оставьте из шаблона:

```html
<html lang="ru" data-style="petal">
```

**`src/main.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/main.tsx`**:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource-variable/lora';
import '@fontsource-variable/onest';
import './main.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**`src/use-rose.ts`** — один вызов на всё приложение. Эффект возвращает функцию очистки, поэтому `StrictMode` (двойной запуск в разработке) работает: поведения снимаются и подключаются заново.

```ts
import { useEffect } from 'react';
import { initRose } from '@rose-ui/js';

/** Вызывать один раз, в корневом компоненте. */
export function useRose(): void {
  useEffect(() => initRose(), []);
}
```

**`src/Icon.tsx`** — иконка как компонент. Не используйте `renderIcons()` для разметки React: он заменяет `<i>` в DOM, и React потеряет свои узлы.
Атрибут `data-icon` нужен стилям (`svg[data-icon='check']` у кнопки копирования).

```tsx
import { icons, type IconName } from '@rose-ui/icons';

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-icon={name}
      className={className}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
```

**`src/OrderCard.tsx`** — компонент: карточка, окно подтверждения и реакция на событие `rose:modal:close`.
Откройте окно кнопкой с `data-rose-modal-open="id"`, закройте кнопкой с `data-rose-modal-close="delete"` — значение придёт в `detail.returnValue`.

```tsx
import { useEffect, useRef } from 'react';
import { Icon } from './Icon';

interface Props {
  id: number;
  client: string;
  onDelete: (id: number) => void;
}

export function OrderCard({ id, client, onDelete }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = `confirm-${id}`;

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = (event: Event) => {
      const { returnValue } = (event as CustomEvent<{ returnValue: string }>).detail;
      if (returnValue === 'delete') onDelete(id);
    };
    el.addEventListener('rose:modal:close', onClose);
    return () => el.removeEventListener('rose:modal:close', onClose);
  }, [id, onDelete]);

  return (
    <>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Заказ №{id}</h2>
          <span className="badge badge-dot tone-success">Оплачен</span>
        </div>
        <div className="card-body">
          <p>{client}</p>
          <button type="button" className="btn btn-outline tone-danger" data-rose-modal-open={dialogId}>
            <Icon name="trash" />
            Удалить
          </button>
        </div>
      </div>

      <dialog ref={dialog} id={dialogId} className="modal modal-sm" aria-labelledby={`${dialogId}-title`}>
        <div className="modal-header">
          <h2 className="modal-title" id={`${dialogId}-title`}>
            Удалить заказ?
          </h2>
          <button type="button" className="modal-close" data-rose-modal-close="" aria-label="Закрыть">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">
          <p>Действие нельзя отменить.</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-outline tone-neutral" data-rose-modal-close="">
            Отмена
          </button>
          <button type="button" className="btn tone-danger" data-rose-modal-close="delete">
            Удалить
          </button>
        </div>
      </dialog>
    </>
  );
}
```

**`src/App.tsx`**:

```tsx
import { toast } from '@rose-ui/js';
import { OrderCard } from './OrderCard';
import { useRose } from './use-rose';

export default function App() {
  useRose();
  return (
    <main className="page">
      <div className="page-header">
        <h1 className="page-title">Заказы</h1>
      </div>
      <OrderCard id={1048} client="Анна Ковалёва" onDelete={() => toast({ title: 'Заказ удалён', tone: 'success' })} />
    </main>
  );
}
```

### Виджеты, которые читают разметку при старте {#react-widgets}

Таблица, вкладки, диаграмма, чат и канбан строят состояние из готовой разметки. React рисует их позже `initRose()` (или меняет строки),
поэтому после рендера вызывайте функцию обновления в эффекте с ссылкой на корень. Пример — таблица заказов с поиском, сортировкой и пагинацией:

```tsx
import { useEffect, useRef } from 'react';
import { refreshTable } from '@rose-ui/js';
import { Icon } from './Icon';

interface Order {
  id: number;
  client: string;
  amount: number;
}

export function OrdersTable({ orders }: { orders: Order[] }) {
  const root = useRef<HTMLDivElement>(null);

  // Набор строк изменился — Rose перечитывает строки, фильтры и пагинацию.
  // Если страница на миг показывает все строки до пагинации, замените useEffect на useLayoutEffect.
  useEffect(() => {
    if (root.current) refreshTable(root.current);
  }, [orders]);

  return (
    <div ref={root} className="card" data-rose-table="" data-rose-table-page-size="10">
      <div className="card-body">
        <input type="search" className="input" placeholder="Поиск" aria-label="Поиск по заказам" data-rose-table-search="" />
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Клиент</th>
              <th data-rose-sort="amount">
                <button type="button" className="th-sort">
                  Сумма
                  <Icon name="arrow-up-down" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} data-sort-amount={order.amount}>
                <td>{order.client}</td>
                <td className="cell-num">{order.amount.toLocaleString('ru')} ₽</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Пагинацию рисует Rose: детей здесь быть не должно */}
      <nav className="pagination" aria-label="Страницы" data-rose-table-pagination=""></nav>
    </div>
  );
}
```

Что здесь важно:

- `data-rose-table=""` с **пустым** значением (в значении — селектор строк, по умолчанию `tbody tr`).
- Сортировка меняет порядок `<tr>` в DOM, фильтры ставят им `hidden`. Пусть React только добавляет и убирает строки по `key`; порядок и `hidden` ему не принадлежат.
- `refreshTable()` сохраняет текущую сортировку и страницу при изменении набора строк.
- Для вкладок, диаграммы и чата передавайте в `initTabs()`, `initChart()`, `initChat()` **контейнер вокруг** виджета (они ищут внутри него), а для канбана — `refreshKanban(ref.current)`.

### Особенности JSX {#react-jsx}

| Что | Как |
| --- | --- |
| Классы | `className`, не `class`; подпись поля — `htmlFor` |
| Атрибуты `data-rose-*` с необязательным значением | Если значение не нужно, пишите пустую строку: `data-rose-table=""`, `data-rose-dismiss=""`, `data-rose-columns=""`. Голый атрибут в JSX даёт `"true"` |
| Булевы ARIA | `aria-pressed={true}` выводит `"true"` — так и нужно |
| JSON для тоста | `data-rose-toast={JSON.stringify({ title: 'Сохранено', tone: 'success' })}` |
| JSON для диаграммы и календаря | `<script type="application/json" data-rose-chart-data dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />` |
| Фокус в окне | `autoFocus` в React фокусирует элемент сам и не ставит атрибут `autofocus`, а Rose ищет именно `[autofocus]`. Нужен атрибут — задайте через ref: `el.setAttribute('autofocus', '')` |
| Состояние `<dialog>` | Открытием и закрытием управляет Rose (`showModal()`); не передавайте `open` из состояния React |

## Next.js (App Router) {#nextjs}

```bash
npx create-next-app@latest my-admin --ts --app --tailwind
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

Next.js 16 с `--tailwind` подключает Tailwind правилом `@tailwindcss/turbopack` в `next.config.ts`, и Rose работает через него без изменений.
Если Tailwind в проекте нет или сборка идёт через webpack, добавьте `npm install -D tailwindcss @tailwindcss/postcss` и:

```js
// postcss.config.mjs
export default {
  plugins: { '@tailwindcss/postcss': {} },
};
```

> **Важно.** Пока пакеты не в npm, ставьте их из tarball. Ссылка на папку вне проекта (`npm install ../rose-ui/packages/js`) может не собраться в Turbopack.

**`app/globals.css`** — замените содержимое. Правила шаблона `body { … }` и `:root { --background … }` из `create-next-app` удалите: они вне слоёв и перебьют стили Rose.

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`app/layout.tsx`** — серверный компонент. `headScript` импортируется в серверном коде безопасно: модуль не обращается к `document` при загрузке.
`suppressHydrationWarning` на `<html>` обязателен: скрипт ставит `data-theme`, `data-style-config` и `data-sidebar` до гидратации, и React иначе предупредит о несовпадении атрибутов.

```tsx
import type { ReactNode } from 'react';
import { headScript } from '@rose-ui/js';
import '@fontsource-variable/manrope';
import '@fontsource-variable/lora';
import '@fontsource-variable/onest';
import './globals.css';
import { RoseInit } from './rose-init';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-style="petal" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        {children}
        <RoseInit />
      </body>
    </html>
  );
}
```

**`app/rose-init.tsx`** — клиентский компонент, который подключает поведения после гидратации. Страница гидратируется отдельным проходом после корневого
layout (Cache Components, `Suspense`), поэтому запуск отложен до свободного момента браузера — иначе Rose изменит ещё не гидратированную разметку
и React сообщит о несовпадении атрибутов:

```tsx
'use client';

import { useEffect } from 'react';
import { initRose } from '@rose-ui/js';

export function RoseInit() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const start = () => {
      cleanup = initRose();
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start);
      return () => {
        cancelIdleCallback(id);
        cleanup?.();
      };
    }
    const id = setTimeout(start, 1);
    return () => {
      clearTimeout(id);
      cleanup?.();
    };
  }, []);
  return null;
}
```

**`components/Icon.tsx`** — иконка без хуков, подходит и для серверных, и для клиентских компонентов (`renderIcons()` в React не используют). Не называйте файл `app/icon.tsx`: в App Router это зарезервированное имя значка сайта.

```tsx
import { icons, type IconName } from '@rose-ui/icons';

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-icon={name}
      className={className}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
```

**`components/OrderCard.tsx`** — серверный компонент: окно, кнопки и тосты работают на атрибутах, JavaScript компонента не нужен.

```tsx
import { Icon } from './Icon';

export function OrderCard({ id, client }: { id: number; client: string }) {
  const dialog = `confirm-${id}`;
  return (
    <>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Заказ №{id}</h2>
          <span className="badge badge-dot tone-success">Оплачен</span>
        </div>
        <div className="card-body">
          <p>{client}</p>
          <button type="button" className="btn btn-outline tone-danger" data-rose-modal-open={dialog}>
            <Icon name="trash" />
            Удалить
          </button>
          <button
            type="button"
            className="btn btn-sm"
            data-rose-toast={JSON.stringify({ title: 'Сохранено', tone: 'success' })}
          >
            Тост
          </button>
        </div>
      </div>

      <dialog id={dialog} className="modal modal-sm" aria-labelledby={`${dialog}-title`}>
        <div className="modal-header">
          <h2 className="modal-title" id={`${dialog}-title`}>
            Удалить заказ?
          </h2>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-outline tone-neutral" data-rose-modal-close="">
            Отмена
          </button>
          <button type="button" className="btn tone-danger" data-rose-modal-close="delete">
            Удалить
          </button>
        </div>
      </dialog>
    </>
  );
}
```

**`app/page.tsx`**:

```tsx
import { OrderCard } from '../components/OrderCard';

export default function Page() {
  return (
    <main className="page">
      <div className="page-header">
        <h1 className="page-title">Заказы</h1>
      </div>
      <OrderCard id={1048} client="Анна Ковалёва" />
    </main>
  );
}
```

Виджеты со стартовым состоянием (таблицы, вкладки …) выносите в клиентские компоненты с `'use client'` и вызывайте функции обновления
из эффекта — так же, как в [React](#react-widgets). Переходы между страницами `next/link` не пересоздают `RoseInit`, делегирование продолжает работать.

## Vue 3 (Vite) {#vue}

```bash
npm create vite@latest my-admin -- --template vue-ts
cd my-admin
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

**`vite.config.ts`**:

```ts
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

const roseHead = (): Plugin => ({
  name: 'rose-head-script',
  transformIndexHtml: () => [{ tag: 'script', children: headScript, injectTo: 'head-prepend' }],
});

export default defineConfig({
  plugins: [vue(), tailwindcss(), roseHead()],
});
```

**`index.html`**: `<html lang="ru" data-style="petal">`. **`src/style.css`** (замените содержимое):

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/main.ts`** — `initRose()` после монтирования приложения:

```ts
import { createApp } from 'vue';
import '@fontsource-variable/manrope';
import '@fontsource-variable/lora';
import '@fontsource-variable/onest';
import './style.css';
import App from './App.vue';
import { initRose } from '@rose-ui/js';

createApp(App).mount('#app');
initRose();
```

**`src/components/Icon.vue`** — иконка, которую Vue не потеряет при перерисовке:

```vue
<script setup lang="ts">
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

defineProps<{ name: IconName }>();
</script>

<template>
  <svg v-bind="ICON_ATTRS" aria-hidden="true" :data-icon="name" v-html="icons[name]" />
</template>
```

**`src/components/OrderCard.vue`** — карточка и окно. Событие `rose:modal:close` слушается на `<dialog>` как обычное DOM-событие.

```vue
<script setup lang="ts">
import Icon from './Icon.vue';

const props = defineProps<{ id: number; client: string }>();
const emit = defineEmits<{ delete: [id: number] }>();

const dialogId = `confirm-${props.id}`;

function onClose(event: Event) {
  const { returnValue } = (event as CustomEvent<{ returnValue: string }>).detail;
  if (returnValue === 'delete') emit('delete', props.id);
}
</script>

<template>
  <div class="card">
    <div class="card-header">
      <h2 class="card-title">Заказ №{{ id }}</h2>
      <span class="badge badge-dot tone-success">Оплачен</span>
    </div>
    <div class="card-body">
      <p>{{ client }}</p>
      <button type="button" class="btn btn-outline tone-danger" :data-rose-modal-open="dialogId">
        <Icon name="trash" />Удалить
      </button>
    </div>
  </div>

  <dialog :id="dialogId" class="modal modal-sm" :aria-labelledby="`${dialogId}-title`" @rose:modal:close="onClose">
    <div class="modal-header">
      <h2 class="modal-title" :id="`${dialogId}-title`">Удалить заказ?</h2>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
      <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
    </div>
  </dialog>
</template>
```

Виджеты со стартовым состоянием — функция обновления в `onMounted` и после изменения данных (`flush: 'post'` — после обновления DOM):

```vue
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { refreshTable } from '@rose-ui/js';

const props = defineProps<{ orders: { id: number; client: string; amount: number }[] }>();
const root = ref<HTMLElement | null>(null);

const refresh = () => root.value && refreshTable(root.value);
onMounted(refresh);
watch(() => props.orders, refresh, { flush: 'post', deep: true });
</script>

<template>
  <div ref="root" class="card" data-rose-table data-rose-table-page-size="10">
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Клиент</th>
            <th data-rose-sort="amount"><button type="button" class="th-sort">Сумма</button></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id" :data-sort-amount="order.amount">
            <td>{{ order.client }}</td>
            <td class="cell-num">{{ order.amount }} ₽</td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- Пагинацию рисует Rose: детей здесь быть не должно -->
    <nav class="pagination" aria-label="Страницы" data-rose-table-pagination></nav>
  </div>
</template>
```

Атрибут без значения в шаблоне Vue (`data-rose-table`) выводится как `data-rose-table=""` — то, что нужно. Привязка `:data-rose-table="true"` дала бы `"true"`.

## Nuxt {#nuxt}

Код ниже — для Nuxt 4: исходники лежат в `app/`, псевдоним `~` указывает на неё.

```bash
npm create nuxt@latest my-admin -- --template minimal --packageManager npm --no-gitInit --modules=
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

**`nuxt.config.ts`** — Tailwind как плагин Vite, шрифты и стили в `css`, скрипт темы в `<head>`. Файл выполняется в Node, поэтому `headScript` можно импортировать из пакета.

```ts
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

export default defineNuxtConfig({
  css: [
    '@fontsource-variable/manrope',
    '@fontsource-variable/lora',
    '@fontsource-variable/onest',
    '~/assets/css/main.css',
  ],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      script: [{ innerHTML: headScript, tagPosition: 'head', tagPriority: 'critical' }],
    },
  },
});
```

**`app/plugins/rose-style.server.ts`** — `data-style` только в серверном HTML. Атрибутами из `htmlAttrs` конфигурации Nuxt управляет и в браузере:
любое изменение `<head>` вернёт `petal` поверх стиля, который выбрал пользователь.

```ts
export default defineNuxtPlugin(() => {
  useHead({ htmlAttrs: { 'data-style': 'petal' } });
});
```

**`app/assets/css/main.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`app/plugins/rose.client.ts`** — суффикс `.client.ts` запускает плагин только в браузере. `initRose()` вызывается, когда гидратация закончена
(хук `app:suspense:resolve`), в том числе у страниц, которые ждут данные. Хук `app:mounted` для них срабатывает раньше, и Vue перезаписывает то, что поставил Rose:

```ts
import { initRose } from '@rose-ui/js';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    initRose();
  });
});
```

**`app/components/Icon.vue`** — тот же компонент, что в разделе [Vue](#vue). Nuxt подключит его сам как `<Icon />`.

**`app/components/OrderCard.vue`** — тоже тот же. **`app/app.vue`**:

```vue
<template>
  <main class="page">
    <div class="page-header">
      <h1 class="page-title">Заказы</h1>
    </div>
    <OrderCard :id="1048" client="Анна Ковалёва" @delete="() => console.log('удалить')" />
  </main>
</template>
```

Виджеты со стартовым состоянием (`refreshTable`, `initTabs` …) подключаются в `onMounted`, как в [Vue](#vue). `onMounted` выполняется только в браузере.

## Svelte и SvelteKit {#svelte}

Код ниже — для Svelte 5 и SvelteKit 3. В SvelteKit 3 нет `svelte.config.js` (настройки — в `vite.config.ts`), а вместо псевдонима `$lib` — `#lib`.

```bash
npx sv@latest create my-admin --template minimal --types ts --add tailwindcss="plugins:none" --install npm
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

Плагин Tailwind в `vite.config.ts` должен идти **перед** `sveltekit()` — аддон Tailwind так его и добавляет.

**`src/routes/layout.css`** (создан аддоном Tailwind):

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/app.html`** — шаблон страницы; в нём нет JS-импортов, поэтому строка `headScript` вставлена текстом. SvelteKit подставляет только `%sveltekit.*%`, строка их не содержит.
Чтобы не копировать строку после каждого обновления Rose, её можно подставлять хуком `transformPageChunk` — [пример](/docs/integrations.html#sveltekit).

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script>
      (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
    </script>
    %sveltekit.head%
  </head>
  <body data-sveltekit-preload-data="hover">
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

**`src/routes/+layout.svelte`** — `onMount` выполняется только в браузере; возвращённая функция снимет поведения при уничтожении компонента:

```html
<script lang="ts">
  import '@fontsource-variable/manrope';
  import '@fontsource-variable/lora';
  import '@fontsource-variable/onest';
  import './layout.css';
  import { onMount } from 'svelte';
  import { initRose } from '@rose-ui/js';

  let { children } = $props();

  onMount(() => initRose());
</script>

{@render children()}
```

**`src/lib/Icon.svelte`**:

```html
<script lang="ts">
  import { icons, type IconName } from '@rose-ui/icons';

  let { name, class: className = '' }: { name: IconName; class?: string } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  data-icon={name}
  class={className}>{@html icons[name]}</svg
>
```

**`src/lib/OrderCard.svelte`** — карточка и окно. Событие `rose:modal:close` — пользовательское, поэтому подписка через `addEventListener` в `$effect`
(атрибут вида `onrose:modal:close` в Svelte невозможен: двоеточие не входит в имя обработчика).

```html
<script lang="ts">
  import Icon from './Icon.svelte';

  let { id, client, ondelete }: { id: number; client: string; ondelete?: (id: number) => void } = $props();
  const dialogId = `confirm-${id}`;
  let dialog: HTMLDialogElement | undefined = $state();

  $effect(() => {
    const el = dialog;
    if (!el) return;
    const onClose = (event: Event) => {
      const { returnValue } = (event as CustomEvent<{ returnValue: string }>).detail;
      if (returnValue === 'delete') ondelete?.(id);
    };
    el.addEventListener('rose:modal:close', onClose);
    return () => el.removeEventListener('rose:modal:close', onClose);
  });
</script>

<div class="card">
  <div class="card-header">
    <h2 class="card-title">Заказ №{id}</h2>
    <span class="badge badge-dot tone-success">Оплачен</span>
  </div>
  <div class="card-body">
    <p>{client}</p>
    <button type="button" class="btn btn-outline tone-danger" data-rose-modal-open={dialogId}>
      <Icon name="trash" />Удалить
    </button>
  </div>
</div>

<dialog bind:this={dialog} id={dialogId} class="modal modal-sm" aria-labelledby="{dialogId}-title">
  <div class="modal-header">
    <h2 class="modal-title" id="{dialogId}-title">Удалить заказ?</h2>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
    <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
  </div>
</dialog>
```

Виджеты со стартовым состоянием обновляйте в `$effect` после изменения данных:

```html
<script lang="ts">
  import { refreshTable } from '@rose-ui/js';

  let { orders }: { orders: { id: number; client: string }[] } = $props();
  let root: HTMLElement | undefined = $state();

  $effect(() => {
    void orders.length; // следим за набором строк
    if (root) refreshTable(root);
  });
</script>

<div bind:this={root} class="card" data-rose-table data-rose-table-page-size="10">…</div>
```

## Astro {#astro}

Astro 7.5 требует Node.js 22.23.4 или новее.

```bash
npm create astro@latest my-admin -- --template minimal --install --no-git --yes
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

**`astro.config.mjs`**:

```js
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
});
```

**`src/styles/global.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/layouts/Layout.astro`** — скрипт темы встроен в `<head>`, `initRose()` — в обычном `<script>` Astro (он подключается как модуль в браузере). Код между `---` выполняется на сервере при сборке, поэтому `headScript` оттуда импортировать безопасно.

```html
---
import { headScript } from '@rose-ui/js';
import '@fontsource-variable/manrope';
import '@fontsource-variable/lora';
import '@fontsource-variable/onest';
import '../styles/global.css';

const { title = 'Rose UI' } = Astro.props;
---

<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script is:inline set:html={headScript}></script>
    <title>{title}</title>
  </head>
  <body>
    <slot />
    <script>
      import { initRose } from '@rose-ui/js';
      initRose();
    </script>
  </body>
</html>
```

**`src/components/OrderCard.astro`** — иконки превращаются в `<svg>` при сборке: на странице нет мерцания и не нужен `renderIcons()`.

```html
---
import { icon } from '@rose-ui/icons';

interface Props {
  id: number;
  client: string;
}
const { id, client } = Astro.props;
const dialogId = `confirm-${id}`;
---

<div class="card">
  <div class="card-header">
    <h2 class="card-title">Заказ №{id}</h2>
    <span class="badge badge-dot tone-success">Оплачен</span>
  </div>
  <div class="card-body">
    <p>{client}</p>
    <button type="button" class="btn btn-outline tone-danger" data-rose-modal-open={dialogId}>
      <Fragment set:html={icon('trash', { 'data-icon': 'trash' })} />Удалить
    </button>
  </div>
</div>

<dialog id={dialogId} class="modal modal-sm" aria-labelledby={`${dialogId}-title`}>
  <div class="modal-header">
    <h2 class="modal-title" id={`${dialogId}-title`}>Удалить заказ?</h2>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
    <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
  </div>
</dialog>
```

**`src/pages/index.astro`**:

```html
---
import Layout from '../layouts/Layout.astro';
import OrderCard from '../components/OrderCard.astro';
---

<Layout title="Заказы">
  <main class="page">
    <div class="page-header"><h1 class="page-title">Заказы</h1></div>
    <OrderCard id={1048} client="Анна Ковалёва" />
  </main>
</Layout>
```

Если включены переходы между страницами (`<ClientRouter />`), документ не перезагружается. При переходе Astro заменяет все атрибуты `<html>` атрибутами
новой страницы, а встроенный скрипт темы повторно не выполняет — сохранённая тёмная тема и свёрнутый сайдбар пропадут. Повторите `headScript` на событии
`astro:after-swap` (оно срабатывает до показа новой страницы, вспышки нет):

```html
<script is:inline set:html={`${headScript};document.addEventListener('astro:after-swap',function(){${headScript}})`}></script>
```

Делегирование продолжает работать, а виджеты со стартовым состоянием на новой странице нужно обновить на событии `astro:page-load` — вызовом функций
из [таблицы](#after-render) или помощника `refreshRose()` из [JavaScript API](/docs/js.html#dynamic).

## Laravel (Blade + Vite) {#laravel}

Свежий проект Laravel 13 (`composer create-project laravel/laravel`) уже содержит Tailwind v4 и плагин `@tailwindcss/vite` в `vite.config.js`. В другом проекте
поставьте `npm install -D tailwindcss @tailwindcss/vite` и добавьте `tailwindcss()` в `plugins`. Из `resources/css/app.css` шаблона удалите блок
`@theme { --font-sans: 'Instrument Sans' … }` — он перебивает шрифты Rose, — а из `vite.config.js` опцию `fonts` с `bunny(…)`.

```bash
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
mkdir -p public/vendor/rose
cp node_modules/@rose-ui/icons/dist/sprite.svg public/vendor/rose/sprite.svg
```

**`resources/css/app.css`** — `@source` нужен, чтобы Tailwind видел утилиты в шаблонах Blade:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
@source '../views';
```

**`resources/js/app.js`**:

```js
import '@fontsource-variable/manrope';
import '@fontsource-variable/lora';
import '@fontsource-variable/onest';
import { initRose } from '@rose-ui/js';

initRose();
```

**`resources/views/partials/rose-head.blade.php`** — скрипт темы. В строке нет `{{`, `{!!` и `@`, Blade её не тронет:

```blade
<script>
  (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
</script>
```

**`resources/views/layouts/app.blade.php`**:

```blade
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-style="petal">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    @include('partials.rose-head')
    <title>@yield('title', config('app.name'))</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    @yield('content')
</body>
</html>
```

**`resources/views/components/icon.blade.php`** — иконка из спрайта (внутри `.btn` размер задаёт CSS кнопки, вне — атрибуты `width` и `height`):

```blade
@props(['name'])
<svg {{ $attributes->merge(['width' => 20, 'height' => 20, 'aria-hidden' => 'true', 'data-icon' => $name]) }}><use href="{{ asset('vendor/rose/sprite.svg') }}#rose-{{ $name }}"></use></svg>
```

**`resources/views/components/order-card.blade.php`**:

```blade
@props(['id', 'client'])
<div class="card">
    <div class="card-header">
        <h2 class="card-title">Заказ №{{ $id }}</h2>
        <span class="badge badge-dot tone-success">Оплачен</span>
    </div>
    <div class="card-body">
        <p>{{ $client }}</p>
        <button type="button" class="btn btn-outline tone-danger" data-rose-modal-open="confirm-{{ $id }}">
            <x-icon name="trash" />Удалить
        </button>
    </div>
</div>

<dialog id="confirm-{{ $id }}" class="modal modal-sm" aria-labelledby="confirm-{{ $id }}-title">
    <div class="modal-header">
        <h2 class="modal-title" id="confirm-{{ $id }}-title">Удалить заказ?</h2>
    </div>
    <div class="modal-footer">
        <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
        <form method="POST" action="{{ route('orders.destroy', $id) }}">
            @csrf
            @method('DELETE')
            <button class="btn tone-danger">Удалить</button>
        </form>
    </div>
</dialog>
```

**`resources/views/orders.blade.php`**:

```blade
@extends('layouts.app')

@section('title', 'Заказы')

@section('content')
    <main class="page">
        <div class="page-header"><h1 class="page-title">Заказы</h1></div>
        <x-order-card :id="1048" client="Анна Ковалёва" />
    </main>
@endsection
```

Ссылка на спрайт — тот же origin, поэтому внешний `<use>` работает. Если вы вместо спрайта используете `<i data-icon="…">`,
добавьте `renderIcons()` из `@rose-ui/icons` в `app.js` (рисуйте иконки до `initRose()`). Если часть страницы подменяет Livewire или другая
библиотека, действуйте как для [htmx](#htmx): делегирование работает само, а виджетам со стартовым состоянием после вставки нужны функции обновления.

## Django и Jinja {#django}

Два способа. Первый не требует Vite: CSS собирает Tailwind CLI, JS — готовый `rose.iife.js`. Второй подключает Vite через `django-vite`.

### Статика без Vite {#django-static}

```bash
npm init -y   # если в проекте ещё нет package.json
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/cli
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
mkdir -p static/rose
cp node_modules/@rose-ui/js/dist/rose.iife.js node_modules/@rose-ui/js/dist/rose.iife.js.map static/rose/
cp node_modules/@rose-ui/icons/dist/sprite.svg static/rose/sprite.svg
for f in manrope lora onest; do
  mkdir -p static/fonts/$f
  cp -r node_modules/@fontsource-variable/$f/index.css node_modules/@fontsource-variable/$f/files static/fonts/$f/
done
```

**`static_src/app.css`** — входной файл Tailwind. Путь в `@source` считается от этого файла; перечислите все папки с шаблонами:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
@source '../templates';
@source '../orders/templates';
```

Сборка CSS (для разработки — с `--watch`):

```bash
npx @tailwindcss/cli -i static_src/app.css -o static/rose/app.css --minify
npx @tailwindcss/cli -i static_src/app.css -o static/rose/app.css --watch
```

**`settings.py`** — папка шаблонов проекта (`startproject` оставляет `DIRS` пустым) и папка статики. Файл `.map` скопирован вместе со скриптом:
без него `collectstatic` с хешированием имён (`ManifestStaticFilesStorage`, whitenoise) останавливается на ссылке `sourceMappingURL`.

```python
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        # OPTIONS — без изменений
    },
]

STATIC_URL = 'static/'
STATICFILES_DIRS = [BASE_DIR / 'static']
```

**`templates/partials/rose_head.html`** — скрипт темы. В строке нет `{{`, `{%` и `{#`, шаблонизатор её не трогает:

```jinja
<script>
  (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
</script>
```

**`templates/base.html`**:

```jinja
{% load static %}
<!doctype html>
<html lang="ru" data-style="petal">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  {% include "partials/rose_head.html" %}
  <title>{% block title %}Rose UI{% endblock %}</title>
  <link rel="stylesheet" href="{% static 'fonts/manrope/index.css' %}">
  <link rel="stylesheet" href="{% static 'fonts/lora/index.css' %}">
  <link rel="stylesheet" href="{% static 'fonts/onest/index.css' %}">
  <link rel="stylesheet" href="{% static 'rose/app.css' %}">
</head>
<body>
  {% block content %}{% endblock %}
  <script src="{% static 'rose/rose.iife.js' %}"></script>
</body>
</html>
```

**`templates/partials/icon.html`** — иконка из спрайта: `{% include "partials/icon.html" with name="trash" %}`:

```jinja
{% load static %}<svg width="20" height="20" aria-hidden="true" data-icon="{{ name }}"><use href="{% static 'rose/sprite.svg' %}#rose-{{ name }}"></use></svg>
```

**`templates/orders/card.html`**:

```jinja
<div class="card">
  <div class="card-header">
    <h2 class="card-title">Заказ №{{ order.id }}</h2>
    <span class="badge badge-dot tone-success">Оплачен</span>
  </div>
  <div class="card-body">
    <p>{{ order.client }}</p>
    <button type="button" class="btn btn-outline tone-danger" data-rose-modal-open="confirm-{{ order.id }}">
      {% include "partials/icon.html" with name="trash" %}Удалить
    </button>
  </div>
</div>

<dialog id="confirm-{{ order.id }}" class="modal modal-sm" aria-labelledby="confirm-{{ order.id }}-title">
  <div class="modal-header">
    <h2 class="modal-title" id="confirm-{{ order.id }}-title">Удалить заказ?</h2>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
    <form method="post" action="{% url 'orders:delete' order.id %}">
      {% csrf_token %}
      <button class="btn tone-danger">Удалить</button>
    </form>
  </div>
</dialog>
```

В Jinja2 (Flask) отличается вызов статики: `{{ url_for('static', filename='rose/app.css') }}` вместо `{% static %}`. Иконку из спрайта удобно оформить макросом `{% macro icon(name) %}`.

### django-vite {#django-vite}

Если фронтенд уже собирается Vite, используйте `django-vite` и ту же схему, что в разделе [Vite](#vite): `vite.config.ts` с `tailwindcss()`,
`src/main.css` с `@import 'tailwindcss'; @import '@rose-ui/css';`, `src/main.ts` с шрифтами и `initRose()`. Rose-специфичное здесь — только три вещи:

```jinja
{% load django_vite %}
<!doctype html>
<html lang="ru" data-style="petal">
<head>
  {% include "partials/rose_head.html" %}
  {% vite_hmr_client %}
  {% vite_asset 'src/main.ts' %}
</head>
```

`partials/rose_head.html` — тот же файл со скриптом темы, `src/main.ts` импортирует `./main.css`, `@fontsource-variable/*` и вызывает `initRose()`.
Настройки Vite (`base`, `manifest`, `rollupOptions.input`) и `settings.py` (`INSTALLED_APPS`, `DJANGO_VITE`, `STATICFILES_DIRS`) —
по документации `django-vite` для вашей версии.

## htmx {#htmx}

htmx подменяет куски DOM уже загруженной страницы. Rose это переносит: слушатели висят на `document`, поэтому кнопки, окна, меню, тосты,
переключатели и копирование работают в любом фрагменте сразу. Не работает только то, что читает разметку при старте (см. [таблицу](#after-render)):
таблицы, вкладки, диаграммы, чат, канбан, ползунки, иконки-заполнители.

Что для этого **не** нужно и вредно:

- **`initRose()` повторно.** Для того же корня он вернёт уже созданную функцию очистки и ничего не пересканирует: вызов бесполезен.
- **`initRose({ root: фрагмент })`.** Это второй набор слушателей поверх документного. Событие в фрагменте обработается дважды: тост появится два раза,
  переключатель темы сработает дважды и вернётся назад. Параметр `root` — для страниц, где вы **не** вызываете `initRose()` на `document`.

Нужно вызвать функции обновления для нового фрагмента. Событие `htmx:load` приходит на каждый вставленный htmx элемент, а при первой загрузке страницы — на `body`:

**`src/rose.ts`** — со сборщиком:

```ts
import {
  initChart,
  initChat,
  initRose,
  initTabs,
  refreshColumns,
  refreshKanban,
  refreshTable,
  syncRange,
} from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

/** Элементы фрагмента по селектору, включая сам фрагмент. */
const find = (scope: HTMLElement, selector: string): HTMLElement[] => [
  ...(scope.matches(selector) ? [scope] : []),
  ...scope.querySelectorAll<HTMLElement>(selector),
];

/** Подключает виджеты, которые читают разметку при старте, в только что вставленном фрагменте. */
export function refreshRose(scope: HTMLElement): void {
  const host = scope.parentElement ?? scope; // init* ищут виджеты внутри переданного элемента, а сам scope может быть виджетом
  renderIcons(host, { selector: 'i[data-icon]' });
  initTabs(host);
  initChart(host);
  initChat(host);
  refreshKanban(scope);
  refreshColumns(scope);
  for (const table of find(scope, '[data-rose-table]')) refreshTable(table);
  for (const range of find(scope, 'input.range')) syncRange(range as HTMLInputElement);
}

renderIcons();
initRose();

document.body.addEventListener('htmx:load', (event) => {
  const scope = event.target as HTMLElement;
  if (scope === document.body) return; // первая загрузка страницы: её уже подключили выше
  refreshRose(scope);
});
```

Тот же код без сборщика, с `rose.iife.js` (все функции — `Rose.<имя>`, иконки в разметке — через спрайт, поэтому `renderIcons` не нужен):

```html
<script src="/static/rose/rose.iife.js"></script>
<script>
  const find = (scope, selector) => [
    ...(scope.matches(selector) ? [scope] : []),
    ...scope.querySelectorAll(selector),
  ];

  document.body.addEventListener('htmx:load', (event) => {
    const scope = event.target;
    if (scope === document.body) return;
    const host = scope.parentElement ?? scope;
    Rose.initTabs(host);
    Rose.initChart(host);
    Rose.initChat(host);
    Rose.refreshKanban(scope);
    Rose.refreshColumns(scope);
    find(scope, '[data-rose-table]').forEach((table) => Rose.refreshTable(table));
    find(scope, 'input.range').forEach((range) => Rose.syncRange(range));
  });
</script>
```

Событие `htmx:afterSwap` тоже подходит, если вы заменяете содержимое контейнера (`innerHTML`): фрагмент — `event.detail.target`. При `outerHTML` и `hx-boost` надёжнее `htmx:load`.

Подсказка для таблиц: если ответ сервера содержит всю таблицу целиком, фрагмент сам становится корнем `[data-rose-table]`, и `refreshRose()` его найдёт.
Если же обновляются только строки внутри уже работающей таблицы, вызывайте `refreshTable(таблица)` — Rose сохранит сортировку и страницу.

## Частые ошибки {#mistakes}

- **`initRose()` вызван внутри компонента, который монтируется много раз.** Он идемпотентен по корню: все вызовы возвращают одну и ту же функцию очистки, и размонтирование любого экземпляра отключает поведения у всех. Вызывайте один раз на приложение.
- **Ошибка «document is not defined» на сервере.** Импорт `@rose-ui/js/auto` или `rose.iife.js` в SSR-коде. Используйте `initRose()` в эффекте (`useEffect`, `onMounted`, `onMount`, хук `app:mounted`).
- **Предупреждение о гидратации у `<html>`.** Скрипт темы ставит атрибуты до гидратации. В Next.js добавьте `suppressHydrationWarning` на `<html>`.
- **Таблица ничего не показывает в React.** В JSX `<div data-rose-table>` выводит `data-rose-table="true"`, и Rose ищет строки по селектору `true`. Пишите `data-rose-table=""`.
- **Иконки пропали после рендера.** `renderIcons()` заменяет `<i>` в DOM, которым владеет React, Vue или Svelte. Используйте компонент `Icon`, он выводит `<svg>` сам.
- **Все строки таблицы видны, нет пагинации.** Таблицу вывели после `initRose()` и не вызвали `refreshTable(корень)`. Вызывайте его из эффекта после рендера.
- **Уведомление появляется дважды, переключатель темы не срабатывает.** `initRose({ root: фрагмент })` на странице, где `initRose()` уже вызван для `document`. Это дубль слушателей: не делайте так, вызывайте функции обновления.
- **Фреймворк стёр то, что нарисовал Rose.** Пагинация, токены фильтров, лента чата, сетка календаря заполняются самим Rose. Не выводите в этих контейнерах детей из шаблона и не пересоздавайте их при каждом рендере.
- **Утилиты Tailwind в шаблонах не работают.** Шаблоны вне корня проекта (Blade, Django) Tailwind не сканирует. Добавьте `@source` с путём к ним.
- **Стили шаблона Next.js перебивают Rose.** В `globals.css` от `create-next-app` остались правила `body { … }` и `:root { … }`. Удалите их, оставьте два `@import`.
- **Окно открывается, но не закрывается по `data-rose-modal-close`.** Кнопка вне `<dialog>`: `data-rose-modal-close` закрывает ближайший родительский `<dialog>`. Для кнопки снаружи — `closeModal('id')`.
