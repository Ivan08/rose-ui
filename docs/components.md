# Компоненты — справочник классов

Живые примеры — в плейграунде (`npm run dev`): `components.html`, `forms.html`, `table.html`,
`icons.html`. Любой «тонируемый» компонент принимает `tone-brand | neutral | success | warning | danger | info`.

| Компонент | Классы | Состояния / атрибуты |
| --- | --- | --- |
| Каркас | `app`, `sidebar`, `sidebar-header/brand/logo/brand-text/body/footer`, `sidebar-backdrop`, `app-content`, `topbar`, `topbar-search/actions`, `page`, `page-header/title/subtitle/actions`, `app-footer`, `auth`, `auth-card` | `<html data-sidebar="collapsed">`, `<html data-sidebar-open>` |
| Навигация в сайдбаре | `nav-section`, `nav-heading`, `nav`, `nav-link`, `nav-text`, `nav-caret`, `nav-group` (`<details>`), `nav-sub`, `nav-sublink` | `aria-current="page"` |
| Кнопка | `btn` + `btn-soft/outline/ghost/link`, `btn-xs/sm/lg`, `btn-icon`, `btn-block`, `btn-group` | `disabled`, `aria-busy`, `aria-pressed` (в группе) |
| Карточка | `card`, `card-header(-plain)`, `card-title`, `card-description`, `card-actions`, `card-body(-flush)`, `card-footer`, `list`, `list-row` | |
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
| KPI | `stat`, `stat-icon`, `stat-label`, `stat-value`, `stat-footer`, `stat-delta` | `data-trend="up\|down"` |
| Утилиты | `tone-*`, `scrollbar-none`, `numeric` | |
