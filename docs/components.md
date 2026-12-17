# Компоненты — справочник классов

Живые примеры — в плейграунде (`npm run dev`): `components.html`, `forms.html`, `table.html`, `tables.html` (варианты таблиц),
`kanban.html`, `orders.html`, `products.html`, `discounts.html`, `calendar.html`, `chat.html`, `settings.html`, `invoice.html`, `pricing.html`, `404.html` и `error-400.html` … `error-504.html`,
`errors.html` (каталог страниц ошибок), `icons.html`; `preview.html` показывает любую страницу в рамке телефона, планшета или ноутбука. Любой «тонируемый» компонент принимает `tone-brand | neutral | success | warning | danger | info`.

| Компонент | Классы | Состояния / атрибуты |
| --- | --- | --- |
| Каркас | `app`, `sidebar`, `sidebar-header/brand/logo/brand-text/body/footer`, `sidebar-backdrop`, `app-content`, `topbar`, `topbar-search/actions`, `page`, `page-header/title/subtitle/actions`, `app-footer`, `auth`, `auth-card` | `<html data-sidebar="collapsed">`, `<html data-sidebar-open>` |
| Вход и ошибки | `auth` (страница), `auth-split` (раскладка «панель + форма»), `auth-aside` (боковая панель, только «Рельс»; `auth-aside-brand/logo/foot`, `auth-quote`, `auth-code`; на странице ошибки в «Рельсе» — `error-aside`: огромный бледный код фоном за карточкой, без кода — значок `error-aside-icon`), `auth-main`, `auth-card` (+ `auth-card-wide`), `auth-header`, `auth-logo`, `auth-title`, `auth-text`, `auth-form`, `auth-footer`, `auth-link`; страница 404: `error-code`, `auth-links-title`, `auth-links`, `auth-link-row` | «Лепесток»: одна мягкая карточка по центру на тёплом фоне; «Рельс»: от `lg` две колонки — графитовая панель с цитатой слева, строгая карточка справа |
| Страницы ошибок | `error-code` (цифры со значком), `error-actions` (ряд из 1–3 кнопок); каталог: `error-card` (+ `error-card-top/code/title/text/link`); строка файла `file-row` (+ `file-row-name/meta/actions`, внутри — `.progress`) | `data-state="uploading\|done\|error"` на `file-row`; страницу собирает шаблон `partials/error.html` |
| Навигация в сайдбаре | `nav-section`, `nav-heading`, `nav`, `nav-link`, `nav-text`, `nav-caret`, `nav-group` (`<details>`), `nav-sub`, `nav-sublink` | `aria-current="page"` |
| Кнопка | `btn` + `btn-soft/outline/ghost/link`, `btn-xs/sm/lg`, `btn-icon`, `btn-block`, `btn-group` | `disabled`, `aria-busy`, `aria-pressed` (в группе) |
| Карточка | `card`, `card-header(-plain)`, `card-title`, `card-description`, `card-actions`, `card-body(-flush)`, `card-footer`, `list`, `list-row`, `card-feature` (акцентная, вид задаёт стиль), `agenda` + `agenda-time`, `link-arrow` | |
| Формы | `field`, `label(-required)`, `hint`, `hint-error`, `hint-success`, `hint-row` (подсказка + счётчик в одну строку), `label-row` (подпись и ссылка справа), `input/select/textarea`, `input-sm/lg`, `input-group`, `input-addon`, `choice`, `checkbox`, `radio`, `switch`, `form-grid`, `form-row` | `aria-invalid="true"`, `data-valid` (успех), `disabled`, `readonly`, `required` |
| Раскладка формы | `form-section` (раздел с заголовком слева на широких экранах) > `form-section-title`, `form-section-text`; прилипающая панель действий `form-actions` (+ `form-actions-note`, скрыта на узких экранах); в `input-group` можно класть `kbd` (подсказка клавиши) | «Рельс»: у разделов сквозная нумерация «01 Основное», панель стыкуется с краем страницы; «Лепесток»: панель-«плавающая» таблетка |
| Панель инструментов | `toolbar` (ряд фильтров над списком или доской; поля внутри — на белой подложке), `toolbar-group`, `toolbar-search` | |
| Бейдж | `badge` + `badge-solid/outline/dot/square` | |
| Уведомление | `alert(-solid)`, `alert-content/title/text/close` | `data-rose-dismissible` |
| Аватар | `avatar` + `avatar-xs/sm/lg/xl/square`, `avatar-group` | `data-status="online\|away\|busy"` |
| Таблица | `table-wrap`, `table` + `table-compact/spacious/striped/bordered/static`, `table-scroll` + `table-sticky` / `table-sticky-col`, `table-cards`, `th-sort` (+ `th-sort-level` — номер уровня сортировки), `cell-num/actions/check/muted/user/title/sub`, `cell-edit` + `cell-input`, `table-toggle` + `tr.table-detail`, `<tfoot>` + `table-total`; панель массовых действий `table-bulk` (`-count/-actions/-clear`) | `aria-sort`, `th[data-sort-level]` / `[data-sort-dir]`, `th[data-col]` и `[data-col-off]` (скрытый столбец), `tr[aria-selected]` (отмечена флажком), `tr[aria-current="true"]` (открыта в панели деталей), `tr[data-rose-table-empty]` (заглушка «Ничего не найдено», внутри `.empty`) |
| Выпадающее меню | `dropdown`, `dropdown-menu`, `dropdown-item(-danger)`, `dropdown-label/divider/header` | `data-state="open"`, `data-align="end"`, `data-side="top"`, `data-rose-keep-open`; `role="dialog"` вместо `role="menu"` — панель с полями (Tab ходит по полям); за край окна меню не выходит |
| Модальное окно | `modal` (`<dialog>`) + `modal-sm/lg/xl/drawer`, `modal-header/title/description/close/body/footer`, `icon-tile` | `data-rose-static` |
| Вкладки | `tabs`, `tab-list(-pills)`, `tab`, `tab-panel` | `aria-selected`, `hidden` |
| Навигация | `breadcrumb`, `pagination`, `page-link`, `page-gap` | `aria-current`, `aria-disabled` |
| Индикаторы | `progress(-sm/-lg)` + `progress-bar` (`--value`), `spinner(-lg)`, `skeleton` (и `[data-skeleton]` внутри `[aria-busy="true"]`: места с цифрами и полосами становятся заглушками тех же размеров), `kbd`, `empty(-title/-text)`, `divider` | `[data-tooltip]`, `data-tooltip-side="bottom"` |
| KPI | `stat-group` (ряд плиток), `stat`, `stat-icon`, `stat-label`, `stat-value`, `stat-footer`, `stat-delta`, `stat-spark` (`<svg>` с `<polyline>`) | `data-trend="up\|down"` |
| Аккордеон | `accordion`, `accordion-item` (`<details>`, общий `name` — открыт только один), `accordion-trigger` (`<summary>`), `accordion-caret`, `accordion-content` | `open` |
| Лента событий | `timeline`, `timeline-item` (тонируется), `timeline-dot`, `timeline-body/title/meta` | |
| Шаги | `steps(-vertical)`, `step`, `step-marker`, `step-label` | `data-state="done\|current"` |
| Тосты | `toast-region`, `toast`, `toast-content/title/text/action/close` | JS `toast({title, text, tone, timeout, action})`, `data-rose-toast` |
| Чипы | `chip`, `chip-remove`, `chip-input` | тонируется, по умолчанию нейтральный; `data-rose-chips="name"` — ввод по Enter, Backspace, скрытые поля формы |
| Ползунок | `range` (`<input type="range">`) + `<output for="id">` | `--value` ставит JS |
| Загрузка файлов | `dropzone` (`<label>` с `<input type="file" class="sr-only">`) | `data-dragover`, `data-filled`; имена файлов — в `[data-rose-dropzone-files]` |
| Список «ключ — значение» | `desc-list` (`<dl>` > `<div>` > `dt` + `dd`) | |
| Канбан | `board`, `board-column`, `board-column-header`, `board-column-dot`, `board-column-count` (+ `board-column-limit`), `board-cards`, `board-card`, `board-card-title`, `board-card-text`, `board-card-meta`, `board-labels` > `board-label` (тонируется), `board-progress` (+ `board-progress-label`, внутри `.progress`), `board-drop` (место под перетаскиваемую задачу); шапка спринта `sprint-meter`; виды «Список» и «Таймлайн»: `task-dot` (точка статуса), `gantt` > `gantt-grid`, `gantt-columns`, `gantt-corner`, `gantt-day` (+ `gantt-month`), `gantt-group`, `gantt-label` (+ `-title/-meta`), `gantt-track` > `gantt-bar` (тонируется), `gantt-nodue` | `data-overdue` (просрочена), `data-done` (готова; заголовок зачёркнут), `data-over` на `board-column-count` (превышен лимит WIP); перенос — `data-rose-kanban*` (ниже); `--from/--span/--progress` на `gantt-bar`, `--days` на `gantt-grid`, `data-weekend` / `data-today` на днях шкалы |
| Календарь | `calendar`, `calendar-head`, `calendar-day`, `calendar-date`, `calendar-event` (тонируется), `calendar-more` («+2 ещё»); мини-месяц `calendar-mini(-head/-title/-grid/-dow/-day)`; неделя/день `calendar-week(-head/-allday/-body/-hours/-gutter/-day/-dow/-num/-cell/-col/-event/-event-title/-event-time/-event-meta/-now)`; список событий `event-list(-title)`, `event-row` (тонируется), `event-date(-day/-dow)`, `event-body/title/meta` | `data-outside`, `data-weekend`, `data-events`, `data-short`, `data-selected` (выбранный день), `data-range` (дни открытой недели в мини-месяце), `aria-current="date"`; `--calendar-days/-hour/-hours` на `.calendar-week`, `--from/--span/--lane/--lanes` на событии; сетка месяца при ширине < 42rem сама сворачивается в точки событий (`@container`) |
| Чат | `chat`, `chat-msg`, `chat-stack`, `chat-bubble`, `chat-meta`, `chat-author` (виден в «Рельсе»), `chat-divider`, `chat-composer`; раскладка `messenger`, `messenger-main`, `chat-head(-info/-name/-status)`, `chat-log`, `chat-foot`, `chat-hint`; вложение `chat-file(-icon/-body/-name/-size)`; список диалогов `chat-list`, `chat-item`, `chat-item-body/row/name/time/text`; карточка собеседника `chat-profile(-pane/-head/-name/-role/-actions/-title/-facts)`; собеседник в шапке `chat-head-who`, кнопка `chat-back`; «печатает…» `chat-typing(-label/-dot)`; «без звука» `chat-muted`; закрытие шторки профиля `chat-profile-close`; найденная реплика `chat-bubble[data-find]` | `data-from="me"`, `aria-current="true"` и `data-unread` на `.chat-item`; профиль виден от 90rem; < lg список и диалог показываются по очереди (`data-view` на `.app-body`, переключает модуль `chat`) |
| Палитра команд | `modal command` (`<dialog data-rose-command>`), `command-search/input/list/group/item/hint/empty/footer` | Ctrl/⌘ K, `aria-selected`, `data-keywords` |
| Панель раздела | `app-body` > `subnav` (+ `main.page`), `subnav-title`, `subnav-header` (заголовок с действием), `subnav-search`, `nav`/`nav-link`, `nav-heading`, `nav-meta`, `nav-swatch` (тонируется) | `aria-current="page"`, `aria-pressed` на `.nav-link` (пункт-переключатель с `data-rose-toggle="multiple"` на `.nav`); < lg — полоса таблеток |
| Быстрые фильтры | `filter-chips` (ряд, `data-rose-toggle`), `filter-chip` (`<button>`), `filter-chip-count`; панель фильтров (выпадающая) `dropdown-menu filter-panel` > `filter-group` (+ `dropdown-label`, `dropdown-item` с флажком/радио, `filter-option-count`), `filter-panel-footer`, счётчик на кнопке `filter-badge`; блоки над таблицей: `filter-bar` > `filter-field` (+ `filter-field-label`, `filter-field-grow`), `filter-range` (+ `filter-range-dash`), `filter-tokens` > `filter-token` (+ `-text/-label/-remove`), боковая панель `filter-layout` > `filter-sidebar` (+ `-head/-title/-close/-body/-foot/-apply/-open`), `filter-group-title`, `filter-option`, панель сортировки `sort-panel` > `sort-levels` > `sort-level` (+ `sort-level-label`) | `aria-pressed="true"`; `data-rose-toggle="multiple"` — несколько сразу; панель — `role="dialog"` и `data-rose-keep-open`, на кнопке `aria-haspopup="dialog"` |
| Панель деталей | `detail-layout` > `detail-layout-body` (список + панель; раскладка по ширине контейнера), `detail` (`<aside>`), `detail-header/eyebrow/close`, `detail-summary/client/title/sub/value/status`, `detail-section(-title)`, `detail-lines` + `detail-line-sum`, `detail-actions`; внутри — `desc-list` и `timeline` | `data-rose-dismissible` + `data-rose-dismiss-mode="hide"` — закрытие скрывает панель, список растягивается; `data-state="pending"` у пункта истории |
| Карточка товара | `product-grid` (сетка-контейнер), `card` + `product-card` (тонируется), `product-media` (плашка с иконкой или `<img>`), `product-flags` (метки «Мало», «Нет в наличии»), `product-body`, `product-info`, `product-category`, `product-title`, `product-sku`, `product-price-row`, `product-price`, `product-price-old`, `product-meta` (`product-rating`, `product-stock`), `product-actions` | `data-stock="low\|out"` на карточке; `data-view="grid\|list"` на сетке (вид ставит приложение, например по `rose:toggle:change`); построчный вид раскладывается по ширине сетки (`@container`) |
| Акция и промокод | `promo-card` (на `.card`), `promo-top`, `promo-period`, `promo-value` + `promo-unit`, `promo-title`, `promo-text`, `promo-usage` + `promo-usage-label` (внутри `.progress`); `promo-code` (`<code>` + кнопка `promo-code-copy`) | `data-copy` на кнопке хранит текст для копирования (буфер — на стороне приложения), `card-feature` делает акцию тёмной плиткой в «Лепестке» |
| Настройки: поля и строки | `form-fields` (сетка полей; в «Рельсе» — «подпись слева»), `field-wide` (на всю ширину); `setting-list` > `setting-row` (`<div>` или `<label>`) с `setting-text/title/hint`, `setting-group` (подпись группы строк) | `label.setting-row` кликабельна целиком; отключённый элемент гасит строку |
| Карточки выбора | `choice-cards` (сетка), `choice-card` (`<button>`), `choice-card-preview/body/title/text`, `choice-card-state` («Выбран»), `choice-card-mark` | `aria-pressed="true"` — выбранная; `data-rose-style-set` / `data-rose-theme-set` |
| Опасная зона | `card` + `card-danger` (рамка и заголовок тона danger; строки — `setting-list`) | |
| Тарифы | `plans-intro` (`plans-intro-text`, `plans-title`, `plans-lead`), `plans` (сетка), `article.card.plan` (+ `plan-featured card-feature` — рекомендуемый), `plan-head/name/flag/desc/price/amount/currency/period/note/features` | `li[data-off]` — недоступная возможность; `data-rose-toggle` + `[data-month][data-year]` — цена по периоду |
| Таблица сравнения | `table compare` + `<colgroup>` (`col[data-featured]` — столбец рекомендуемого плана, `th[data-featured]`), `compare-group` (строка-раздел, `<th colspan>`) | в ячейках иконки `check` / `minus` |
| Документ (счёт, акт) | `doc` (лист), `doc-head`, `doc-brand`, `doc-id`, `doc-kind`, `doc-title`, `doc-label`, `doc-parties`, `doc-party`, `doc-party-name`, `doc-line`, `doc-meta` (`<dl>`), `doc-table` (`table` в листе), `doc-summary`, `doc-words`, `doc-totals`/`doc-total`, `doc-note`, `doc-sign`/`doc-sign-item/-line`, `doc-foot` | печать: всегда светлая бумага (тему на время печати переключает `@rose-ui/js`), плотнее, чтобы счёт умещался на A4 |
| Стиль оформления | `<html data-style="petal\|rail">`, `.sidebar-card` | `data-rose-style-set` |
| Утилиты | `tone-*`, `scrollbar-none`, `numeric`, `font-display` | |
| Каталог значков | `glyph-grid` (сетка), `glyph` (плитка: значок + `glyph-name`), `glyph-empty` (ничего не найдено) | |
| Документация и справка | `copy-btn` (значки `copy` + `check`), `code-block` (+ `code-block-header`, `code-block-lang`, `code-block-pre`, подсветка `tok-*`), `docs-example` + `docs-preview` (живой пример над кодом), `docs-prose` (текст статьи), `docs-page` / `docs-layout` / `docs-toc` / `docs-pager` / `docs-actions` | `data-rose-copy`, `data-rose-copy-text` |

## Переписка (`data-rose-chat`)

Модуль `chat` из `@rose-ui/js` оживляет разметку мессенджера (`chat.html`). Корень — элемент
`[data-rose-chat]` (обычно `.app-body`, в нём и список диалогов, и страница с лентой); на нём же
`data-view="list|dialog"`. Пункт списка — `<a class="chat-item" href="#" data-rose-chat-open="ключ">`.
Диалог состоит из нескольких частей (собеседник в шапке, лента, карточка собеседника), у всех
частей одного диалога одинаковый `data-rose-chat-panel="ключ"`; части не выбранных диалогов — `hidden`.
Клик по пункту показывает части диалога, ставит `aria-current="true"` и снимает счётчик
непрочитанных (`data-unread` и `.badge`). На узком экране (< lg) показывается либо список, либо
диалог: разметка приходит с `data-view="list"`, после выбора модуль ставит `dialog`, а кнопка
`[data-rose-chat-back]` (класс `chat-back`, виден только < lg) возвращает к списку; фокус
переносится в ленту и обратно на пункт списка.

Композер — `form[data-rose-chat-form]` с `<textarea>`: Enter отправляет, Shift+Enter переносит строку,
пустое и состоящее из пробелов не уходит. Сообщение добавляется в конец ленты открытого диалога
(`[data-rose-chat-log]`), подряд идущие свои реплики склеиваются в одну группу, при необходимости
появляется разделитель «Сегодня»; поле очищается, лента прокручивается вниз, превью и время в
списке обновляются. У каждого диалога свой черновик. Событие `rose:chat:send` (`{ text, key }`)
отменяемое: тогда ленту наполняет приложение. Для ответов — `appendChatMessage(chat, key, { text,
from: 'them', author })` (чужая реплика в невидимом диалоге увеличивает счётчик и шлёт
`rose:chat:unread`) и `setChatTyping(chat, key, true, author)` для индикатора «печатает…».
`[data-rose-chat-read-all]` отмечает все диалоги прочитанными. Реплики, добавленные скриптом,
не требуют Tailwind-утилит: их выравнивание и значки статуса оформляет `messenger.css`. Автоответ
в `chat.html` — демонстрация (`apps/playground/src/pages/chat.ts`), в библиотеку он не входит.

Поиск по диалогам — поле `[data-rose-chat-search]` (в `chat.html` это `input` в `.subnav-search`): список
фильтруется по имени и последнему сообщению (регистр и «ё/е» не важны, должны совпасть все слова запроса),
Enter открывает первый найденный диалог, Escape очищает поле. Если ничего не найдено, показывается
`[data-rose-chat-empty]` («Ничего не найдено»), а `[data-rose-chat-status]` (`role="status"`, невидимый) озвучивает
число найденных; событие `rose:chat:search` (`{ query, found }`). Фильтр можно вызвать из кода: `filterChats(chat, query?)`.
Новый диалог создаёт `createChat(chat, { key, name, initials?, avatarClass?, status?, presence?, role? })`: пункт встаёт в начало списка,
к нему достраиваются шапка, пустая лента с подсказкой и карточка собеседника; повторный вызов с тем же ключом
ничего не дублирует. Событие `rose:chat:create` (`{ key, item }`). Выбор собеседника — окно `<dialog>` на странице
(`#chat-new`, открывается `data-rose-modal-open="chat-new"` от «+» и «Новое сообщение»): список людей и поиск по ним
собирает `src/pages/chat.ts`, готовый диалог открывается через `openChat()`. Первое сообщение в пустом
диалоге получает разделитель «Сегодня».

Действия с диалогом — кнопки `[data-rose-chat-action]` в меню «…» шапки и в карточке собеседника
(кнопка относится к диалогу своей части `data-rose-chat-panel`, у общих — к открытому). `profile` показывает и
прячет карточку собеседника: от 90rem она стоит рядом с лентой и открыта по умолчанию, уже — выезжает шторкой
поверх ленты (затемнение, кнопка `.chat-profile-close`, Escape и клик за шторкой закрывают, лента позади
недоступна, фокус возвращается на кнопку меню); выбор пользователя запоминает `data-profile="open|closed"` на
корне и сбрасывается при смене ширины. `mute` — «без звука»: `data-muted` на пункте списка и частях диалога,
значок `.chat-muted` в списке и после имени в шапке, счётчик непрочитанных приглушается, но не теряется.
`archive` убирает пункт из списка (переписка и черновик ждут в памяти), открытый диалог уступает место соседу:
на широком экране тот открывается, на узком показывается список; `restoreChat(chat, key, { open })` и
`createChat()` с тем же ключом возвращают диалог на прежнее место. `delete` стирает диалог вместе с лентой и
карточкой; с `data-rose-chat-confirm="id"` сперва открывается окно подтверждения (имя подставляется в
`[data-rose-chat-name]`, «Удалить» — кнопка с `data-rose-modal-close="delete"`). Подпись и значок пункта меню
следуют за состоянием через `[data-rose-chat-if="muted|!muted|profile|!profile"]` (скрытое получает `hidden`),
а когда диалогов не осталось, корень получает `data-empty`, `.messenger` прячется и показываются
`[data-rose-chat-none]`. События: `rose:chat:mute { key, muted }`, `rose:chat:archive` / `rose:chat:restore`
`{ key, item }`, `rose:chat:delete { key, item }`, `rose:chat:profile { open, sheet }`; сообщения пользователю
(тосты, «Отменить» после архива) показывает страница (`src/pages/chat.ts`).

На узком экране диалог занимает отдельную запись в истории браузера (`history.pushState`, ключ `roseChat`):
системная кнопка «Назад» и кнопка `[data-rose-chat-back]` возвращают к списку, «Вперёд» — снова в диалог, а лишний
шаг «Назад» уходит со страницы, как обычно. После перезагрузки запись приводится в порядок, а не остаётся «висеть».

## Диаграмма с периодом (`data-rose-chart`)

Модуль `chart` переключает данные столбчатой диаграммы. Столбики — обычные элементы
`[data-rose-chart-bar]` в колонках, дочерних для `[data-rose-chart-plot]`; в каждой колонке подпись
`[data-rose-chart-label]`. Данные периодов лежат в разметке, внутри корня `[data-rose-chart]`:
`<script type="application/json" data-rose-chart-data>` с `{ names, unit, periods: { year: { labels,
series, max, label, fields } } }` (`series[i][j]` — значение i-го столбика в j-й колонке, `max` — значение
для полной высоты, `fields` — тексты для `[data-rose-chart-field="имя"]`: заголовок, итоги, динамика).
Периоды выбираются кнопками или вкладками (`data-rose-tabs`) с `data-rose-chart-period="ключ"` —
в том числе стрелками. Колонок столько, сколько подписей: лишние убираются, новые копируют первую
и вырастают от нуля; высота меняется плавно за счёт `transition-[height]` на столбиках, а
`motion-reduce:transition-none` отключает анимацию при `prefers-reduced-motion`. Разметка уже нарисована для
периода по умолчанию (`data-period` на корне), поэтому страница не мигает. Событие
`rose:chart:change` (`{ period, previous }`); JS — `setChartPeriod(chart, period)`.

## Календарь (`data-rose-calendar`)

Модуль `calendar` оживляет месяц, неделю, день, мини-месяц и список ближайших событий
(`calendar.html`). Корень — `[data-rose-calendar]` (обычно `.app-body`: в нём и панель с мини-месяцем,
и страница); «сегодня» задаёт `data-today="2026-12-16"` (с временем — `2026-12-16T13:40`, тогда на
сегодняшнем дне рисуется линия «сейчас»), без атрибута берётся текущая дата. События лежат в разметке:
`<script type="application/json" data-rose-calendar-events>` (или `data-events` на корне) —
`{ "calendars": { "team": "neutral" }, "events": [{ "date", "from", "to", "title", "short", "calendar",
"place", "icon" }] }`; без `from` событие длится весь день, `short` — подпись для ячейки месяца,
тон берётся из `calendars` по ключу `calendar`. Панели видов — `[data-rose-calendar-view="month|week|day"]`
(они же `role="tabpanel"` вкладок `data-rose-tabs`); в них `[data-rose-calendar-title]`,
`[data-rose-calendar-sub]` и `[data-rose-calendar-count="today"]`.

Кнопки `[data-rose-calendar-nav="prev|next|today"]` листают текущий вид (месяц, неделя, день), подписи
стрелок меняются вместе с видом; заголовок, номер ISO-недели, «Сегодня: N событий», подзаголовок страницы
(`[data-rose-calendar-summary]`) и счётчики у календарей пересчитываются из данных и сходятся с тем, что в
сетке. Мини-месяц (`[data-rose-calendar-mini]`) следует за основным видом, его стрелки
(`[data-rose-calendar-mini-nav]`) листают только мини-месяц, а день (`[data-rose-calendar-date]`) открывает
этот день, неделю или месяц — смотря на каком виде страница. Переключатели `[data-rose-calendar-filter="ключ"]`
(`aria-pressed`, `data-rose-toggle`) скрывают календари. Форма `form[data-rose-calendar-form]` в `<dialog>`
(поля `title`, `calendar`, `date`, `from`, `to`, `place`, `allDay`) создаёт событие: оно попадает в данные, в
сетки и в список ближайших (`[data-rose-calendar-upcoming]`), показывается тост; неверное поле не даёт
закрыть диалог. Изменения объявляет `[data-rose-calendar-live]` (`role="status"`). События на корне:
`rose:calendar:change` (`{ date, view }`) и `rose:calendar:add` (`{ event }`); JS — `showCalendar(root, { date, view })`
и `addCalendarEvent(root, event)`.

События в сетках и в списке ближайших — кнопки `[data-rose-calendar-event="id"]` (`aria-haspopup="dialog"`), а не ссылки:
страница не прыгает вверх и не меняет адрес. Клик открывает карточку события рядом с ним (на телефоне — шторка снизу):
название, дата и время, место, календарь (цветная точка и название — из `calendars` в данных, где значением может
быть и `{ "tone", "name" }`, либо из подписи фильтра), участники (поле `attendees: ["Анна Ковалёва", …]`). Кнопки
«Удалить» (событие уходит из данных, сеток, счётчиков и списка, показывается тост с «Отменить» — отмена возвращает
событие на то же место) и «Закрыть»; Escape, клик снаружи, листание и смена вида закрывают карточку, фокус возвращается
на событие, Tab не выходит за карточку. Идентификатор `id` можно задать в данных, иначе это `e0`, `e1`… по порядку
загрузки. События на корне: `rose:calendar:card-open` (`{ id, event }`) / `rose:calendar:card-close` (`{ id }`) и `rose:calendar:remove`
(`{ event }`); JS — `openCalendarEvent(root, id)`, `closeCalendarEvent()` и `removeCalendarEvent(root, id)`. Кнопка
`[data-rose-calendar-more="Свернуть"]` («Весь список») разворачивает список ближайших событий без лимита и сворачивает
обратно (`aria-expanded`, подпись меняется на значение атрибута); если событий не больше лимита, кнопка скрыта.

Разметку первого экрана отдаёт сервер, и модуль её не трогает: перестраивается только то, что изменили
действия пользователя, поэтому страница не «прыгает» при загрузке (если контейнеры пусты, модуль построит их
сам). Сервер должен выдавать ту же разметку, что строит модуль, — в плейграунде это проверено тестом и сравнением
снимков.

## Таблица-список (`data-rose-table`)

Модуль `table` из `@rose-ui/js` оживляет списки на страницах «Пользователи», «Заказы», «Скидки» и «Товары»
(`table.html`, `orders.html`, `discounts.html`, `products.html`) и карточку «Последние заказы» на дашборде
(`index.html`). Корень — `[data-rose-table]` (таблица, карточка или вся `.app-body`, если фильтры стоят в боковой
панели); строки — `tbody tr`, для сетки карточек селектор
пишется в значении: `data-rose-table=".product-card"`. Размер страницы — `data-rose-table-page-size="7"` на корне.
Фильтр — любой элемент с `data-rose-filter="поле:значение"`: вкладка (`role="tab"`), таблетка (`aria-pressed`),
пункт меню (`aria-current`) или `<select data-rose-filter="поле">`. Значение сравнивается с `data-<поле>` строки
(там может быть несколько слов: `data-status="expired ended"`), значение `all` сбрасывает поле, разные поля
сочетаются по «И»; у поля без «Все» (например, «Сохранённые фильтры» в меню) повторный клик снимает фильтр.
Поиск — `<input type="search" data-rose-table-search>`: слова в любом порядке, без учёта регистра и «ё», по
тексту строки без меню действий (или по `data-search`). Текст «Показано 1–7 из 24» — элемент
`[data-rose-table-range]` (шаблон в значении: `{from}–{to} из {total}`), номера страниц модуль рисует в
`nav[data-rose-table-pagination]`; при единственной странице пагинация скрывается, при пустой выдаче под таблицей
остаётся «Нет результатов». «Выбрать все» в шапке (`thead .cell-check input`) отмечает строки текущей страницы с
учётом фильтров и показывает `indeterminate`, когда отмечена часть; строки, ушедшие из выдачи, теряют выбор.
Панель `[data-rose-table-bulk]` (`hidden` по умолчанию) показывает «Выбрано: `[data-rose-table-selected]`», пока что-то
отмечено, кнопка `[data-rose-table-clear]` снимает выбор. Заглушка — `[data-rose-table-empty]` (для таблицы модуль
нарисует `<tr>` сам); кнопка `[data-rose-table-reset]` сбрасывает фильтры и поиск. После любого изменения на корне
срабатывает `rose:table:change` (`{ selected, visible, total, page, pages, selectedRows, sort, sorts }`); `refreshTable(корень)`
перечитывает строки, добавленные из кода.

**Флажки и панель фильтров.** `<input type="checkbox" data-rose-filter="role:admin">` — флажок: несколько флажков одного
поля складываются по «ИЛИ» (строка проходит, если у неё есть любое из значений), разные поля — по «И»; радио
(`<input type="radio" data-rose-filter="group:sales">`), вкладки, таблетки и ссылки выбирают ровно одно значение поля.
Все элементы одного поля синхронизируются: флажок «Админ» и пункт меню «Админы» — одно состояние; когда выбрано
несколько значений, вкладки и ссылки поля ничего не показывают выбранным. Панель — выпадающий блок
(`.dropdown[data-rose-dropdown]`, меню с `role="dialog"` и `data-rose-keep-open`, на кнопке `aria-haspopup="dialog"`):
внутри групп `.filter-group` — строки `label.dropdown-item` с флажком или радио и необязательным `.filter-option-count`.
Элемент `[data-rose-table-filters]` вокруг кнопки и панели включает счётчик: `[data-rose-table-filter-count]`
показывает, сколько значений выбрано в полях панели, и прячется, когда их нет; `[data-rose-table-filters-clear]` —
«Сбросить», он снимает только поля этой панели (поиск и остальные фильтры остаются) и отключён, пока сбрасывать
нечего. В плейграунде панели стоят на «Пользователях» (роль, группа, активность), «Заказах» (статус, сегмент) и
на дашборде (статус последних заказов).

**Сортировка.** Заголовок — `<th>` с кнопкой `.th-sort` (или сам `th.th-sort` — модуль сделает его фокусируемым и
повесит Enter и Пробел). Столбец определяется так: `data-rose-sort="поле"` на `<th>` → значение берётся из
`data-sort-<поле>` (или `data-<поле>`) строки; без атрибута — из ячейки того же столбца: её `data-sort`, `<time datetime>`
или текст (аватары и меню не считаются). Значения разбираются сами: числа и суммы («24 900 ₽», «−15%», «#1048»), даты
(«12 дек 2026», «12 дек», «12.12.2026», ISO, «14:30») — как числа, остальное — как строки по правилам русского языка
(без учёта регистра и «ё»); числа идут перед текстом, пустое и «—» — всегда в конце. Равные значения остаются в исходном
порядке. Клик переключает: по возрастанию → по убыванию → исходный порядок; если в разметке уже стоит
`aria-sort` (строки должны прийти отсортированными так же — страница не «прыгает»), третий клик возвращает к нему, а
по самому этому столбцу — только туда и обратно. У `<th>` ставится `aria-sort` (у остальных снимается), стрелка в кнопке
меняется с «вверх-вниз» на «вверх» (по убыванию её переворачивает CSS). `<select data-rose-table-sort>` с
`<option value="price:asc">` / `value="sales:desc"` сортирует по `data-sort-<поле>` (пустое значение — исходный
порядок); он и заголовки отражают одну и ту же сортировку. Порядок работы: фильтр → сортировка → страница; смена
сортировки возвращает на первую страницу. Строки переставляются в DOM на месте, остальные узлы между ними остаются.

**Диапазоны, текст и активные фильтры.** Кроме значений есть ещё три вида условий; все они сочетаются с остальными
по «И». Диапазон числа или даты — пара полей `<input data-rose-filter-min="поле">` и `<input data-rose-filter-max="поле">`
(`type="number"` или `type="date"`; пустая граница — «без границы»; строки без значения под границы не подходят).
Значение строки берётся как при сортировке: `data-sort-<поле>` (для дат — `data-<поле>`), затем ячейка столбца, у которого
в `<th>` стоит `data-rose-sort="поле"` или `data-col="поле"`; даты принимаются в виде ISO, «12 дек 2026» и «12.12.2026»,
часовой пояс не участвует. Единица для подписи («50 000 ₽») — `data-rose-filter-unit="₽"` на любом предке поля.
Текстовый фильтр — `<input data-rose-filter-text="поле">`: в `data-<поле>` строки или в ячейке столбца должны найтись все
набранные слова (без учёта регистра и «ё»). Блок `[data-rose-table-active]` — пустой элемент, в который модуль кладёт
«токены» `.filter-token` по каждому выбранному значению, диапазону, тексту и поиску («Статус: Активные ×», «Сумма: от 1 000
до 50 000 ₽ ×», «Поиск: “анна” ×») и кнопку «Сбросить всё»; пока фильтров нет, блок скрыт. Крестик снимает ровно один
фильтр и передаёт фокус соседнему токену. Подпись поля — `data-rose-filter-label` на самом элементе или на группе вокруг
него (пустое значение — без подписи), иначе подпись группы (`aria-labelledby`, `aria-label`, `legend`, `.dropdown-label`,
`.filter-group-title`), иначе `aria-label` поля.

**Блоки фильтров (CSS).** Три готовых расположения, все — из классов `filter-chips.css`, одинаково работают в «Лепестке» и
«Рельсе» и в тёмной теме. (1) *Полоса* `.filter-bar` — поля в ряд над таблицей: `.filter-field` (`.filter-field-label` +
поле; `.filter-field-grow` растягивает поиск), `.filter-range` (два поля и тире `.filter-range-dash`) и под ней
`.filter-tokens[data-rose-table-active]`; на телефоне поля встают друг под другом. (2) *Выпадающая панель* — как раньше
(`.dropdown-menu.filter-panel`, `role="dialog"`), теперь в ней можно держать и диапазоны, и текстовые поля; низ панели —
`.filter-panel-footer`. (3) *Боковая панель* `.filter-layout > dialog.filter-sidebar` (с `data-rose-table-filters`): от `xl`
(80rem) это колонка слева от таблицы, уже — шторка, которую открывает обычный `data-rose-modal-open="id"` (закрывают
`data-rose-modal-close`, Esc и клик по затемнению; когда окно стало шире `xl`, модуль закрывает открытую шторку). Внутри —
`.filter-sidebar-head` / `-body` / `-foot`, группы `.filter-group` с заголовком `.filter-group-title` и строками
`label.filter-option`. Кнопка шторки стоит снаружи панели, поэтому счётчик и «Сбросить» связываются по id:
`data-rose-table-filter-count="#id"` и `data-rose-table-filters-clear="#id"`.

**Сортировка по нескольким уровням.** Shift + клик по заголовку добавляет столбец следующим уровнем (ещё раз — по
убыванию, затем уровень убирается); обычный клик сортирует только по этому столбцу, как раньше. Строки с равным значением
главного уровня упорядочивает следующий. У всех `<th>` уровней стоят `data-sort-level` (1, 2, …) и `data-sort-dir`, а при двух
и более уровнях в кнопке показывается номер `.th-sort-level`; `aria-sort` остаётся только у главного. Панель
`[data-rose-table-sort-panel]` (выпадающая, `role="dialog"`) даёт то же без клавиши Shift: модуль рисует в
`[data-rose-sort-levels]` строки «Сортировать по [поле] [↑/↓]» и «Затем по [поле] [↑/↓] [×]», поле на двух уровнях не
повторяется; кнопки `[data-rose-sort-add]` («Добавить уровень», отключена, пока нечего добавлять) и `[data-rose-sort-reset]`
(«Сбросить» — к сортировке из разметки) лежат в разметке, `[data-rose-table-sort-count]` показывает число уровней. Поля
панели — столбцы с `.th-sort` (подпись — текст заголовка) или скрытый `<select data-rose-sort-fields>` с
`<option value="поле">`. `<select data-rose-table-sort>` по-прежнему задаёт один уровень. В событии `rose:table:change`
`sorts` — все уровни (`[{ field | column, dir }]`, пусто — исходный порядок), а `sort` — только первый или `null`: так было
до многоуровневой сортировки, поле оставлено для совместимости.

В плейграунде все эти блоки собраны на странице `tables.html`, раздел «Фильтры, сортировка и колонки»: заказы с полосой
фильтров, токенами, панелью сортировки, выбором колонок и пагинацией; отдельные примеры — только колонки, только
сортировка и боковая панель фильтров со шторкой на телефоне. На рабочих страницах блоки подключены без полосы фильтров:
выпадающие «Фильтры» (диапазоны чисел и дат — в той же панели), «Сортировка» (`data-rose-table-sort-panel`), «Колонки»
(`data-rose-columns` + `data-rose-columns-persist`) и блок токенов `[data-rose-table-active]` над таблицей — `table.html`
(последний вход, скрытые по умолчанию «Группа» и «Добавлен»), `orders.html` (сумма, дата; скрыт «Сегмент»), `discounts.html`
(размер скидки, срок окончания; скрыт «Тип»); на `products.html` — карточки без колонок, панель сортировки собрана на
скрытом `<select data-rose-sort-fields>`, диапазоны цены и остатка. Подписи токенов задаёт `data-rose-filter-label` на
вкладках и меню («Статус», «Категория»), у группы чипов с пустым значением токена нет. Панель `.filter-panel` с полем
`type="date"` сама становится шире (два поля «дд.мм.гггг» в ряд). Столбец, скрытый по умолчанию, помечают в разметке
дважды — `data-col-hidden` на `th` и `data-col-off` на `th` и каждой ячейке: тогда страница не меняет вёрстку после JS.

Первый экран — серверная разметка: строки за пределами первой страницы приходят с `hidden`, пагинация и счётчики —
готовые (на `nav` стоит `data-rose-table-rendered="1/4"` — модуль не перерисовывает её, пока страница не сменилась),
поэтому страница не «прыгает» при загрузке; сервер должен отдавать ту же разметку, что рисует модуль.
Счётчики во вкладках и в меню — тот же текст, что в готовой разметке; чтобы они не расходились с данными после правок, их можно доверить модулю (`data-rose-table-count`, ниже). Полосы `table-striped` считаются по всем строкам, включая скрытые, — вместе с фильтрами их лучше не включать.

**Счётчики и правки строк.** Элемент с `data-rose-table-count="поле:значение"` (число на вкладке, в пункте меню, у флажка
в панели фильтров, в подзаголовке страницы) показывает, сколько строк имеют это значение: считаются все строки, фильтры и
поиск не в счёт; `all` или пустое значение — все строки. Необязательный `data-rose-table-count-forms="{n} позиция|{n} позиции|{n} позиций"`
ставит слово в нужной форме (1 / 2–4 / 5 и больше; без «{n}» число идёт перед словом). Пересчёт — при каждом обновлении
таблицы, в том числе после `refreshTable()`, поэтому «Все 24» и «Активные 16» остаются верными, когда строки добавляют,
удаляют или меняют (меняют `data-<поле>` и зовут `refreshTable`). Строка, вставленная в DOM из кода, встаёт в исходном
порядке там, где её вставили (первой — значит первой и после сортировки и возврата к исходному порядку), а
`revealTableRow(строка)` открывает страницу, на которой она оказалась (`false` — строку скрывают фильтры или поиск).
В плейграунде так работают действия «…» на страницах «Пользователи», «Скидки» и «Товары»: общую часть (меню по
`data-action`, подтверждение, удаление с «Отменить», копия строки) держит `apps/playground/src/pages/row-actions.ts`,
остальное — `users.ts`, `discounts.ts`, `products.ts`; в библиотеку это не входит — в настоящем приложении данные меняет сервер.

**Варианты таблиц** (страница `tables.html` — каждый вариант с живым примером). Модификаторы на `.table`: `table-compact`
и `table-spacious` — плотность (отступы считаются от `--rose-cell-py` стиля, поэтому «Лепесток» и «Рельс» уплотняются в
одну долю), `table-striped` — зебра (подсветка при наведении её перекрывает), `table-static` — без подсветки при
наведении (она есть у каждой таблицы), `table-bordered` — рамка вокруг таблицы и линии между столбцами. Прокрутка
внутри: `table-scroll` на `.table-wrap` задаёт высоту (`style="--table-h: 22rem"`; добавьте `tabindex="0"`,
`role="region"` и `aria-label`, чтобы её можно было прокручивать с клавиатуры), `table-sticky` на таблице закрепляет
шапку и `<tfoot>`, `table-sticky-col` — первый столбец при прокрутке вбок. Итоги — `<tfoot>` (метки в
`<th scope="row">`, суммы с `cell-num`), `table-total` выделяет строку «Итого». Раскрывающаяся строка: в основной —
кнопка `table-toggle` с `aria-expanded` и `aria-controls`, следом — `<tr class="table-detail" id="…" hidden>`
(показывает и прячет скрипт страницы, модуля для этого нет). Редактируемая ячейка — кнопка `cell-edit` с иконкой
`pencil`; поле ввода (`input input-sm cell-input`) и сохранение по Enter / отмену по Esc делает скрипт страницы.
`table-cards` превращает строки в карточки на экранах уже 640px: у ячеек `data-label` с подписью столбца, первая
ячейка без подписи становится заголовком карточки; `data-view="cards"` или `"table"` на таблице включает вид
принудительно. `th[scope="row"]` в `tbody` оформляется как обычная ячейка. Меню действий (`dropdown`) в строке
таблицы внутри `.table-wrap` обрезается краем обёртки: в `tables.html` скрипт страницы выводит его поверх обёртки
(`position: fixed` на время, пока оно открыто).

## Колонки таблицы (`data-rose-columns`)

Модуль `columns` из `@rose-ui/js` скрывает и показывает столбцы любой `<table>`; `data-rose-table` для этого не нужен
(но вместе с ним поиск и фильтры продолжают видеть текст скрытых ячеек). Столбцы называет заголовок: `<th data-col="ключ">`.
`data-col-required` — обязательный (флажок отключён, скрыть нельзя), `data-col-hidden` — скрыт по умолчанию. Последний
видимый столбец тоже скрыть нельзя. Управляет блок `[data-rose-columns="#id таблицы"]` — обычно выпадающая панель
`.dropdown` с `role="dialog"`; в значении можно указать id обёртки с одной таблицей, без значения берётся ближайшая
таблица с `th[data-col]` у общего родителя. Внутри блока: флажки `input[data-rose-column="ключ"]` (отмечен — виден),
`[data-rose-columns-all]` («Показать все»), `[data-rose-columns-reset]` («По умолчанию» — как в `data-col-hidden`) и
`[data-rose-columns-count]` (сколько столбцов скрыто, скрыт при нуле). Стартовое состояние флажков модуль приводит к
таблице сам.

Скрытый столбец — это атрибут `data-col-off` на `<th>` и ячейках во всех строках (`display: none` из `table.css`, работает и в
`.table-cards`; отступ у края карточки переходит к соседнему видимому столбцу). Атрибут, а не `hidden`: так скрыт только
вид, а текст ячеек по-прежнему участвует в поиске, фильтрах и сортировке. Ячейки с `colspan` («Ничего не найдено», детали
строки) сужаются на число скрытых столбцов под ними; строки, добавленные позже, получают то же состояние сами
(MutationObserver). Запоминание — `data-rose-columns-persist="ключ"` на таблице или управляющем блоке: выбор лежит в
`localStorage` как `rose:columns:ключ` (`{ hidden, visible }`; когда он совпал с умолчанием, запись удаляется; лишние ключи
и попытка скрыть обязательный или последний столбец игнорируются). Событие `rose:columns:change` на таблице —
`{ hidden: string[], visible: string[] }` (не при подключении). JS: `getHiddenColumns(table)`, `setHiddenColumns(table, ключи)`,
`resetColumns(table)`, `refreshColumns(корень)`.

**Мигание при загрузке.** Сохранённый выбор применяется при подключении модуля — до первой отрисовки, если скрипт
подключён обычным образом, но это всё же после HTML. Полностью защищает только сервер: столбцы, скрытые по умолчанию,
отдавайте сразу с `data-col-hidden data-col-off` на `<th>` и `data-col-off` на ячейках (в плейграунде так сделан столбец
«Канал»), а выбор пользователя храните в cookie и рендерите так же; тогда `localStorage` лишь дублирует его. Перетаскивание
столбцов и автоматический список флажков из заголовков не входят в модуль: список флажков пишется в разметке.

## Канбан: перенос карточек (`data-rose-kanban`)

Модуль `kanban` из `@rose-ui/js` делает доску живой (`kanban.html`). Корень — `.board[data-rose-kanban]`,
колонка — `.board-column[data-rose-kanban-column="id"]` (необязательный `data-rose-kanban-limit="3"` — лимит
WIP), список карточек — `.board-cards[data-rose-kanban-cards]`, карточка — `.board-card[data-rose-kanban-card]`
(с `tabindex="0"`; модуль добавит его сам, если забыли). Карточку можно взять мышью или пальцем: она
«отрывается» и летит за курсором, на месте вставки стоит пунктирный плейсхолдер (`.board-drop[data-placeholder]`),
колонка под курсором получает `data-dragover`, у края доски включается автопрокрутка. Палец сначала задерживается
на карточке (250 мс) — так прокрутка доски и страницы не мешает переносу; пока карточка «в руке», страница под
пальцем не прокручивается. Перенос начинается не на ссылках, кнопках и полях внутри карточки. Без анимаций —
при `prefers-reduced-motion`. С клавиатуры: фокус на карточке, Пробел или Enter — взять, ←/→ — в соседнюю колонку,
↑/↓ — вверх и вниз, Home/End — в начало и конец колонки, Пробел или Enter — положить, Escape — вернуть на место;
уход фокуса кладёт карточку там, где она стоит. Каждый шаг озвучивается через `aria-live` (невидимая область
`[data-rose-kanban-live]`, создаётся при первом использовании), в том числе превышение лимита.

Счётчик колонки (`.board-column-count`) пересчитывается сам — меняется только первый текстовый узел, поэтому
`.board-column-limit` внутри остаётся; `data-over` ставится, когда карточек больше лимита (из
`data-rose-kanban-limit` или, если атрибута нет, из числа в `.board-column-limit`). Считаются все карточки
колонки, в том числе скрытые фильтром (`hidden`): лимит про реальную работу, а не про то, что показано.
Скрытые карточки при переносе не занимают места и пропускаются стрелками. Подсказка `.board-drop` в конце
колонки остаётся последней. После переноса приходит событие `rose:kanban:move` на карточке (всплывает):
`{ board, card, from, to, index, fromIndex }` — `from`/`to` — элементы колонок, `index` — позиция среди всех
карточек колонки назначения; если карточка осталась на месте, события нет. Из кода: `moveKanbanCard(card,
column, index?)` и `refreshKanban(root?)` (после того как скрипт добавил, убрал или скрыл карточки).

Фильтры, поиск, сортировка, создание задач и виды «Список» / «Таймлайн» — не часть модуля, а код страницы
(`apps/playground/src/pages/kanban.ts`): он ставит `hidden` на карточки, переставляет их и строит списки из тех же
карточек по `data-assignee`, `data-due`, `data-start`, `data-priority`. Образец, как связать свою доску с модулем.
Левая панель страницы — тоже код страницы: проекты (`.subnav .nav-link[data-project]`, адрес `?project=…`) переключают
доску — у каждого проекта свои карточки, а карточки уходящего проекта сохраняются и возвращаются при возврате, — меняют
хлебную крошку, прогресс спринта и счётчики; быстрые фильтры «Мои» (`[data-scope="mine|unassigned|overdue"]`, адрес
`?filter=…`) включают соответствующую вкладку панели инструментов и наоборот, повторный клик возвращает «Все». Текущий
пункт отмечается `aria-current="page"`, адрес обновляется через `replaceState`, а открытие по прямой ссылке (в том числе
в новой вкладке, Ctrl/Cmd+клик оставлен браузеру) выбирает проект и фильтр сразу. Проекты кроме «Сайт 2.0» — демо-данные
в `PROJECTS` в `kanban.ts`.

## Страницы ошибок

Страница ошибки — это просто страница ошибки: код, короткий понятный заголовок, одна фраза человеческим языком
и не больше трёх кнопок — «Повторить», «Назад», «На главную» (на 401 и 419 — «Войти»). Без технических подробностей,
таймеров и форм. Каждая — отдельный файл плейграунда (`400`, `401`, `403`, `404`, `405`, `408`, `410`, `419`, `429`, `500`,
`502`, `503`, `504`, `offline`, `unsupported`) на общем шаблоне: `partials/error.html` (параметры `code`, `label`, `lead`,
`tail`, `icon`, `title`, `text`), затем кнопки в `error-actions`, затем `partials/error-end.html`. Цифры кода — «первая цифра,
значок, последняя»: значок стоит на месте средней цифры (у 404 это роза вместо нуля); у страниц без кода (`offline`,
`unsupported`) `lead` и `tail` пусты — значок один. Поведение кнопок — `apps/playground/src/pages/error.ts`:
`data-error-reload` («Повторить» — перезагрузка) и `data-error-back` («Назад», а если пришли не с сайта — на главную).

`errors.html` — каталог: сетка карточек со всеми страницами и живые примеры ошибок внутри интерфейса (сбой загрузки
данных, пустой поиск, нет прав, потеря сети, ошибки формы со сводкой, ошибка загрузки файла, отклонённый платёж, конфликт
сохранения, лимит тарифа, тосты ошибок) из `alert`, `empty`, `skeleton`, `toast`, `modal` и `card`; их сценарии — в
`src/pages/errors.ts`.
