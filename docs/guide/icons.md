---
title: Иконки
description: Набор @rose-ui/icons — 133 контурные иконки 24×24. Как вставить (заполнитель i data-icon, функции renderIcons и icon, спрайт), размер, цвет, доступность, каталог всех имён и правила рисования новых иконок.
group: Основы
order: 26
---

Иконки Rose UI — собственный набор `@rose-ui/icons`: 133 контурные иконки на сетке 24×24, толщина линии 1.75, цвет —
`currentColor`. В разметке вы пишете заполнитель `<i data-icon="bell"></i>`, а функция `renderIcons()` заменяет его
на `<svg>`. Размер иконки внутри кнопок, полей, меню и сайдбара задают сами компоненты; в остальных местах размер
задаёт класс `size-4`, `size-5` или `size-6`.

> **Агенту.** Берите имя только из [каталога](#catalog) ниже: набор закрытый, иконок «по аналогии» нет (`trash-2`, `x-circle`, `edit`, `cog`, `save` не существуют). `renderIcons()` оставит заполнитель с неизвестным именем пустым и напишет предупреждение в консоль, а `icon()` выбросит исключение. Иконка без подписи — `aria-label` на кнопке.

## Откуда иконки {#sources}

Всё лежит в `packages/icons`:

| Что | Где | Зачем |
| --- | --- | --- |
| Исходники | `svg/<имя>.svg` | Один файл — одна иконка. Единственное место, которое правят руками |
| Правила рисования | `GUIDELINES.md` | Сетка, толщина, допустимые элементы, стиль (см. [Как добавить иконку](#authoring)) |
| Проверка | `scripts/validate.mjs` | Проверяет все `svg/*.svg` на соответствие правилам |
| Сборка | `scripts/build.mjs` | Собирает `dist/` из `svg/` |
| Модуль и типы | `dist/index.js`, `dist/index.d.ts` | `icon()`, `renderIcons()`, `icons`, `iconNames`, тип `IconName` |
| Спрайт | `dist/sprite.svg` | Все иконки как `<symbol id="rose-<имя>">` |

В пакете `@rose-ui/icons` доступны три точки входа: `@rose-ui/icons` (ESM и типы), `@rose-ui/icons/sprite.svg` и `@rose-ui/icons/svg/*` (исходные файлы).
Папка `dist/` не хранится в git: до сборки (`npm run build -w @rose-ui/icons`) импортировать пакет нельзя. Установка и сборка — на странице [Установка](/docs/install.html#icons).

`@rose-ui/js` от пакета иконок не зависит: таблица, календарь и всплывающие уведомления рисуют нужные им значки сами. Поэтому
`initRose()` иконки в вашей разметке **не** отрисовывает — `renderIcons()` вызываете вы.

## Как поставить иконку {#usage}

| Способ | Как | Когда |
| --- | --- | --- |
| Заполнитель | `<i data-icon="bell"></i>` и один вызов `renderIcons()` | Обычные HTML-страницы и серверные шаблоны. Основной способ в этой документации |
| Строка | `icon('bell', { class: 'size-5' })` возвращает строку `<svg …>` | SSR, компоненты React, Vue, Svelte, иконки, которые создаёт ваш JS |
| Спрайт | `<svg><use href="/vendor/sprite.svg#rose-bell"/></svg>` | Серверные шаблоны без JS-сборки |
| Файл | `svg/bell.svg` вставляется в шаблон как есть | Одна иконка без подключения пакета |

### Заполнитель i data-icon {#usage-placeholder}

Пишете `<i data-icon="имя" class="…"></i>` и один раз после загрузки страницы вызываете `renderIcons()`. На страницах документации и в плейграунде этот вызов уже сделан, поэтому в примерах иконки видны.

```html preview
<div class="flex flex-wrap items-center gap-4">
  <i data-icon="home" class="size-6"></i>
  <i data-icon="search" class="size-6"></i>
  <i data-icon="bell" class="size-6"></i>
  <i data-icon="settings" class="size-6"></i>
  <i data-icon="user" class="size-6"></i>
  <i data-icon="mail" class="size-6"></i>
  <i data-icon="calendar" class="size-6"></i>
  <i data-icon="chart-bar" class="size-6"></i>
  <i data-icon="folder" class="size-6"></i>
  <i data-icon="download" class="size-6"></i>
  <i data-icon="trash" class="size-6"></i>
  <i data-icon="check" class="size-6"></i>
</div>
```

Вызов в своём коде:

```ts
import { renderIcons } from '@rose-ui/icons';

// Один раз после загрузки страницы; возвращает число заменённых иконок
renderIcons(document, { selector: 'i[data-icon]' });
```

Зачем нужен `selector: 'i[data-icon]'`: готовый `<svg>` тоже несёт `data-icon`, и селектор по умолчанию `[data-icon]` при повторном вызове заново отрисует уже готовые иконки (результат тот же, но это лишняя работа и сброс анимаций). Для первого вызова на странице подойдёт и вызов без аргументов, для повторных — всегда с `selector`.

Результат замены для `<i data-icon="bell" class="size-5"></i>`:

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-5" data-icon="bell"><path d="M6 9a6 6 0 0 1 12 0v4.5l2 3H4l2-3z"/><path d="M10.25 20a1.75 1.75 0 0 0 3.5 0"/></svg>
```

Что `renderIcons()` берёт с заполнителя `<i>`; всё остальное с него пропадает:

| Атрибут на `<i>` | Что происходит |
| --- | --- |
| `data-icon` | Обязательное имя иконки из [каталога](#catalog). Остаётся и на готовом `<svg>` |
| `class` | Переносится на `<svg>`: размер (`size-5`), цвет (`text-brand-600`), видимость (`hidden`, `dark:hidden`) |
| `style` | Переносится на `<svg>` |
| `aria-label` | Переносится; на `<svg>` добавляется `role="img"`, а `aria-hidden` убирается |
| `title` | Становится `aria-label` (если своего `aria-label` нет); сам `title` на `<svg>` не переносится |
| `id`, `width`, `height`, `data-*` и прочие | Теряются. Размер задавайте классом, а не атрибутами `<i>` |

Пока `renderIcons()` не вызван, на месте иконки пусто: `<i>` не имеет размера, и макет «прыгнет» после замены. Чтобы этого не было, выводите `<svg>` на сервере или при сборке: способ «Строка» или «Спрайт».

> **Важно.** `renderIcons()` **заменяет** элементы `<i>` в DOM. Во фреймворках с виртуальным DOM (React, Vue, Svelte) не вызывайте его для разметки, которой управляет фреймворк: выводите `<svg>` компонентом на основе `icon()`. Готовые компоненты — на странице [Фреймворки](/docs/frameworks.html#react).

### Строка icon() {#usage-icon}

`icon(name, attrs)` возвращает готовую строку `<svg>…</svg>`. Подставьте её в шаблон на сервере или через `innerHTML`.

```ts
import { icon } from '@rose-ui/icons';

icon('bell');                                          // декоративная: aria-hidden="true"
icon('bell', { class: 'size-5 text-brand-600' });      // размер и цвет классами
icon('bell', { 'aria-label': 'Уведомления', role: 'img' }); // со смыслом: aria-hidden исчезает
icon('bell', { 'stroke-width': 2 });                   // толщина линии вместо 1.75
icon('copy', { 'data-icon': 'copy' });                 // для стилей, которые ищут svg[data-icon='copy']
icon('bell', { 'aria-hidden': false });                // false, null и undefined убирают атрибут
```

Атрибуты из `attrs` перекрывают атрибуты по умолчанию (`viewBox`, `fill`, `stroke`, `stroke-width`, `stroke-linecap`, `stroke-linejoin`, `aria-hidden`). Значения экранируются. Если передан `aria-label`, атрибут `aria-hidden` не выводится. В отличие от `renderIcons()`, функция `icon()` сама не добавляет ни `role="img"`, ни `data-icon`: передайте их в `attrs`.

### Спрайт {#usage-sprite}

`dist/sprite.svg` — один файл, в котором для каждой иконки есть `<symbol id="rose-<имя>">`. Формат символа:

```html
<symbol id="rose-bell" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">…</symbol>
```

Скопируйте файл в публичную папку (`cp node_modules/@rose-ui/icons/dist/sprite.svg public/vendor/sprite.svg`) и подставляйте иконки через `<use>`:

```html
<svg class="size-5" aria-hidden="true"><use href="/vendor/sprite.svg#rose-bell"></use></svg>
<svg class="size-5" role="img" aria-label="Уведомления"><use href="/vendor/sprite.svg#rose-bell"></use></svg>
```

- Идентификатор всегда с префиксом `rose-`: `#rose-bell`, а не `#bell`.
- Цвет берётся из `color` внешнего `<svg>` (`currentColor`), размер — из его класса или атрибутов `width` и `height`.
- Внешний `<use href="файл.svg#…">` работает только по `http(s)` и с того же origin, что и страница; со страницы, открытой как `file://`, он не загрузится.
- Если страница вызывает `renderIcons()` с селектором по умолчанию, не ставьте `data-icon` на `<svg>` со спрайтом: `renderIcons()` заменит его иконкой из пакета. С `selector: 'i[data-icon]'` конфликта нет.

Подробности для страниц без сборщика (скрипт `type="module"`, `rose.iife.js` без иконок) — [Иконки без сборщика](/docs/install.html#no-bundler-icons).

### Готовый файл svg {#usage-file}

`@rose-ui/icons/svg/<имя>.svg` — самостоятельный SVG в одну строку: корневой `<svg>` несёт `xmlns`, `viewBox` и атрибуты обводки, но **не** несёт `width` и `height`. Вставленный в шаблон как есть, он ведёт себя как иконка из `icon()`: цвет из `currentColor`, размер — классом.
Через `<img src="…/bell.svg">` иконка будет чёрной: внутри картинки `currentColor` не видит цвет страницы. Для цветных и тёмных тем вставляйте SVG в разметку, а не подключайте картинкой.

## Функции пакета {#api}

Сигнатуры из `dist/index.d.ts`:

```ts
export type IconName = 'activity' | 'alert-circle' | /* … все 133 имени … */ 'x';

export declare const icons: Readonly<Record<IconName, string>>;
export declare const iconNames: readonly IconName[];
export declare const ICON_ATTRS: Readonly<Record<string, string>>;

export declare function icon(
  name: IconName,
  attrs?: Record<string, string | number | boolean | null | undefined>,
): string;

export declare function renderIcons(
  root?: ParentNode,
  options?: { selector?: string; attrs?: Record<string, string | number> },
): number;
```

| Экспорт | Что делает |
| --- | --- |
| `icon(name, attrs?)` | Возвращает строку `<svg …>…</svg>`. Неизвестное имя — исключение `Error`. С `aria-label` убирает `aria-hidden`; без него ставит `aria-hidden="true"` |
| `renderIcons(root?, options?)` | Заменяет элементы по `options.selector` (по умолчанию `[data-icon]`) внутри `root` (по умолчанию `document`) на `<svg>`. Возвращает число замен. Неизвестное имя — `console.warn` и пропуск элемента |
| `options.attrs` | Атрибуты по умолчанию для всех иконок этого вызова, например `{ 'stroke-width': 2 }`. Атрибуты самого `<i>` их перекрывают |
| `icons` | Внутренняя разметка каждой иконки без обёртки `<svg>` (имя в строку `<path …/>…`) |
| `iconNames` | Массив всех имён, отсортированный по алфавиту имени файла |
| `ICON_ATTRS` | Атрибуты корневого `<svg>` по умолчанию: `xmlns`, `viewBox`, `fill`, `stroke`, `stroke-width`, `stroke-linecap`, `stroke-linejoin` |
| `IconName` | Тип-объединение всех имён: опечатка в `icon('belll')` не пройдёт проверку TypeScript |

Подключение иконки в компоненте фреймворка и сборка без сборщика описаны на страницах [Установка](/docs/install.html#icons) и [Фреймворки](/docs/frameworks.html#react).

## Размер, цвет, толщина {#style}

### Размер {#style-size}

Иконка наследует цвет, а размер зависит от места:

| Где стоит иконка | Кто задаёт размер |
| --- | --- |
| Внутри `.btn` (в том числе `btn-icon`, `btn-sm`, `btn-lg`) | Кнопка, через `--btn-icon`. Класс `size-*` не нужен |
| Внутри `.badge`, `.alert`, `.tab`, `.dropdown-item`, `.nav-link` (сайдбар) | Сам компонент (правило `> svg`) |
| Первым элементом `.input-group` перед `.input` | `.input-group`: 1.125rem, цвет `--color-fg-subtle`, позиция внутри поля |
| Внутри `.icon-tile` | `.icon-tile`: 1.375rem в круге 2.75rem, цвет и фон из `tone-*` |
| Любое другое место | Класс на самой иконке: `size-4` (16px), `size-5` (20px), `size-6` (24px) |

```html preview
<div class="flex flex-wrap items-end gap-4">
  <i data-icon="bell" class="size-4"></i>
  <i data-icon="bell" class="size-5"></i>
  <i data-icon="bell" class="size-6"></i>
  <i data-icon="bell" class="size-8"></i>
</div>
```

Иконка рисуется читаемо от 16px. Меньше 16px линии сливаются, а ширина линии 1.75 даёт заметную толщину на 24px и выше.
Иконки в одном ряду делайте одного размера: `size-5` в кнопках и меню, `size-6` в заголовках и пустых состояниях, `size-4` в мелком тексте и бейджах.

> **Важно.** `<svg>` без размера ничего не ограничивает: вне компонента он растягивается (до ширины контейнера или до 300×150 px — зависит от окружения). Если иконка «огромная», на ней нет `size-*`.

### Цвет {#style-color}

Иконка нарисована обводкой `stroke="currentColor"`, поэтому цвет — это обычный CSS-цвет текста: `text-*` на иконке или на любом предке. Заливки у иконок нет, и ставить `fill-*` нельзя: корневой `fill="none"` перебьётся, и контур закрасится сплошным пятном.

```html preview
<div class="flex flex-wrap items-center gap-4">
  <i data-icon="heart" class="size-6"></i>
  <i data-icon="heart" class="size-6 text-fg-muted"></i>
  <i data-icon="heart" class="size-6 text-brand-600"></i>
  <i data-icon="circle-check" class="size-6 text-success-600"></i>
  <i data-icon="alert-triangle" class="size-6 text-warning-600"></i>
  <i data-icon="circle-x" class="size-6 text-danger-600"></i>
  <span class="icon-tile tone-success"><i data-icon="check"></i></span>
  <span class="icon-tile tone-danger"><i data-icon="trash"></i></span>
</div>
```

Цвета берите из токенов (`text-fg-muted`, `text-brand-600`, `text-success-600`, `text-warning-600`, `text-danger-600`), не из произвольных значений: так иконки следуют за темой и стилем оформления. Подробнее о тонах — [Тоны `tone-*`](/docs/theming.html#tones).

### Иконки внутри компонентов {#style-in-components}

```html preview
<div class="flex flex-wrap items-center gap-3">
  <button type="button" class="btn"><i data-icon="plus"></i>Создать</button>
  <button type="button" class="btn btn-soft">Далее<i data-icon="arrow-right"></i></button>
  <button type="button" class="btn btn-outline btn-icon tone-neutral" aria-label="Скачать" data-tooltip="Скачать"><i data-icon="download"></i></button>
  <div class="input-group w-full sm:w-64">
    <i data-icon="search"></i>
    <input class="input" type="search" placeholder="Поиск" aria-label="Поиск" />
  </div>
</div>
```

Подробно о кнопках с иконками — [Кнопки](/docs/buttons.html#buttons-icons), о полях с иконками — [Поля ввода](/docs/forms.html#input-group).

### Толщина линии {#style-stroke}

Толщина по умолчанию — `stroke-width="1.75"` на корневом `<svg>`. Для одной иконки передайте `icon('bell', { 'stroke-width': 2 })`, для всех иконок вызова `renderIcons` — `options.attrs`:

```ts
renderIcons(document, { selector: 'i[data-icon]', attrs: { 'stroke-width': 1.5 } });
```

Меняйте толщину редко и везде одинаково: единая линия — часть вида набора.

## Доступность {#a11y}

По умолчанию иконка декоративная: `aria-hidden="true"` ставится сам, экранный диктор её пропускает.

| Ситуация | Что сделать |
| --- | --- |
| Иконка рядом с текстом: `<i data-icon="plus"></i>Создать` | Ничего. Текст уже называет действие |
| Иконка — единственное содержимое кнопки или ссылки | `aria-label` на `<button>` или `<a>`; иконка остаётся декоративной |
| Иконка сама несёт смысл (статус в ячейке без текста) | `aria-label="Оплачено"` на `<i>`: `renderIcons()` добавит `role="img"`. Через `icon()` передайте `{ 'aria-label': '…', role: 'img' }` |
| Нужна подсказка при наведении | `data-tooltip="…"` рядом с `aria-label`: подсказка дополняет подпись и не заменяет её |

```html preview
<div class="flex flex-wrap items-center gap-3">
  <button type="button" class="btn btn-ghost btn-icon tone-neutral" aria-label="Удалить" data-tooltip="Удалить"><i data-icon="trash"></i></button>
  <span class="inline-flex items-center gap-1.5 text-success-600">
    <i data-icon="circle-check" class="size-5" aria-label="Оплачено"></i>
  </span>
  <span class="inline-flex items-center gap-1.5"><i data-icon="clock" class="size-4 text-fg-muted"></i>Ждёт оплаты</span>
</div>
```

Не передавайте состояние одним цветом иконки: рядом нужен текст или `aria-label`.

## Каталог имён {#catalog}

Все 133 имени, сгруппированные по смыслу. Имя в `data-icon` и в `icon()` — ровно как в таблице, строчными буквами с дефисами. Живой каталог с поиском, переключателем размера и копированием разметки по клику — страница `/icons.html` плейграунда.

| Группа | Имена |
| --- | --- |
| Стрелки и переходы (13) | `arrow-up` `arrow-down` `arrow-left` `arrow-right` `arrow-up-right` `arrow-down-right` `arrow-up-down` `chevron-up` `chevron-down` `chevron-left` `chevron-right` `external-link` `maximize` |
| Действия (17) | `plus` `minus` `x` `check` `check-double` `pencil` `trash` `copy` `clipboard` `share` `send` `download` `upload` `refresh` `rotate` `undo` `redo` |
| Статусы и оценки (13) | `alert-circle` `alert-triangle` `circle-check` `circle-x` `info` `help` `ban` `lightbulb` `sparkles` `star` `heart` `flag` `bookmark` |
| Время (6) | `calendar` `calendar-check` `clock` `timer` `hourglass` `history` |
| Данные, таблицы, фильтры (16) | `activity` `chart-bar` `chart-line` `chart-pie` `trending-up` `trending-down` `percent` `database` `server` `table` `columns` `list` `list-plus` `list-filter` `filter` `sliders` |
| Файлы и документы (10) | `file` `file-text` `folder` `archive` `inbox` `paperclip` `image` `printer` `receipt` `form` |
| Люди и доступ (10) | `user` `users` `user-plus` `key` `lock` `unlock` `shield` `shield-check` `log-in` `log-out` |
| Связь и уведомления (12) | `mail` `phone` `message` `message-text` `bell` `bell-off` `megaphone` `headphones` `link` `globe` `wifi` `wifi-off` |
| Деньги и торговля (11) | `wallet` `credit-card` `coins` `ruble` `shopping-bag` `shopping-cart` `store` `tag` `gift` `package` `truck` |
| Устройства, среда, место (12) | `laptop` `monitor` `smartphone` `tablet` `cloud` `sun` `moon` `eye` `eye-off` `map-pin` `building` `life-buoy` |
| Интерфейс и каркас (12) | `home` `search` `settings` `menu` `ellipsis` `ellipsis-vertical` `layout-dashboard` `layout-grid` `panel-left` `panel-right` `component` `kanban` |
| Знак бренда (1) | `rose` |

### Какую иконку брать {#catalog-usage}

Так иконки используются в самой библиотеке и плейграунде; повторяйте эти пары, чтобы страницы выглядели одинаково:

| Назначение | Иконка |
| --- | --- |
| Заголовок столбца с сортировкой (`.th-sort`) | `arrow-up-down` |
| Кнопки «Фильтры» и панель фильтров | `list-filter` |
| Меню «Колонки» | `columns` |
| Поиск (`.input-group`, верхняя панель) | `search` |
| Меню действий строки таблицы | `ellipsis` |
| Кнопка копирования (`.copy-btn`): две иконки подряд | `copy` и `check` |
| Кнопка сайдбара в верхней панели | `panel-left` |
| Переключатель темы | `sun`, `moon`, `smartphone` (системная) |
| Уведомления | `bell` |
| Добавить, удалить, закрыть | `plus`, `trash`, `x` |

### Сетка для своего каталога {#catalog-grid}

Если нужна страница с выбором иконки (каталог, выбор картинки для пункта меню), в библиотеке есть готовая сетка плиток:

| Класс | Что делает |
| --- | --- |
| `glyph-grid` | Сетка плиток: колонки по минимум 7.5rem, зазор 0.5rem |
| `glyph` | Плитка: иконка сверху, подпись снизу. Это кнопка (`<button type="button">`): по наведению даёт рамку и фон, у неё есть кольцо фокуса |
| `glyph-name` | Подпись под иконкой: мелкий приглушённый текст в одну строку с многоточием |
| `glyph-empty` | Пустое состояние на всю ширину сетки («Ничего не найдено») |

```html preview
<div class="glyph-grid">
  <button type="button" class="glyph"><i data-icon="bell" class="size-6"></i><span class="glyph-name">bell</span></button>
  <button type="button" class="glyph"><i data-icon="calendar" class="size-6"></i><span class="glyph-name">calendar</span></button>
  <button type="button" class="glyph"><i data-icon="chart-line" class="size-6"></i><span class="glyph-name">chart-line</span></button>
  <button type="button" class="glyph"><i data-icon="shield-check" class="size-6"></i><span class="glyph-name">shield-check</span></button>
  <button type="button" class="glyph"><i data-icon="truck" class="size-6"></i><span class="glyph-name">truck</span></button>
  <button type="button" class="glyph"><i data-icon="rose" class="size-6"></i><span class="glyph-name">rose</span></button>
</div>
```

Размер иконки в плитке задаёт класс на иконке (`size-4`, `size-5`, `size-6`). Поиск, копирование и пустое состояние — ваш код; образец — `apps/playground/icons.html`.

## Как добавить иконку в набор {#authoring}

Раздел для тех, кто дополняет сам набор в `packages/icons`. Чтобы просто пользоваться иконками, он не нужен.

### Правила рисования {#authoring-rules}

Полный текст — `packages/icons/GUIDELINES.md`. Коротко:

| Правило | Значение |
| --- | --- |
| Происхождение | Рисуем **с нуля**. Копировать или воспроизводить по памяти пути из Lucide, Feather, Heroicons, Tabler, Phosphor, Material и других наборов нельзя. Похожая метафора допустима, одинаковая геометрия — нет |
| Холст | 24×24, `viewBox="0 0 24 24"`. Рабочая область 2..22; круглые формы могут занимать 3..21, чтобы весить как квадратные |
| Только обводка | `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"` — **только на корневом `<svg>`** |
| Заливка | Только для маленьких точек: `<circle … r="1" fill="currentColor" stroke="none"/>`, радиус не больше 1.25. Других цветов, кроме `currentColor`, нет |
| Элементы | Разрешены `path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`. Запрещены `g`, `transform`, `style`, `class`, `id`, `defs`, градиенты, маски, `text`, комментарии |
| Координаты | Числа с шагом не мельче 0.25, все точки внутри 0..24 |
| Сложность | Не больше примерно 8 элементов: простота важнее деталей |
| Скругления | `rx="2.5"` у крупных прямоугольников (от 14px), `rx="1.5"` у мелких. Где можно, плавные дуги вместо острых углов |
| Читаемость | Иконка должна читаться в 16px и 20px; линии не ближе 2px друг к другу |
| Имя файла | `svg/<имя>.svg`: kebab-case латиницей, ровно одна строка, без переносов и без XML-пролога |

Эталон файла (горизонтальная линия, одна строка):

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16"/></svg>
```

### Проверка и сборка {#authoring-validate}

```bash
# 1. Создайте packages/icons/svg/<имя>.svg (одна строка, корневой <svg> ровно как в эталоне)

# 2. Проверьте новую иконку или весь набор
node packages/icons/scripts/validate.mjs my-icon
node packages/icons/scripts/validate.mjs

# 3. Соберите пакет: npm run build делает validate, затем build
npm run build -w @rose-ui/icons
```

Скрипт `validate.mjs` без аргументов проверяет все файлы `svg/*.svg`, с аргументами — только названные (расширение `.svg` необязательно). Для каждой неудачной иконки он печатает `✗ <файл>` и причины, в конце — `N/N иконок прошли проверку`; при ошибках код возврата 1, поэтому `npm run build` на неверной иконке остановится до сборки.

Что именно проверяет скрипт:

- имя файла — kebab-case, содержимое — одна строка;
- корневой `<svg>` совпадает с эталоном побуквенно, есть закрывающий `</svg>`;
- не больше 10 элементов, только самозакрывающиеся (`<path …/>`), только разрешённые элементы и атрибуты;
- `fill` и `stroke` — только `none` или `currentColor`, заливка — только у точек `r ≤ 1.25`;
- у не-`path` элементов координаты внутри 0..24;
- нет `transform`, `style`, `class`, `id`, `<g>`, `<defs>`, `<text>`, комментариев.

Шаг координат 0.25, радиусы скруглений, предел «около 8 элементов» и читаемость в 16px скрипт **не** проверяет — смотрите глазами на каталоге `/icons.html`.

После сборки новое имя появляется в типе `IconName`, в `iconNames`, в `icons`, в `dist/sprite.svg` и в каталоге плейграунда само. Вручную дополните эту страницу: добавьте имя в нужную группу таблицы [каталога](#catalog) и поправьте число 133 в `docs/guide` (поиск по `133`).

## Частые ошибки {#mistakes}

Имена, которых нет в наборе, и что брать вместо них:

| Часто пишут | Правильно |
| --- | --- |
| `trash-2`, `trash-can`, `delete` | `trash` |
| `x-circle`, `close` | `circle-x`, `x` |
| `check-circle` | `circle-check` |
| `alert`, `warning` | `alert-circle` или `alert-triangle` |
| `edit` | `pencil` |
| `cog`, `gear` | `settings` |
| `more-horizontal`, `more-vertical` | `ellipsis`, `ellipsis-vertical` |
| `login`, `logout` | `log-in`, `log-out` |
| `user-circle` | `user` |
| `bell-ring` | `bell` |
| `sidebar` | `panel-left`, `panel-right` |
| `dollar`, `euro` | Нет такой иконки; для рубля есть `ruble`, для денег вообще — `coins` или `wallet` |
| `save` | Нет такой иконки; обычно хватает кнопки с текстом «Сохранить» и иконкой `check` |

Остальное:

- **Иконка огромная или тянется на всю ширину.** Вне компонента на `<svg>` нет размера. Добавьте `size-4`, `size-5` или `size-6` на `<i data-icon>`.
- **Остался пустой `<i>` вместо иконки.** `renderIcons()` не вызван, вызван до вставки разметки или в имени опечатка (смотрите консоль: там предупреждение `неизвестная иконка`). Для разметки, добавленной позже, вызовите `renderIcons(контейнер, { selector: 'i[data-icon]' })`.
- **У поля `.input-group` нет отступа под иконку.** Правила стилей смотрят на `<svg>`, а не на `<i>`: пока `renderIcons()` не заменил заполнитель, отступа нет.
- **Размер на самом `<i>` не действует.** `width`, `height`, `id` и `data-*` на заполнителе теряются; переносятся только `class`, `style`, `aria-label` и `title`.
- **`renderIcons()` внутри React, Vue или Svelte.** Он заменяет узлы DOM, которыми управляет фреймворк. Выводите `<svg>` из `icon()` в компоненте.
- **Кнопка только с иконкой без `aria-label`.** Читатель экрана озвучит просто «кнопка». `data-tooltip` не заменяет `aria-label`.
- **Иконка в `<img src>` чёрная.** `currentColor` внутри картинки не видит цвет страницы; вставляйте SVG в разметку или используйте спрайт.
- **`icon()` не отрисовал смысл.** Строка из `icon()` с `aria-label` не получит `role="img"`, пока вы не передадите его сами.
- **Иконка стала сплошным пятном или цвет не меняется.** На ней стоит `fill-*` (или `fill:` в CSS). Иконки обводочные: красьте только `text-*`, а `fill` не трогайте.
- **Свой SVG положили в `svg/` без проверки.** Файл с `<g>`, `class` или чужим цветом не пройдёт `validate.mjs` и сломает `npm run build`.
