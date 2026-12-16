---
title: Навигация
description: Вкладки с клавиатурой и открытием по адресу, списки навигации и панель раздела, хлебные крошки, пагинация, панель инструментов, аккордеон, шаги и подсветка раздела при прокрутке.
group: Компоненты
order: 36
---

Компоненты, которые помогают ориентироваться: переключать панели, переходить между разделами, понимать «где я» и листать списки.
Из них поведения (JS) требуют только вкладки и подсветка раздела при прокрутке; остальное — разметка и CSS.

| Задача | Что взять |
| --- | --- |
| Переключить панели содержимого на одной странице | [Вкладки](#tabs) (`data-rose-tabs`) |
| Переключатель вида или фильтра «таблетками» | [Вкладки](#tabs) с `tab-list-pills` |
| Список разделов, проектов, папок, меню слева | [Списки навигации](#nav): `nav`, `nav-link`, [панель раздела](#subnav) |
| Показать путь до страницы | [Хлебные крошки](#breadcrumb) |
| Листать длинный список по страницам | [Пагинация](#pagination) |
| Ряд фильтров, поиска и сортировки над списком | [Панель инструментов](#toolbar) |
| Свернуть и развернуть блоки текста (FAQ) | [Аккордеон](#accordion) |
| Показать прогресс по этапам процесса | [Шаги](#steps) |
| Подсвечивать пункт меню по разделу, который на экране | [Scrollspy](#scrollspy) |

Каркас страницы (`sidebar`, `topbar`, `page`, `app-body`) описан на странице [Каркас и раскладка](/docs/layout.html).

## Вкладки {#tabs}

Вкладки — это ARIA-паттерн `tablist` / `tab` / `tabpanel`. Модуль `tabs` из `@rose-ui/js` переключает панели, ведёт фокус стрелками и
открывает нужную вкладку по якорю в адресе. Корень — любой элемент с `data-rose-tabs`.

```html preview
<div class="tabs" data-rose-tabs>
  <div class="tab-list" role="tablist" aria-label="Разделы заказа">
    <button type="button" class="tab" role="tab" id="navigation-tab-details" aria-controls="navigation-panel-details" aria-selected="true"><i data-icon="file-text"></i>Детали</button>
    <button type="button" class="tab" role="tab" id="navigation-tab-comments" aria-controls="navigation-panel-comments"><i data-icon="message"></i>Комментарии<span class="badge tone-brand">3</span></button>
    <button type="button" class="tab" role="tab" id="navigation-tab-history" aria-controls="navigation-panel-history"><i data-icon="history"></i>История</button>
    <button type="button" class="tab" role="tab" id="navigation-tab-archive" aria-controls="navigation-panel-archive" disabled>Архив</button>
  </div>
  <div class="tab-panel" role="tabpanel" id="navigation-panel-details">Содержимое вкладки «Детали». Стрелки ← → переключают вкладки с клавиатуры.</div>
  <div class="tab-panel" role="tabpanel" id="navigation-panel-comments" hidden>Три комментария к заказу.</div>
  <div class="tab-panel" role="tabpanel" id="navigation-panel-history" hidden>История изменений пуста.</div>
  <div class="tab-panel" role="tabpanel" id="navigation-panel-archive" hidden></div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `tabs` | Обёртка; не даёт длинному ряду вкладок растягивать страницу |
| `tab-list` | Ряд вкладок с линией снизу; при нехватке места прокручивается по горизонтали |
| `tab-list-pills` | Добавляется к `tab-list`: сегментированный переключатель («таблетки» на подложке) |
| `tab` | Вкладка (`<button role="tab">`): иконка, подпись, `badge`. Выбранная — по `aria-selected="true"` |
| `tab-panel` | Панель содержимого (`role="tabpanel"`) с отступом сверху |

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-tabs` | Любой предок списка вкладок | Включает модуль. `role="tablist"` ищется внутри этого элемента; панели могут лежать где угодно в документе |
| `role="tablist"` | Контейнер вкладок | Группа вкладок. Нужен `aria-label` |
| `role="tab"` | `<button>` вкладки | Вкладка. Ссылки (`<a>`) не подходят: у них нет `disabled` |
| `aria-controls="id"` | Вкладка | `id` панели. Без него вкладка работает как переключатель без панели (например, вид «Плитка / Список») |
| `aria-selected="true"` | Одна вкладка списка | Вкладка, открытая по умолчанию. Модуль ведёт атрибут сам |
| `hidden` | Все панели кроме первой | Пишите в разметке, чтобы не было мигания до подключения JS |
| `aria-orientation="vertical"` | `role="tablist"` | Вертикальный список: стрелки ↑ ↓ вместо ← → |
| `disabled` | `<button role="tab">` | Вкладка недоступна: пропускается стрелками и адресом |
| `id` | Вкладка | Нужен для открытия по адресу; модуль выставит панели `aria-labelledby` |

При подключении модуль нормализует разметку: выбирает вкладку (см. приоритет ниже), ставит всем вкладкам `tabindex` (выбранной `0`, остальным
`-1`), прячет остальные панели, добавляет панелям `tabindex="0"` и `aria-labelledby` (если у вкладки есть `id`).

### Переключатель-«таблетки» {#tabs-pills}

`tab-list-pills` — компактный переключатель вида или фильтра. Панелей может не быть: тогда состояние читают из события `rose:tabs:change`
или из `aria-selected`.

```html preview
<div class="tabs" data-rose-tabs>
  <div class="tab-list tab-list-pills" role="tablist" aria-label="Вид">
    <button type="button" class="tab" role="tab" aria-selected="true"><i data-icon="layout-grid"></i>Плитка</button>
    <button type="button" class="tab" role="tab"><i data-icon="list"></i>Список</button>
    <button type="button" class="tab" role="tab"><i data-icon="kanban"></i>Доска</button>
  </div>
</div>
```

### Открытие по адресу {#tabs-hash}

Ссылка `/order.html#panel-comments` (id панели) или `/order.html#tab-comments` (id вкладки) открывает нужную вкладку и при загрузке
страницы, и при переходе по якорю (событие `hashchange`). Приоритет выбора начальной вкладки: якорь адреса → вкладка с
`aria-selected="true"` → первая вкладка без `disabled`. Сам по себе клик по вкладке адрес **не меняет**; если нужен постоянный адрес, обновляйте его из обработчика:

```js
document.addEventListener('rose:tabs:change', (event) => {
  const { tab } = event.detail;
  if (tab.id) history.replaceState(null, '', `#${tab.id}`);
});
```

### Клавиатура {#tabs-keyboard}

Фокус и выбор совпадают («автоматическая активация»): стрелка переключает вкладку сразу. В порядке Tab участвует только выбранная вкладка,
следующая Tab-остановка — панель содержимого.

| Клавиша | Что делает |
| --- | --- |
| `←` / `→` | Предыдущая / следующая вкладка по кругу (в вертикальном списке — `↑` / `↓`). `disabled` пропускаются |
| `Home` / `End` | Первая / последняя доступная вкладка |
| `Tab` | Уходит с вкладок на панель (остальные вкладки в порядок Tab не входят) |

### События и функции {#tabs-api}

| Что | Описание |
| --- | --- |
| `rose:tabs:change` | Всплывает от выбранной вкладки. `detail`: `{ tab: HTMLElement, panel: HTMLElement \| null, previous: HTMLElement \| undefined }`. Срабатывает только если выбор сменился (при подключении — если адрес выбрал не ту вкладку или выбранной не было) |
| `selectTab(tab, { focus? })` | Выбрать вкладку из кода; `focus: true` ещё и переводит на неё фокус. Для `disabled` ничего не делает |
| `initTabs(container)` | Привести к начальному состоянию вкладки внутри `container` — после вставки разметки скриптом |

```ts
import { selectTab } from '@rose-ui/js';

selectTab(document.getElementById('navigation-tab-history')!, { focus: true });
```

### Вертикальные вкладки и панель раздела {#tabs-vertical}

Вкладками можно сделать пункты панели раздела (`subnav`): список `nav` получает `role="tablist"`, а пункты — `nav-link` с `role="tab"`.
`data-rose-tabs` ставится на общий предок вкладок и панелей, например на `app-body`.

```html
<div class="app-body" data-rose-tabs>
  <aside class="subnav" aria-label="Разделы настроек">
    <p class="subnav-title">Настройки</p>
    <div class="nav" role="tablist" aria-orientation="vertical" aria-label="Разделы настроек">
      <p class="nav-heading" role="presentation">Личное</p>
      <button type="button" class="nav-link" role="tab" id="tab-profile" aria-controls="panel-profile" aria-selected="true"><i data-icon="user"></i><span class="nav-text">Профиль</span></button>
      <button type="button" class="nav-link" role="tab" id="tab-account" aria-controls="panel-account" aria-selected="false"><i data-icon="settings"></i><span class="nav-text">Аккаунт</span></button>
    </div>
  </aside>
  <main class="page">
    <div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile">…</div>
    <div role="tabpanel" id="panel-account" aria-labelledby="tab-account" hidden>…</div>
  </main>
</div>
```

**Частые ошибки**

- Нет `data-rose-tabs` на предке: вкладки выглядят правильно, но не переключаются. `role="tablist"` обязан лежать внутри такого элемента.
- `aria-controls` не совпадает с `id` панели (опечатка, `#` в значении): панель не показывается и не прячется.
- Панели без `hidden` в разметке: до загрузки скрипта видны все сразу.
- Ссылка `<a role="tab">`: у неё нет `disabled`, модуль не сможет её пропускать; используйте `<button type="button">`.
- Идентификаторы вкладок или панелей, совпадающие с якорями страницы (`#details`): переход по якорю будет переключать вкладки. Давайте им уникальные префиксы.

## Списки навигации {#nav}

`nav` — список пунктов `nav-link` для сайдбара, панели раздела и любых меню. Пункт — ссылка или кнопка: иконка слева, подпись, бейдж или счётчик справа.

```html preview
<div class="grid max-w-xs gap-3">
  <div>
    <p class="nav-heading">Главное</p>
    <ul class="nav">
      <li><a class="nav-link" href="#nav" aria-current="page"><i data-icon="layout-dashboard"></i><span class="nav-text">Дашборд</span></a></li>
      <li><a class="nav-link" href="#nav"><i data-icon="users"></i><span class="nav-text">Пользователи</span><span class="badge">24</span></a></li>
      <li><a class="nav-link" href="#nav"><i data-icon="shopping-cart"></i><span class="nav-text">Заказы</span><span class="nav-meta">18</span></a></li>
    </ul>
  </div>
  <div>
    <p class="nav-heading">Проекты</p>
    <ul class="nav">
      <li><a class="nav-link" href="#nav"><span class="nav-swatch tone-info"></span><span class="nav-text">Сайт 2.0</span><span class="nav-meta">13</span></a></li>
      <li><a class="nav-link" href="#nav"><span class="nav-swatch tone-warning"></span><span class="nav-text">Интеграции</span><span class="nav-meta">4</span></a></li>
    </ul>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `nav` | Список пунктов (сетка с зазором 2 px). Работает на `<ul>` и `<div>` |
| `nav-link` | Пункт: ссылка или `<button>`, высота 2,5 rem; `<svg>` слева; `.badge` внутри прижимается вправо |
| `nav-text` | Подпись пункта: занимает всё свободное место, длинный текст обрезается многоточием |
| `nav-meta` | Счётчик справа в пункте (приглушённый, цифры одной ширины) |
| `nav-swatch` | Цветной квадратик слева (проект, метка); цвет задаётся `tone-*` |
| `nav-heading` | Заголовок группы пунктов: мелкие заглавные |
| `nav-section` | Блок «заголовок + список» в сайдбаре; между соседними блоками отступ |
| `nav-group` | `<details>` с вложенным списком в сайдбаре: внутри `<summary class="nav-link">` с `nav-text` и `<i class="nav-caret">`, затем `<ul class="nav-sub">` с пунктами `nav-sublink` |

Состояния пункта:

| Атрибут / класс | Где | Что делает |
| --- | --- | --- |
| `aria-current="page"` | `nav-link`, `nav-sublink` | Текущая страница: выделенный фон и цвет. Ставит сервер (или [scrollspy](#scrollspy)) |
| `aria-selected="true"` | `nav-link[role="tab"]` | Выбранная вкладка (см. [вертикальные вкладки](#tabs-vertical)) |
| `is-active` | `nav-link`, `nav-sublink` | Запасной способ пометить активный пункт классом |
| `aria-pressed="true\|false"` | `nav-link` (`<button>`) | Пункт-переключатель, см. [ниже](#nav-toggle) |

Сайдбар с группами выглядит так (полная разметка каркаса — на странице [Каркас и раскладка](/docs/layout.html)):

```html
<ul class="nav">
  <li><a class="nav-link" href="/index.html" aria-current="page"><i data-icon="layout-dashboard"></i><span class="nav-text">Дашборд</span></a></li>
  <li>
    <details class="nav-group">
      <summary class="nav-link">
        <i data-icon="shopping-bag"></i><span class="nav-text">Магазин</span>
        <i data-icon="chevron-down" class="nav-caret"></i>
      </summary>
      <ul class="nav-sub">
        <li><a class="nav-sublink" href="/orders.html">Заказы <span class="badge">18</span></a></li>
        <li><a class="nav-sublink" href="/products.html">Товары</a></li>
      </ul>
    </details>
  </li>
</ul>
```

Группа с текущей страницей внутри выделяется автоматически (жирный `summary`); раскрывать её при загрузке нужно атрибутом `open` на `<details>`.

### Панель раздела (subnav) {#subnav}

`subnav` — вторая колонка навигации рядом со страницей: проекты, папки, фильтры. Лежит в `app-body` рядом с `main.page`.

```html
<div class="app-body">
  <aside class="subnav" aria-label="Проекты">
    <p class="subnav-title">Проекты</p>
    <ul class="nav">
      <li><a class="nav-link" href="/kanban.html" aria-current="page"><span class="nav-swatch tone-info"></span><span class="nav-text">Сайт 2.0</span><span class="nav-meta">13</span></a></li>
      <li><a class="nav-link" href="/kanban.html?project=mobile"><span class="nav-swatch tone-neutral"></span><span class="nav-text">Мобильное приложение</span><span class="nav-meta">6</span></a></li>
    </ul>
    <p class="nav-heading">Мои</p>
    <ul class="nav">
      <li><a class="nav-link" href="/kanban.html?filter=mine"><i data-icon="check"></i><span class="nav-text">Назначены мне</span><span class="nav-meta">3</span></a></li>
    </ul>
  </aside>
  <main class="page">…</main>
</div>
```

| Класс | Что делает |
| --- | --- |
| `app-body` | Обёртка «панель + страница»: колонка на узком экране, ряд от `lg` |
| `subnav` | Панель. От `lg` — колонка 15 rem (ширину меняет `style="--rose-subnav-w: 19rem"`), прилипает под шапкой и прокручивается внутри; **уже `lg` — горизонтальная полоса «таблеток» с прокруткой**, заголовки и счётчики скрыты |
| `subnav-title` | Заголовок панели (виден от `lg`) |
| `subnav-header` | Заголовок панели вместе с кнопкой действия в ряд (используется в мессенджере) |
| `subnav-search` | Поле поиска в панели над списком |
| `nav`, `nav-link`, `nav-heading`, `nav-meta`, `nav-swatch` | Содержимое панели, как выше |

В «Лепестке» панель — отдельная парящая карточка, в «Рельсе» — колонка вплотную к рельсу с рамкой справа.

### Пункты-переключатели {#nav-toggle}

Пункт `nav-link` с `aria-pressed` — фильтр-переключатель (например, список календарей). Включённый показывает залитый `nav-swatch`,
выключенный — пустой контур и приглушённый текст. Поведение даёт модуль `toggle`: `data-rose-toggle` на контейнере, пункты — прямые
дочерние `<button>`.

```html
<div class="nav" role="group" aria-label="Календари" data-rose-toggle="multiple">
  <button type="button" class="nav-link" aria-pressed="true" data-value="team"><span class="nav-swatch tone-info"></span><span class="nav-text">Команда</span></button>
  <button type="button" class="nav-link" aria-pressed="false" data-value="personal"><span class="nav-swatch tone-success"></span><span class="nav-text">Личный</span></button>
</div>
```

`data-rose-toggle="multiple"` — кнопки включаются независимо; без значения выбранной остаётся ровно одна. Событие `rose:toggle:change` с
`detail: { value, pressed }` всплывает от контейнера (`value` — `data-value` кнопки или её текст).

**Доступность.** Текущему пункту — `aria-current="page"`; у `<aside class="subnav">` — `aria-label`; в списке вкладок
заголовки групп получают `role="presentation"`. Не полагайтесь на цвет `nav-swatch`: подпись пункта называет проект.

**Частые ошибки**

- Пометить активный пункт только классом-цветом: стили читают `aria-current="page"`, `aria-selected="true"` или `.is-active`.
- Положить в `nav` не `nav-link`, а свои кнопки: без `nav-link` не будет ни высоты, ни hover, ни активного состояния.
- Кнопки-переключатели не прямыми потомками контейнера с `data-rose-toggle`: модуль слушает только `[data-rose-toggle] > button`.
- Рассчитывать на видимость `subnav-title` и `nav-heading` на телефоне: до `lg` они скрыты, остаётся полоса пунктов.

## Хлебные крошки {#breadcrumb}

`breadcrumb` — путь до текущей страницы. Разделители рисует CSS, в разметке только список.

```html preview
<nav aria-label="Хлебные крошки">
  <ol class="breadcrumb">
    <li><a href="#breadcrumb">Главная</a></li>
    <li><a href="#breadcrumb">Магазин</a></li>
    <li><a href="#breadcrumb">Заказы</a></li>
    <li aria-current="page">#1048</li>
  </ol>
</nav>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `breadcrumb` | На `<ol>`: ряд с переносом, между `li` — шеврон (CSS-маска) |
| `aria-current="page"` | На последнем `<li>` (не на ссылке): текущая страница — тёмный, средней жирности |

**Доступность.** Обёртка — `<nav aria-label="Хлебные крошки">`. Текущий элемент не ссылка, а текст с `aria-current="page"`.

**Частые ошибки**

- Рисовать разделители символами `/` или `›` в разметке: они задвоятся с CSS-шевроном.
- Делать последнюю крошку ссылкой на саму себя.

## Пагинация {#pagination}

`pagination` — ряд номеров страниц. Бывает на ссылках (серверная пагинация) и на кнопках (клиентская). Для таблиц с фильтрами и
поиском готовые номера рисует модуль `table` (элемент `nav[data-rose-table-pagination]`) — см. страницу [Таблицы](/docs/tables.html).

```html preview
<nav class="pagination" id="navigation-pagination" aria-label="Страницы">
  <a class="page-link" href="#navigation-pagination" aria-disabled="true" tabindex="-1" aria-label="Назад"><i data-icon="chevron-left"></i></a>
  <a class="page-link" href="#navigation-pagination" aria-current="page" aria-label="Страница 1">1</a>
  <a class="page-link" href="#navigation-pagination" aria-label="Страница 2">2</a>
  <a class="page-link" href="#navigation-pagination" aria-label="Страница 3">3</a>
  <span class="page-gap" aria-hidden="true">…</span>
  <a class="page-link" href="#navigation-pagination" aria-label="Страница 12">12</a>
  <a class="page-link" href="#navigation-pagination" aria-label="Вперёд"><i data-icon="chevron-right"></i></a>
</nav>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `pagination` | Ряд (на `<nav>`) с переносом |
| `page-link` | Номер, «Назад», «Вперёд»: ссылка `<a>` или `<button type="button">`; квадратная кнопка, цифры одной ширины |
| `page-gap` | Многоточие между группами номеров |
| `aria-current="page"` | На текущей странице: залитая кнопка |
| `aria-disabled="true"` | На недоступном «Назад» / «Вперёд»: полупрозрачный, указатель отключён |

В «Рельсе» номера склеены в одну группу с рамкой, в «Лепестке» — отдельные круглые кнопки.

**Доступность.** `<nav aria-label="Страницы">`; у каждой кнопки `aria-label` («Страница 2», «Назад», «Вперёд»), потому что иконка и цифры сами
по себе мало говорят. Недоступному `<a aria-disabled="true">` добавьте `tabindex="-1"` (или рисуйте его `<span class="page-link">`): CSS гасит
только указатель, а с клавиатуры ссылка с `href` остаётся достижимой.

**Частые ошибки**

- Ждать, что номера переключаются сами: у `pagination` нет поведения. Либо ссылки на сервер, либо `data-rose-table-pagination` у таблицы, либо ваш обработчик.
- `aria-current="page"` на нескольких номерах или на «Вперёд».
- Забыть про `page-gap` на длинных списках: номера не помещаются и переносятся.

## Панель инструментов {#toolbar}

`toolbar` — ряд над списком, доской или сеткой: фильтры слева, поиск и сортировка справа. Поля внутри получают белую подложку, потому что
панель лежит прямо на фоне страницы.

```html preview
<div class="toolbar">
  <div class="toolbar-group">
    <div class="tabs" data-rose-tabs>
      <div class="tab-list tab-list-pills" role="tablist" aria-label="Статус">
        <button type="button" class="tab" role="tab" aria-selected="true">Все</button>
        <button type="button" class="tab" role="tab">Активные</button>
        <button type="button" class="tab" role="tab">Черновики</button>
      </div>
    </div>
  </div>
  <div class="toolbar-group">
    <div class="input-group toolbar-search">
      <i data-icon="search"></i>
      <input class="input input-sm" type="search" placeholder="Поиск" aria-label="Поиск" />
    </div>
    <select class="select input-sm" aria-label="Сортировка">
      <option>Сначала новые</option>
      <option>По названию</option>
    </select>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `toolbar` | Ряд с переносом, элементы разнесены по краям; задаёт белую заливку полям внутри |
| `toolbar-group` | Группа элементов (фильтры, поиск, кнопки) с зазором; при нехватке места переносится |
| `toolbar-search` | Поле поиска (`input-group`): на всю ширину на телефоне, 15 rem от `sm` |

Сама панель ничего не фильтрует: фильтры, поиск и сортировку подключают модули `table` и `kanban` (атрибуты `data-rose-filter`,
`data-rose-table-search`, `data-rose-table-sort` — см. [Таблицы](/docs/tables.html)) или код страницы.

**Частые ошибки**

- Поле поиска без `input-group` вокруг: иконка не встанет внутрь поля. Нужна пара `input-group toolbar-search` + `input input-sm`.
- Несколько вкладок без `data-rose-tabs`: выглядят как переключатель, но не переключаются.

## Аккордеон {#accordion}

`accordion` — раскрывающиеся блоки на нативном `<details>`. JS не нужен: Enter и Пробел на `<summary>`, фокус и `aria-expanded` — от браузера.

```html preview
<div class="accordion">
  <details class="accordion-item" name="navigation-faq" open>
    <summary class="accordion-trigger">Можно ли сменить тариф в середине месяца?<i data-icon="chevron-down" class="accordion-caret"></i></summary>
    <div class="accordion-content">Да. Разница пересчитывается по дням и учитывается в следующем счёте.</div>
  </details>
  <details class="accordion-item" name="navigation-faq">
    <summary class="accordion-trigger">Как добавить коллег?<i data-icon="chevron-down" class="accordion-caret"></i></summary>
    <div class="accordion-content">Откройте «Пользователи» → «Пригласить» и укажите e-mail. Приглашение действует 7 дней.</div>
  </details>
  <details class="accordion-item" name="navigation-faq">
    <summary class="accordion-trigger">Где хранятся данные?<i data-icon="chevron-down" class="accordion-caret"></i></summary>
    <div class="accordion-content">В дата-центрах в России; резервные копии создаются каждую ночь и хранятся 30 дней.</div>
  </details>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `accordion` | Группа в общей рамке со скруглением; между пунктами линия |
| `accordion-item` | `<details>`: один раскрываемый пункт |
| `accordion-trigger` | `<summary>`: заголовок-кнопка (иконка слева допускается, `.accordion-caret` уходит вправо) |
| `accordion-caret` | Шеврон `<i data-icon="chevron-down" class="accordion-caret">`: поворачивается на 180° у открытого пункта |
| `accordion-content` | Содержимое пункта |
| `name="группа"` | На `<details>`: пункты с одним `name` — эксклюзивная группа, открыт один (поддерживают современные браузеры; в остальных пункты работают независимо) |
| `open` | На `<details>`: пункт открыт по умолчанию |

Плавное раскрытие включается там, где браузер умеет анимировать `height: auto` (`interpolate-size`); в остальных — мгновенно.

**Частые ошибки**

- Разные `name` у пунктов одной группы или его отсутствие: пункты раскрываются независимо.
- Вместо `<summary>` — `<div>`/`<button>` внутри `<details>`: не будет ни раскрытия, ни клавиатуры.
- `accordion-content` вне `<details>`: он виден всегда.

## Шаги {#steps}

`steps` — индикатор этапов процесса (оформление заказа, подключение). Это чистая разметка: состояния расставляет сервер или ваш код.

```html preview
<div class="grid gap-8">
  <ol class="steps" aria-label="Оформление заказа">
    <li class="step" data-state="done"><span class="step-marker"><i data-icon="check"></i></span><span class="step-label">Корзина</span></li>
    <li class="step" data-state="done"><span class="step-marker"><i data-icon="check"></i></span><span class="step-label">Доставка</span></li>
    <li class="step" data-state="current" aria-current="step"><span class="step-marker">3</span><span class="step-label">Оплата</span></li>
    <li class="step"><span class="step-marker">4</span><span class="step-label">Подтверждение</span></li>
  </ol>

  <ol class="steps steps-vertical" aria-label="Подключение">
    <li class="step" data-state="done"><span class="step-marker"><i data-icon="check"></i></span><span class="step-label">Заявка принята</span></li>
    <li class="step" data-state="current" aria-current="step"><span class="step-marker">2</span><span class="step-label">Проверка документов</span></li>
    <li class="step"><span class="step-marker">3</span><span class="step-label">Подключение</span></li>
  </ol>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `steps` | Ряд шагов (`<ol>`); между шагами линия |
| `steps-vertical` | Добавляется к `steps`: вертикальная колонка, линия по левому краю маркеров |
| `step` | Один шаг (`<li>`): маркер и подпись |
| `step-marker` | Кружок 2 rem: номер или иконка `check` |
| `step-label` | Подпись шага |
| `data-state="done"` | На `step`: пройденный шаг — залитый маркер, линия после него закрашена |
| `data-state="current"` | На `step`: текущий — маркер с ореолом, подпись жирнее |
| `aria-current="step"` | На текущем `step` (ставьте вместе с `data-state="current"`) |

Шаг без `data-state` — будущий. Меньше 40 rem в горизонтальном `steps` видна только подпись текущего шага (остальные скрыты `display: none`),
поэтому названия этапов продублируйте в тексте страницы или в `aria-label` списка.

**Частые ошибки**

- `data-state="current"` без `aria-current="step"`: визуально верно, но скринридер не знает текущий шаг.
- Несколько `current` в одном списке.
- Надеяться, что шаги кликабельны: в разметке нет ни ссылок, ни поведения. Если шаг ведёт на страницу, оберните подпись в `<a>`.

## Подсветка раздела при прокрутке {#scrollspy}

Модуль `scrollspy` отмечает пункт меню, чей раздел сейчас на экране (оглавление страницы, боковое меню витрины). Работает с обычными
ссылками на якоря.

```html
<nav aria-label="Разделы страницы" data-rose-scrollspy="page">
  <ul class="nav">
    <li><a class="nav-link" href="#buttons">Кнопки</a></li>
    <li><a class="nav-link" href="/components.html#badges">Бейджи</a></li>
  </ul>
</nav>

<section id="buttons">…</section>
<section id="badges">…</section>
```

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-scrollspy` | Контейнер со ссылками (`<nav>`, список) | Включает слежение. Значение — какой `aria-current` ставить: пусто → `aria-current="true"`, `page` → `aria-current="page"` (так подсвечивается `nav-link`) |
| `data-rose-scrollspy-offset="120"` | Тот же контейнер | Линия отсечки в пикселях от верха окна. Не число или нет атрибута → 30% высоты окна |

Как это работает:

- Учитываются ссылки `a[href*="#"]` на **текущую страницу** (`#id` или `/эта-страница.html#id`), для которых в документе есть элемент с таким `id`.
  Ссылки на другие страницы игнорируются — одну и ту же боковую панель можно подключать на всех страницах.
- Активным считается последний раздел, чей верх поднялся выше линии отсечки; у самого низа страницы — последний раздел.
  Пока ни один раздел до линии не дошёл, ничего не отмечено.
- У активной ссылки ставится `aria-current`, у остальных снимается; ближайший `<details>` вокруг неё раскрывается, а сам пункт
  прокручивается в видимую часть своего меню (страница при этом не двигается).
- Слушаются прокрутка (в том числе внутренних контейнеров), `resize` и `hashchange`.

| Что | Описание |
| --- | --- |
| `rose:scrollspy:change` | Всплывает от контейнера. `detail`: `{ link: HTMLAnchorElement, target: HTMLElement }` — новая активная ссылка и её раздел |
| `refreshScrollspy(root = document)` | Пересчитать подсветку принудительно — например, после того как скрипт добавил разделы |

> **Важно.** Модуль включается при `initRose()`, только если на странице уже есть `[data-rose-scrollspy]`. Контейнер, добавленный позже, сам не заработает.

**Частые ошибки**

- `data-rose-scrollspy` без значения у `nav-link`: ставится `aria-current="true"`, а стили `nav-link` читают `aria-current="page"`. Для меню пишите `data-rose-scrollspy="page"`.
- Ссылки на якоря без соответствующих `id` в документе: такие ссылки молча игнорируются.
- Фиксированная шапка закрывает заголовок раздела: увеличьте `data-rose-scrollspy-offset` и добавьте разделам `scroll-mt-*`.
