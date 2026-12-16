---
title: Канбан, календарь, чат, графики
nav: Канбан, календарь, чат
description: Готовые экраны-приложения Rose UI — KPI-плитки и столбчатая диаграмма с периодами, канбан-доска с переносом карточек, календарь (месяц, неделя, день) и мессенджер: разметка, data-атрибуты, события rose:* и подключение к данным сервера.
group: Шаблоны
order: 60
---

Четыре «живых» экрана собираются из обычной серверной разметки: сервер рисует первый экран целиком, модуль из `@rose-ui/js` оживляет его, а все изменения пользователя приходят наружу событиями `rose:*`. Подписавшись на них, вы сохраняете результат на сервере — своего API у модулей нет, данные приходят и уходят через вашу разметку и ваши запросы.

## Как это подключается {#overview}

Модули входят в `initRose()` (см. [JavaScript](/docs/js.html)) и работают на делегировании событий: разметка, вставленная позже (htmx, Turbo, `innerHTML`), оживает без повторной инициализации. Либо одной строкой: `import "@rose-ui/js/auto"`.

| Что | Корень в разметке | Ключ модуля в `initRose({ modules })` | Страница плейграунда |
| --- | --- | --- | --- |
| Диаграмма с периодами | `[data-rose-chart]` | `chart` | `/index.html` |
| Канбан | `.board[data-rose-kanban]` | `kanban` | `/kanban.html` |
| Календарь | `[data-rose-calendar]` | `calendar` | `/calendar.html` |
| Чат | `[data-rose-chat]` | `chat` | `/chat.html` |

Общие правила для всех четырёх:

- Сервер отдаёт готовый первый экран. Модуль не «перерисовывает всё с нуля», а правит только то, что изменил пользователь, поэтому страница не прыгает при загрузке.
- События — `CustomEvent` с префиксом `rose:`, они всплывают; слушайте их на корне модуля или на `document`. Подробности лежат в `event.detail`.
- Функции модулей (`moveKanbanCard()`, `appendChatMessage()` …) импортируются из `@rose-ui/js` и принимают корневой элемент модуля первым аргументом.
- Страничная «обвязка» (фильтры доски, автоответ в чате, фильтры календарей) — код страницы, а не библиотеки. Образцы — `apps/playground/src/pages/kanban.ts` и `chat.ts`.

## KPI-плитки {#stat}

Ряд плиток с ключевыми числами над диаграммой или таблицей: подпись, значение, динамика, при желании — иконка и мини-график.

```html preview
<div class="stat-group sm:grid-cols-2">
  <div class="card stat">
    <p class="stat-label">Выручка</p>
    <p class="stat-value">2,48 млн ₽</p>
    <div class="stat-footer">
      <span class="stat-delta" data-trend="up"><i data-icon="trending-up"></i>12,4%</span>
      к прошлому месяцу
    </div>
    <svg class="stat-spark" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,22 24,16 48,15 72,8 96,3" /></svg>
  </div>
  <div class="card stat">
    <p class="stat-label">Новые клиенты</p>
    <p class="stat-value">31</p>
    <div class="stat-footer">
      <span class="stat-delta" data-trend="down"><i data-icon="trending-down"></i>3,2%</span>
      к прошлому месяцу
    </div>
    <svg class="stat-spark" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,10 24,12 48,14 72,17 96,18" /></svg>
  </div>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `stat-group` | Ряд плиток (сетка). Колонки задаёт утилита: `sm:grid-cols-2 xl:grid-cols-4`. |
| `card stat` | Одна плитка. |
| `stat-icon` + `tone-*` | Необязательная плитка-иконка (`<div class="stat-icon tone-info"><i data-icon="coins"></i></div>`). |
| `stat-label`, `stat-value` | Подпись и крупное число. |
| `stat-footer` | Нижняя строка: динамика и пояснение. |
| `stat-delta` | Плашка динамики. `data-trend="up"` — зелёная, `data-trend="down"` — красная, без атрибута — нейтральная. |
| `stat-spark` | `<svg viewBox="0 0 96 28" preserveAspectRatio="none">` с одной `<polyline points="x,y …">` — мини-график. В «Лепестке» скрыт, в «Рельсе» стоит справа от числа. |

> **Совет.** Мини-график — просто линия по точкам: сервер считает `points` сам (x от 0 до 96, y от 0 до 28, ноль сверху). Скриптов для него нет.

## Столбчатая диаграмма {#chart}

Диаграмма из обычных `div` с переключателем периода. Столбики — элементы разметки, данные всех периодов лежат рядом в JSON; клик по периоду подставляет другие значения, а высоты столбиков плавно меняются. Библиотеки графиков не нужны. Осей и сетки нет — только столбики, подписи колонок и тексты-итоги.

### Разметка {#chart-markup}

Нарисуйте на сервере диаграмму для периода по умолчанию: высоты столбиков (`style="height: N%"`) должны равняться `значение / max × 100`. Пример переключается между кварталом и полугодием — второй период добавляет колонки.

```html preview
<div class="card" data-rose-chart data-period="q1">
  <div class="card-header">
    <div>
      <h3 class="card-title" data-rose-chart-field="title">Продажи, I квартал</h3>
      <p class="card-description" data-rose-chart-field="description" aria-live="polite">Январь–март 2026 в сравнении с 2025</p>
    </div>
    <div class="tabs" data-rose-tabs>
      <div class="tab-list tab-list-pills" role="tablist" aria-label="Период">
        <button class="tab" role="tab" aria-selected="true" data-rose-chart-period="q1">Квартал</button>
        <button class="tab" role="tab" aria-selected="false" data-rose-chart-period="h1">Полугодие</button>
      </div>
    </div>
  </div>
  <div class="card-body">
    <div class="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-fg-muted">
      <span class="inline-flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-line-strong"></span>2025<b class="numeric font-semibold text-fg" data-rose-chart-field="total-2025">1,45 млн ₽</b></span>
      <span class="inline-flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-fg"></span>2026<b class="numeric font-semibold text-fg" data-rose-chart-field="total-2026">2,2 млн ₽</b></span>
    </div>
    <div class="flex h-48 items-stretch gap-3" role="img" aria-label="Продажи по месяцам, I квартал 2026 года в сравнении с 2025" data-rose-chart-plot>
      <div class="flex flex-1 flex-col items-center gap-2">
        <div class="flex h-full w-full items-end justify-center gap-1">
          <div class="w-full max-w-3 rounded-t-sm bg-line-strong transition-[height] duration-500 ease-out motion-reduce:transition-none" data-rose-chart-bar style="height: 40%"></div>
          <div class="w-full max-w-3 rounded-t-sm bg-fg transition-[height] duration-500 ease-out motion-reduce:transition-none" data-rose-chart-bar style="height: 60%"></div>
        </div>
        <span class="text-xs text-fg-subtle" data-rose-chart-label>Янв</span>
      </div>
      <div class="flex flex-1 flex-col items-center gap-2">
        <div class="flex h-full w-full items-end justify-center gap-1">
          <div class="w-full max-w-3 rounded-t-sm bg-line-strong transition-[height] duration-500 ease-out motion-reduce:transition-none" data-rose-chart-bar style="height: 55%"></div>
          <div class="w-full max-w-3 rounded-t-sm bg-fg transition-[height] duration-500 ease-out motion-reduce:transition-none" data-rose-chart-bar style="height: 70%"></div>
        </div>
        <span class="text-xs text-fg-subtle" data-rose-chart-label>Фев</span>
      </div>
      <div class="flex flex-1 flex-col items-center gap-2">
        <div class="flex h-full w-full items-end justify-center gap-1">
          <div class="w-full max-w-3 rounded-t-sm bg-line-strong transition-[height] duration-500 ease-out motion-reduce:transition-none" data-rose-chart-bar style="height: 50%"></div>
          <div class="w-full max-w-3 rounded-t-sm bg-fg transition-[height] duration-500 ease-out motion-reduce:transition-none" data-rose-chart-bar style="height: 90%"></div>
        </div>
        <span class="text-xs text-fg-subtle" data-rose-chart-label>Мар</span>
      </div>
    </div>
    <script type="application/json" data-rose-chart-data>
      {
        "names": ["2025", "2026"],
        "unit": "тыс. ₽",
        "periods": {
          "q1": {
            "labels": ["Янв", "Фев", "Мар"],
            "series": [[400, 550, 500], [600, 700, 900]],
            "max": 1000,
            "label": "Продажи по месяцам, I квартал 2026 года в сравнении с 2025",
            "fields": { "title": "Продажи, I квартал", "description": "Январь–март 2026 в сравнении с 2025", "total-2025": "1,45 млн ₽", "total-2026": "2,2 млн ₽" }
          },
          "h1": {
            "labels": ["Янв", "Фев", "Мар", "Апр", "Май", "Июн"],
            "series": [[400, 550, 500, 650, 600, 700], [600, 700, 900, 800, 850, 950]],
            "max": 1000,
            "label": "Продажи по месяцам, I полугодие 2026 года в сравнении с 2025",
            "fields": { "title": "Продажи, I полугодие", "description": "Январь–июнь 2026 в сравнении с 2025", "total-2025": "3,4 млн ₽", "total-2026": "4,8 млн ₽" }
          }
        }
      }
    </script>
  </div>
</div>
```

Устройство: внутри `[data-rose-chart-plot]` лежат колонки (прямые дочерние элементы), в каждой — один или несколько столбиков `[data-rose-chart-bar]` (по одному на ряд данных) и подпись `[data-rose-chart-label]`. Цвета рядов — обычные утилиты Tailwind на столбиках (`bg-fg`, `bg-line-strong`); легенда в примере — обычная разметка.

### Данные периодов (JSON) {#chart-data}

Блок `<script type="application/json" data-rose-chart-data>` внутри корня.

| Поле | Тип | Что значит |
| --- | --- | --- |
| `names` | `string[]` | Названия рядов — для всплывающей подсказки над столбиком. Порядок как в `series`. |
| `unit` | `string` | Единица в подсказке («тыс. ₽»). |
| `periods` | `object` | Ключ периода → данные периода. Ключ совпадает с `data-rose-chart-period`. |
| `periods.<ключ>.labels` | `string[]` | Подписи колонок. Сколько подписей — столько колонок. |
| `periods.<ключ>.series` | `number[][]` | `series[i][j]` — значение i-го столбика (в порядке `[data-rose-chart-bar]` внутри колонки) в j-й колонке. Это массив **по рядам**, а не по колонкам. |
| `periods.<ключ>.max` | `number` | Значение, которому соответствует вся высота. Без него берётся наибольшее в периоде. |
| `periods.<ключ>.label` | `string` | Новый `aria-label` для `[data-rose-chart-plot]`. |
| `periods.<ключ>.fields` | `object` | `{ "имя": "текст" }` — подставляется в `[data-rose-chart-field="имя"]` (заголовок, итоги, динамика). Нет ключа — элемент не меняется. |

Высота столбика — `значение / max × 100 %`, но не меньше 0 и не больше 100. Над столбиком появляется подсказка `title`: «Янв, 2025: 400 тыс. ₽» (числа форматируются по `lang` страницы, по умолчанию `ru`).

### Атрибуты {#chart-attrs}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-chart` | корень диаграммы | Включает модуль. |
| `data-period="ключ"` | корень | Период, для которого нарисована разметка. Модуль меняет его при переключении. Обязателен на сервере, иначе модуль не знает, что уже нарисовано. |
| `data-rose-chart-period="ключ"` | кнопка или вкладка | Выбор периода. Работает на `role="tab"` внутри `data-rose-tabs` (в том числе стрелками), на обычной кнопке и на кнопке группы `data-rose-toggle` (`aria-pressed`). |
| `data-rose-chart-plot` | контейнер колонок | Колонки — его прямые дочерние элементы. Здесь же `role="img"` и `aria-label`. |
| `data-rose-chart-bar` | столбик в колонке | Высота ставится в `style="height: N%"`. Плавность — классы `transition-[height] duration-500 motion-reduce:transition-none` на самом столбике. |
| `data-rose-chart-label` | подпись колонки | Текст подставляется из `labels`. |
| `data-rose-chart-field="имя"` | любой элемент | Текст из `fields`. Для заголовка с динамическим описанием добавьте `aria-live="polite"`. |
| `data-rose-chart-data` | `<script type="application/json">` | Данные периодов. |

### События и функции {#chart-api}

| Что | Описание |
| --- | --- |
| `rose:chart:change` | Событие на корне диаграммы после переключения. `detail`: `{ period, previous }`. Если период уже выбран, события нет. |
| `setChartPeriod(chart, period)` | Переключает диаграмму из кода. Возвращает `true`, если период есть в данных (или уже выбран), иначе `false`. |
| `chartPeriod(chart)` | Текущий период (`data-period`). |
| `initChart(контейнер)` | Согласует разметку с выбранной вкладкой — вызывается при подключении модуля. |

Если число колонок нового периода другое, лишние колонки удаляются, недостающие копируются с **первой** колонки (вместе с её классами) и вырастают от нуля.

### Данные с сервера {#chart-backend}

1. Сервер рисует колонки и высоты для периода по умолчанию, ставит `data-period` и `aria-selected="true"` на нужную вкладку.
2. В тот же блок кладёт JSON со **всеми** периодами. Ленивой подгрузки периодов в модуле нет: если периодов много или они тяжёлые, отдавайте по запросу целый блок `[data-rose-chart]` (htmx, Turbo) вместо переключения внутри страницы.
3. Подпишитесь на `rose:chart:change`, если нужно запомнить выбор:

```js
document.addEventListener('rose:chart:change', (event) => {
  if (event.target.id !== 'sales-chart') return; // id корня диаграммы
  navigator.sendBeacon('/api/prefs/chart-period', event.detail.period);
});
```

Шаблон (Jinja) — высоты считает сервер:

```jinja
<div class="flex flex-1 flex-col items-center gap-2">
  <div class="flex h-full w-full items-end justify-center gap-1">
    {% for row in rows %}
      <div class="w-full max-w-3 rounded-t-sm {{ row.color }} transition-[height] duration-500 ease-out motion-reduce:transition-none"
           data-rose-chart-bar style="height: {{ (row.values[i] / max * 100) | round(1) }}%"></div>
    {% endfor %}
  </div>
  <span class="text-xs text-fg-subtle" data-rose-chart-label>{{ labels[i] }}</span>
</div>
```

### Доступность {#chart-a11y}

- `[data-rose-chart-plot]` — `role="img"` и осмысленный `aria-label`; для каждого периода задайте `label` в JSON, чтобы он менялся вместе с данными.
- Заголовок и итоги, которые меняются, помечайте `aria-live="polite"` на одном элементе (описании).
- Вкладки периода — `role="tablist"` / `role="tab"`; стрелки, Home и End обрабатывает модуль `tabs`.
- Анимация отключается классом `motion-reduce:transition-none` на столбиках.
- Значения доступны не только по высоте: у каждого столбика есть `title`. Если данные важны, дублируйте их таблицей рядом.

### Частые ошибки {#chart-mistakes}

- **Нет `data-period` на корне или он не совпадает с выбранной вкладкой.** Модуль решит, что разметка нарисована для другого периода, и при первом клике «перепрыгнет».
- **Высоты в разметке не равны `значение / max × 100`.** Столбики дёрнутся при первом переключении. Считайте высоты тем же `max`, что в JSON.
- **`series` собран по колонкам.** Нужно по рядам: `series[ряд][колонка]`.
- **Правка JSON после загрузки.** Данные читаются один раз и кэшируются; изменённый `<script>` игнорируется. Подставляйте новые данные, заменяя весь блок диаграммы.
- **Нет `transition-[height]` на столбиках.** Всё работает, но высоты меняются рывком.
- **Особые классы или `id` на первой колонке.** Новые колонки копируются с неё.

## Канбан {#kanban}

Доска задач с переносом карточек между колонками и внутри колонки мышью, пальцем и клавиатурой. Счётчики колонок и превышение лимита (WIP) пересчитываются сами. Фильтры, поиск, создание задач и виды «Список» и «Таймлайн» — не часть модуля.

### Разметка {#kanban-markup}

В примере две колонки; во второй лимит 2 — перенесите туда третью карточку, и счётчик станет красным.

```html preview
<div class="board" role="group" aria-label="Доска задач" aria-describedby="apps-kanban-help" data-rose-kanban>
  <section class="board-column" aria-labelledby="apps-kanban-todo" data-rose-kanban-column="todo">
    <header class="board-column-header">
      <span class="board-column-dot tone-neutral"></span>
      <h3 id="apps-kanban-todo">К выполнению</h3>
      <span class="board-column-count">3</span>
    </header>
    <div class="board-cards" data-rose-kanban-cards>
      <article class="board-card" data-rose-kanban-card tabindex="0" data-id="101">
        <div class="board-labels"><span class="board-label tone-info">Фронтенд</span></div>
        <h4 class="board-card-title">Редизайн оформления заказа</h4>
        <div class="board-card-meta"><span><i data-icon="calendar"></i>18 дек</span></div>
      </article>
      <article class="board-card" data-rose-kanban-card tabindex="0" data-id="102">
        <h4 class="board-card-title">Выгрузка отчёта в CSV</h4>
        <div class="board-card-meta"><span><i data-icon="calendar"></i>24 дек</span></div>
      </article>
      <article class="board-card" data-rose-kanban-card tabindex="0" data-id="103">
        <h4 class="board-card-title">Иконки статусов заказов</h4>
        <div class="board-card-meta"><span><i data-icon="calendar"></i>28 дек</span></div>
      </article>
    </div>
  </section>
  <section class="board-column" aria-labelledby="apps-kanban-progress" data-rose-kanban-column="progress" data-rose-kanban-limit="2">
    <header class="board-column-header">
      <span class="board-column-dot tone-info"></span>
      <h3 id="apps-kanban-progress">В работе</h3>
      <span class="board-column-count">2<span class="board-column-limit"> / 2</span></span>
    </header>
    <div class="board-cards" data-rose-kanban-cards>
      <article class="board-card" data-rose-kanban-card tabindex="0" data-id="104">
        <h4 class="board-card-title">Перенос уведомлений на очередь</h4>
        <div class="board-card-meta"><span><i data-icon="calendar"></i>21 дек</span></div>
      </article>
      <article class="board-card" data-rose-kanban-card tabindex="0" data-id="105">
        <h4 class="board-card-title">Расчёт НДС в счетах</h4>
        <div class="board-card-meta"><span><i data-icon="calendar"></i>14 дек</span></div>
      </article>
      <div class="board-drop">Перетащите задачу сюда</div>
    </div>
  </section>
</div>
<p class="sr-only" id="apps-kanban-help">Чтобы перенести задачу с клавиатуры: перейдите на карточку, нажмите Пробел или Enter, стрелками выберите место, снова Пробел или Enter — положить, Escape — отменить.</p>
```

### Классы {#kanban-classes}

| Класс | Что делает |
| --- | --- |
| `board` | Доска: колонки в ряд (`minmax(16rem, 1fr)`), прокрутка вбок, прилипание колонок. |
| `board-column` | Колонка («лунка»). |
| `board-column-header` | Шапка колонки: точка, заголовок, счётчик, кнопка действия. |
| `board-column-dot` + `tone-*` | Цветная точка статуса. |
| `board-column-count` | Счётчик карточек; пересчитывается модулем. |
| `board-column-limit` | Лимит внутри счётчика: `<span class="board-column-limit"> / 3</span>` (пробел перед «/» нужен). |
| `board-cards` | Список карточек колонки. |
| `board-card` | Карточка. |
| `board-card-title` | Название задачи (`<h4>`). |
| `board-card-text` | Короткое описание. |
| `board-card-meta` | Нижняя строка: срок, счётчики, `avatar-group` справа. |
| `board-labels` > `board-label` + `tone-*` | Метки задачи. |
| `board-progress` (+ `board-progress-label`, внутри `.progress progress-sm`) | Чек-лист: подпись, счёт и полоса. |
| `board-drop` | Подсказка в конце колонки, например «Перетащите задачу сюда». Карточки встают перед ней. |
| `sprint-meter` | Шапка спринта внутри `.page-header`: даты, `.progress`, процент. |

### Атрибуты {#kanban-attrs}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-kanban` | `.board` | Корень модуля. |
| `data-rose-kanban-column="id"` | `.board-column` | Колонка. Значение — ваш идентификатор статуса; приходит в событие как `to.dataset.roseKanbanColumn`. |
| `data-rose-kanban-limit="N"` | колонка | Лимит карточек (WIP). Без атрибута берётся число из `.board-column-limit`. |
| `data-rose-kanban-cards` | `.board-cards` | Список, куда встают карточки. |
| `data-rose-kanban-card` | `.board-card` | Переносимая карточка. `tabindex="0"` модуль добавит сам, если забыли. |
| `data-over` | `.board-column-count` | Карточек больше лимита (красный счётчик). Серверная разметка ставит его сама, если лимит уже превышен. |
| `data-overdue` | `.board-card` | Оформление просроченной задачи (только стили). |
| `data-done` | `.board-card` | Оформление готовой задачи (только стили). |
| `data-dragging` | карточка, `.board` | Ставит модуль: карточку несут (она скрыта, на её месте плейсхолдер). |
| `data-ghost`, `data-lifted` | копия карточки в `<body>` | Ставит модуль: копия, которая летит за курсором. |
| `data-grabbed` | карточка | Ставит модуль: карточка взята с клавиатуры. |
| `data-dragover` | колонка | Ставит модуль: колонка под курсором. |
| `data-placeholder` | `.board-drop` | Ставит модуль: пунктирное место вставки. |
| `data-rose-kanban-live` | невидимый `div` в `<body>` | Область `aria-live`, которую модуль создаёт сам при первом использовании. |

Остальные `data-*` на карточке (`data-id`, `data-assignee`, `data-due` …) — ваши, модуль их не читает.

### Перенос: мышь, палец, клавиатура {#kanban-input}

| Способ | Как работает |
| --- | --- |
| Мышь | Нажать и сдвинуть больше чем на 4 px. Карточка «отрывается» и летит за курсором, на месте вставки — пунктирный плейсхолдер. У края доски включается автопрокрутка. |
| Палец | Сначала задержать палец на карточке (250 мс) — иначе это прокрутка доски и страницы. Пока карточка «в руке», страница под пальцем не прокручивается. |
| Клавиатура | Фокус на карточке, Пробел или Enter — взять; ←/→ — в соседнюю колонку; ↑/↓ — вверх и вниз; Home/End — в начало и конец колонки; Пробел или Enter — положить; Escape — вернуть на место. Уход фокуса кладёт карточку там, где она стоит. |

Перенос не начинается на ссылках, кнопках, полях, `<summary>`, `<label>` и `[contenteditable]` внутри карточки. Скрытые карточки (`hidden`) при переносе не занимают места, и стрелки их пропускают. Анимации выключаются при `prefers-reduced-motion`.

### События и функции {#kanban-api}

| Что | Описание |
| --- | --- |
| `rose:kanban:move` | Карточку положили в новое место. Событие на карточке, всплывает. `detail`: `{ board, card, from, to, index, fromIndex }`; `from` и `to` — элементы колонок, `index` — позиция среди **всех** карточек колонки назначения (с учётом скрытых), `fromIndex` — прежняя позиция. Если карточка осталась на месте, события нет. |
| `moveKanbanCard(card, column, index?)` | Переносит карточку из кода (без индекса — в конец), обновляет счётчики и шлёт `rose:kanban:move`. Возвращает `true`, если карточка сдвинулась. |
| `refreshKanban(корень = document)` | Пересчитывает счётчики и добавляет `tabindex`. Вызывайте после того, как скрипт добавил, убрал или скрыл карточки. |

С клавиатуры событие приходит один раз — когда карточку положили, а не на каждый шаг. Escape событие не вызывает.

> **Важно.** Лимит колонки ничего не запрещает: счётчик краснеет, а скринридер слышит «Лимит превышен», но карточка всё равно ложится. Хотите жёсткий лимит — проверяйте на сервере и откатывайте перенос (см. ниже).

### Сохранение на сервере {#kanban-backend}

Сервер рисует доску из своих данных: колонки по статусам, карточки по порядку.

```jinja
<div class="board" role="group" aria-label="Доска задач" data-rose-kanban>
  {% for col in columns %}
  <section class="board-column" aria-labelledby="col-{{ col.id }}"
           data-rose-kanban-column="{{ col.id }}"{% if col.limit %} data-rose-kanban-limit="{{ col.limit }}"{% endif %}>
    <header class="board-column-header">
      <span class="board-column-dot tone-{{ col.tone }}"></span>
      <h3 id="col-{{ col.id }}">{{ col.title }}</h3>
      <span class="board-column-count"{% if col.limit and col.cards|length > col.limit %} data-over{% endif %}>{{ col.cards|length }}{% if col.limit %}<span class="board-column-limit"> / {{ col.limit }}</span>{% endif %}</span>
    </header>
    <div class="board-cards" data-rose-kanban-cards>
      {% for card in col.cards %}
      <article class="board-card" data-rose-kanban-card tabindex="0" data-id="{{ card.id }}">
        <h4 class="board-card-title">{{ card.title }}</h4>
      </article>
      {% endfor %}
    </div>
  </section>
  {% endfor %}
</div>
```

Изменение сохраняется по событию `rose:kanban:move`. Если сервер отказал, верните карточку на место — `moveKanbanCard()` шлёт то же событие, поэтому поставьте флаг, чтобы не зациклиться:

```js
import { moveKanbanCard, toast } from '@rose-ui/js';

const board = document.querySelector('[data-rose-kanban]');
let rollingBack = false;

board.addEventListener('rose:kanban:move', async (event) => {
  if (rollingBack) return;
  const { card, from, to, index, fromIndex } = event.detail;
  try {
    const response = await fetch(`/api/tasks/${card.dataset.id}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ column: to.dataset.roseKanbanColumn, position: index }),
    });
    if (!response.ok) throw new Error(String(response.status));
  } catch {
    rollingBack = true;
    moveKanbanCard(card, from, fromIndex); // вернуть на прежнее место
    rollingBack = false;
    toast({ title: 'Не удалось перенести задачу', tone: 'danger' });
  }
});
```

> **Совет.** Просите у сервера идемпотентную команду «поставь задачу N в колонку X на позицию P», а не «сдвинь на одну». Так быстрые переносы подряд не рассинхронизируют порядок.

Новая карточка из кода: вставьте `<article class="board-card" data-rose-kanban-card …>` в `[data-rose-kanban-cards]` и вызовите `refreshKanban()`.

### Что не входит в модуль {#kanban-scope}

Фильтры («Мои», «Просроченные»), поиск, сортировка, создание задач, левая панель проектов и виды «Список» и «Таймлайн» (классы `task-dot`, `gantt`, `gantt-grid`, `gantt-bar`, `gantt-track` и др.) — код страницы `apps/playground/src/pages/kanban.ts`. Он ставит `hidden` на карточки и вызывает `refreshKanban()`; данные берёт из `data-assignee`, `data-due`, `data-start`, `data-priority` на карточках. Берите его как образец.

### Частые ошибки {#kanban-mistakes}

- **Нет `data-rose-kanban-cards` или карточки не его прямые дочерние элементы.** Модуль видит только `data-rose-kanban-card` среди детей списка.
- **Заголовок карточки — ссылка, и за него карточку не взять.** Перенос не начинается на `a[href]`, кнопках и полях; тяните за свободную часть карточки или не делайте всю карточку интерактивной.
- **Счётчик собран из нескольких узлов.** Модуль меняет только первый текстовый узел внутри `.board-column-count`: число пишите первым, лимит — в `.board-column-limit` после него.
- **Лимит считают по видимым карточкам.** Модуль считает все карточки колонки, включая скрытые фильтром: лимит про реальную работу.
- **Нет отката при ошибке сервера.** Событие приходит после того, как карточка уже лежит на новом месте.
- **Скрипт добавил карточки, но счётчики не обновились.** Вызовите `refreshKanban()`.

## Календарь {#calendar}

Месяц, неделя и день, мини-месяц, список ближайших событий, фильтр календарей, карточка события и форма создания. События лежат в JSON внутри разметки; модуль раскладывает их по сеткам, считает номер недели и счётчики.

### Минимальная разметка {#calendar-markup}

Рабочий каркас: пустые контейнеры модуль заполнит сам при подключении. Чтобы страница не мигала, сервер может отдать уже построенные сетки — они должны совпадать с тем, что строит модуль (эталон: DOM страницы `/calendar.html` после загрузки).

```html
<div class="app-body" id="calendar" data-rose-calendar data-today="2026-12-16T13:40">
  <script type="application/json" data-rose-calendar-events>
    {
      "calendars": { "team": "neutral", "releases": { "tone": "success", "name": "Релизы" } },
      "events": [
        { "id": "ev-1", "date": "2026-12-16", "from": "10:00", "to": "10:30", "title": "Ежедневный стендап", "short": "Стендап", "calendar": "team", "attendees": ["Анна Ковалёва", "Дмитрий Орлов"] },
        { "id": "ev-2", "date": "2026-12-18", "title": "Релиз 4.3", "calendar": "releases", "place": "Релизная команда", "icon": "users" }
      ]
    }
  </script>

  <!-- Панель раздела: мини-месяц и календари -->
  <aside class="subnav" aria-label="Календарь">
    <div class="calendar-mini" role="group" aria-label="Декабрь 2026" data-rose-calendar-mini>
      <div class="calendar-mini-head">
        <button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Предыдущий месяц" data-rose-calendar-mini-nav="prev"><i data-icon="chevron-left"></i></button>
        <p class="calendar-mini-title">Декабрь 2026</p>
        <button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Следующий месяц" data-rose-calendar-mini-nav="next"><i data-icon="chevron-right"></i></button>
      </div>
      <div class="calendar-mini-grid"></div>
    </div>
    <p class="nav-heading">Мои календари</p>
    <div class="nav" role="group" aria-label="Мои календари" data-rose-toggle="multiple">
      <button class="nav-link" aria-pressed="true" data-rose-calendar-filter="team"><span class="nav-swatch tone-neutral"></span><span class="nav-text">Команда</span><span class="nav-meta">0</span></button>
      <button class="nav-link" aria-pressed="true" data-rose-calendar-filter="releases"><span class="nav-swatch tone-success"></span><span class="nav-text">Релизы</span><span class="nav-meta">0</span></button>
    </div>
  </aside>

  <main class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Календарь</h1>
        <p class="page-subtitle" data-rose-calendar-summary></p>
      </div>
      <div class="page-actions">
        <div class="btn-group" role="group" aria-label="Навигация по датам">
          <button type="button" class="btn btn-outline btn-icon tone-neutral" aria-label="Предыдущий месяц" data-rose-calendar-nav="prev"><i data-icon="chevron-left"></i></button>
          <button type="button" class="btn btn-outline tone-neutral" data-rose-calendar-nav="today">Сегодня</button>
          <button type="button" class="btn btn-outline btn-icon tone-neutral" aria-label="Следующий месяц" data-rose-calendar-nav="next"><i data-icon="chevron-right"></i></button>
        </div>
        <div class="tabs" data-rose-tabs>
          <div class="tab-list tab-list-pills" role="tablist" aria-label="Режим просмотра">
            <button class="tab" role="tab" id="cal-tab-month" aria-controls="cal-view-month" aria-selected="true">Месяц</button>
            <button class="tab" role="tab" id="cal-tab-week" aria-controls="cal-view-week" aria-selected="false">Неделя</button>
            <button class="tab" role="tab" id="cal-tab-day" aria-controls="cal-view-day" aria-selected="false">День</button>
          </div>
        </div>
        <button class="btn" data-rose-modal-open="new-event"><i data-icon="plus"></i>Событие</button>
      </div>
    </div>

    <p class="sr-only" role="status" aria-live="polite" data-rose-calendar-live></p>

    <div class="grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-6">
      <div role="tabpanel" id="cal-view-month" aria-labelledby="cal-tab-month" data-rose-calendar-view="month">
        <section class="card" aria-labelledby="cal-month">
          <div class="card-header">
            <h2 class="card-title" id="cal-month" data-rose-calendar-title></h2>
            <span class="badge badge-dot tone-brand" data-rose-calendar-count="today"></span>
          </div>
          <div class="card-body-flush overflow-hidden">
            <div class="calendar" role="group"></div>
          </div>
        </section>
      </div>

      <div role="tabpanel" id="cal-view-week" aria-labelledby="cal-tab-week" data-rose-calendar-view="week" hidden>
        <section class="card" aria-labelledby="cal-week">
          <div class="card-header">
            <div>
              <h2 class="card-title" id="cal-week" data-rose-calendar-title></h2>
              <p class="card-description" data-rose-calendar-sub></p>
            </div>
          </div>
          <div class="card-body-flush overflow-x-auto"><div class="calendar-week" role="group"></div></div>
        </section>
      </div>

      <div role="tabpanel" id="cal-view-day" aria-labelledby="cal-tab-day" data-rose-calendar-view="day" hidden>
        <section class="card" aria-labelledby="cal-day">
          <div class="card-header">
            <div>
              <h2 class="card-title" id="cal-day" data-rose-calendar-title></h2>
              <p class="card-description" data-rose-calendar-sub></p>
            </div>
          </div>
          <div class="card-body-flush overflow-x-auto"><div class="calendar-week" role="group"></div></div>
        </section>
      </div>

      <section class="card" aria-labelledby="cal-upcoming">
        <div class="card-header">
          <div class="flex items-center gap-3">
            <h2 class="card-title" id="cal-upcoming">Ближайшие события</h2>
            <span class="badge" data-rose-calendar-count="upcoming"></span>
          </div>
          <button type="button" class="link-arrow" data-rose-calendar-more="Свернуть" aria-expanded="false">Весь список<i data-icon="arrow-right"></i></button>
        </div>
        <div class="card-body"><div data-rose-calendar-upcoming="6"></div></div>
      </section>
    </div>
  </main>
</div>

<!-- Создание события: форма в <dialog>, id корня — в значении атрибута -->
<dialog id="new-event" class="modal" aria-labelledby="new-event-title">
  <form method="dialog" class="contents" data-rose-calendar-form="calendar">
    <div class="modal-header">
      <h2 class="modal-title" id="new-event-title">Новое событие</h2>
      <button type="button" class="modal-close" data-rose-modal-close aria-label="Закрыть"><i data-icon="x"></i></button>
    </div>
    <div class="modal-body grid gap-4">
      <div class="field"><label class="label" for="ev-title">Название</label><input class="input" id="ev-title" name="title" required /></div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="field"><label class="label" for="ev-cal">Календарь</label>
          <select class="select" id="ev-cal" name="calendar"><option value="team">Команда</option><option value="releases">Релизы</option></select></div>
        <div class="field"><label class="label" for="ev-date">Дата</label><input class="input" id="ev-date" name="date" type="date" required /></div>
        <div class="field"><label class="label" for="ev-from">Начало</label><input class="input" id="ev-from" name="from" type="time" value="11:00" /></div>
        <div class="field"><label class="label" for="ev-to">Окончание</label><input class="input" id="ev-to" name="to" type="time" value="12:00" /></div>
      </div>
      <div class="field"><label class="label" for="ev-place">Место или ссылка</label><input class="input" id="ev-place" name="place" /></div>
      <label class="choice justify-between"><span>Весь день</span><input type="checkbox" role="switch" class="switch" name="allDay" /></label>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
      <button class="btn" value="create">Создать событие</button>
    </div>
  </form>
</dialog>
```

Месяц, неделя и день — это три панели `[data-rose-calendar-view]`; можно оставить только нужные (например, один месяц). Панели недели и дня — один компонент `.calendar-week`, у дня одна колонка. Видимой при загрузке считается первая панель без `hidden`; если вкладок нет, панели переключаются самим модулем.

### Данные событий {#calendar-data}

JSON лежит в `<script type="application/json" data-rose-calendar-events>` внутри корня (либо в атрибуте `data-events` корня). Допустим и просто массив событий — тогда тон берётся из поля события.

Верхний уровень: `{ "calendars": {…}, "events": […] }`.

| Поле | Что значит |
| --- | --- |
| `calendars` | Ключ календаря → тон (`"neutral"`, `"success"`, `"info"`, `"warning"`, `"danger"`, `"brand"`) или `{ "tone": "success", "name": "Релизы" }`. Имя нужно карточке события; если его нет, берётся подпись `.nav-text` переключателя. |
| `events[].title` | Название. Обязательно. |
| `events[].date` | Дата `YYYY-MM-DD`. Обязательно; неверная дата (`2026-02-31`) отбрасывает событие. |
| `events[].from` | Начало `HH:MM`. Нет — событие «на весь день». |
| `events[].to` | Окончание `HH:MM`. Нет, неверно или раньше начала — событие длится 30 минут. |
| `events[].short` | Короткая подпись для ячейки месяца и строки «весь день». |
| `events[].calendar` | Ключ календаря: задаёт тон, имя и участвует в фильтре. |
| `events[].tone` | Тон, если `calendar` не задан. |
| `events[].place` | Место или пометка — в дне, в списке ближайших и в карточке. |
| `events[].icon` | Значок места: `map-pin` (по умолчанию), `globe`, `users`. |
| `events[].attendees` | Имена участников — карточка покажет их с аватарами. |
| `events[].id` | Идентификатор для `data-rose-calendar-event`. Без него — `e0`, `e1` … по порядку. Задавайте свой: он нужен, чтобы сервер узнал событие при удалении. |

Если в ячейке месяца больше трёх событий, видны два и кнопка «+N ещё», которая открывает этот день. Пересекающиеся события в неделе и дне делят ширину колонки по полосам.

### Атрибуты {#calendar-attrs}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-calendar` | корень (обычно `.app-body`) | Корень модуля; в нём и панель с мини-месяцем, и страница. |
| `data-today="2026-12-16"` | корень | «Сегодня»; с временем (`2026-12-16T13:40`) на сегодняшнем дне рисуется линия «сейчас». Без атрибута — текущая дата браузера. Все даты считаются в UTC как календарные дни, часовых поясов нет. |
| `data-date="2026-12-16"` | корень | Выбранный день при загрузке (по умолчанию — «сегодня»). |
| `data-hours="9-19"` | корень | Границы шкалы часов; шкала сама растёт под события вне диапазона. |
| `data-events` | корень | JSON событий в атрибуте — вместо `<script>`. |
| `data-rose-calendar-events` | `<script type="application/json">` | Данные событий. |
| `data-rose-calendar-view="month\|week\|day"` | панель вида | Панель; это же `role="tabpanel"` вкладки (`aria-controls` вкладки указывает на `id` панели). |
| `data-rose-calendar-title` | внутри панели | Заголовок периода («Декабрь 2026», «14–20 декабря 2026»). |
| `data-rose-calendar-sub` | внутри панели недели и дня | Подзаголовок: «51-я неделя года · 12 событий», «Сегодня · 4 события». |
| `data-rose-calendar-count="today"` | внутри панели | «Сегодня: 4 события». |
| `data-rose-calendar-count="upcoming"` | где угодно | Число показанных ближайших событий. |
| `data-rose-calendar-nav="prev\|next\|today"` | кнопки | Листают текущий вид; `aria-label` у стрелок меняется вместе с видом. |
| `data-rose-calendar-mini` | мини-месяц | Мини-месяц; следует за основным видом. Внутри `.calendar-mini-title` и `.calendar-mini-grid`. |
| `data-rose-calendar-mini-nav="prev\|next"` | кнопки | Листают только мини-месяц. |
| `data-rose-calendar-date="YYYY-MM-DD"` | кнопка | Открыть этот день (в мини-месяце модуль рисует такие кнопки сам). |
| `data-rose-calendar-show="day\|week\|month"` | кнопка с `data-rose-calendar-date` | Заодно переключить вид. |
| `data-rose-calendar-filter="ключ"` | кнопка в группе `data-rose-toggle="multiple"` | Показ и скрытие календаря с `aria-pressed`. `.nav-meta` внутри показывает число событий месяца. `aria-pressed="false"` в разметке — календарь скрыт сразу. |
| `data-rose-calendar-summary` | любой элемент | «24 события в декабре · сегодня среда, 16 декабря». |
| `data-rose-calendar-upcoming="6"` | контейнер | Список ближайших событий; значение — сколько показывать (по умолчанию 6). |
| `data-rose-calendar-more="Свернуть"` | кнопка | «Весь список»: раскрывает ближайшие без лимита; значение — подпись в раскрытом виде. Кнопка скрыта, если событий не больше лимита. |
| `data-rose-calendar-live` | `<p role="status">` | Озвучивает новый период и число событий. |
| `data-rose-calendar-form` | `<form>` в `<dialog>` | Форма создания события. Значение — `id` корня (без значения берётся первый календарь на странице). Поля по `name`: `title`, `calendar`, `date`, `from`, `to`, `place`, `allDay`. |
| `data-rose-calendar-event="id"` | кнопка события | Клик открывает карточку события. Модуль рисует такие кнопки в сетках и списке сам. |

### Классы {#calendar-classes}

| Класс | Что делает |
| --- | --- |
| `calendar` | Сетка месяца: 7 колонок, внутри `calendar-head` (дни недели) и `calendar-day`. При ширине меньше 42rem события сворачиваются в точки. |
| `calendar-day` | Ячейка дня. `data-outside` — день соседнего месяца, `data-weekend`, `data-selected`, `aria-current="date"` — сегодня. |
| `calendar-date` | Число в ячейке. |
| `calendar-event` + `tone-*` | Событие в ячейке месяца и в строке «весь день» (кнопка). |
| `calendar-more` | Кнопка «+2 ещё». |
| `calendar-mini` (`-head`, `-title`, `-grid`, `-dow`, `-day`) | Мини-месяц. У `calendar-mini-day`: `data-outside`, `data-events` (есть события), `data-selected`, `data-range` (дни открытой недели), `aria-current="date"`. |
| `calendar-week` | Неделя и день. На нём `--calendar-days` (7 или 1), `--calendar-hour` (высота часа), `--calendar-hours` (число часов шкалы). |
| `calendar-week-head`, `-gutter`, `-day`, `-dow`, `-num` | Шапка: дни недели и числа. |
| `calendar-week-allday`, `-cell` | Полоса «весь день». |
| `calendar-week-body`, `-hours`, `-col` | Тело: шкала часов и колонки дней (`data-weekend`, `aria-current="date"`). |
| `calendar-week-event` + `tone-*` | Событие с временем. `--from` — часов от начала шкалы, `--span` — длительность; при пересечении `--lane` и `--lanes`; `data-short` — короткое. |
| `calendar-week-event-title`, `-time`, `-meta` | Части события. |
| `calendar-week-now` | Линия «сейчас» (`--from`). |
| `event-list-title`, `event-list`, `event-row` + `tone-*` | Список ближайших событий. |
| `event-date` (`-day`, `-dow`), `event-body`, `event-title`, `event-link`, `event-meta` | Части строки списка. |
| `event-card` (`-title`, `-facts`, `-row`, `-label`, `-text`, `-sub`, `-swatch`, `-people`, `-foot`) | Карточка события; создаётся модулем в `<body>`. |

Как выглядят дни, события и список — решает стиль оформления: в «Лепестке» дни — мягкие плитки, в «Рельсе» — жёсткая сетка.

### Карточка события, создание, удаление {#calendar-card}

- Событие в сетке или списке — `<button data-rose-calendar-event="id" aria-haspopup="dialog">`, а не ссылка: страница не прыгает.
- Клик открывает карточку рядом с событием (на телефоне, при ширине меньше 40rem, — шторка снизу): название, дата и время, место, календарь, участники и кнопки «Удалить» и «Закрыть». Повторный клик по событию закрывает карточку.
- «Удалить» убирает событие из данных, сеток, счётчиков и списка и показывает тост с «Отменить»; отмена возвращает событие на то же место.
- Форма создания: неверное поле не даёт закрыть окно (сообщения «Введите название», «Укажите дату», «Укажите время начала», «Окончание должно быть позже начала»). Успех — событие в данных и сетках, тост «Событие добавлено» (если оно вне видимых дней — с кнопкой «Показать»). При открытии окна в поле `date` подставляется выбранный день. Переключатель `allDay` отключает поля времени.
- Если календарь нового события скрыт фильтром, фильтр включится сам, чтобы событие было видно.
- Данные в `<script>` обновляются при каждом изменении, так что подмена части страницы их не теряет.

### События и функции {#calendar-api}

События приходят на корень `[data-rose-calendar]`.

| Что | `detail` | Когда |
| --- | --- | --- |
| `rose:calendar:change` | `{ date, view }` | Сменили день или вид (`date` — `YYYY-MM-DD`, `view` — `month`, `week` или `day`). |
| `rose:calendar:add` | `{ event }` | Событие добавлено: из формы, из `addCalendarEvent()` **или возвращено кнопкой «Отменить» после удаления**. |
| `rose:calendar:remove` | `{ event }` | Событие удалено: кнопкой «Удалить» или `removeCalendarEvent()`. |
| `rose:calendar:card-open` | `{ id, event }` | Открыли карточку события. |
| `rose:calendar:card-close` | `{ id }` | Карточку закрыли. |

`event` — тот самый объект, что лежит в данных календаря (поля из таблицы выше).

| Функция | Что делает |
| --- | --- |
| `showCalendar(root, { date?, view? })` | Показывает день и (или) вид. `date` — строка `YYYY-MM-DD` или `Date`. |
| `addCalendarEvent(root, event)` | Добавляет событие в данные и текущий вид. Возвращает событие или `null`, если данные неверны. |
| `removeCalendarEvent(root, id)` | Удаляет событие по `id`. Возвращает его данные или `null`. |
| `openCalendarEvent(root, id)` | Открывает карточку события, если его кнопка сейчас видна. Возвращает `true` или `false`. |
| `closeCalendarEvent()` | Закрывает открытую карточку (она одна на всю страницу) и возвращает фокус на событие. |
| `isoWeekNumber(date)` | Номер недели ISO 8601 для `Date`. |
| `eventsLabel(n)` | «нет событий», «1 событие», «2 события», «5 событий». |

`root` во всех функциях — элемент `[data-rose-calendar]`.

### Данные с сервера {#calendar-backend}

Сервер кладёт события в JSON. В Jinja `tojson` экранирует `<`, `>` и `&`, поэтому `</script>` в названии события ничего не сломает; в других шаблонизаторах экранируйте `<` как `<` сами.

```jinja
<div class="app-body" id="calendar" data-rose-calendar data-today="{{ now.strftime('%Y-%m-%dT%H:%M') }}">
  <script type="application/json" data-rose-calendar-events>{{ {"calendars": calendars, "events": events} | tojson }}</script>
  …
</div>
```

Сохранение — по событиям. Помните, что «Отменить» после удаления шлёт `rose:calendar:add` с тем же событием, поэтому создание на сервере делайте идемпотентным (по `id`).

```js
const calendar = document.getElementById('calendar');

calendar.addEventListener('rose:calendar:add', async (event) => {
  const created = event.detail.event; // { title, date, from?, to?, calendar?, place?, id? }
  const response = await fetch('/api/events', {
    method: 'PUT', // создаёт или обновляет по id
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(created),
  });
  if (response.ok && !created.id) created.id = (await response.json()).id;
});

calendar.addEventListener('rose:calendar:remove', (event) => {
  const { id } = event.detail.event;
  if (id) fetch(`/api/events/${id}`, { method: 'DELETE' });
});
```

События, созданные формой, приходят без `id`. В примере `id` из ответа записан в тот же объект `event`, который лежит в данных календаря, — тогда `rose:calendar:remove` для этого события придёт уже с `id`; иначе сервер сообщит идентификатор при следующей загрузке страницы. Внутренние идентификаторы кнопок (`e0`, `e1` …) от этого не меняются, поэтому для `openCalendarEvent()` и `removeCalendarEvent()` у событий из формы остаются прежние.

Откатывать неудавшееся сохранение модуль не умеет: покажите `toast()` с ошибкой; убрать событие из интерфейса можно кнопкой «Удалить» в его карточке.

У модуля нет загрузки событий «по диапазону»: данные другого месяца отдайте страницей целиком (htmx, Turbo) или добавьте через `addCalendarEvent()`.

### Доступность {#calendar-a11y}

- События и дни мини-месяца — настоящие `<button>`: Tab, Enter и Пробел работают. Стрелками по ячейкам сетки ходить нельзя.
- Карточка события — `role="dialog"` с `aria-labelledby`, фокус не выходит за неё (Tab ходит по кругу). Escape, клик снаружи, листание и смена вида закрывают карточку; фокус возвращается на событие.
- Кнопки мини-месяца имеют `aria-label` вида «16 декабря 2026, 4 события»; сегодняшний день — `aria-current="date"`.
- Область `[data-rose-calendar-live]` озвучивает новый период, тосты — добавление и удаление.
- Вкладки видов — `role="tablist"` / `role="tab"` со стрелками, Home и End.

### Частые ошибки {#calendar-mistakes}

- **Нет `[data-rose-calendar-live]`.** Смена периода будет молчать для скринридера.
- **У вкладки нет `aria-controls` или у панели нет `id`.** Модуль не найдёт вкладку при переходе из мини-месяца или «+N ещё».
- **В панели нет `.calendar` (месяц) или `.calendar-week` (неделя, день).** Модуль строит сетки именно внутри них.
- **Нет `data-today`.** «Сегодня» берётся из браузера: тесты и снимки становятся нестабильными, а у сервера и клиента разные «сегодня».
- **Форма вне корня календаря и без значения `data-rose-calendar-form`.** Модуль найдёт первый календарь на странице; при нескольких календарях укажите `id` корня.
- **Ключ `calendar` события не совпал с `data-rose-calendar-filter`.** Событие не получит тон и не будет скрываться фильтром.
- **Серверные сетки отличаются от тех, что строит модуль.** Модуль их не трогает до первого действия пользователя, а потом перестраивает: разметка «прыгнет». Берите эталон из `/calendar.html` или оставьте контейнеры пустыми.
- **События без `id`, а сервер ждёт идентификатор при удалении.** Задавайте `id` в данных.

## Чат {#chat}

Мессенджер: список диалогов, лента с композером, карточка собеседника, поиск, действия «без звука», «в архив» и «удалить». Модуль переключает диалоги, принимает и добавляет реплики, ведёт непрочитанные; сами сообщения приходят с вашего сервера.

### Разметка {#chat-markup}

Корень — `[data-rose-chat]` (обычно `.app-body`); на нём `data-view="list"`. Диалог состоит из нескольких частей (шапка, лента, карточка собеседника); у всех частей одного диалога одинаковый `data-rose-chat-panel="ключ"`, части невыбранных диалогов — `hidden`.

```html
<div class="app-body" data-rose-chat data-view="list">
  <!-- Список диалогов -->
  <aside class="subnav" aria-label="Диалоги" style="--rose-subnav-w: 19rem">
    <div class="subnav-header">
      <p class="subnav-title">Диалоги</p>
      <button class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Новый диалог" data-rose-modal-open="chat-new"><i data-icon="plus"></i></button>
    </div>
    <div class="subnav-search">
      <div class="input-group">
        <i data-icon="search"></i>
        <input class="input input-sm" type="search" placeholder="Поиск по сообщениям" aria-label="Поиск по диалогам" autocomplete="off" data-rose-chat-search />
      </div>
    </div>
    <ul class="chat-list">
      <li>
        <a class="chat-item" href="#" data-rose-chat-open="anna" aria-current="true">
          <span class="avatar" data-status="online">АК</span>
          <span class="chat-item-body">
            <span class="chat-item-row"><span class="chat-item-name">Анна Ковалёва</span><time class="chat-item-time">10:42</time></span>
            <span class="chat-item-row"><span class="chat-item-text">Договорились, до встречи!</span></span>
          </span>
        </a>
      </li>
      <li>
        <a class="chat-item" href="#" data-rose-chat-open="design" data-unread>
          <span class="avatar avatar-square">ДЗ</span>
          <span class="chat-item-body">
            <span class="chat-item-row"><span class="chat-item-name">Команда «Дизайн»</span><time class="chat-item-time">10:15</time></span>
            <span class="chat-item-row"><span class="chat-item-text">Дмитрий: Релиз перенесли на среду</span><span class="badge badge-solid" aria-label="Непрочитанных: 3">3</span></span>
          </span>
        </a>
      </li>
    </ul>
    <div class="chat-list-empty" data-rose-chat-empty hidden>
      <p class="chat-list-empty-title">Ничего не найдено</p>
    </div>
    <p class="sr-only" role="status" data-rose-chat-status></p>
  </aside>

  <main class="page">
    <div class="page-header">
      <h1 class="page-title">Сообщения</h1>
      <div class="page-actions">
        <button class="btn btn-outline tone-neutral" data-rose-chat-read-all><i data-icon="check-double"></i>Прочитать все</button>
      </div>
    </div>

    <div class="messenger">
      <section class="card messenger-main" aria-label="Диалог">
        <header class="chat-head">
          <button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral chat-back" data-rose-chat-back aria-label="К списку диалогов"><i data-icon="arrow-left"></i></button>

          <div class="chat-head-who" data-rose-chat-panel="anna">
            <span class="avatar" data-status="online">АК</span>
            <div class="chat-head-info">
              <h2 class="chat-head-name">Анна Ковалёва</h2>
              <p class="chat-head-status" data-status="online">в сети</p>
            </div>
          </div>
          <div class="chat-head-who" data-rose-chat-panel="design" hidden>
            <span class="avatar avatar-square">ДЗ</span>
            <div class="chat-head-info">
              <h2 class="chat-head-name">Команда «Дизайн»</h2>
              <p class="chat-head-status">5 участников</p>
            </div>
          </div>

          <!-- Действия: относятся к открытому диалогу -->
          <div class="dropdown" data-rose-dropdown>
            <button class="btn btn-ghost btn-icon tone-neutral" data-rose-dropdown-trigger aria-label="Действия с диалогом"><i data-icon="ellipsis"></i></button>
            <div class="dropdown-menu" role="menu" data-align="end">
              <button class="dropdown-item" role="menuitem" data-rose-chat-action="profile">
                <i data-icon="user"></i>
                <span data-rose-chat-if="!profile">Открыть профиль</span>
                <span data-rose-chat-if="profile" hidden>Скрыть профиль</span>
              </button>
              <button class="dropdown-item" role="menuitem" data-rose-chat-action="mute">
                <i data-icon="bell-off"></i>
                <span data-rose-chat-if="!muted">Отключить уведомления</span>
                <span data-rose-chat-if="muted" hidden>Включить уведомления</span>
              </button>
              <button class="dropdown-item" role="menuitem" data-rose-chat-action="archive"><i data-icon="archive"></i>В архив</button>
              <div class="dropdown-divider"></div>
              <button class="dropdown-item dropdown-item-danger" role="menuitem" data-rose-chat-action="delete" data-rose-chat-confirm="chat-delete"><i data-icon="trash"></i>Удалить диалог</button>
            </div>
          </div>
        </header>

        <div class="chat-log" role="log" aria-live="polite" aria-label="Переписка с Анной Ковалёвой" tabindex="0" data-rose-chat-log data-rose-chat-panel="anna">
          <div class="chat">
            <div class="chat-divider">Сегодня</div>
            <div class="chat-msg">
              <span class="avatar avatar-sm">АК</span>
              <div class="chat-stack justify-items-start">
                <p class="chat-bubble">Доброе утро! Хочу обсудить макеты новой карточки заказа.</p>
                <span class="chat-meta"><b class="chat-author">Анна</b>09:58</span>
              </div>
            </div>
            <div class="chat-msg" data-from="me">
              <div class="chat-stack">
                <p class="chat-bubble">Доброе утро! Давайте в 11:00.</p>
                <span class="chat-meta"><b class="chat-author">Вы</b>10:02</span>
              </div>
            </div>
          </div>
        </div>
        <div class="chat-log" role="log" aria-live="polite" aria-label="Переписка: Команда «Дизайн»" tabindex="0" data-rose-chat-log data-rose-chat-panel="design" hidden>
          <div class="chat">…</div>
        </div>

        <div class="chat-foot">
          <form class="chat-composer" data-rose-chat-form>
            <textarea rows="1" placeholder="Напишите сообщение…" aria-label="Сообщение" enterkeyhint="send"></textarea>
            <button type="submit" class="btn btn-icon btn-sm" aria-label="Отправить"><i data-icon="send"></i></button>
          </form>
          <p class="chat-hint"><kbd class="kbd">Enter</kbd> — отправить, <kbd class="kbd">Shift Enter</kbd> — новая строка</p>
        </div>
      </section>

      <!-- Карточка собеседника: от 90rem рядом с лентой, уже — шторкой -->
      <aside class="card chat-profile" aria-label="О собеседнике">
        <button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral chat-profile-close" aria-label="Закрыть профиль" data-rose-chat-action="profile"><i data-icon="x"></i></button>
        <div class="chat-profile-pane" data-rose-chat-panel="anna">
          <div class="chat-profile-head">
            <span class="avatar avatar-xl" data-status="online">АК</span>
            <h2 class="chat-profile-name">Анна Ковалёва</h2>
            <p class="chat-profile-role">Руководитель продукта</p>
          </div>
          <dl class="chat-profile-facts">
            <div><dt>Почта</dt><dd>anna@rose.ru</dd></div>
          </dl>
        </div>
        <div class="chat-profile-pane" data-rose-chat-panel="design" hidden>…</div>
      </aside>
    </div>
  </main>
</div>

<!-- Подтверждение удаления: имя подставит модуль, «Удалить» отдаёт ему returnValue="delete" -->
<dialog id="chat-delete" class="modal modal-sm" aria-labelledby="chat-delete-title" data-rose-static>
  <div class="modal-body grid justify-items-center gap-3 pt-6 text-center">
    <span class="icon-tile tone-danger"><i data-icon="trash"></i></span>
    <h2 class="modal-title" id="chat-delete-title">Удалить диалог?</h2>
    <p class="text-fg-muted">Переписка с <b class="text-fg" data-rose-chat-name></b> будет удалена без возможности восстановления.</p>
  </div>
  <div class="modal-footer justify-stretch [&>.btn]:flex-1">
    <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close autofocus>Отмена</button>
    <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
  </div>
</dialog>
```

Обязательный минимум — корень, пункты `[data-rose-chat-open]`, части с `data-rose-chat-panel`, лента `[data-rose-chat-log]` и форма `form[data-rose-chat-form]` с `<textarea>`. Остальное (поиск, карточка собеседника, действия) подключается по необходимости.

### Атрибуты {#chat-attrs}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-chat` | корень (`.app-body`) | Корень модуля. |
| `data-view="list\|dialog"` | корень | Что видно на узком экране (меньше `lg`): список или диалог. Сервер отдаёт `list`, модуль переключает. На широком видны оба. |
| `data-profile="open\|closed"` | корень | Выбор пользователя «показать профиль»; ставит модуль, сбрасывается при смене ширины. |
| `data-empty` | корень | Ставит модуль, когда диалогов не осталось. |
| `data-rose-chat-today="Сегодня"` | корень | Подпись разделителя дня, который модуль добавляет в ленту. |
| `data-rose-chat-open="ключ"` | пункт списка (`a.chat-item`) | Открывает диалог. Ключ — ваш идентификатор диалога. |
| `data-rose-chat-panel="ключ"` | шапка, лента, карточка собеседника | Часть диалога. Видны части открытого диалога, остальные получают `hidden`. |
| `aria-current="true"` | `.chat-item` | Открытый диалог. Ставит модуль; на сервере — у первого открытого. |
| `data-unread` | `.chat-item` | Есть непрочитанные. Число модуль берёт из `.badge` в пункте; без бейджа — считает за 1. |
| `data-muted` | `.chat-item` и части диалога | Диалог без звука; модуль добавит значок `.chat-muted`. |
| `data-rose-chat-log` | `.chat-log` | Лента. Внутри — `.chat`; если его нет, реплики пишутся прямо в ленту. |
| `data-rose-chat-form` | `<form class="chat-composer">` | Композер: Enter отправляет, Shift+Enter переносит строку, пустое не отправляется. |
| `data-rose-chat-search` | `<input type="search">` | Поиск по диалогам. |
| `data-rose-chat-empty` | `hidden`-блок | Показывается, когда поиск ничего не нашёл. |
| `data-rose-chat-status` | `<p role="status" class="sr-only">` | Озвучивает число найденных диалогов. |
| `data-rose-chat-none` | `hidden`-блок | Показывается, когда диалогов нет совсем. |
| `data-rose-chat-back` | кнопка `.chat-back` | «К списку» на узком экране. |
| `data-rose-chat-read-all` | кнопка | Отметить все диалоги прочитанными. |
| `data-rose-chat-action="profile\|mute\|archive\|delete"` | кнопка | Действие над диалогом: часть, в которой лежит кнопка (`data-rose-chat-panel`), определяет диалог; у общих кнопок — открытый. |
| `data-rose-chat-confirm="id окна"` | кнопка `delete` | Перед удалением спросить в `<dialog>`; подтверждение — кнопка `data-rose-modal-close="delete"`. |
| `data-rose-chat-name` | в окне подтверждения | Сюда модуль подставляет имя собеседника. |
| `data-rose-chat-if="muted\|!muted\|profile\|!profile"` | любой элемент | Виден только в этом состоянии (подпись пункта меню меняется вместе с состоянием). |

### Классы {#chat-classes}

| Класс | Что делает |
| --- | --- |
| `chat-list` > `chat-item` | Список диалогов в `.subnav` и пункт-ссылка. |
| `chat-item-body`, `chat-item-row`, `chat-item-name`, `chat-item-time`, `chat-item-text` | Части пункта: имя, время, превью последней реплики. |
| `chat-muted` | Значок «без звука». |
| `chat-list-empty` (+ `chat-list-empty-title`) | Пустой результат поиска или пустой список. |
| `messenger` > `messenger-main` + `chat-profile` | Раскладка: диалог и карточка собеседника. |
| `chat-head` (`-who`, `-info`, `-name`, `-status`), `chat-back` | Шапка диалога. |
| `chat-log` > `chat` | Прокручиваемая лента. |
| `chat-msg` (`data-from="me"` — своя) > `avatar` + `chat-stack` | Группа реплик одного автора. |
| `chat-bubble`, `chat-meta`, `chat-author` | Реплика, подпись со временем, имя автора (виден в «Рельсе»). |
| `chat-divider` | Разделитель дня («Сегодня»). |
| `chat-empty` | Подсказка пустого диалога. |
| `chat-typing` (`-label`, `-dot`) | Пузырь «печатает…». |
| `chat-file` (`-icon`, `-body`, `-name`, `-size`) | Вложение в реплике; пузырь — `<div class="chat-bubble">`. |
| `chat-foot`, `chat-composer`, `chat-hint` | Нижняя часть: поле ввода и подсказка. |
| `chat-profile` (`-pane`, `-head`, `-name`, `-role`, `-actions`, `-title`, `-facts`, `-close`) | Карточка собеседника; `.chat-profile-close` нужна, когда она выезжает шторкой. |
| `chat-bubble[data-find]` | Реплика, найденная поиском по диалогу (подсвечивает код страницы). |

### События и функции {#chat-api}

События приходят на корень `[data-rose-chat]`, кроме `rose:chat:send` — он на форме (и всплывает до корня).

| Событие | `detail` | Когда |
| --- | --- | --- |
| `rose:chat:open` | `{ key, item, previous }` | Открыли диалог. |
| `rose:chat:back` | `{ key }` | Вернулись к списку (узкий экран). |
| `rose:chat:send` | `{ text, key }` | Пользователь отправил текст. **Отменяемое**: `preventDefault()` — реплика в ленту не добавляется, её покажет приложение. Поле ввода очищается в любом случае. |
| `rose:chat:message` | `{ key, bubble, from }` | В ленту добавлена реплика (`from` — `me` или `them`). |
| `rose:chat:unread` | `{ count }` | Изменилась сумма непрочитанных. |
| `rose:chat:search` | `{ query, found }` | Применён поиск по диалогам. |
| `rose:chat:create` | `{ key, item }` | Создан диалог. |
| `rose:chat:mute` | `{ key, muted, item }` | Включили или выключили «без звука». |
| `rose:chat:archive` / `rose:chat:restore` | `{ key, item }` | Диалог ушёл в архив / вернулся. |
| `rose:chat:delete` | `{ key, item }` | Диалог удалён. |
| `rose:chat:profile` | `{ open, sheet }` | Открыли или закрыли карточку собеседника (`sheet` — шторкой). |

| Функция | Что делает |
| --- | --- |
| `appendChatMessage(chat, key, { text, from?, time?, author?, avatar? })` | Добавляет реплику в конец ленты диалога и возвращает пузырь. `from`: `'me'` (по умолчанию) или `'them'`; `time` — подпись времени (без неё берётся текущее и при необходимости добавляется разделитель «Сегодня»); `author` — имя над группой (в «Рельсе») и префикс превью; `avatar` — инициалы собеседника. Подряд идущие реплики одного автора склеиваются. Чужая реплика в невидимом диалоге увеличивает счётчик непрочитанных. |
| `setChatTyping(chat, key, typing, author?)` | Индикатор «печатает…» в ленте и в шапке. Реплика через `appendChatMessage()` убирает его сама. |
| `createChat(chat, { key, name, initials?, avatarClass?, status?, presence?, role?, facts?, preview? })` | Создаёт пустой диалог: пункт в начале списка, шапка, лента с подсказкой, карточка собеседника. Если ключ уже есть — ничего не дублирует. |
| `openChat(chat, key, { focus?, history? })` | Открывает диалог. `false`, если такого нет. |
| `showChatList(chat, { focus?, history? })` | На узком экране возвращает к списку. |
| `activeChat(chat)` | Ключ открытого диалога или `null`. |
| `chatView(chat)` | `'list'` или `'dialog'`. |
| `chatUnreadCount(chat)` | Сумма непрочитанных. |
| `readAllChats(chat)` | Отметить все прочитанными. |
| `filterChats(chat, query?)` | Применить поиск; возвращает число найденных диалогов. |
| `setChatMuted(chat, key, muted?)`, `isChatMuted(chat, key)` | «Без звука»: без аргумента переключает. |
| `setChatProfile(chat, open?)`, `chatProfileOpen(chat)` | Карточка собеседника. |
| `archiveChat(chat, key)`, `restoreChat(chat, key, { open? })`, `deleteChat(chat, key)` | Архив, возврат из архива, удаление. Архивный диалог ждёт в памяти страницы; `createChat()` с тем же ключом тоже вернёт его на место. |
| `initChat(контейнер)` | Приводит разметку к согласованному состоянию — вызывается при подключении. |

`chat` — корневой элемент `[data-rose-chat]`.

### Данные с сервера {#chat-backend}

Первый экран — серверная разметка: пункты списка (с `data-unread` и бейджем, `data-muted`), части диалогов и последние реплики в каждой ленте. В модуле нет подгрузки старых сообщений и ленивой загрузки диалогов: рисуйте на сервере столько диалогов и реплик, сколько нужно, а историю подгружайте своим кодом.

Отправка. Вариант без задержки: дать модулю добавить реплику и сохранить параллельно.

```js
const chat = document.querySelector('[data-rose-chat]');

chat.addEventListener('rose:chat:send', (event) => {
  const { text, key } = event.detail;
  fetch(`/api/chats/${key}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }); // реплика уже в ленте
});
```

Вариант «сначала сервер»: отмените событие и добавьте реплику после ответа.

```js
import { appendChatMessage } from '@rose-ui/js';

chat.addEventListener('rose:chat:send', async (event) => {
  event.preventDefault(); // модуль реплику не добавит; поле он уже очистил
  const { text, key } = event.detail;
  const response = await fetch(`/api/chats/${key}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (response.ok) appendChatMessage(chat, key, { text });
});
```

Входящие сообщения (WebSocket, SSE, опрос) — тоже через `appendChatMessage()`:

```js
import { appendChatMessage, setChatTyping } from '@rose-ui/js';

socket.addEventListener('message', ({ data }) => {
  const { key, text, author, time } = JSON.parse(data);
  setChatTyping(chat, key, false);
  appendChatMessage(chat, key, { text, from: 'them', author, time });
});
```

Непрочитанные и прочее сохраняйте по событиям:

| Задача | Что слушать |
| --- | --- |
| Отметить диалог прочитанным на сервере | `rose:chat:open` (`detail.key`) |
| Число непрочитанных в заголовке вкладки | `rose:chat:unread` (`detail.count`) |
| «Без звука» | `rose:chat:mute` (`key`, `muted`) |
| Архив и удаление | `rose:chat:archive`, `rose:chat:restore`, `rose:chat:delete` (`key`) |
| Новый диалог | создайте на сервере и вызовите `createChat(chat, { key, name, … })`, затем `openChat(chat, key)` |

Если реплика приходит с явным `time`, разделитель дня модуль не добавляет — для истории рисуйте разделители (`.chat-divider`) на сервере.

### Доступность {#chat-a11y}

- Лента — `role="log"`, `aria-live="polite"`, `tabindex="0"` и `aria-label` («Переписка с …»).
- Открытый диалог в списке — `aria-current="true"`; число непрочитанных — `aria-label` на бейдже.
- Поиск: `aria-label` у поля, `[data-rose-chat-status]` озвучивает число найденных. Enter открывает первый найденный диалог, Escape очищает поле.
- Композер: Enter отправляет, Shift+Enter переносит строку; у `<textarea>` и кнопки отправки нужны `aria-label`.
- На узком экране диалог — отдельная запись истории (`history.pushState`): системная кнопка «Назад» и `[data-rose-chat-back]` возвращают к списку.
- Шторка профиля закрывается кнопкой `.chat-profile-close`, Escape и кликом за ней; пока она открыта, лента позади недоступна, фокус возвращается на кнопку меню.
- Значок «без звука» — `role="img"` с `aria-label="Уведомления отключены"`.

### Частые ошибки {#chat-mistakes}

- **Части диалога без `data-rose-chat-panel` или с другим ключом.** Они не переключаются вместе со списком.
- **Все диалоги без `hidden` на невыбранных частях.** При загрузке мелькнёт вся переписка; на сервере прячьте части невыбранных диалогов.
- **Ожидание, что `rose:chat:send` не очистит поле.** Поле очищается всегда; отмена события лишь не даёт модулю добавить реплику.
- **Загрузка истории через `appendChatMessage()` с `from: 'them'`.** В невидимом диалоге каждая реплика увеличит счётчик непрочитанных; историю рисуйте на сервере.
- **Бейдж непрочитанных без числа.** Модуль читает число из текста `.badge`; без бейджа `data-unread` считается за одно сообщение.
- **Корень `[data-rose-chat]` не содержит список и ленту одновременно.** Список и страница должны быть внутри одного корня (обычно `.app-body`).
- **Реплика собеседника без `chat-msg` и `chat-stack`.** Выравнивание и значки статуса оформляет `messenger.css` по этим классам; свои реплики — `data-from="me"` на `.chat-msg`.
