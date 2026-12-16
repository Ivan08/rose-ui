# Компоненты — справочник классов

Живые примеры — в плейграунде (`npm run dev`): `components.html`, `forms.html`, `table.html`,
`kanban.html`, `calendar.html`, `chat.html`, `settings.html`, `invoice.html`, `pricing.html`, `404.html`,
`icons.html`; `preview.html` показывает любую страницу в рамке телефона, планшета или ноутбука. Любой «тонируемый» компонент принимает `tone-brand | neutral | success | warning | danger | info`.

| Компонент | Классы | Состояния / атрибуты |
| --- | --- | --- |
| Каркас | `app`, `sidebar`, `sidebar-header/brand/logo/brand-text/body/footer`, `sidebar-backdrop`, `app-content`, `topbar`, `topbar-search/actions`, `page`, `page-header/title/subtitle/actions`, `app-footer`, `auth`, `auth-card` | `<html data-sidebar="collapsed">`, `<html data-sidebar-open>` |
| Навигация в сайдбаре | `nav-section`, `nav-heading`, `nav`, `nav-link`, `nav-text`, `nav-caret`, `nav-group` (`<details>`), `nav-sub`, `nav-sublink` | `aria-current="page"` |
| Кнопка | `btn` + `btn-soft/outline/ghost/link`, `btn-xs/sm/lg`, `btn-icon`, `btn-block`, `btn-group` | `disabled`, `aria-busy`, `aria-pressed` (в группе) |
| Карточка | `card`, `card-header(-plain)`, `card-title`, `card-description`, `card-actions`, `card-body(-flush)`, `card-footer`, `list`, `list-row`, `card-feature` (акцентная, вид задаёт стиль), `agenda` + `agenda-time`, `link-arrow` | |
| Формы | `field`, `label(-required)`, `hint`, `hint-error`, `input/select/textarea`, `input-sm/lg`, `input-group`, `input-addon`, `choice`, `checkbox`, `radio`, `switch`, `form-grid`, `form-row` | `aria-invalid="true"`, `disabled`, `readonly`, `required` |
| Бейдж | `badge` + `badge-solid/outline/dot/square` | |
| Уведомление | `alert(-solid)`, `alert-content/title/text/close` | `data-rose-dismissible` |
| Аватар | `avatar` + `avatar-xs/sm/lg/xl/square`, `avatar-group` | `data-status="online\|away\|busy"` |
| Таблица | `table-wrap`, `table` + `table-compact/striped/bordered`, `th-sort`, `cell-num/actions/check/muted/user/title/sub` | `aria-sort`, `tr[aria-selected]` |
| Выпадающее меню | `dropdown`, `dropdown-menu`, `dropdown-item(-danger)`, `dropdown-label/divider/header` | `data-state="open"`, `data-align="end"`, `data-side="top"`, `data-rose-keep-open` |
| Модальное окно | `modal` (`<dialog>`) + `modal-sm/lg/xl/drawer`, `modal-header/title/description/close/body/footer`, `icon-tile` | `data-rose-static` |
| Вкладки | `tabs`, `tab-list(-pills)`, `tab`, `tab-panel` | `aria-selected`, `hidden` |
| Навигация | `breadcrumb`, `pagination`, `page-link`, `page-gap` | `aria-current`, `aria-disabled` |
| Индикаторы | `progress(-sm/-lg)` + `progress-bar` (`--value`), `spinner(-lg)`, `skeleton`, `kbd`, `empty(-title/-text)`, `divider` | `[data-tooltip]`, `data-tooltip-side="bottom"` |
| KPI | `stat-group` (ряд плиток), `stat`, `stat-icon`, `stat-label`, `stat-value`, `stat-footer`, `stat-delta`, `stat-spark` (`<svg>` с `<polyline>`) | `data-trend="up\|down"` |
| Аккордеон | `accordion`, `accordion-item` (`<details>`, общий `name` — открыт только один), `accordion-trigger` (`<summary>`), `accordion-caret`, `accordion-content` | `open` |
| Лента событий | `timeline`, `timeline-item` (тонируется), `timeline-dot`, `timeline-body/title/meta` | |
| Шаги | `steps(-vertical)`, `step`, `step-marker`, `step-label` | `data-state="done\|current"` |
| Тосты | `toast-region`, `toast`, `toast-content/title/text/action/close` | JS `toast({title, text, tone, timeout, action})`, `data-rose-toast` |
| Чипы | `chip`, `chip-remove`, `chip-input` | тонируется, по умолчанию нейтральный; `data-rose-chips="name"` — ввод по Enter, Backspace, скрытые поля формы |
| Ползунок | `range` (`<input type="range">`) + `<output for="id">` | `--value` ставит JS |
| Загрузка файлов | `dropzone` (`<label>` с `<input type="file" class="sr-only">`) | `data-dragover`, `data-filled`; имена файлов — в `[data-rose-dropzone-files]` |
| Список «ключ — значение» | `desc-list` (`<dl>` > `<div>` > `dt` + `dd`) | |
| Канбан | `board`, `board-column`, `board-column-header`, `board-column-dot`, `board-cards`, `board-card`, `board-card-title`, `board-card-meta` | |
| Календарь | `calendar`, `calendar-head`, `calendar-day`, `calendar-date`, `calendar-event` (тонируется) | `data-outside`, `data-weekend`, `aria-current="date"` |
| Чат | `chat`, `chat-msg`, `chat-stack`, `chat-bubble`, `chat-meta`, `chat-divider`, `chat-composer` | `data-from="me"` |
| Палитра команд | `modal command` (`<dialog data-rose-command>`), `command-search/input/list/group/item/hint/empty/footer` | Ctrl/⌘ K, `aria-selected`, `data-keywords` |
| Панель раздела | `app-body` > `subnav` (+ `main.page`), `subnav-title`, `nav`/`nav-link`, `nav-heading`, `nav-meta`, `nav-swatch` (тонируется) | `aria-current="page"`; < lg — полоса таблеток |
| Стиль оформления | `<html data-style="petal\|rail">`, `.sidebar-card` | `data-rose-style-set` |
| Утилиты | `tone-*`, `scrollbar-none`, `numeric`, `font-display` | |
