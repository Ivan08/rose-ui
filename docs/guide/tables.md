---
title: Таблицы: фильтры, сортировка, колонки
nav: Таблицы
description: Таблица данных Rose UI — разметка, поиск, фильтры (вкладки, флажки, диапазоны), сортировка по нескольким уровням, выбор строк, пагинация, скрытие колонок, события, функции и рецепт для агента.
group: Компоненты
order: 40
---

Таблица в Rose UI состоит из двух слоёв. Классы CSS (`table`, `cell-*`, `th-sort`, `filter-*`, `sort-*`) отвечают
за вид. Поведение задают data-атрибуты: модуль `table` из `@rose-ui/js` даёт поиск, фильтры, сортировку, выбор
строк и страницы, модуль `columns` — скрытие столбцов. Оба включаются одним вызовом `initRose()`
(см. [JS и события](/docs/js.html)); свой скрипт для списка писать не нужно.

> **Важно.** Модули работают над строками, которые уже лежат в HTML: они прячут и переставляют их, но не ходят за данными на сервер. Если строк тысячи и фильтровать нужно на сервере, берите только классы оформления, а фильтры и страницы делайте обычными ссылками или GET-формой.

## Как это устроено {#overview}

Три правила, из которых вытекает всё остальное:

1. **Корень.** Таблица и все её органы управления — поиск, фильтры, панель сортировки, счётчики, пагинация — лежат
   внутри одного элемента `[data-rose-table]`. Орган управления вне корня не работает.
2. **Данные строки — в атрибутах строки.** `<tr data-status="paid" data-amount="30800" data-date="2026-12-15">`.
   Фильтры сравнивают значение с `data-<поле>`, сортировка и диапазоны читают `data-sort-<поле>` или `data-<поле>`.
   Ключ поля — латиницей, один и тот же во всех местах: `data-status`, `data-rose-filter="status:paid"`, `data-rose-sort="status"`.
3. **Порядок работы: фильтр, затем сортировка, затем страница.** Любое изменение поиска, фильтра или сортировки возвращает на первую страницу.

| Задача | Главные атрибуты | Раздел |
| --- | --- | --- |
| Поиск по тексту строки | `data-rose-table-search` | [Поиск](#search) |
| Выбор строк, массовые действия | `.cell-check`, `data-rose-table-bulk` | [Выбор строк](#selection) |
| Фильтр по значению | `data-rose-filter="поле:значение"` | [Фильтры](#filters) |
| Диапазон числа или даты, текст | `data-rose-filter-min`, `-max`, `-text` | [Диапазоны и текст](#filters-range) |
| Панель фильтров | `data-rose-table-filters`, `.filter-panel`, `dialog.filter-sidebar` | [Панели фильтров](#panels) |
| Плашки выбранных фильтров | `data-rose-table-active` | [Активные фильтры](#tokens) |
| Числа во вкладках и меню | `data-rose-table-count` | [Счётчики](#counts) |
| Сортировка, несколько уровней | `.th-sort`, `data-rose-sort`, `data-rose-table-sort-panel` | [Сортировка](#sorting) |
| Страницы | `data-rose-table-page-size`, `data-rose-table-pagination` | [Страницы](#pagination) |
| Скрытие столбцов | `th[data-col]`, `data-rose-columns` | [Колонки](#columns) |

## Разметка таблицы {#markup}

### Каркас {#markup-skeleton}

Таблица всегда лежит в обёртке `.table-wrap` (она даёт горизонтальную прокрутку на узком экране), обычно внутри
карточки. У таблицы — `<caption class="sr-only">`: подпись для скринридера.

```html preview
<div class="card">
  <div class="card-body card-body-flush">
    <div class="table-wrap">
      <table class="table">
        <caption class="sr-only">Последние заказы</caption>
        <thead>
          <tr><th>№</th><th>Клиент</th><th>Статус</th><th>Дата</th><th class="cell-num">Сумма</th></tr>
        </thead>
        <tbody>
          <tr>
            <td class="cell-muted">#3030</td>
            <td><p class="cell-title">Мария Соколова</p><p class="cell-sub">Подписка «Команда»</p></td>
            <td><span class="badge badge-dot tone-success">Оплачен</span></td>
            <td class="cell-muted">15 дек 2026</td>
            <td class="cell-num">30 800 ₽</td>
          </tr>
          <tr>
            <td class="cell-muted">#3029</td>
            <td><p class="cell-title">ООО «Вектор»</p><p class="cell-sub">Подписка «Бизнес»</p></td>
            <td><span class="badge badge-dot tone-warning">Ожидает</span></td>
            <td class="cell-muted">15 дек 2026</td>
            <td class="cell-num">118 000 ₽</td>
          </tr>
          <tr>
            <td class="cell-muted">#3028</td>
            <td><p class="cell-title">Дмитрий Орлов</p><p class="cell-sub">Лицензии ×3</p></td>
            <td><span class="badge badge-dot tone-danger">Просрочен</span></td>
            <td class="cell-muted">14 дек 2026</td>
            <td class="cell-num">44 400 ₽</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
```

### Ячейки {#markup-cells}

| Класс | Где | Что делает |
| --- | --- | --- |
| `table-wrap` | обёртка таблицы | ширина 100%, горизонтальная прокрутка |
| `table` | `<table>` | вид таблицы: шапка, линии между строками, подсветка строки при наведении |
| `cell-num` | `th`, `td`, `tfoot` | число по правому краю, цифры одной ширины |
| `cell-muted` | `td` | приглушённый текст (номер, дата) |
| `cell-title` | `p` или `td` | основной текст строки, полужирный |
| `cell-sub` | `p` под `cell-title` | мелкая приглушённая подпись |
| `cell-user` | `div` в `td` | аватар слева, две строки текста справа |
| `cell-check` | `th`, `td` | узкая ячейка с флажком выбора строки |
| `cell-actions` | `th`, `td` | узкая ячейка справа под кнопку или меню «…» |
| `th-sort` | `button` в `th` (или сам `th`) | кликабельный заголовок сортировки, см. [Сортировка](#sorting) |
| `th-sort-level` | внутри `th-sort` | номер уровня сортировки; рисует модуль |

```html preview
<div class="card">
  <div class="card-body card-body-flush">
    <div class="table-wrap">
      <table class="table">
        <caption class="sr-only">Команда</caption>
        <thead>
          <tr>
            <th>Сотрудник</th>
            <th>Статус</th>
            <th class="cell-num">Заказов</th>
            <th class="cell-actions"><span class="sr-only">Действия</span></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <div class="cell-user">
                <span class="avatar avatar-sm" aria-hidden="true">АК</span>
                <div class="min-w-0"><p class="cell-title">Анна Ковалёва</p><p class="cell-sub">anna@rose.ru</p></div>
              </div>
            </td>
            <td><span class="badge badge-dot tone-success">Активна</span></td>
            <td class="cell-num">128</td>
            <td class="cell-actions"><button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Действия: Анна Ковалёва"><i data-icon="ellipsis"></i></button></td>
          </tr>
          <tr>
            <td>
              <div class="cell-user">
                <span class="avatar avatar-sm" aria-hidden="true">ДО</span>
                <div class="min-w-0"><p class="cell-title">Дмитрий Орлов</p><p class="cell-sub">orlov@rose.ru</p></div>
              </div>
            </td>
            <td><span class="badge badge-dot tone-neutral">Отключён</span></td>
            <td class="cell-num">41</td>
            <td class="cell-actions"><button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Действия: Дмитрий Орлов"><i data-icon="ellipsis"></i></button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
```

### Варианты вида {#markup-variants}

Модификаторы ставятся на `<table class="table …">`, кроме `table-scroll` — он на `.table-wrap`.

| Класс | Что делает |
| --- | --- |
| `table-compact` / `table-spacious` | плотные или просторные отступы ячеек |
| `table-striped` | зебра; не сочетайте с фильтрами: полосы считаются по всем строкам, включая скрытые |
| `table-bordered` | рамка вокруг таблицы и линии между столбцами |
| `table-static` | без подсветки строки при наведении (по умолчанию она есть) |
| `table-scroll` | на `.table-wrap`: прокрутка внутри, высота — `style="--table-h: 22rem"`; добавьте `tabindex="0"`, `role="region"` и `aria-label` |
| `table-sticky` | шапка и `<tfoot>` остаются на месте при прокрутке вниз |
| `table-sticky-col` | первый столбец остаётся на месте при прокрутке вбок |
| `table-cards` | на экране уже 640px строка становится карточкой; у ячеек `data-label` с подписью столбца; `data-view="cards"` или `"table"` на таблице включает вид принудительно |
| `table-toggle` + `tr.table-detail` | раскрывающаяся строка: кнопка с `aria-expanded` и `aria-controls`, следом `<tr class="table-detail" id="…" hidden>`; показывает и прячет скрипт страницы, в модуле этого нет |
| `cell-edit` + `cell-input` | ячейка, которую правят по клику; сохранение по Enter и отмену по Esc делает скрипт страницы |
| `table-total` | на строке `<tfoot>`: крупная строка «Итого» |

```html
<div class="table-wrap table-scroll" style="--table-h: 22rem" tabindex="0" role="region" aria-label="Выручка по регионам">
  <table class="table table-compact table-sticky table-sticky-col">
    <caption class="sr-only">Выручка по регионам</caption>
    <thead>…</thead>
    <tbody>…</tbody>
    <tfoot>
      <tr><th scope="row">Подытог</th><td class="cell-num">52 900 ₽</td></tr>
      <tr class="table-total"><th scope="row">Итого к оплате</th><td class="cell-num">47 610 ₽</td></tr>
    </tfoot>
  </table>
</div>
```

Строка выбрана флажком — модуль ставит `tr[aria-selected="true"]`. Строку, открытую в панели деталей, помечайте сами:
`tr[aria-current="true"]`. Все варианты в работе — страница `tables.html` плейграунда.

## Минимальный рабочий пример {#minimal}

Поиск, сортировка по трём столбцам и страницы по три строки — всё, что нужно сделать с простой таблицей.
Строки за пределами первой страницы отдавайте с `hidden`: тогда страница не «прыгает» при загрузке.

```html preview
<div class="card" data-rose-table data-rose-table-page-size="3">
  <div class="card-header">
    <div class="input-group w-full sm:w-64">
      <i data-icon="search"></i>
      <input class="input input-sm" type="search" placeholder="Клиент или позиция" aria-label="Поиск заказов" data-rose-table-search />
    </div>
  </div>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">Заказы</caption>
      <thead>
        <tr>
          <th><button type="button" class="th-sort">Клиент<i data-icon="arrow-up-down"></i></button></th>
          <th class="cell-num" data-rose-sort="amount"><button type="button" class="th-sort">Сумма<i data-icon="arrow-up-down"></i></button></th>
          <th data-rose-sort="date"><button type="button" class="th-sort">Дата<i data-icon="arrow-up-down"></i></button></th>
        </tr>
      </thead>
      <tbody>
        <tr data-amount="30800" data-date="2026-12-15">
          <td class="cell-title">Мария Соколова</td>
          <td class="cell-num">30 800 ₽</td>
          <td class="cell-muted">15 дек 2026</td>
        </tr>
        <tr data-amount="118000" data-date="2026-12-15">
          <td class="cell-title">ООО «Вектор»</td>
          <td class="cell-num">118 000 ₽</td>
          <td class="cell-muted">15 дек 2026</td>
        </tr>
        <tr data-amount="44400" data-date="2026-12-14">
          <td class="cell-title">Дмитрий Орлов</td>
          <td class="cell-num">44 400 ₽</td>
          <td class="cell-muted">14 дек 2026</td>
        </tr>
        <tr data-amount="64500" data-date="2026-12-13" hidden>
          <td class="cell-title">ИП Громов К.</td>
          <td class="cell-num">64 500 ₽</td>
          <td class="cell-muted">13 дек 2026</td>
        </tr>
        <tr data-rose-table-empty hidden>
          <td colspan="3">
            <div class="empty" role="status">
              <p class="empty-title">Ничего не найдено</p>
              <p class="empty-text">Измените запрос.</p>
              <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить поиск</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div class="card-footer justify-between">
    <p class="text-fg-muted" data-rose-table-range>Показано 1–3 из 4</p>
    <nav class="pagination" aria-label="Страницы" data-rose-table-pagination></nav>
  </div>
</div>
```

Здесь `data-rose-sort="amount"` говорит: значение для сортировки возьми из `data-sort-amount` или `data-amount` строки
(число `30800`, а не текст «30 800 ₽»). У столбца «Клиент» атрибута нет — сортируется текст ячейки.

## Полный пример {#full}

Одна таблица со всем сразу: вкладки статуса со счётчиками, поиск, выпадающая панель фильтров (диапазоны чисел и дат,
флажки с «ИЛИ»), плашки выбранных фильтров, панель сортировки с несколькими уровнями, меню колонок
(столбец «Канал» скрыт по умолчанию), выбор строк с панелью массовых действий, заглушка «Ничего не найдено» и страницы.
Попробуйте: в «Фильтрах» введите сумму от 40 000, откройте «Сортировку» и добавьте второй уровень, кликните по заголовку
с зажатым Shift, скройте столбец в «Колонках» (выбор запоминается в браузере).

```html preview
<section class="card" id="tables-full" aria-labelledby="tables-full-title" data-rose-table data-rose-table-page-size="3">
  <div class="card-header">
    <div class="min-w-0 flex-1 basis-80">
      <h3 class="card-title" id="tables-full-title">Заказы</h3>
    </div>
    <div class="card-actions flex-wrap">
      <div class="dropdown" data-rose-dropdown data-rose-table-filters>
        <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger aria-haspopup="dialog"><i data-icon="list-filter"></i>Фильтры<span class="badge badge-solid tone-neutral filter-badge" data-rose-table-filter-count hidden>0</span></button>
        <div class="dropdown-menu filter-panel" role="dialog" aria-label="Фильтры заказов" data-align="end" data-rose-keep-open>
          <div class="filter-group" role="group" aria-labelledby="tables-full-f-amount">
            <p class="dropdown-label" id="tables-full-f-amount">Сумма, ₽</p>
            <div class="filter-range px-2.5 pb-1" data-rose-filter-label="Сумма" data-rose-filter-unit="₽">
              <input class="input input-sm" type="number" min="0" step="1000" inputmode="numeric" placeholder="от" aria-label="Сумма от" data-rose-filter-min="amount" />
              <span class="filter-range-dash" aria-hidden="true">—</span>
              <input class="input input-sm" type="number" min="0" step="1000" inputmode="numeric" placeholder="до" aria-label="Сумма до" data-rose-filter-max="amount" />
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <div class="filter-group" role="group" aria-labelledby="tables-full-f-date">
            <p class="dropdown-label" id="tables-full-f-date">Дата заказа</p>
            <div class="filter-range px-2.5 pb-1" data-rose-filter-label="Дата">
              <input class="input input-sm" type="date" aria-label="Дата заказа с" data-rose-filter-min="date" />
              <span class="filter-range-dash" aria-hidden="true">—</span>
              <input class="input input-sm" type="date" aria-label="Дата заказа по" data-rose-filter-max="date" />
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <div class="filter-group" role="group" aria-labelledby="tables-full-f-channel">
            <p class="dropdown-label" id="tables-full-f-channel">Канал</p>
            <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-filter="channel:site" /><span>Сайт</span><span class="filter-option-count" data-rose-table-count="channel:site">3</span></label>
            <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-filter="channel:partner" /><span>Партнёр</span><span class="filter-option-count" data-rose-table-count="channel:partner">1</span></label>
            <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-filter="channel:phone" /><span>Звонок</span><span class="filter-option-count" data-rose-table-count="channel:phone">1</span></label>
          </div>
          <div class="filter-panel-footer">
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-table-filters-clear disabled>Сбросить</button>
          </div>
        </div>
      </div>
      <div class="dropdown" data-rose-dropdown data-rose-table-sort-panel>
        <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger aria-haspopup="dialog"><i data-icon="arrow-up-down"></i>Сортировка<span class="badge badge-solid tone-neutral filter-badge" data-rose-table-sort-count hidden>0</span></button>
        <div class="dropdown-menu filter-panel sort-panel" role="dialog" aria-label="Сортировка таблицы" data-align="end" data-rose-keep-open>
          <div class="sort-levels" data-rose-sort-levels></div>
          <div class="filter-panel-footer">
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-sort-add disabled><i data-icon="plus"></i>Добавить уровень</button>
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-sort-reset disabled>Сбросить</button>
          </div>
        </div>
      </div>
      <div class="dropdown" data-rose-dropdown data-rose-columns="#tables-full-table" data-rose-columns-persist="docs-tables-full">
        <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger aria-haspopup="dialog"><i data-icon="columns"></i>Колонки<span class="badge badge-solid tone-neutral filter-badge" data-rose-columns-count>1</span></button>
        <div class="dropdown-menu filter-panel" role="dialog" aria-label="Колонки таблицы" data-align="end" data-rose-keep-open>
          <p class="dropdown-label">Показывать столбцы</p>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="id" checked disabled /><span>№</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="client" checked disabled /><span>Клиент</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="status" checked /><span>Статус</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="channel" /><span>Канал</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="date" checked /><span>Дата</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="amount" checked /><span>Сумма</span></label>
          <div class="filter-panel-footer">
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-columns-all>Показать все</button>
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-columns-reset disabled>По умолчанию</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="card-header">
    <div class="tabs" data-rose-tabs>
      <div class="tab-list tab-list-pills" role="tablist" aria-label="Статус заказа" data-rose-filter-label="Статус">
        <button type="button" class="tab" role="tab" aria-selected="true" data-rose-filter="status:all">Все <span class="badge" data-rose-table-count="status:all">5</span></button>
        <button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" data-rose-filter="status:paid">Оплачены <span class="badge" data-rose-table-count="status:paid">2</span></button>
        <button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" data-rose-filter="status:pending">Ожидают <span class="badge" data-rose-table-count="status:pending">2</span></button>
        <button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" data-rose-filter="status:overdue">Просрочены <span class="badge" data-rose-table-count="status:overdue">1</span></button>
      </div>
    </div>
    <div class="card-actions">
      <div class="input-group w-full sm:w-64">
        <i data-icon="search"></i>
        <input class="input input-sm" type="search" placeholder="Клиент, позиция или №" aria-label="Поиск заказов" data-rose-table-search />
      </div>
    </div>
  </div>
  <div class="filter-tokens" data-rose-table-active hidden></div>
  <div class="table-bulk" data-rose-table-bulk hidden>
    <p class="table-bulk-count">Выбрано: <b data-rose-table-selected aria-live="polite">0</b></p>
    <div class="table-bulk-actions">
      <button type="button" class="btn btn-outline btn-sm tone-neutral"><i data-icon="download"></i>Экспорт</button>
      <button type="button" class="btn btn-outline btn-sm tone-neutral"><i data-icon="send"></i>Напомнить</button>
    </div>
    <button type="button" class="btn btn-ghost btn-sm tone-neutral table-bulk-clear" data-rose-table-clear>Снять выделение</button>
  </div>
  <div class="table-wrap">
    <table class="table" id="tables-full-table">
      <caption class="sr-only">Заказы</caption>
      <thead>
        <tr>
          <th class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать все заказы на странице" /></th>
          <th data-col="id" data-col-required><button type="button" class="th-sort">№<i data-icon="arrow-up-down"></i></button></th>
          <th data-col="client" data-col-required><button type="button" class="th-sort">Клиент<i data-icon="arrow-up-down"></i></button></th>
          <th data-col="status"><button type="button" class="th-sort">Статус<i data-icon="arrow-up-down"></i></button></th>
          <th data-col="channel" data-col-hidden data-col-off><button type="button" class="th-sort">Канал<i data-icon="arrow-up-down"></i></button></th>
          <th data-col="date" data-rose-sort="date"><button type="button" class="th-sort">Дата<i data-icon="arrow-up-down"></i></button></th>
          <th data-col="amount" class="cell-num" data-rose-sort="amount"><button type="button" class="th-sort">Сумма<i data-icon="arrow-up-down"></i></button></th>
        </tr>
      </thead>
      <tbody>
        <tr data-status="paid" data-channel="site" data-date="2026-12-15" data-amount="30800">
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3030" /></td>
          <td class="cell-muted">#3030</td>
          <td><p class="cell-title">Мария Соколова</p><p class="cell-sub">Подписка «Команда»</p></td>
          <td><span class="badge badge-dot tone-success">Оплачен</span></td>
          <td class="cell-muted" data-col-off>Сайт</td>
          <td class="cell-muted"><time datetime="2026-12-15">15 дек 2026</time></td>
          <td class="cell-num font-medium">30 800 ₽</td>
        </tr>
        <tr data-status="pending" data-channel="partner" data-date="2026-12-15" data-amount="118000">
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3029" /></td>
          <td class="cell-muted">#3029</td>
          <td><p class="cell-title">ООО «Вектор»</p><p class="cell-sub">Подписка «Бизнес»</p></td>
          <td><span class="badge badge-dot tone-warning">Ожидает</span></td>
          <td class="cell-muted" data-col-off>Партнёр</td>
          <td class="cell-muted"><time datetime="2026-12-15">15 дек 2026</time></td>
          <td class="cell-num font-medium">118 000 ₽</td>
        </tr>
        <tr data-status="paid" data-channel="site" data-date="2026-12-14" data-amount="44400">
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3028" /></td>
          <td class="cell-muted">#3028</td>
          <td><p class="cell-title">Дмитрий Орлов</p><p class="cell-sub">Лицензии ×3</p></td>
          <td><span class="badge badge-dot tone-success">Оплачен</span></td>
          <td class="cell-muted" data-col-off>Сайт</td>
          <td class="cell-muted"><time datetime="2026-12-14">14 дек 2026</time></td>
          <td class="cell-num font-medium">44 400 ₽</td>
        </tr>
        <tr data-status="overdue" data-channel="phone" data-date="2026-12-13" data-amount="64500" hidden>
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3027" /></td>
          <td class="cell-muted">#3027</td>
          <td><p class="cell-title">ИП Громов К.</p><p class="cell-sub">Интеграция с 1С</p></td>
          <td><span class="badge badge-dot tone-danger">Просрочен</span></td>
          <td class="cell-muted" data-col-off>Звонок</td>
          <td class="cell-muted"><time datetime="2026-12-13">13 дек 2026</time></td>
          <td class="cell-num font-medium">64 500 ₽</td>
        </tr>
        <tr data-status="pending" data-channel="site" data-date="2026-12-12" data-amount="990" hidden>
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3026" /></td>
          <td class="cell-muted">#3026</td>
          <td><p class="cell-title">Елена Белова</p><p class="cell-sub">Подписка «Старт»</p></td>
          <td><span class="badge badge-dot tone-warning">Ожидает</span></td>
          <td class="cell-muted" data-col-off>Сайт</td>
          <td class="cell-muted"><time datetime="2026-12-12">12 дек 2026</time></td>
          <td class="cell-num font-medium">990 ₽</td>
        </tr>
        <tr data-rose-table-empty hidden>
          <td colspan="7">
            <div class="empty" role="status">
              <i data-icon="search"></i>
              <p class="empty-title">Ничего не найдено</p>
              <p class="empty-text">Измените запрос или сбросьте фильтры.</p>
              <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить фильтры</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div class="card-footer justify-between">
    <p class="text-fg-muted" data-rose-table-range aria-live="polite">Показано 1–3 из 5</p>
    <nav class="pagination" aria-label="Страницы" data-rose-table-pagination></nav>
  </div>
</section>
```

Как этот пример устроен:

| Блок | Разметка | Что делает |
| --- | --- | --- |
| Корень | `data-rose-table`, `data-rose-table-page-size="3"` | всё, что внутри, управляется одним состоянием; по 3 строки на странице |
| Вкладки статуса | `.tabs[data-rose-tabs]` с `role="tab"` и `data-rose-filter="status:…"` | фильтр по полю `status`; «Все» (`status:all`) сбрасывает |
| Числа во вкладках | `data-rose-table-count="status:paid"` | модуль сам считает строки с таким значением |
| Поиск | `input[data-rose-table-search]` | слова в любом порядке по тексту строки |
| Панель фильтров | `.dropdown[data-rose-table-filters]`, `.dropdown-menu.filter-panel[role="dialog"][data-rose-keep-open]` | диапазоны, флажки; бейдж `data-rose-table-filter-count` и кнопка «Сбросить» |
| Плашки | `.filter-tokens[data-rose-table-active]` | модуль рисует «Сумма: от 40 000 ₽ ×» и «Сбросить всё» |
| Панель сортировки | `.dropdown[data-rose-table-sort-panel]` с `[data-rose-sort-levels]` | уровни «Сортировать по … / Затем по …» |
| Колонки | `.dropdown[data-rose-columns="#tables-full-table"]` | флажки `data-rose-column`, запоминание в `localStorage` |
| Шапка | `th[data-col]`, `.th-sort`, `data-rose-sort` | ключ столбца, кнопка сортировки, источник значения |
| Строки | `data-status`, `data-channel`, `data-date`, `data-amount` | данные для фильтров, диапазонов и сортировки |
| Выбор | `.cell-check`, `.table-bulk[data-rose-table-bulk]` | флажки, «выбрать все на странице», панель массовых действий |
| Пустая выдача | `tr[data-rose-table-empty]` | показывается, когда ни одна строка не подошла |
| Низ | `[data-rose-table-range]`, `nav[data-rose-table-pagination]` | «Показано 1–3 из 5» и номера страниц |

## Поиск {#search}

`<input type="search" data-rose-table-search>` где угодно внутри корня. Строка подходит, если в её тексте есть
все набранные слова — в любом порядке, без учёта регистра и «ё/е».

- Текст строки — текст всех ячеек, кроме меню действий (`.dropdown-menu`), элементов с `hidden`, `.sr-only`, значков и скриптов.
  Столбцы, скрытые модулем колонок (`data-col-off`), в поиске остаются.
- `data-search="любой текст"` на строке заменяет текст ячеек (например, синонимы или артикул, которого нет в таблице).
- Полей поиска может быть несколько — они показывают один и тот же запрос.
- Запрос появляется плашкой «Поиск: “анна”» (подпись меняется или убирается через `data-rose-filter-label`, см. [Подписи и единицы](#filters-labels)).
- Изменили текст ячейки из кода — вызовите `refreshTable(корень)`: модуль кэширует текст строк.

## Выбор строк и массовые действия {#selection}

Флажок в ячейке `.cell-check` каждой строки включает выбор; флажок в `thead .cell-check` — «выбрать все на странице».

```html preview
<div class="card" data-rose-table>
  <div class="table-bulk" data-rose-table-bulk hidden>
    <p class="table-bulk-count">Выбрано: <b data-rose-table-selected aria-live="polite">0</b></p>
    <div class="table-bulk-actions">
      <button type="button" class="btn btn-outline btn-sm tone-neutral"><i data-icon="download"></i>Экспорт</button>
      <button type="button" class="btn btn-outline btn-sm tone-danger"><i data-icon="trash"></i>Удалить</button>
    </div>
    <button type="button" class="btn btn-ghost btn-sm tone-neutral table-bulk-clear" data-rose-table-clear>Снять выделение</button>
  </div>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">Заказы</caption>
      <thead>
        <tr>
          <th class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать все заказы" /></th>
          <th>Клиент</th>
          <th class="cell-num">Сумма</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3030" /></td>
          <td class="cell-title">Мария Соколова</td>
          <td class="cell-num">30 800 ₽</td>
        </tr>
        <tr>
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3029" /></td>
          <td class="cell-title">ООО «Вектор»</td>
          <td class="cell-num">118 000 ₽</td>
        </tr>
        <tr>
          <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать заказ #3028" /></td>
          <td class="cell-title">Дмитрий Орлов</td>
          <td class="cell-num">44 400 ₽</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

| Атрибут или класс | Где | Что делает |
| --- | --- | --- |
| `cell-check` | `td` строки и `th` шапки | ячейка с флажком; внутри `input[type="checkbox"]` |
| `data-rose-table-bulk` | панель (`.table-bulk`), по умолчанию `hidden` | показывается, пока выбрана хотя бы одна строка |
| `data-rose-table-selected` | число внутри панели | сколько строк выбрано (по всем страницам) |
| `data-rose-table-clear` | кнопка | снимает выбор |
| `tr[aria-selected="true"]` | строка | ставит модуль у отмеченных строк |

Правила: флажок в шапке отмечает строки текущей страницы с учётом фильтров и становится неопределённым
(`indeterminate`), когда отмечена часть. Строка, ушедшая из выдачи (фильтр, поиск), теряет выбор. Какие строки выбраны —
в событии `rose:table:change` (`selectedRows`), кнопки панели вы делаете сами.

## Фильтры {#filters}

### Формат и виды элементов {#filters-format}

Фильтр — любой элемент с `data-rose-filter="поле:значение"` внутри корня. Строка проходит, если её `data-<поле>`
содержит это значение (в нём может быть несколько слов через пробел: `data-status="expired ended"`).
Значение `all` или пустое (`status:all`, `status:`) сбрасывает поле.

| Элемент | Разметка | Выбирает |
| --- | --- | --- |
| Вкладка | `button[role="tab"][data-rose-filter="status:paid"]` в `.tabs[data-rose-tabs]` | одно значение; повторным кликом не снимается, поэтому нужна вкладка «Все» |
| Таблетка | `button.filter-chip[aria-pressed][data-rose-filter="flag:big"]` в `.filter-chips[data-rose-toggle]` | одно значение поля |
| Ссылка меню | `a.nav-link[aria-current][data-rose-filter="group:admin"]` | одно значение; у поля без «Все» повторный клик снимает фильтр; Ctrl, ⌘, Shift и Alt + клик открывают ссылку как обычно |
| Список | `select[data-rose-filter="channel"]` с `option value="all"` | одно значение; поле — без двоеточия, значение — из `option` |
| Радио | `input[type="radio"][data-rose-filter="mode:office"]` | одно значение |
| Флажок | `input[type="checkbox"][data-rose-filter="channel:site"]` | несколько значений поля, «ИЛИ» |

Разные поля складываются по «И». Внутри поля «ИЛИ» только у флажков. Все элементы одного поля синхронизированы:
флажок «Админ» и пункт меню «Админы» — одно состояние. Когда выбрано несколько значений, вкладки и ссылки поля
ничего не показывают выбранным.

```html preview
<div class="card" data-rose-table>
  <div class="card-header">
    <div class="tabs" data-rose-tabs>
      <div class="tab-list tab-list-pills" role="tablist" aria-label="Статус заказа" data-rose-filter-label="Статус">
        <button type="button" class="tab" role="tab" aria-selected="true" data-rose-filter="status:all">Все <span class="badge" data-rose-table-count="status:all">4</span></button>
        <button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" data-rose-filter="status:paid">Оплачены <span class="badge" data-rose-table-count="status:paid">2</span></button>
        <button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" data-rose-filter="status:pending">Ожидают <span class="badge" data-rose-table-count="status:pending">1</span></button>
        <button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" data-rose-filter="status:overdue">Просрочены <span class="badge" data-rose-table-count="status:overdue">1</span></button>
      </div>
    </div>
    <div class="card-actions flex-wrap">
      <select class="select input-sm w-full sm:w-36" aria-label="Канал" data-rose-filter="channel" data-rose-filter-label="Канал">
        <option value="all">Любой канал</option>
        <option value="site">Сайт</option>
        <option value="partner">Партнёр</option>
        <option value="phone">Звонок</option>
      </select>
    </div>
  </div>
  <div class="card-header">
    <div class="filter-chips" role="group" aria-label="Быстрые фильтры" data-rose-filter-label="" data-rose-toggle>
      <button type="button" class="filter-chip" aria-pressed="true" data-rose-filter="flag:all">Все</button>
      <button type="button" class="filter-chip" aria-pressed="false" data-rose-filter="flag:today">Сегодня <span class="filter-chip-count" data-rose-table-count="flag:today">2</span></button>
      <button type="button" class="filter-chip" aria-pressed="false" data-rose-filter="flag:big">Крупные <span class="filter-chip-count" data-rose-table-count="flag:big">1</span></button>
    </div>
    <p class="text-fg-muted">Найдено: <span data-rose-table-count="all" data-rose-table-count-forms="{n} заказ|{n} заказа|{n} заказов">4 заказа</span></p>
  </div>
  <div class="filter-tokens" data-rose-table-active hidden></div>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">Заказы</caption>
      <thead>
        <tr><th>Клиент</th><th>Статус</th><th>Канал</th><th class="cell-num">Сумма</th></tr>
      </thead>
      <tbody>
        <tr data-status="paid" data-channel="site" data-flag="today">
          <td class="cell-title">Мария Соколова</td>
          <td><span class="badge badge-dot tone-success">Оплачен</span></td>
          <td class="cell-muted">Сайт</td>
          <td class="cell-num">30 800 ₽</td>
        </tr>
        <tr data-status="pending" data-channel="partner" data-flag="today big">
          <td class="cell-title">ООО «Вектор»</td>
          <td><span class="badge badge-dot tone-warning">Ожидает</span></td>
          <td class="cell-muted">Партнёр</td>
          <td class="cell-num">118 000 ₽</td>
        </tr>
        <tr data-status="paid" data-channel="site">
          <td class="cell-title">Дмитрий Орлов</td>
          <td><span class="badge badge-dot tone-success">Оплачен</span></td>
          <td class="cell-muted">Сайт</td>
          <td class="cell-num">44 400 ₽</td>
        </tr>
        <tr data-status="overdue" data-channel="phone">
          <td class="cell-title">ИП Громов К.</td>
          <td><span class="badge badge-dot tone-danger">Просрочен</span></td>
          <td class="cell-muted">Звонок</td>
          <td class="cell-num">64 500 ₽</td>
        </tr>
        <tr data-rose-table-empty hidden>
          <td colspan="4">
            <div class="empty" role="status">
              <p class="empty-title">Ничего не найдено</p>
              <p class="empty-text">Сбросьте фильтры.</p>
              <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить фильтры</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

### Флажки с «ИЛИ» {#filters-multi}

Несколько флажков одного поля набирают несколько значений: отмечены «Сайт» и «Звонок» — строка проходит, если её канал
либо сайт, либо звонок. Флажки обычно лежат в [панели фильтров](#panels) (пример выше в «Полном примере»):

```html
<div class="filter-group" role="group" aria-labelledby="f-channel">
  <p class="dropdown-label" id="f-channel">Канал</p>
  <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-filter="channel:site" /><span>Сайт</span></label>
  <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-filter="channel:phone" /><span>Звонок</span></label>
</div>
```

### Диапазоны и текст {#filters-range}

Три вида условий поверх обычных фильтров; все складываются по «И».

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-filter-min="поле"` | `input` с `type="number"` или `type="date"` | нижняя граница; пустое поле — границы нет |
| `data-rose-filter-max="поле"` | `input`, парный к `-min` | верхняя граница |
| `data-rose-filter-text="поле"` | `input type="text"` | в `data-<поле>` строки или в ячейке столбца должны найтись все набранные слова (без учёта регистра и «ё») |
| `data-rose-filter-unit="₽"` | любой предок полей диапазона | единица для плашки: «от 1 000 до 50 000 ₽» |

Откуда берётся значение строки для диапазона: для чисел — `data-sort-<поле>`, затем `data-<поле>`; для дат — наоборот
(`data-<поле>`, затем `data-sort-<поле>`); если атрибутов нет — ячейка столбца, у которого в `<th>` стоит
`data-rose-sort="поле"` или `data-col="поле"` (её `data-sort`, `<time datetime>` или текст). Строка без значения под
границы не подходит. Даты принимаются в виде `2026-12-15`, «15 дек 2026» и `15.12.2026`; часовой пояс не участвует.

Полоса `.filter-bar` — поля в ряд над таблицей. Подпись поля — `.filter-field-label`, диапазон — `.filter-range`
с тире `.filter-range-dash`.

```html preview
<div class="card" data-rose-table>
  <div class="filter-bar" role="group" aria-label="Фильтры заказов">
    <div class="filter-field filter-field-grow">
      <label class="filter-field-label" for="tables-bar-q">Поиск</label>
      <div class="input-group">
        <i data-icon="search"></i>
        <input class="input input-sm" id="tables-bar-q" type="search" placeholder="Клиент или позиция" data-rose-table-search />
      </div>
    </div>
    <div class="filter-field">
      <label class="filter-field-label" for="tables-bar-status">Статус</label>
      <select class="select input-sm w-full sm:w-36" id="tables-bar-status" data-rose-filter="status" data-rose-filter-label="Статус">
        <option value="all">Любой</option>
        <option value="paid">Оплачен</option>
        <option value="pending">Ожидает</option>
        <option value="overdue">Просрочен</option>
      </select>
    </div>
    <div class="filter-field">
      <span class="filter-field-label" id="tables-bar-sum">Сумма, ₽</span>
      <div class="filter-range" role="group" aria-labelledby="tables-bar-sum" data-rose-filter-label="Сумма" data-rose-filter-unit="₽">
        <input class="input input-sm" type="number" min="0" step="1000" inputmode="numeric" placeholder="от" aria-label="Сумма от" data-rose-filter-min="amount" />
        <span class="filter-range-dash" aria-hidden="true">—</span>
        <input class="input input-sm" type="number" min="0" step="1000" inputmode="numeric" placeholder="до" aria-label="Сумма до" data-rose-filter-max="amount" />
      </div>
    </div>
    <div class="filter-field">
      <span class="filter-field-label" id="tables-bar-date">Дата заказа</span>
      <div class="filter-range" role="group" aria-labelledby="tables-bar-date" data-rose-filter-label="Дата">
        <input class="input input-sm" type="date" aria-label="Дата заказа с" data-rose-filter-min="date" />
        <span class="filter-range-dash" aria-hidden="true">—</span>
        <input class="input input-sm" type="date" aria-label="Дата заказа по" data-rose-filter-max="date" />
      </div>
    </div>
    <div class="filter-field">
      <label class="filter-field-label" for="tables-bar-item">Позиция содержит</label>
      <input class="input input-sm" id="tables-bar-item" type="text" placeholder="Например, 1С" data-rose-filter-text="item" data-rose-filter-label="Позиция" />
    </div>
  </div>
  <div class="filter-tokens" data-rose-table-active hidden></div>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">Заказы</caption>
      <thead>
        <tr><th>Клиент</th><th>Позиция</th><th>Статус</th><th>Дата</th><th class="cell-num">Сумма</th></tr>
      </thead>
      <tbody>
        <tr data-status="paid" data-date="2026-12-15" data-amount="30800" data-item="Подписка «Команда»">
          <td class="cell-title">Мария Соколова</td>
          <td>Подписка «Команда»</td>
          <td><span class="badge badge-dot tone-success">Оплачен</span></td>
          <td class="cell-muted">15 дек 2026</td>
          <td class="cell-num">30 800 ₽</td>
        </tr>
        <tr data-status="pending" data-date="2026-12-15" data-amount="118000" data-item="Подписка «Бизнес»">
          <td class="cell-title">ООО «Вектор»</td>
          <td>Подписка «Бизнес»</td>
          <td><span class="badge badge-dot tone-warning">Ожидает</span></td>
          <td class="cell-muted">15 дек 2026</td>
          <td class="cell-num">118 000 ₽</td>
        </tr>
        <tr data-status="paid" data-date="2026-12-14" data-amount="44400" data-item="Лицензии ×3">
          <td class="cell-title">Дмитрий Орлов</td>
          <td>Лицензии ×3</td>
          <td><span class="badge badge-dot tone-success">Оплачен</span></td>
          <td class="cell-muted">14 дек 2026</td>
          <td class="cell-num">44 400 ₽</td>
        </tr>
        <tr data-status="overdue" data-date="2026-12-13" data-amount="64500" data-item="Интеграция с 1С">
          <td class="cell-title">ИП Громов К.</td>
          <td>Интеграция с 1С</td>
          <td><span class="badge badge-dot tone-danger">Просрочен</span></td>
          <td class="cell-muted">13 дек 2026</td>
          <td class="cell-num">64 500 ₽</td>
        </tr>
        <tr data-rose-table-empty hidden>
          <td colspan="5">
            <div class="empty" role="status">
              <p class="empty-title">Ничего не найдено</p>
              <p class="empty-text">Измените условия или сбросьте их.</p>
              <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить фильтры</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

### Подписи и единицы {#filters-labels}

Подпись нужна плашкам выбранных фильтров («**Статус:** Оплачены»). Модуль ищет её так, по порядку:

1. `data-rose-filter-label` на самом элементе или на ближайшем предке (группа, `tab-list`, `.filter-range`). Пустое значение
   (`data-rose-filter-label=""`) — плашка без подписи, только значение.
2. Подпись группы вокруг элемента (`[role="group"]`, `fieldset`, `.filter-group`): `aria-labelledby`, `aria-label`,
   `legend`, `.dropdown-label` или `.filter-group-title`.
3. `aria-label` самого поля (`input`, `select`).

Значение плашки — текст вкладки, пункта, подписи флажка или выбранного `option`; счётчики (`.badge`, `.filter-option-count`,
`.filter-chip-count`, `.nav-meta`, `[data-rose-table-count]`) в текст не попадают. Диапазон без подписи называется по имени поля.

## Панели фильтров {#panels}

Куда положить фильтры — решает компоновка страницы. Атрибуты одни и те же во всех вариантах.

| Вариант | Классы | Когда брать |
| --- | --- | --- |
| Полоса | `.filter-bar` > `.filter-field`, `.filter-range` | мало полей, они должны быть на виду (пример выше) |
| Выпадающая панель | `.dropdown[data-rose-table-filters]` > `.dropdown-menu.filter-panel[role="dialog"]` | много условий, экран нужен таблице (рабочие страницы плейграунда) |
| Боковая панель | `.filter-layout` > `dialog.filter-sidebar[data-rose-table-filters]` | много условий и широкий экран: колонка слева от таблицы, на узком — шторка |

### Выпадающая панель {#panels-dropdown}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-table-filters` | `.dropdown` вокруг кнопки и панели | объявляет панель: её поля считаются «полями панели» |
| `role="dialog"` | `.dropdown-menu` | панель с полями, а не меню: Tab ходит по полям |
| `data-rose-keep-open` | `.dropdown-menu` | клик по пунктам не закрывает панель; без него первый же флажок её закроет |
| `aria-haspopup="dialog"` | кнопка-триггер | сообщает скринридеру тип окна |
| `data-rose-table-filter-count` | бейдж на кнопке или внутри панели | число выбранных значений, диапазонов и текстовых условий в полях панели; скрыт, пока их нет |
| `data-rose-table-filters-clear` | кнопка в панели | сбрасывает только поля этой панели (поиск и остальные фильтры остаются); отключена, пока сбрасывать нечего |
| `.filter-group` | группа внутри панели | блок полей с подписью `.dropdown-label` |
| `.filter-option-count` | в строке `label.dropdown-item` | число справа от названия значения; вместе с `data-rose-table-count` живое |
| `.filter-panel-footer` | низ панели | «Сбросить» остаётся на виду при прокрутке |

Панель с полем `type="date"` сама становится шире — два поля «дд.мм.гггг» помещаются в ряд.

```html
<div class="dropdown" data-rose-dropdown data-rose-table-filters>
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger aria-haspopup="dialog">
    <i data-icon="list-filter"></i>Фильтры
    <span class="badge badge-solid tone-neutral filter-badge" data-rose-table-filter-count hidden>0</span>
  </button>
  <div class="dropdown-menu filter-panel" role="dialog" aria-label="Фильтры" data-align="end" data-rose-keep-open>
    <div class="filter-group" role="group" aria-labelledby="f-role">
      <p class="dropdown-label" id="f-role">Роль</p>
      <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-filter="role:admin" /><span>Администратор</span></label>
    </div>
    <div class="filter-panel-footer">
      <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-table-filters-clear disabled>Сбросить</button>
    </div>
  </div>
</div>
```

### Боковая панель {#panels-sidebar}

`dialog.filter-sidebar` — на экране от `xl` (80rem) обычная колонка слева от таблицы, уже — шторка слева. Шторку открывает
обычная кнопка `data-rose-modal-open="id"` (закрывают `data-rose-modal-close`, Esc и клик по затемнению); когда окно
стало шире `xl`, модуль закрывает открытую шторку. Кнопка стоит вне панели, поэтому её счётчик и «Сбросить» привязываются
по id: `data-rose-table-filter-count="#id"`, `data-rose-table-filters-clear="#id"`. Корень `data-rose-table` — общий предок
панели и таблицы (здесь `.filter-layout`). Для просмотра в узком окне сузьте окно браузера меньше 1280px.

```html preview
<div class="filter-layout" data-rose-table>
  <dialog class="filter-sidebar" id="tables-side-filters" aria-label="Фильтры заказов" data-rose-table-filters>
    <div class="filter-sidebar-head">
      <h3 class="filter-sidebar-title">Фильтры<span class="badge badge-solid tone-neutral filter-badge ml-2 align-middle" data-rose-table-filter-count hidden>0</span></h3>
      <button type="button" class="modal-close filter-sidebar-close" data-rose-modal-close aria-label="Закрыть фильтры"><i data-icon="x"></i></button>
    </div>
    <div class="filter-sidebar-body">
      <div class="filter-group" role="group" aria-labelledby="tables-side-status">
        <p class="filter-group-title" id="tables-side-status">Статус</p>
        <label class="filter-option"><input type="checkbox" class="checkbox" data-rose-filter="status:paid" /><span>Оплачены</span><span class="filter-option-count" data-rose-table-count="status:paid">2</span></label>
        <label class="filter-option"><input type="checkbox" class="checkbox" data-rose-filter="status:pending" /><span>Ожидают</span><span class="filter-option-count" data-rose-table-count="status:pending">1</span></label>
        <label class="filter-option"><input type="checkbox" class="checkbox" data-rose-filter="status:overdue" /><span>Просрочены</span><span class="filter-option-count" data-rose-table-count="status:overdue">1</span></label>
      </div>
      <div class="filter-group" role="group" aria-labelledby="tables-side-channel">
        <p class="filter-group-title" id="tables-side-channel">Канал</p>
        <label class="filter-option"><input type="radio" name="tables-side-channel" class="radio" data-rose-filter="channel:all" checked /><span>Любой</span></label>
        <label class="filter-option"><input type="radio" name="tables-side-channel" class="radio" data-rose-filter="channel:site" /><span>Сайт</span><span class="filter-option-count" data-rose-table-count="channel:site">2</span></label>
        <label class="filter-option"><input type="radio" name="tables-side-channel" class="radio" data-rose-filter="channel:other" /><span>Партнёр и звонки</span><span class="filter-option-count" data-rose-table-count="channel:other">2</span></label>
      </div>
      <div class="filter-group" role="group" aria-labelledby="tables-side-sum">
        <p class="filter-group-title" id="tables-side-sum">Сумма, ₽</p>
        <div class="filter-range px-2.5 pb-1" data-rose-filter-label="Сумма" data-rose-filter-unit="₽">
          <input class="input input-sm" type="number" min="0" step="1000" inputmode="numeric" placeholder="от" aria-label="Сумма от" data-rose-filter-min="amount" />
          <span class="filter-range-dash" aria-hidden="true">—</span>
          <input class="input input-sm" type="number" min="0" step="1000" inputmode="numeric" placeholder="до" aria-label="Сумма до" data-rose-filter-max="amount" />
        </div>
      </div>
    </div>
    <div class="filter-sidebar-foot">
      <button type="button" class="btn btn-sm filter-sidebar-apply" data-rose-modal-close>Показать</button>
      <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-table-filters-clear disabled>Сбросить</button>
    </div>
  </dialog>
  <div class="grid min-w-0 gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="btn btn-outline btn-sm tone-neutral filter-sidebar-open" data-rose-modal-open="tables-side-filters"><i data-icon="list-filter"></i>Фильтры<span class="badge badge-solid tone-neutral filter-badge" data-rose-table-filter-count="#tables-side-filters" hidden>0</span></button>
      <div class="input-group w-full sm:w-64">
        <i data-icon="search"></i>
        <input class="input input-sm" type="search" placeholder="Клиент" aria-label="Поиск заказов" data-rose-table-search />
      </div>
    </div>
    <div class="filter-tokens !p-0 !border-0" data-rose-table-active hidden></div>
    <div class="table-wrap">
      <table class="table table-bordered">
        <caption class="sr-only">Заказы</caption>
        <thead>
          <tr><th>Клиент</th><th>Статус</th><th class="cell-num">Сумма</th></tr>
        </thead>
        <tbody>
          <tr data-status="paid" data-channel="site" data-amount="30800">
            <td class="cell-title">Мария Соколова</td>
            <td>Оплачен</td>
            <td class="cell-num">30 800 ₽</td>
          </tr>
          <tr data-status="pending" data-channel="other" data-amount="118000">
            <td class="cell-title">ООО «Вектор»</td>
            <td>Ожидает</td>
            <td class="cell-num">118 000 ₽</td>
          </tr>
          <tr data-status="paid" data-channel="site" data-amount="44400">
            <td class="cell-title">Дмитрий Орлов</td>
            <td>Оплачен</td>
            <td class="cell-num">44 400 ₽</td>
          </tr>
          <tr data-status="overdue" data-channel="other" data-amount="64500">
            <td class="cell-title">ИП Громов К.</td>
            <td>Просрочен</td>
            <td class="cell-num">64 500 ₽</td>
          </tr>
          <tr data-rose-table-empty hidden>
            <td colspan="3">
              <div class="empty" role="status">
                <p class="empty-title">Ничего не найдено</p>
                <p class="empty-text">Измените фильтры или сбросьте их.</p>
                <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить фильтры</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `filter-layout` | сетка «колонка 15.5rem + таблица» от `xl`; на узком экране — одна колонка |
| `filter-sidebar` | сама панель (`<dialog>`): колонка от `xl`, шторка слева уже |
| `filter-sidebar-head`, `-title`, `-body`, `-foot` | шапка, заголовок, прокручиваемое тело, низ |
| `filter-sidebar-close`, `-apply`, `-open` | кнопки шторки; от `xl` они скрыты — закрывать нечего |
| `filter-group`, `filter-group-title` | группа значений с заголовком |
| `filter-option` | строка с флажком или радио; рядом можно `.filter-option-count` |

## Активные фильтры {#tokens}

Пустой элемент `[data-rose-table-active]` внутри корня — место для плашек. Модуль кладёт в него `.filter-token` на каждое
выбранное значение, диапазон, текстовое условие и поисковый запрос, плюс кнопку «Сбросить всё». Пока условий нет, блок
скрыт (`hidden`). Крестик снимает ровно одно условие и передаёт фокус соседней плашке; когда плашек не осталось, фокус
возвращается на поле, которое задавало фильтр, или на кнопку, открывающую его панель.

```html
<div class="filter-tokens" data-rose-table-active hidden></div>
```

Что рисует модуль (разметку писать не нужно, но стили — классы библиотеки):

```html
<div class="filter-tokens" role="group" aria-label="Активные фильтры">
  <span class="filter-token">
    <span class="filter-token-text"><span class="filter-token-label">Сумма:</span> от 1 000 до 50 000 ₽</span>
    <button type="button" class="filter-token-remove" data-rose-token-remove aria-label="Убрать фильтр: Сумма: от 1 000 до 50 000 ₽"><svg data-icon="x">…</svg></button>
  </span>
  <button type="button" class="btn btn-ghost btn-sm tone-neutral filter-tokens-clear" data-rose-table-reset>Сбросить всё</button>
</div>
```

Кнопка «Сбросить всё» (`data-rose-table-reset`) сбрасывает фильтры, диапазоны, текстовые условия и поиск; сортировка не меняется.
Такую же кнопку можно положить в заглушку «Ничего не найдено».

## Счётчики {#counts}

Элемент с `data-rose-table-count="поле:значение"` показывает, сколько строк имеют это значение. Считаются все строки:
фильтры и поиск в счёт не идут. `all` или пустое значение (`data-rose-table-count="all"`) — все строки.

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-table-count="status:paid"` | вкладка, пункт меню, `.filter-option-count`, подзаголовок | подставляет число строк, у которых `data-status` содержит `paid` |
| `data-rose-table-count="all"` | то же | число всех строк |
| `data-rose-table-count-forms` | тот же элемент | слово в нужной форме: три формы через вертикальную черту для 1, 2–4 и 5 и больше |

Формы пишутся так: `data-rose-table-count-forms="{n} заказ|{n} заказа|{n} заказов"` (пример — «Найдено» в блоке «Фильтры» выше);
без `{n}` число ставится перед словом. Пересчёт идёт при каждом обновлении таблицы, в том числе после `refreshTable()`:
«Все 24» и «Активные 16» остаются верными, когда строки добавляют, удаляют или меняют (меняют `data-<поле>` и зовут `refreshTable`).
Число в разметке пишите то же, что даст модуль, — тогда страница не «прыгает» при загрузке.

## Сортировка {#sorting}

### Заголовки {#sorting-headers}

Заголовок — `<th>` с кнопкой `<button type="button" class="th-sort">` (или сам `th.th-sort`: модуль добавит `tabindex="0"`,
Enter и Пробел). Клик переключает: по возрастанию, по убыванию, исходный порядок. Модуль ставит `aria-sort` на `<th>`
(у остальных снимает) и меняет стрелку в кнопке: «вверх-вниз» у несортированных, «вверх» у отсортированного (по убыванию
её переворачивает CSS). Иконку кладите `<i data-icon="arrow-up-down"></i>` — другие иконки модуль не трогает.

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-sort="поле"` | `th` | ключ столбца: значение берётся из `data-sort-<поле>` или `data-<поле>` строки |
| (нет `data-rose-sort`) | `th` | значение берётся из ячейки того же столбца: её `data-sort`, `<time datetime>` или текст |
| `data-sort="значение"` | `td` | значение сортировки для одной ячейки (если текст не годится) |
| `aria-sort="ascending"` или `"descending"` | `th` | сортировка «из разметки»: строки должны прийти уже в этом порядке |
| `data-sort-level`, `data-sort-dir` | `th` | то же для нескольких уровней; в остальном их ставит модуль |

### Как читаются значения {#sorting-values}

Значения разбирает модуль сам:

- **числа и суммы** — «24 900 ₽», «−15%», «#1048», «12,5 кг»; **время** «14:30» — как число;
- **даты** — «12 дек 2026», «12 дек» (текущий год), `12.12.2026`, ISO `2026-12-12` — как число;
- **остальное** — строки по правилам русского языка без учёта регистра и «ё/е», цифры внутри строк сравниваются как числа («Файл 2» раньше «Файл 10»);
- числа и даты идут перед текстом; пустое значение, «—» и «…» — всегда в конце, при любом направлении;
- равные значения остаются в исходном порядке (сортировка устойчивая);
- из текста ячейки исключены аватары (`.avatar`), `.sr-only`, меню, значки и номер уровня сортировки.

> **Совет.** Для чисел и дат кладите в строку отдельный атрибут с чистым значением: `data-amount="30800"`, `data-date="2026-12-15"` — и ставьте `data-rose-sort` на столбец. Это точнее и быстрее, чем разбор текста «30 800 ₽».

### Сортировка из списка {#sorting-select}

`<select data-rose-table-sort>` с `option value="поле:asc"` или `value="поле:desc"` сортирует по `data-sort-<поле>`
(или `data-<поле>`) строки; пустое значение — исходный порядок. Список и заголовки показывают одну и ту же сортировку.
Это основной способ для сетки карточек, где заголовков нет. У списка нет столбца, поэтому значение читается только
из атрибутов строки. Ряд «поиск + сортировка» над списком или сеткой собирается из `.toolbar`:

| Класс | Что делает |
| --- | --- |
| `toolbar` | ряд органов управления над списком, поля внутри — на белой подложке |
| `toolbar-group` | группа в ряду: фильтры слева, поиск и сортировка справа |
| `toolbar-search` | ширина поля поиска (на телефоне — вся строка, от `sm` — 15rem) |

```html preview
<div data-rose-table=".product-card" data-rose-table-page-size="6">
  <div class="toolbar mb-4">
    <div class="toolbar-group">
      <div class="input-group toolbar-search">
        <i data-icon="search"></i>
        <input class="input input-sm" type="search" placeholder="Название товара" aria-label="Поиск товаров" data-rose-table-search />
      </div>
    </div>
    <div class="toolbar-group">
      <select class="select input-sm" aria-label="Сортировка" data-rose-table-sort>
        <option value="">Рекомендуемые</option>
        <option value="price:asc">Цена: по возрастанию</option>
        <option value="price:desc">Цена: по убыванию</option>
        <option value="stock:desc">Остаток: больше сверху</option>
      </select>
    </div>
  </div>
  <div class="product-grid">
    <article class="card product-card" data-sort-price="12990" data-sort-stock="34">
      <div class="product-body">
        <div class="product-info">
          <p class="product-category">Аудио</p>
          <h4 class="product-title">Наушники Aura Pro</h4>
        </div>
        <p class="product-price-row"><span class="product-price">12 990&nbsp;₽</span></p>
      </div>
    </article>
    <article class="card product-card" data-sort-price="74900" data-sort-stock="6">
      <div class="product-body">
        <div class="product-info">
          <p class="product-category">Электроника</p>
          <h4 class="product-title">Ноутбук Vertex 14</h4>
        </div>
        <p class="product-price-row"><span class="product-price">74 900&nbsp;₽</span></p>
      </div>
    </article>
    <article class="card product-card" data-sort-price="1290" data-sort-stock="212">
      <div class="product-body">
        <div class="product-info">
          <p class="product-category">Умный дом</p>
          <h4 class="product-title">Умная лампа Lumo E27</h4>
        </div>
        <p class="product-price-row"><span class="product-price">1 290&nbsp;₽</span></p>
      </div>
    </article>
  </div>
  <div class="empty" role="status" data-rose-table-empty hidden>
    <p class="empty-title">Ничего не найдено</p>
    <p class="empty-text">Измените запрос.</p>
    <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить поиск</button>
  </div>
</div>
```

Значение атрибута `data-rose-table` — селектор строк. Для таблицы его не пишут (строки — `tbody tr`), для сетки карточек пишут
(`data-rose-table=".product-card"`). Заглушку `[data-rose-table-empty]` для не-таблицы модуль сам не рисует — положите её в разметку.

### Несколько уровней {#sorting-levels}

Shift + клик по заголовку добавляет столбец следующим уровнем («затем по…»); ещё раз Shift + клик — этот уровень по
убыванию, ещё раз — уровень убирается. Обычный клик сортирует только по этому столбцу. Строки с равным значением главного
уровня упорядочивает второй, и так далее. У заголовков уровней стоят `data-sort-level="1…"` и `data-sort-dir`, при двух
и более уровнях в кнопке появляется номер `.th-sort-level`; `aria-sort` остаётся только у главного.

### Панель сортировки {#sorting-panel}

То же без клавиши Shift: выпадающая панель `[data-rose-table-sort-panel]`. Модуль сам рисует в `[data-rose-sort-levels]`
строки «Сортировать по [поле] [↑/↓]», «Затем по [поле] [↑/↓] [×]»; поле на двух уровнях не повторяется. Список полей,
кнопку направления (`data-rose-sort-dir`) и кнопку «убрать уровень» (`data-rose-sort-remove`) рисует модуль: в своей
разметке их писать не нужно.

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-table-sort-panel` | `.dropdown` | объявляет панель сортировки |
| `data-rose-sort-levels` | `div.sort-levels` внутри меню | сюда модуль рисует строки уровней |
| `data-rose-sort-add` | кнопка | «Добавить уровень»; отключена, пока нет первого уровня или полей больше нет |
| `data-rose-sort-reset` | кнопка | «Сбросить» к сортировке из разметки; отключена, если она и так текущая |
| `data-rose-table-sort-count` | бейдж на кнопке | число уровней, скрыт при нуле |
| `select[data-rose-sort-fields]` | внутри панели, `hidden` | необязательный список полей: `<option value="поле">Подпись</option>`; нужен для карточек, где нет `th` |

Поля панели — столбцы, у которых в `<th>` есть `.th-sort` (подпись — текст заголовка). Столбец без `data-rose-sort`
сортируется по тексту своей ячейки. Если внутри панели есть `select[data-rose-sort-fields]`, берутся поля из него, и значение
читается из атрибутов строки (`data-sort-<поле>` или `data-<поле>`).

```html preview
<div class="card" data-rose-table>
  <div class="card-header">
    <div class="min-w-0 flex-1 basis-80">
      <h3 class="card-title" id="tables-sort-title">Заказы по дате</h3>
      <p class="card-description">Shift + клик по заголовку добавляет уровень.</p>
    </div>
    <div class="card-actions">
      <div class="dropdown" data-rose-dropdown data-rose-table-sort-panel>
        <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger aria-haspopup="dialog"><i data-icon="arrow-up-down"></i>Сортировка<span class="badge badge-solid tone-neutral filter-badge" data-rose-table-sort-count>1</span></button>
        <div class="dropdown-menu filter-panel sort-panel" role="dialog" aria-label="Сортировка заказов" data-align="end" data-rose-keep-open>
          <div class="sort-levels" data-rose-sort-levels></div>
          <div class="filter-panel-footer">
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-sort-add><i data-icon="plus"></i>Добавить уровень</button>
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-sort-reset disabled>Сбросить</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="table-wrap">
    <table class="table" aria-labelledby="tables-sort-title">
      <thead>
        <tr>
          <th><button type="button" class="th-sort">Клиент<i data-icon="arrow-up-down"></i></button></th>
          <th class="cell-num" data-rose-sort="amount"><button type="button" class="th-sort">Сумма<i data-icon="arrow-up-down"></i></button></th>
          <th data-rose-sort="date" aria-sort="descending"><button type="button" class="th-sort">Дата<i data-icon="arrow-up"></i></button></th>
        </tr>
      </thead>
      <tbody>
        <tr data-amount="30800" data-date="2026-12-15">
          <td class="cell-title">Мария Соколова</td>
          <td class="cell-num">30 800 ₽</td>
          <td class="cell-muted"><time datetime="2026-12-15">15 дек 2026</time></td>
        </tr>
        <tr data-amount="118000" data-date="2026-12-15">
          <td class="cell-title">ООО «Вектор»</td>
          <td class="cell-num">118 000 ₽</td>
          <td class="cell-muted"><time datetime="2026-12-15">15 дек 2026</time></td>
        </tr>
        <tr data-amount="44400" data-date="2026-12-14">
          <td class="cell-title">Дмитрий Орлов</td>
          <td class="cell-num">44 400 ₽</td>
          <td class="cell-muted"><time datetime="2026-12-14">14 дек 2026</time></td>
        </tr>
        <tr data-amount="64500" data-date="2026-12-13">
          <td class="cell-title">ИП Громов К.</td>
          <td class="cell-num">64 500 ₽</td>
          <td class="cell-muted"><time datetime="2026-12-13">13 дек 2026</time></td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

### Сортировка по умолчанию {#sorting-initial}

Сортировку «из разметки» задают тремя способами (проверяются в этом порядке): значение `<select data-rose-table-sort>`;
`aria-sort="ascending"` или `"descending"` на `<th>` (главный уровень); `data-sort-level="2"` и `data-sort-dir="asc"` на
остальных `<th>`. Сервер обязан отдать строки уже в этом порядке и поставить на столбце стрелку `arrow-up` (как в примере
выше): тогда страница не «прыгает». Третий клик по заголовку и кнопка «Сбросить» в панели возвращают именно к ней; если по
умолчанию уже отсортирован этот столбец, клики идут только «туда и обратно».

## Страницы и «Показано» {#pagination}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-table-page-size="N"` | корень | размер страницы; без атрибута страница одна и пагинация скрыта |
| `data-rose-table-pagination` | `nav.pagination` | модуль рисует кнопки: «Назад», номера с «…», «Вперёд» (`.page-link`, `.page-gap`); при одной странице блок скрыт |
| `data-rose-table-range="{from}–{to} из {total}"` | абзац | текст «Показано 1–7 из 24»; шаблон в значении необязателен (по умолчанию «Показано {from}–{to} из {total}»), при пустой выдаче — «Нет результатов»; `aria-live="polite"` модуль ставит сам |
| `data-rose-table-rendered="1/4"` | `nav` | подпись «страница/всего»: пока она совпадает с текущей, модуль готовую пагинацию не перерисовывает |

Номера страниц модуль рисует сам, поэтому `<nav class="pagination" aria-label="Страницы" data-rose-table-pagination></nav>`
можно оставить пустым. Кнопки страниц — `button.page-link[data-page]`.

## Пустое состояние {#empty}

Когда ни одна строка не подошла, показывается элемент `[data-rose-table-empty]`. В таблице это строка
`<tr data-rose-table-empty hidden><td colspan="N">…</td></tr>` (значение `N` — число столбцов), внутри — `.empty` с
заголовком, пояснением и кнопкой `data-rose-table-reset` («Сбросить фильтры»: сбрасывает фильтры, диапазоны и поиск, но не
сортировку). Если такой строки нет, модуль нарисует свою («Ничего не найдено», «Измените запрос или сбросьте фильтры.»).
Для сетки карточек и других списков заглушку кладёте вы — любой элемент с `data-rose-table-empty` и `hidden`.
Ячейка `colspan` сужается сама, когда скрыты столбцы (см. [Колонки](#columns)).

## Колонки {#columns}

Модуль `columns` скрывает и показывает столбцы любой `<table>`; `data-rose-table` для него не нужен (с ним поиск и фильтры
продолжают видеть текст скрытых ячеек). Столбцы называет заголовок `<th data-col="ключ">`, управляет блок
`[data-rose-columns="#id таблицы"]` — обычно выпадающая панель с флажками.

```html preview
<div class="card">
  <div class="card-header">
    <div class="min-w-0 flex-1 basis-80">
      <h3 class="card-title">Сотрудники</h3>
      <p class="card-description">Выбор запоминается в браузере: перезагрузите страницу.</p>
    </div>
    <div class="card-actions">
      <div class="dropdown" data-rose-dropdown data-rose-columns="#tables-cols-table" data-rose-columns-persist="docs-tables-columns">
        <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger aria-haspopup="dialog"><i data-icon="columns"></i>Колонки<span class="badge badge-solid tone-neutral filter-badge" data-rose-columns-count>1</span></button>
        <div class="dropdown-menu filter-panel" role="dialog" aria-label="Колонки таблицы сотрудников" data-align="end" data-rose-keep-open>
          <p class="dropdown-label">Показывать столбцы</p>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="name" checked disabled /><span>Сотрудник</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="dept" checked /><span>Отдел</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="mail" /><span>Почта</span></label>
          <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="hired" checked /><span>Принят</span></label>
          <div class="filter-panel-footer">
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-columns-all>Показать все</button>
            <button type="button" class="btn btn-ghost btn-sm tone-neutral" data-rose-columns-reset disabled>По умолчанию</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="table-wrap">
    <table class="table" id="tables-cols-table">
      <caption class="sr-only">Сотрудники</caption>
      <thead>
        <tr>
          <th data-col="name" data-col-required>Сотрудник</th>
          <th data-col="dept">Отдел</th>
          <th data-col="mail" data-col-hidden data-col-off>Почта</th>
          <th data-col="hired">Принят</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="cell-title">Анна Ковалёва</td>
          <td>Продажи</td>
          <td class="cell-muted" data-col-off>anna@rose.ru</td>
          <td class="cell-muted">11 мар 2019</td>
        </tr>
        <tr>
          <td class="cell-title">Дмитрий Орлов</td>
          <td>Продажи</td>
          <td class="cell-muted" data-col-off>orlov@rose.ru</td>
          <td class="cell-muted">1 июн 2021</td>
        </tr>
        <tr>
          <td class="cell-title">Елена Белова</td>
          <td>Склад</td>
          <td class="cell-muted" data-col-off>belova@rose.ru</td>
          <td class="cell-muted">19 сен 2022</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-col="ключ"` | `th` | имя столбца; ключ уникален в таблице, латиницей |
| `data-col-required` | `th` | обязательный столбец: флажок отключён, скрыть нельзя |
| `data-col-hidden` | `th` | скрыт по умолчанию (то, к чему возвращает «По умолчанию») |
| `data-col-off` | `th` и каждая `td` столбца | столбец скрыт сейчас (`display: none`); ставит модуль, серверу — см. ниже |
| `data-rose-columns="#id"` | управляющий блок | какую таблицу он ведёт: id таблицы или обёртки с одной таблицей; без значения — ближайшая таблица с `th[data-col]` у общего родителя |
| `input[data-rose-column="ключ"]` | флажок в блоке | отмечен — столбец виден; для обязательного и последнего видимого отключается |
| `data-rose-columns-all` | кнопка | «Показать все» (отключена, пока ничего не скрыто) |
| `data-rose-columns-reset` | кнопка | «По умолчанию» — как в `data-col-hidden` (отключена, пока так и есть) |
| `data-rose-columns-count` | бейдж на кнопке | сколько столбцов скрыто; скрыт при нуле |
| `data-rose-columns-persist="ключ"` | таблица или управляющий блок | запоминать выбор в `localStorage` под `rose:columns:ключ` |

Скрытие — атрибут `data-col-off`, а не `hidden`: скрыт только вид, текст ячеек по-прежнему участвует в поиске,
фильтрах и сортировке. Ячейки с `colspan` («Ничего не найдено», детали строки) сужаются на число скрытых столбцов под ними;
строки и ячейки, добавленные позже, получают то же состояние сами (`MutationObserver`). Последний видимый столбец
скрыть нельзя. Запись в `localStorage` — `{ "hidden": [...], "visible": [...] }`; когда выбор совпал с умолчанием, запись удаляется.

### Без мигания: сервер отдаёт скрытое сразу {#columns-server}

Сохранённый выбор применяется при подключении модуля — после HTML, поэтому возможен короткий «прыжок». Полностью защищает
только сервер: столбцы, скрытые по умолчанию, отдавайте сразу с `data-col-hidden data-col-off` на `<th>` и `data-col-off`
на каждой ячейке столбца (как в примере выше), а выбор пользователя храните в cookie и рендерите так же. Флажки и число в
бейдже `data-rose-columns-count` тоже пишите в соответствии с этим состоянием.

## Первый экран с сервера {#server}

Чтобы страница не «прыгала» при загрузке, сервер отдаёт то же состояние, которое нарисует модуль:

- строки за пределами первой страницы — с `hidden`;
- «Показано a–b из n» и пагинация — готовые; на `nav` стоит `data-rose-table-rendered="страница/всего"`;
- блок плашек `[data-rose-table-active]`, бейджи счётчиков `filter-badge` — с `hidden`, если условий нет;
- сортировка «из разметки»: строки в нужном порядке, `aria-sort` и стрелка `arrow-up` на заголовке, число уровней в бейдже;
- столбцы, скрытые по умолчанию — с `data-col-off` (см. выше);
- числа во вкладках и меню (`data-rose-table-count`) — те же, что посчитает модуль.

```html
<nav class="pagination" aria-label="Страницы" data-rose-table-pagination data-rose-table-rendered="1/4">
  <button type="button" class="page-link" data-key="prev" data-page="0" aria-label="Назад" aria-disabled="true"><i data-icon="chevron-left"></i></button>
  <button type="button" class="page-link" data-key="1" data-page="1" aria-label="Страница 1" aria-current="page">1</button>
  <button type="button" class="page-link" data-key="2" data-page="2" aria-label="Страница 2">2</button>
  <button type="button" class="page-link" data-key="3" data-page="3" aria-label="Страница 3">3</button>
  <button type="button" class="page-link" data-key="4" data-page="4" aria-label="Страница 4">4</button>
  <button type="button" class="page-link" data-key="next" data-page="2" aria-label="Вперёд"><i data-icon="chevron-right"></i></button>
</nav>
```

## Классы фильтров и сортировки {#classes}

Все классы из `filter-chips.css` и `table.css`; в «Лепестке», «Рельсе» и тёмной теме они выглядят по-своему, разметка одна.

| Класс | Что делает |
| --- | --- |
| `filter-chips`, `filter-chip`, `filter-chip-count` | ряд быстрых фильтров-таблеток и число в таблетке; выбранная — `aria-pressed="true"` |
| `filter-panel` | выпадающая панель с полями (на `.dropdown-menu`); шире, если внутри `type="date"` |
| `filter-group` | группа полей внутри панели |
| `filter-option-count` | число справа от значения в строке панели |
| `filter-panel-footer` | низ панели с кнопками «Сбросить», «Добавить уровень», «Показать все» |
| `filter-badge` | компактный счётчик на кнопке (на `.badge`) |
| `filter-bar` | полоса фильтров над таблицей: поля в ряд, на телефоне друг под другом |
| `filter-field`, `filter-field-label`, `filter-field-grow` | поле с подписью сверху; `-grow` растягивает поиск |
| `filter-range`, `filter-range-dash` | пара полей «от — до» и тире между ними |
| `filter-tokens`, `filter-token`, `filter-token-text`, `filter-token-label`, `filter-token-remove` | блок плашек и сама плашка: подпись поля, значение, крестик |
| `filter-layout`, `filter-sidebar` (+ `-head`, `-title`, `-body`, `-foot`, `-close`, `-apply`, `-open`), `filter-group-title`, `filter-option` | боковая панель фильтров |
| `sort-panel`, `sort-levels`, `sort-level`, `sort-level-label` | панель сортировки и строка уровня (строки рисует модуль) |
| `th-sort`, `th-sort-level` | заголовок сортировки и номер уровня |
| `table-bulk`, `table-bulk-count`, `table-bulk-actions`, `table-bulk-clear` | панель массовых действий |

## События {#events}

Оба события всплывают, слушать можно на `document`.

| Событие | Где происходит | Когда | `event.detail` |
| --- | --- | --- | --- |
| `rose:table:change` | на корне `[data-rose-table]` | после фильтра, поиска, сортировки, смены страницы, выбора строки; не при подключении и не после `refreshTable()` | `TableChangeDetail` |
| `rose:columns:change` | на `<table>` | после каждого изменения видимых столбцов (флажок, «Показать все», «По умолчанию», `setHiddenColumns`); не при подключении и не при том же наборе | `ColumnsChangeDetail` |

```ts
interface TableSort {
  field?: string; // ключ из data-rose-sort; нет — сортировка по номеру ячейки
  column?: number; // номер ячейки в строке (с нуля, колонка флажка тоже считается)
  dir: 'asc' | 'desc';
}

interface TableChangeDetail {
  selected: number; // сколько строк выбрано (по всем страницам)
  visible: number; // сколько строк проходит фильтры и поиск
  total: number; // сколько строк всего
  page: number;
  pages: number;
  selectedRows: HTMLElement[];
  sort: TableSort | null; // главный уровень или null; оставлено для совместимости
  sorts: TableSort[]; // все уровни по порядку; пусто — исходный порядок
}

interface ColumnsChangeDetail {
  hidden: string[]; // ключи скрытых столбцов в порядке заголовков
  visible: string[]; // ключи видимых столбцов
}
```

```js
document.addEventListener('rose:table:change', (event) => {
  const { selected, selectedRows, visible, total, sorts } = event.detail;
  const ids = selectedRows.map((row) => row.dataset.id); // что отправить на массовое действие
  console.log(`Выбрано ${selected}, найдено ${visible} из ${total}`, sorts);
});

document.addEventListener('rose:columns:change', (event) => {
  console.log('Скрыты:', event.detail.hidden); // event.target — <table>
});
```

## Функции {#api}

Экспортируются из `@rose-ui/js` (в сборке без сборщика — `window.Rose.refreshTable(...)`). Типы `TableSort`, `TableChangeDetail`,
`ColumnsChangeDetail` экспортируются тоже. Подробнее о подключении — [JS и события](/docs/js.html).

| Функция | Что делает |
| --- | --- |
| `refreshTable(table: HTMLElement): void` | `table` — корень `[data-rose-table]`. Перечитывает строки, фильтры, поиск и страницу из разметки, пересчитывает счётчики, плашки и пагинацию. События не шлёт. Нужна после добавления, удаления или правки строк из кода и для корня, вставленного после `initRose()` (htmx, `innerHTML`) |
| `revealTableRow(row: HTMLElement): boolean` | открывает страницу, на которой лежит строка (с учётом фильтров и сортировки); `false` — строки нет в списке или её скрывает фильтр или поиск |
| `getHiddenColumns(table: HTMLTableElement): string[]` | ключи скрытых сейчас столбцов |
| `setHiddenColumns(table: HTMLTableElement, hidden: Iterable<string>): void` | скрывает перечисленные столбцы, остальные показывает; обязательные и последний видимый остаются |
| `resetColumns(table: HTMLTableElement): void` | возвращает столбцы к `data-col-hidden` |
| `refreshColumns(root: Root = document): Cleanup` | подхватывает таблицы корня: применяет сохранённое состояние и следит за новыми строками; возвращает функцию остановки. Нужна для таблицы, вставленной после `initRose()` |
| `mountTable(root: Root): Cleanup`, `mountColumns(root: Root): Cleanup` | подключают модули по отдельности; обычно не нужны — работает `initRose()`; отключить модуль: `initRose({ modules: { columns: false } })` |

```js
import { refreshTable, revealTableRow, setHiddenColumns } from '@rose-ui/js';

const root = document.getElementById('orders'); // элемент с data-rose-table
const body = root.querySelector('tbody');

// Строка, пришедшая из кода: встаёт в исходном порядке там, где вставлена
body.insertAdjacentHTML('afterbegin', '<tr data-status="paid" data-amount="990">…</tr>');
refreshTable(root); // пересчитать страницы, счётчики, плашки
revealTableRow(body.firstElementChild); // перейти на страницу со строкой; false — её прячет фильтр

setHiddenColumns(document.getElementById('orders-table'), ['channel', 'date']);
```

В реальном приложении данные меняет сервер, а перечитывать строки приходится после правки на месте (в плейграунде так
сделаны действия «…» на страницах «Пользователи», «Скидки», «Товары»).

## Рецепт для агента {#recipe}

Как превратить произвольную таблицу данных в фильтруемую и сортируемую. Идите по шагам, ничего не придумывайте сверх
этой страницы.

1. **Определите поля.** Для каждого столбца решите: нужен ли поиск по нему, сортировка, фильтр, скрытие. Дайте каждому
   ключ латиницей (`status`, `amount`, `date`, `channel`) — он будет и в `data-<ключ>` строки, и в `data-rose-sort`/`data-col`
   заголовка, и в `data-rose-filter`.
2. **Приведите разметку к каркасу:** `.card` или другой предок, внутри `.table-wrap > table.table` с `<caption class="sr-only">`,
   `<thead>`, `<tbody>`. Без `colspan` в строках данных и шапке: номер столбца считается по порядку ячеек.
3. **Поставьте корень.** `data-rose-table` на общего предка таблицы и всех органов управления; если нужны страницы —
   `data-rose-table-page-size="N"`. Для карточек вместо таблицы — `data-rose-table=".селектор-карточки"`.
4. **Запишите данные в строки.** На каждый `<tr>`: `data-<поле>="значение"` для каждого поля фильтра (значения без пробелов,
   латиницей, одинаково во всех строках; несколько значений — через пробел). Для чисел и дат — чистые значения:
   `data-amount="30800"`, `data-date="2026-12-15"`. Не называйте поле `search` (занято под текст для поиска).
5. **Включите поиск:** `input[type="search"][data-rose-table-search]` с `aria-label`.
6. **Включите сортировку:** в `<th>` — `<button type="button" class="th-sort">Название<i data-icon="arrow-up-down"></i></button>`;
   числовым и датовым столбцам добавьте `data-rose-sort="поле"` и класс `cell-num` для чисел. Нужны уровни — добавьте
   панель `[data-rose-table-sort-panel]` (шаг 8). Для карточек — `select[data-rose-table-sort]` и `data-sort-<поле>`.
7. **Выберите фильтры по таблице ниже** и положите их в вкладки, полосу `.filter-bar`, выпадающую панель или боковую панель.
8. **Добавьте панели по необходимости:** «Фильтры» (`data-rose-table-filters`), «Сортировка» (`data-rose-table-sort-panel`),
   «Колонки» (`data-rose-columns="#id"` и `th[data-col]`), плашки `.filter-tokens[data-rose-table-active]`.
9. **Выбор строк:** `cell-check` в шапке и строках, панель `.table-bulk[data-rose-table-bulk]`.
10. **Низ таблицы:** `[data-rose-table-range]`, `nav.pagination[data-rose-table-pagination]`, строка `tr[data-rose-table-empty]`
    с кнопкой `data-rose-table-reset`.
11. **Серверная отрисовка:** строки за первой страницей — с `hidden`, готовая пагинация, скрытые по умолчанию столбцы — с
    `data-col-off`, числа счётчиков в разметке (раздел «Первый экран с сервера»).
12. **Подключите поведение:** `initRose()` один раз на странице; иконки — `<i data-icon="…"></i>` (см. [Иконки](/docs/icons.html)).

Что поставить для поля:

| Данные столбца | Фильтр | Сортировка | Атрибут строки |
| --- | --- | --- | --- |
| Статус, тип (3–6 значений) | вкладки `role="tab"` с «Все» | текст ячейки | `data-status="paid"` |
| Категория (много значений) | `select[data-rose-filter="поле"]` с `option value="all"` | текст ячейки | `data-category="audio"` |
| Несколько значений сразу | флажки `data-rose-filter="поле:значение"` в панели | — | `data-role="admin"` |
| Быстрые срезы («Мои», «Сегодня») | таблетки `.filter-chip` или ссылки меню | — | `data-tags="mine today"` |
| Сумма, количество | диапазон `data-rose-filter-min/-max` | `data-rose-sort="amount"` | `data-amount="30800"` |
| Дата | диапазон `type="date"` | `data-rose-sort="date"` | `data-date="2026-12-15"` |
| Свободный текст (позиция) | `data-rose-filter-text="поле"` | текст ячейки | `data-item="Подписка «Команда»"` |
| Имя, название | общий поиск | текст ячейки | — |

Проверка перед сдачей:

- каждый `id` на странице уникален, `data-rose-columns="#…"` указывает на существующую таблицу;
- фильтры, поиск и панели лежат внутри корня `[data-rose-table]`;
- значения `data-rose-filter="поле:значение"` совпадают с `data-<поле>` строк (регистр, написание);
- у `select`-фильтра атрибут без двоеточия, у вкладок, флажков и таблеток — с двоеточием;
- у флажков выбора, поиска, диапазонов и кнопок-иконок есть `aria-label`;
- нажмите «Сбросить» и «Показать все»: таблица возвращается к исходному виду, число в бейджах и плашках верное.

## Доступность {#a11y}

- У таблицы — `<caption class="sr-only">`; у обёртки с прокруткой — `tabindex="0"`, `role="region"`, `aria-label`.
- Заголовок сортировки — настоящая `<button type="button">`: он фокусируется и нажимается с клавиатуры. Состояние — `aria-sort`
  на `<th>` (ставит модуль); у нескольких уровней добавляется скрытый текст «уровень сортировки N, по возрастанию».
- Флажкам выбора строк — `aria-label` вида «Выбрать заказ #3030»; флажку в шапке — «Выбрать все … на странице».
- Панели фильтров, сортировки и колонок — `role="dialog"` с `aria-label`, кнопка-триггер — `aria-haspopup="dialog"`; Escape закрывает.
- Вкладки фильтров — `role="tablist"` с `aria-label`, стрелки переключают значения и фильтруют.
- «Показано …» получает `aria-live="polite"`, счётчик выбранных держите с `aria-live="polite"`, блок плашек получает
  `role="group"` и `aria-label="Активные фильтры"`, каждый крестик — `aria-label="Убрать фильтр: …"`.
- Заглушка «Ничего не найдено» — `role="status"`. Кнопки только с иконкой — `aria-label`.
- Скрытый столбец (`data-col-off`) исчезает и для скринридера (`display: none`).

## Частые ошибки {#mistakes}

- **Орган управления вне корня.** Поиск, вкладки или панель сортировки, лежащие вне `[data-rose-table]`, молча не работают
  (модуль ищет ближайший корень). Если кнопка шторки стоит снаружи панели, связывайте счётчик и «Сбросить» по id:
  `data-rose-table-filter-count="#id"`.
- **Неверная форма `data-rose-filter`.** У `select` — только поле (`data-rose-filter="channel"`, значение берётся из `option`);
  у вкладок, таблеток, флажков, радио и ссылок — `поле:значение`. Значение не должно содержать пробелов; строка без
  `data-<поле>` не проходит никакой фильтр, кроме «Все».
- **Значения не совпали.** `data-rose-filter="status:paid"` против `data-status="Paid"` или `data-state="paid"` — строки пропадут. Регистр и имя
  атрибута должны совпадать буква в букву.
- **Сортировка по тексту «30 800 ₽» вместо числа.** Модуль разберёт такой текст, но если в ячейке стоит иконка, единица или
  приписка, — кладите чистое число в `data-amount` и ставьте `data-rose-sort="amount"`.
- **`colspan` в шапке и строках данных.** Столбец определяется номером ячейки в строке; с `colspan` номера съезжают
  (сортировка, диапазоны по столбцу, колонки).
- **Столбец скрыт через `hidden` или Tailwind-класс `hidden`.** Такой столбец пропадёт из поиска и сортировки. Скрывайте
  только атрибутом `data-col-off` (его ставит модуль колонок) и подключайте управление через `data-col`.
- **Строки добавили из кода, а `refreshTable(корень)` не вызвали.** Страницы, счётчики, плашки и кэш поиска устарели.
  Корень, вставленный после `initRose()` (htmx, `innerHTML`), тоже нужно один раз «разбудить» — `refreshTable(корень)` и
  `refreshColumns(контейнер)`.
- **Панель закрывается при первом клике.** У `.dropdown-menu` с полями должны быть `role="dialog"` и `data-rose-keep-open`.
- **Поле назвали `search`.** `data-search` на строке — это текст для поиска, а не значение фильтра.
- **`table-striped` вместе с фильтрами.** Полосы считаются по всем строкам, включая скрытые, и зебра «ломается».
