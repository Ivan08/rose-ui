---
title: JavaScript API
description: Пакет @rose-ui/js: initRose и модули, data-атрибуты, события rose:*, функции для обновления и управления из кода, модуль copy.
group: Основы
order: 24
---

`@rose-ui/js` оживляет компоненты: меню, окна, вкладки, тосты, темы, таблицы, чат, канбан, календарь. Он без зависимостей и построен на
data-атрибутах и **делегировании событий**: слушатели висят на `document`, поэтому разметка, добавленная позже, в основном работает без повторной
инициализации. Что нужно обновить вручную — в разделе [Динамическая разметка](#dynamic). Как подключить пакет в проект — [Установка и подключение](/docs/install.html#js),
готовые настройки для React, Vue и других стеков — [Подключение к фреймворкам](/docs/integrations.html).

## Быстрый старт {#quick-start}

```ts
import { initRose } from '@rose-ui/js';

const stop = initRose(); // подключить все модули; stop() отключит
```

У пакета три точки входа:

| Точка входа | Файл | Что это | Когда использовать |
| --- | --- | --- | --- |
| `@rose-ui/js` | `dist/rose.js` | ES-модуль с типами: `initRose`, `modules`, `headScript`, все функции и типы | Со сборщиком (Vite, Next.js …). Основной вариант |
| `@rose-ui/js/auto` | `dist/auto.js` | Импорт ради побочного эффекта: вызывает `initRose()` после `DOMContentLoaded` или сразу, если документ уже загружен. Без параметров | Страницы без фреймворка, когда настройки не нужны. Только в браузере: при загрузке обращается к `document` |
| `@rose-ui/js/rose.iife.js` | `dist/rose.iife.js` | Классический скрипт: глобальный `window.Rose` и автозапуск `initRose()` | Страницы без сборщика: `<script src="…/rose.iife.js"></script>` |

`window.Rose` содержит всё, что экспортирует `@rose-ui/js`: `Rose.initRose`, `Rose.modules`, `Rose.toast()`, `Rose.setTheme()`, `Rose.openModal()`,
`Rose.refreshTable()`, `Rose.headScript` и остальное. Иконок (`@rose-ui/icons`) в нём нет — см. [иконки без сборщика](/docs/install.html#no-bundler-icons).

Пакеты `@rose-ui/js` и `@rose-ui/icons` — только ESM: в `exports` нет условия `require`.

## initRose {#init-rose}

```ts
function initRose(options?: RoseOptions): Cleanup;

interface RoseOptions {
  root?: Root; // по умолчанию document
  modules?: Partial<Record<ModuleName, boolean>>;
}

type Root = Document | HTMLElement;
type Cleanup = () => void;
```

| Параметр | Тип | По умолчанию | Что делает |
| --- | --- | --- | --- |
| `root` | `Document \| HTMLElement` | `document` | Корень, на котором модули ставят делегированные слушатели. Реагируют только на элементы внутри корня |
| `modules` | `Partial<Record<ModuleName, boolean>>` | все включены | Отключает модули: `{ modules: { calendar: false } }`. Выключает только явный `false`; `true` и отсутствие ключа — включено |

Возвращает функцию очистки. Вызов её снимает слушатели и наблюдатели всех модулей, подключённых этим вызовом.

```ts
import { initRose } from '@rose-ui/js';

// Всё, кроме календаря и чата
const stop = initRose({ modules: { calendar: false, chat: false } });

// В тестах и при размонтировании приложения
stop();
```

Правила, которые нужно знать:

- **Идемпотентность по корню.** Повторный `initRose()` для того же корня возвращает **ту же** функцию очистки и ничего не подключает заново. Параметры
  второго вызова **игнорируются**. Чтобы подключить иначе, сначала вызовите очистку.
- **После очистки можно подключить снова.** Вызов `stop()` забывает корень; следующий `initRose()` подключит модули заново. Повторный `stop()` ничего не делает.
- **Один `initRose()` на приложение.** Вызванный в компоненте, который монтируется много раз, он вернёт одну и ту же очистку, и размонтирование одного экземпляра отключит всех.
- **`root` ограничивает только делегирование событий.** Состояние страницы остаётся глобальным: тема, стиль и сайдбар работают с `<html>`, окна и вкладки ищут цели по `id` во всём документе,
  палитра команд ищется по `document`, тосты добавляются в `body`. Если корней несколько и они пересекаются, один и тот же клик обработается несколько раз.
- **Отдельный модуль без реестра.** `modules.table(root)` или `mountTable(root)` подключает один модуль и возвращает его `Cleanup`, но `initRose` об этом не знает: повторного
  вызова защищаться нечем, смешивать с `initRose()` на том же корне нельзя.

## Модули {#modules}

`modules` — объект «имя → функция подключения `(root: Root) => Cleanup`»; `ModuleName` — тип его ключей:

```ts
import { modules, type ModuleName } from '@rose-ui/js';

const names = Object.keys(modules) as ModuleName[];
// 'theme' | 'style' | 'sidebar' | 'dropdown' | 'modal' | 'tabs' | 'dismiss' | 'toast' | 'command' | 'range'
// | 'chips' | 'dropzone' | 'toggle' | 'calendar' | 'chat' | 'chart' | 'table' | 'columns' | 'kanban'
// | 'scrollspy' | 'copy'
```

| Модуль | Реагирует на | Что делает | Страница |
| --- | --- | --- | --- |
| `theme` | `[data-rose-theme-toggle]`, `[data-rose-theme-set="light\|dark\|system"]` | Светлая и тёмная тема: ставит `<html data-theme>`, запоминает выбор в `localStorage['rose:theme']`, следит за `prefers-color-scheme`, на время печати включает светлую, ведёт `aria-pressed` у кнопок | [Темы и стили](/docs/theming.html) |
| `style` | `[data-rose-style-set="petal\|rail"]` (пустое значение — сброс к конфигурации) | Стиль оформления: ставит `<html data-style>`, запоминает выбор в `localStorage['rose:style']`, подбирает состояние сайдбара по стилю | [Темы и стили](/docs/theming.html) |
| `sidebar` | `[data-rose-sidebar-toggle]`, `[data-rose-sidebar-close]` | Сайдбар: на экране от `lg` сворачивает (`<html data-sidebar="collapsed">`), уже — выдвигает (`data-sidebar-open`); Escape и переход по ссылке закрывают; состояние в `localStorage['rose:sidebar']` | [Каркас](/docs/layout.html) |
| `dropdown` | `[data-rose-dropdown]` + `[data-rose-dropdown-trigger]`, `data-rose-keep-open` | Выпадающие меню и панели: открытие по клику и стрелкам, фокус по пунктам, клик вне, Escape, удержание в окне и «всплытие» из прокручиваемых контейнеров | [Меню, окна и уведомления](/docs/overlays.html) |
| `modal` | `[data-rose-modal-open="id"]`, `[data-rose-modal-close]`, `dialog[data-rose-static]` | Окна на нативном `<dialog>`: открыть, закрыть со значением, клик по фону | [Меню, окна и уведомления](/docs/overlays.html) |
| `tabs` | `[data-rose-tabs]` + `[role="tablist"]`, `[role="tab"]`, `aria-controls` | Вкладки: выбор, стрелки, Home и End, якорь адреса `#id-вкладки` или `#id-панели` | [Навигация](/docs/navigation.html) |
| `dismiss` | `[data-rose-dismissible]`, `[data-rose-dismiss[="#селектор"]]`, `data-rose-dismiss-mode="hide"` | Закрываемые блоки: удаляет или скрывает цель по кнопке | [Карточки, KPI и уведомления](/docs/cards.html) |
| `toast` | `[data-rose-toast]` | Всплывающие уведомления из атрибута (JSON или строка); тот же тост из кода — `toast()` | [Меню, окна и уведомления](/docs/overlays.html) |
| `command` | `dialog[data-rose-command]`, `.command-item`, `data-keywords` | Палитра команд: Ctrl/⌘ K, поиск, стрелки, Enter | [Меню, окна и уведомления](/docs/overlays.html) |
| `range` | `input.range`, `<output for="id">` | Заливка дорожки ползунка (`--value`) и вывод значения | [Формы](/docs/forms.html) |
| `chips` | `[data-rose-chips="имя"]` | Ввод чипов: Enter и запятая добавляют, Backspace убирает последний, скрытые поля формы | [Формы](/docs/forms.html) |
| `dropzone` | `.dropzone`, `[data-rose-dropzone-files]` | Загрузка файлов: перетаскивание, имена файлов, `data-dragover`, `data-filled` | [Формы](/docs/forms.html) |
| `toggle` | `[data-rose-toggle[="multiple"]]` | Группа кнопок с `aria-pressed`: один выбор или несколько | [Кнопки, бейджи, аватары](/docs/buttons.html) |
| `calendar` | `[data-rose-calendar]` и вложенные `[data-rose-calendar-*]` | Календарь: месяц, неделя, день, мини-месяц, ближайшие события, карточка события, создание из формы | [Канбан, календарь, чат, графики](/docs/apps.html) |
| `chat` | `[data-rose-chat]` и вложенные `[data-rose-chat-*]` | Переписка: диалоги, лента, поиск, композер, действия с диалогом, профиль | [Канбан, календарь, чат, графики](/docs/apps.html) |
| `chart` | `[data-rose-chart]`, `[data-rose-chart-period]` | Столбчатая диаграмма с переключением периода | [Канбан, календарь, чат, графики](/docs/apps.html) |
| `table` | `[data-rose-table]`, `[data-rose-filter]`, `[data-rose-sort]`, `[data-rose-table-search]` … | Таблица-список: фильтры, поиск, сортировка, пагинация, выбор строк, активные фильтры | [Таблицы](/docs/tables.html) |
| `columns` | `[data-rose-columns]`, `th[data-col]`, `input[data-rose-column]` | Скрытие столбцов любой `<table>` с запоминанием | [Таблицы](/docs/tables.html) |
| `kanban` | `[data-rose-kanban]`, `[data-rose-kanban-column]`, `[data-rose-kanban-card]` | Перенос карточек мышью, пальцем и клавиатурой, счётчики и лимиты колонок | [Канбан, календарь, чат, графики](/docs/apps.html) |
| `scrollspy` | `[data-rose-scrollspy[="page"]]` | Подсвечивает пункт навигации по разделу, который сейчас на экране | [Навигация](/docs/navigation.html) |
| `copy` | `[data-rose-copy]`, `[data-rose-copy-text]` | Кнопка «Скопировать»: текст цели или строки в буфер, `data-copied`, озвучивание | [Модуль copy](#copy) |

## headScript {#head-script}

```ts
import { headScript } from '@rose-ui/js'; // string
```

Строка JavaScript для встроенного `<script>` в `<head>`, до стилей. Применяет сохранённые тему, стиль и состояние сайдбара до первой отрисовки. Что она делает по шагам,
где взять текст и как встроить — [Скрипт в head](/docs/install.html#head-script). В Node (SSR, `vite.config.ts`, Astro, Nuxt) импортируется без ошибок.

Ключи `localStorage`, которыми пользуется Rose:

| Ключ | Значения | Кто пишет | Кто читает |
| --- | --- | --- | --- |
| `rose:theme` | `light`, `dark`; ключа нет — «как в системе» | `setTheme()` | `headScript`, `theme` |
| `rose:style` | `petal`, `rail`; ключа нет — как в конфигурации | `setStyle()` | `headScript`, `style` |
| `rose:sidebar` | `collapsed`, `expanded` | `setSidebarCollapsed()` | `headScript`, `sidebar` |
| `rose:columns:<ключ>` | JSON `{ hidden, visible }` | `columns` (при `data-rose-columns-persist="ключ"`) | `columns` |

Эти ключи экспортируются константами: `THEME_STORAGE_KEY`, `STYLE_STORAGE_KEY`, `SIDEBAR_STORAGE_KEY`.

## События rose:* {#events}

Модули сообщают о происходящем **пользовательскими событиями** `CustomEvent`. Правила:

- Имя `rose:<модуль>:<действие>`, исключение — `rose:dismiss`.
- Событие всплывает (`bubbles: true`): слушайте на самом элементе, на предке или на `document`.
- Данные лежат в `event.detail`.
- Отменяемые события — четыре: `rose:dismiss`, `rose:dropdown:open`, `rose:modal:open`, `rose:chat:send`. `preventDefault()` останавливает действие.
- События темы, стиля и сайдбара приходят на `document`; остальные — на элемент компонента (его корень, карточку, диалог).
- При запуске события почти не шлются, поэтому слушатель можно вешать после `initRose()`. Исключение — тема и стиль: если состояние `<html>` отличается от сохранённого выбора, `rose:theme:change` и `rose:style:change` придут уже при запуске.

```js
// Тема: приходит на document
document.addEventListener('rose:theme:change', (event) => {
  const { mode, theme } = event.detail; // mode: 'light' | 'dark' | 'system', theme: 'light' | 'dark'
  console.log(mode, theme);
});

// Окно: на самом <dialog>; returnValue — значение из data-rose-modal-close="delete"
document.addEventListener('rose:modal:close', (event) => {
  if (event.detail.returnValue === 'delete') deleteOrder(event.target.id); // deleteOrder — ваша функция
});

// Отмена: оставить баннер на месте
document.addEventListener('rose:dismiss', (event) => {
  if (!window.confirm('Закрыть уведомление?')) event.preventDefault();
});
```

В TypeScript события можно описать один раз:

```ts
import type { TableChangeDetail } from '@rose-ui/js';

declare global {
  interface HTMLElementEventMap {
    'rose:table:change': CustomEvent<TableChangeDetail>;
  }
  interface DocumentEventMap {
    'rose:theme:change': CustomEvent<{ mode: 'light' | 'dark' | 'system'; theme: 'light' | 'dark' }>;
  }
}

document.querySelector<HTMLElement>('[data-rose-table]')?.addEventListener('rose:table:change', (event) => {
  console.log(event.detail.visible, event.detail.total);
});
```

Живой пример: тост (`rose:toast:open`, `rose:toast:close`) и группа переключателей (`rose:toggle:change` с `{ value, pressed }`).

```html preview
<div class="flex flex-wrap items-center gap-3">
  <button type="button" class="btn" data-rose-toast='{"title":"Сохранено","text":"Изменения применены","tone":"success"}'>Показать тост</button>
  <div class="btn-group" role="group" aria-label="Вид списка" data-rose-toggle>
    <button type="button" aria-pressed="true" data-value="grid">Сетка</button>
    <button type="button" aria-pressed="false" data-value="list">Список</button>
  </div>
</div>
```

| Событие | Модуль | detail | Когда |
| --- | --- | --- | --- |
| `rose:dismiss` | dismiss | — | На закрываемом блоке перед удалением или скрытием. Отменяемое: `preventDefault()` оставляет блок |
| `rose:dropdown:open` | dropdown | — | На `[data-rose-dropdown]` перед открытием. Отменяемое |
| `rose:dropdown:close` | dropdown | — | На `[data-rose-dropdown]` после закрытия |
| `rose:modal:open` | modal | — | На `<dialog>` перед `showModal()`. Отменяемое |
| `rose:modal:close` | modal | `{ returnValue }` | На `<dialog>` после закрытия. `returnValue` — из `data-rose-modal-close="значение"`; `'dismiss'` при клике по фону |
| `rose:tabs:change` | tabs | `{ tab, panel, previous }` | На выбранной вкладке, когда выбор сменился: клик, стрелки, якорь, `selectTab()`. `panel` — элемент панели или `null`, `previous` — прежняя вкладка |
| `rose:toast:open` | toast | параметры тоста (`ToastOptions`) | На элементе тоста сразу после показа |
| `rose:toast:close` | toast | — | На элементе тоста, когда он начал закрываться |
| `rose:toggle:change` | toggle | `{ value, pressed }` | На группе `[data-rose-toggle]` после клика по кнопке. `value` — `data-value` кнопки или её текст |
| `rose:chips:change` | chips | `{ added }` или `{ removed }` | На `[data-rose-chips]`: чип добавлен или убран. В `detail` — текст чипа |
| `rose:dropzone:change` | dropzone | `{ files }` (массив `File`) | На `.dropzone` после выбора или переноса файлов |
| `rose:theme:change` | theme | `{ mode, theme }` | На `document`, когда применённая тема сменилась. `mode` — `'light'`, `'dark'` или `'system'`, `theme` — `'light'` или `'dark'` |
| `rose:style:change` | style | `{ style }` | На `document`, когда сменился стиль оформления (`'petal'` или `'rail'`) |
| `rose:sidebar:collapse` | sidebar | `{ collapsed }` | На `document`: закреплённый сайдбар свёрнут или развёрнут (от `lg`) |
| `rose:sidebar:open` | sidebar | — | На `document`: выезжающий сайдбар открыт (уже `lg`) |
| `rose:sidebar:close` | sidebar | — | На `document`: выезжающий сайдбар закрыт |
| `rose:scrollspy:change` | scrollspy | `{ link, target }` | На `[data-rose-scrollspy]`, когда подсвечена другая ссылка. `link` — ссылка меню, `target` — раздел страницы |
| `rose:chart:change` | chart | `{ period, previous }` | На `[data-rose-chart]` после смены периода |
| `rose:table:change` | table | `TableChangeDetail`: `{ selected, visible, total, page, pages, selectedRows, sort, sorts }` | На корне таблицы после фильтра, поиска, сортировки, смены страницы и выбора строк. Не при начальном подключении |
| `rose:columns:change` | columns | `{ hidden, visible }` (массивы ключей) | На `<table>` после каждого изменения скрытых столбцов. Не при подключении |
| `rose:kanban:move` | kanban | `{ board, card, from, to, index, fromIndex }` | На карточке (всплывает) после переноса. Не срабатывает, если карточка осталась на месте |
| `rose:calendar:change` | calendar | `{ date, view }` | На корне календаря: сменился выбранный день (`'YYYY-MM-DD'`) или вид (`'month'`, `'week'`, `'day'`) |
| `rose:calendar:add` | calendar | `{ event }` | На корне календаря: событие создано из формы или через `addCalendarEvent()` |
| `rose:calendar:remove` | calendar | `{ event }` | На корне календаря: событие удалено |
| `rose:calendar:card-open` | calendar | `{ id, event }` | На корне календаря: открыта карточка события |
| `rose:calendar:card-close` | calendar | `{ id }` | На корне календаря: карточка события закрыта |
| `rose:chat:open` | chat | `{ key, item, previous }` | На корне чата: открыт диалог. `previous` — ключ прежнего диалога |
| `rose:chat:back` | chat | `{ key }` | На корне чата: на узком экране показан список |
| `rose:chat:send` | chat | `{ text, key }` | На `form[data-rose-chat-form]` при отправке. Отменяемое: тогда сообщение в ленту **не** добавляется (поле всё равно очищается) |
| `rose:chat:message` | chat | `{ key, bubble, from }` | На корне чата: сообщение добавлено в ленту; `from` — `'me'` или `'them'` |
| `rose:chat:unread` | chat | `{ count }` | На корне чата: изменилась сумма непрочитанных |
| `rose:chat:search` | chat | `{ query, found }` | На корне чата: отфильтрован список диалогов |
| `rose:chat:create` | chat | `{ key, item }` | На корне чата: создан диалог (`createChat()`) |
| `rose:chat:mute` | chat | `{ key, muted, item }` | На корне чата: диалог без звука или со звуком |
| `rose:chat:archive` | chat | `{ key, item }` | На корне чата: диалог ушёл в архив |
| `rose:chat:restore` | chat | `{ key, item }` | На корне чата: диалог возвращён из архива |
| `rose:chat:delete` | chat | `{ key, item }` | На корне чата: диалог удалён вместе с перепиской |
| `rose:chat:profile` | chat | `{ open, sheet }` | На корне чата: показана или скрыта карточка собеседника; `sheet` — показана ли она шторкой |
| `rose:copy` | copy | `{ text }` | На кнопке копирования после успешного копирования |
| `rose:copy:error` | copy | `{ reason }`: `'no-target'` или `'denied'` | На кнопке, если копирование не удалось |

## Динамическая разметка {#dynamic}

Разметка, которую страница получила после запуска (htmx, `innerHTML`, шаблоны фреймворка), подчиняется двум правилам.

**Работает сразу (делегирование).** Окна (`modal`), закрываемые блоки (`dismiss`), тосты (`toast`), палитра команд (`command`), группы переключателей (`toggle`), чипы (`chips`),
зоны загрузки (`dropzone`), кнопки копирования (`copy`), меню (`dropdown`), кнопки смены темы, стиля и сайдбара. Кнопки темы и стиля получают `aria-pressed`, а триггеры меню — `aria-expanded`
при запуске, для новых кнопок задайте начальное значение в разметке сами.

**Читает разметку при запуске.** Модули, которые строят состояние из готовой разметки, не знают о появившихся позже виджетах. Для них есть функции обновления:

| Модуль | Что строится при запуске | Что вызвать для нового виджета | Что делает вызов |
| --- | --- | --- | --- |
| `table` | Состояние строк, фильтры, пагинация, счётчики, «Показано a–b из n» | `refreshTable(root)` — корень `[data-rose-table]`; снова — после смены набора строк | Перечитывает строки и фильтры, сохраняет текущую сортировку и порядок |
| `columns` | Сохранённое состояние столбцов, наблюдение за новыми строками | `refreshColumns(root)` — корень или предок таблиц; возвращает `Cleanup` | Применяет скрытие, ставит `MutationObserver` на таблицы |
| `tabs` | `aria-labelledby`, `tabindex`, выбор вкладки по якорю или `aria-selected` | `initTabs(container)` — контейнер **вокруг** `[data-rose-tabs]` | Приводит вкладки к начальному состоянию |
| `chart` | Согласование с выбранным периодом, подсказки над столбиками | `initChart(container)` — контейнер вокруг `[data-rose-chart]` | Подстраивает диаграмму под выбранную вкладку |
| `chat` | Выбор диалога, значки «без звука», пустые состояния, высота поля | `initChat(container)` — контейнер вокруг `[data-rose-chat]` | Приводит разметку чата к согласованному состоянию |
| `kanban` | `tabindex` у карточек, счётчики колонок, защита от прокрутки пальцем | `refreshKanban(scope)` — сама доска или контейнер | Расставляет `tabindex`, пересчитывает счётчики и лимиты |
| `range` | Начальная заливка `--value`, `<output>` | `syncRange(input)` для каждого `input.range` | Обновляет заливку и вывод значения |
| `scrollspy` | Слушатели прокрутки и подсветка | `refreshScrollspy(root)` пересчитывает подсветку. Слушатели ставятся при запуске **только если** на странице уже была навигация `[data-rose-scrollspy]`; иначе после вставки вызовите `modules.scrollspy(document)` и сохраните его `Cleanup` | Пересчитывает активный пункт |
| `calendar` | Пустые контейнеры строятся при запуске; состояние создаётся при первом обращении | Ничего: отдавайте разметку первого экрана готовой | Клики и навигация работают; пустые контейнеры сами не заполнятся. Перестроить вид можно `showCalendar(root, { date })` с другой датой |

Иконки-заполнители — отдельно: `renderIcons(root, { selector: 'i[data-icon]' })` из `@rose-ui/icons`.

Все эти функции безопасно вызывать повторно. Помощник, который делает всё сразу для вставленного фрагмента:

```ts
import {
  initChart,
  initChat,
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
```

Контейнеры, **в которые пишет сам Rose** (не заменяйте и не перерисовывайте их из шаблона): `[data-rose-table-pagination]`, `[data-rose-table-range]`, `[data-rose-table-active]`, `[data-rose-sort-levels]`,
порядок и `hidden` строк таблицы, лента и список чата, сетки календаря, колонки и высота столбиков диаграммы, положение карточек канбана, `.chip` в `[data-rose-chips]`,
область тостов `.toast-region`, атрибуты на `<html>` (`data-theme`, `data-style`, `data-sidebar`). Меняйте их функциями из таблицы ниже.

Чего не делать:

- **Не вызывайте `initRose({ root: фрагмент })`** на странице, где `initRose()` уже подключён к `document`. Это второй набор слушателей: событие внутри фрагмента обработается дважды — тост появится два раза, а переключатель темы переключится туда и обратно.
- **Не вызывайте `renderIcons()` с селектором по умолчанию** для новой разметки: готовые `<svg data-icon>` тоже подходят под `[data-icon]` и будут перерисованы.
- **Не вызывайте `renderIcons()` для разметки, которой владеет React, Vue или Svelte**: он заменяет узлы DOM.

## Функции {#functions}

Всё, что экспортирует `@rose-ui/js`. У каждого модуля есть ещё `mount<Имя>(root: Root): Cleanup` (`mountTable`, `mountToast` …) — то же, что `modules.<имя>`.

### Тема, стиль, сайдбар {#fn-shell}

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `getThemeMode` | `(): ThemeMode` | Сохранённый выбор: `'light'`, `'dark'` или `'system'` (по умолчанию) |
| `resolveTheme` | `(mode?: ThemeMode): ResolvedTheme` | Превращает `'system'` в `'light'` или `'dark'` по настройке системы |
| `getTheme` | `(): ResolvedTheme` | Применённая сейчас тема по `<html data-theme>` |
| `setTheme` | `(mode: ThemeMode, options?: { persist?: boolean }): ResolvedTheme` | Применяет тему, по умолчанию запоминает выбор, обновляет `aria-pressed`, шлёт `rose:theme:change` |
| `toggleTheme` | `(): ResolvedTheme` | Переключает светлую и тёмную |
| `THEME_STORAGE_KEY` | `'rose:theme'` | Ключ в `localStorage` |
| `isRoseStyle` | `(value: unknown): value is RoseStyle` | Проверка, что значение — `'petal'` или `'rail'` |
| `getStyle` | `(): RoseStyle` | Применённый стиль (`'petal'`, если не задан) |
| `setStyle` | `(style: RoseStyle \| null, options?: { persist?: boolean }): RoseStyle` | Применяет стиль; `null` — вернуть значение из конфигурации. Шлёт `rose:style:change` |
| `STYLES`, `STYLE_STORAGE_KEY`, `STYLE_SIDEBAR` | `['petal', 'rail']`, `'rose:style'`, `{ petal: 'expanded', rail: 'collapsed' }` | Константы стилей |
| `isSidebarCollapsed` | `(): boolean` | Свёрнут ли закреплённый сайдбар |
| `isSidebarOpen` | `(): boolean` | Открыт ли выезжающий сайдбар |
| `setSidebarCollapsed` | `(collapsed: boolean): void` | Сворачивает или разворачивает закреплённый сайдбар, запоминает выбор. Шлёт `rose:sidebar:collapse` |
| `setSidebarOpen` | `(open: boolean): void` | Открывает или закрывает выезжающий сайдбар. Шлёт `rose:sidebar:open` или `rose:sidebar:close` |
| `toggleSidebar` | `(): void` | От `lg` сворачивает, уже — выдвигает |
| `SIDEBAR_STORAGE_KEY` | `'rose:sidebar'` | Ключ в `localStorage` |

### Меню, окна, вкладки, тосты, команды {#fn-overlays}

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `openDropdown` | `(dropdown: HTMLElement, focus?: 'first' \| 'last' \| false): void` | Открывает меню; `focus` переносит фокус на пункт. Шлёт `rose:dropdown:open` (отменяемое) |
| `closeDropdown` | `(dropdown: HTMLElement, options?: { restoreFocus?: boolean }): void` | Закрывает меню; `restoreFocus` возвращает фокус на кнопку. Шлёт `rose:dropdown:close` |
| `toggleDropdown` | `(dropdown: HTMLElement): void` | Открывает закрытое и закрывает открытое |
| `openModal` | `(ref: string \| HTMLDialogElement): HTMLDialogElement \| null` | Открывает окно по `id` (с `#` или без) или по элементу; `null`, если окна нет. Шлёт `rose:modal:open` (отменяемое) |
| `closeModal` | `(ref: string \| HTMLDialogElement, returnValue?: string): void` | Закрывает окно со значением. Шлёт `rose:modal:close` |
| `selectTab` | `(tab: HTMLElement, options?: { focus?: boolean }): void` | Выбирает вкладку, показывает её панель. Шлёт `rose:tabs:change` |
| `initTabs` | `(container: Root): void` | Приводит вкладки внутри `container` к начальному состоянию |
| `dismiss` | `(target: HTMLElement): boolean` | Удаляет блок (или скрывает при `data-rose-dismiss-mode="hide"`). `false`, если событие отменили |
| `toast` | `(options: ToastOptions \| string): HTMLElement` | Показывает тост и возвращает его элемент; строка — это заголовок |
| `dismissToast` | `(toast: HTMLElement): void` | Закрывает тост |
| `openCommand` | `(dialog?: HTMLDialogElement \| null): void` | Открывает палитру команд (первую на странице, если не передана) |
| `filterCommand` | `(dialog: HTMLElement, query: string): number` | Фильтрует пункты палитры, возвращает число видимых |

### Формы {#fn-forms}

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `syncRange` | `(input: HTMLInputElement): void` | Обновляет заливку `--value` и `<output for>` у ползунка |
| `addChip` | `(container: HTMLElement, label: string): HTMLElement \| null` | Добавляет чип в `[data-rose-chips]`; `null`, если пусто или такой уже есть. Шлёт `rose:chips:change` |
| `removeChip` | `(chip: HTMLElement): void` | Убирает чип. Шлёт `rose:chips:change` |
| `describeFiles` | `(files: FileList \| File[]): string` | Подпись для зоны загрузки: имя файла или «имя и ещё N» |

### Таблицы {#fn-tables}

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `refreshTable` | `(table: HTMLElement): void` | Перечитывает строки и фильтры таблицы после изменения разметки |
| `revealTableRow` | `(row: HTMLElement): boolean` | Открывает страницу, на которой лежит строка. `false`, если строки нет в списке или её скрывают фильтры |
| `getHiddenColumns` | `(table: HTMLTableElement): string[]` | Ключи скрытых столбцов |
| `setHiddenColumns` | `(table: HTMLTableElement, hidden: Iterable<string>): void` | Задаёт скрытые столбцы; обязательные и последний видимый остаются |
| `resetColumns` | `(table: HTMLTableElement): void` | Возвращает столбцы к умолчанию (`data-col-hidden`) |
| `refreshColumns` | `(root?: Root): Cleanup` | Подхватывает таблицы корня (по умолчанию `document`) |

### Канбан, календарь, чат, диаграмма {#fn-apps}

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `refreshKanban` | `(scope?: Root \| HTMLElement): void` | Расставляет `tabindex` у карточек и пересчитывает счётчики колонок |
| `moveKanbanCard` | `(card: HTMLElement, column: HTMLElement, index?: number): boolean` | Переносит карточку в колонку на позицию. `true`, если она сдвинулась. Шлёт `rose:kanban:move` |
| `showCalendar` | `(root: HTMLElement, target: { date?: string \| Date; view?: CalendarView }): void` | Показывает день и вид |
| `openCalendarEvent` | `(root: HTMLElement, id: string): boolean` | Открывает карточку события |
| `closeCalendarEvent` | `(): void` | Закрывает открытую карточку |
| `addCalendarEvent` | `(root: HTMLElement, event: CalendarEvent): CalendarEvent \| null` | Добавляет событие; `null`, если данные неверны. Шлёт `rose:calendar:add` |
| `removeCalendarEvent` | `(root: HTMLElement, id: string): CalendarEvent \| null` | Удаляет событие. Шлёт `rose:calendar:remove` |
| `isoWeekNumber` | `(d: Date): number` | Номер недели по ISO 8601 |
| `eventsLabel` | `(n: number): string` | «нет событий», «1 событие», «2 события», «5 событий» |
| `activeChat` | `(chat: HTMLElement): string \| null` | Ключ открытого диалога |
| `chatView` | `(chat: HTMLElement): ChatView` | `'list'` или `'dialog'` (на узком экране) |
| `chatUnreadCount` | `(chat: HTMLElement): number` | Сумма непрочитанных |
| `readAllChats` | `(chat: HTMLElement): void` | Отмечает все диалоги прочитанными |
| `filterChats` | `(chat: HTMLElement, query?: string): number` | Фильтрует список диалогов, возвращает число найденных. Шлёт `rose:chat:search` |
| `createChat` | `(chat: HTMLElement, person: NewChat): HTMLElement \| null` | Создаёт диалог в начале списка, возвращает пункт списка. Шлёт `rose:chat:create` |
| `openChat` | `(chat: HTMLElement, key: string, options?: { focus?: boolean; history?: boolean }): boolean` | Открывает диалог. `false`, если такого нет. Шлёт `rose:chat:open` |
| `showChatList` | `(chat: HTMLElement, options?: { focus?: boolean; history?: boolean }): void` | На узком экране возвращает к списку. Шлёт `rose:chat:back` |
| `initChat` | `(container: Root): void` | Приводит чаты внутри `container` к начальному состоянию |
| `isChatMuted` | `(chat: HTMLElement, key: string): boolean` | Диалог без звука |
| `setChatMuted` | `(chat: HTMLElement, key: string, muted?: boolean): boolean` | Включает или выключает звук (без аргумента — переключает), возвращает новое состояние. Шлёт `rose:chat:mute` |
| `chatProfileOpen` | `(chat: HTMLElement): boolean` | Открыта ли карточка собеседника |
| `setChatProfile` | `(chat: HTMLElement, open?: boolean): boolean` | Показывает или скрывает карточку, возвращает новое состояние. Шлёт `rose:chat:profile` |
| `archiveChat` | `(chat: HTMLElement, key: string): boolean` | Убирает диалог в архив. Шлёт `rose:chat:archive` |
| `restoreChat` | `(chat: HTMLElement, key: string, options?: { open?: boolean }): boolean` | Возвращает диалог из архива. Шлёт `rose:chat:restore` |
| `deleteChat` | `(chat: HTMLElement, key: string): boolean` | Удаляет диалог с перепиской. Шлёт `rose:chat:delete` |
| `appendChatMessage` | `(chat: HTMLElement, key: string, message: ChatMessage): HTMLElement \| null` | Добавляет сообщение в ленту диалога, возвращает пузырь. Шлёт `rose:chat:message` |
| `setChatTyping` | `(chat: HTMLElement, key: string, typing: boolean, author?: string): void` | Показывает или убирает «печатает…» |
| `chartPeriod` | `(chart: HTMLElement): string \| undefined` | Текущий период диаграммы |
| `setChartPeriod` | `(chart: HTMLElement, period: string): boolean` | Переключает период. `false`, если периода нет в данных. Шлёт `rose:chart:change` |
| `initChart` | `(container: Root): void` | Согласует диаграммы внутри `container` с выбранной вкладкой |
| `refreshScrollspy` | `(root?: Root): void` | Пересчитывает подсветку навигации |

### Прочее {#fn-misc}

| Экспорт | Сигнатура | Что делает |
| --- | --- | --- |
| `initRose` | `(options?: RoseOptions): Cleanup` | Подключает модули, см. [initRose](#init-rose) |
| `modules` | `Record<ModuleName, (root: Root) => Cleanup>` | Все модули по именам |
| `headScript` | `string` | Скрипт для `<head>` |
| `copyText` | `(text: string): Promise<boolean>` | Копирует строку в буфер, `true` при успехе. См. [copy](#copy) |

### Типы {#fn-types}

| Тип | Что это |
| --- | --- |
| `Root`, `Cleanup` | `Document \| HTMLElement`, `() => void` |
| `RoseOptions`, `ModuleName` | Параметры `initRose` и имена модулей |
| `ThemeMode`, `ResolvedTheme`, `RoseStyle` | `'light' \| 'dark' \| 'system'`, `'light' \| 'dark'`, `'petal' \| 'rail'` |
| `ToastOptions`, `ToastTone` | `{ title?, text?, tone?, timeout?, action?: { label, onClick? } }`; тон — `'brand'`, `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`. `timeout` в мс (0 — не закрывать), по умолчанию 5000, для `danger` — 8000 |
| `TableChangeDetail`, `TableSort` | Данные события `rose:table:change`; `TableSort` — `{ field?, column?, dir: 'asc' \| 'desc' }` |
| `ColumnsChangeDetail` | `{ hidden: string[]; visible: string[] }` |
| `KanbanMoveDetail` | `{ board, card, from, to, index, fromIndex }` |
| `CalendarEvent`, `CalendarView`, `CalendarChangeDetail` | Событие календаря (`title`, `date`, `from?`, `to?`, `calendar?`, `place?`, `attendees?`, `id?` …), `'month' \| 'week' \| 'day'`, `{ date, view }` |
| `ChatMessage`, `NewChat`, `ChatSendDetail`, `ChatView` | Сообщение (`text`, `from?`, `time?`, `author?`, `avatar?`), новый диалог (`key`, `name`, `initials?`, `status?`, `presence?` …), `{ text, key }`, `'list' \| 'dialog'` |
| `ChartData`, `ChartPeriod` | Данные диаграммы: `{ names?, unit?, periods }` и период `{ labels, series, max?, label?, fields? }` |

## Модуль copy {#copy}

Кнопка «Скопировать»: копирует текст в буфер обмена и показывает, что получилось. Разметка кнопки на странице [Кнопки, бейджи, аватары](/docs/buttons.html#copy).

```html preview
<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
  <div class="flex items-center gap-2">
    <code id="js-copy-src">npm install @rose-ui/js</code>
    <button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy="#js-copy-src" aria-label="Скопировать команду">
      <i data-icon="copy"></i><i data-icon="check"></i>
    </button>
  </div>
  <div class="flex items-center gap-2">
    <span>Номер заказа ORD-1048</span>
    <button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy-text="ORD-1048" aria-label="Скопировать номер заказа">
      <i data-icon="copy"></i><i data-icon="check"></i>
    </button>
  </div>
</div>
```

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-copy="#селектор"` | кнопка | Копирует текст элемента-цели: `value` у `input` и `textarea`, содержимое у `<template>`, у остальных `textContent`. Цель ищется по `document.querySelector` |
| `data-rose-copy` (без значения) | кнопка | Копирует текст ближайшего `<pre>`: того, что содержит кнопку, или первого `<pre>` в её родителе |
| `data-rose-copy-text="строка"` | кнопка | Копирует саму строку вместо текста элемента; если заданы оба атрибута, берётся строка |
| `data-copied` | ставит модуль | Атрибут на кнопке в течение 2 секунд после успешного копирования |
| `class="copy-btn"` | кнопка | CSS: показывает значок `copy`, а при `data-copied` — значок `check` |

- **Значки.** Внутри кнопки нужны оба: `<i data-icon="copy"></i>` и `<i data-icon="check"></i>`. Стили находят их как `svg[data-icon='copy']` и `svg[data-icon='check']`,
  поэтому иконки должны быть отрисованы `renderIcons()` или выведены компонентом с `data-icon` на `<svg>`.
- **Озвучивание.** После успеха скринридер вежливо (`aria-live="polite"`) читает «Скопировано». Добавлять свою область не нужно, но у кнопки обязателен `aria-label`.
- **События.** `rose:copy` с `{ text }` на кнопке (всплывает) после успеха; `rose:copy:error` с `{ reason }` — `'no-target'`, если цель не найдена, `'denied'` — если браузер не дал записать в буфер.
- **Работа без HTTPS.** Если `navigator.clipboard` недоступен (например, страница по `http`), модуль копирует запасным способом; успех определяется результатом.
- **Кнопка отключена** (`disabled`) — модуль её клик игнорирует.
- Имя в `modules` и в `initRose({ modules })` — `copy`.

Функция, которой пользуется модуль, экспортируется отдельно:

```ts
import { copyText } from '@rose-ui/js';

async function copyLink(url: string): Promise<void> {
  const ok = await copyText(url); // true — скопировано
  if (!ok) window.prompt('Скопируйте вручную', url);
}
```

`copyText` вызывайте из обработчика действия пользователя (клик, нажатие клавиши): без пользовательского действия браузер может отказать в доступе к буферу.

Подписка на результат:

```js
document.addEventListener('rose:copy', (event) => {
  console.log('Скопировано:', event.detail.text);
});
document.addEventListener('rose:copy:error', (event) => {
  console.warn('Не скопировано:', event.detail.reason);
});
```

## Частые ошибки {#mistakes}

- **Импортировали, но ничего не работает.** `import { initRose } from '@rose-ui/js'` сам ничего не запускает. Вызовите `initRose()` или импортируйте `@rose-ui/js/auto`.
- **Второй `initRose()` с другими параметрами «не сработал».** Для того же корня возвращается прежняя очистка, новые параметры игнорируются. Сначала вызовите её.
- **`initRose()` в компоненте, который монтируется много раз.** Размонтирование любого экземпляра вызывает общую очистку и отключает всех. Вызывайте один раз на приложение.
- **Событие не приходит.** Тема, стиль и сайдбар шлют события на `document`, остальные — на элемент компонента. Слушайте на `document` с нужным `event.target`. Имя всегда с префиксом: `rose:modal:close`, а не `modal:close`.
- **`preventDefault()` не останавливает действие.** Отменяемых событий четыре: `rose:dismiss`, `rose:dropdown:open`, `rose:modal:open`, `rose:chat:send`. Остальные уже произошли.
- **Таблица или диаграмма, добавленная позже, не работает.** Модуль читает разметку при запуске. Вызовите `refreshTable()`, `initChart()`, `initTabs()` и другие из раздела [Динамическая разметка](#dynamic).
- **Пустые `data-` значения в JSX.** `<div data-rose-table>` в React даёт `data-rose-table="true"`, и Rose ищет строки по селектору `true`. Пишите `data-rose-table=""`.
- **`initRose({ root })` на фрагменте при уже подключённом `document`.** Обработчики удваиваются: тосты дублируются, переключатели срабатывают дважды.
- **Ждут иконки от `rose.iife.js`.** В `window.Rose` иконок нет; подключайте спрайт или ES-модуль `@rose-ui/icons`.
- **`copyText()` возвращает `false`.** Вызов вне действия пользователя, отказ в разрешении или нет `navigator.clipboard` и запасной способ не сработал. Вызывайте из обработчика клика.
- **`require('@rose-ui/js')` падает.** Пакет только ESM. Используйте `import` или динамический `import()`.
