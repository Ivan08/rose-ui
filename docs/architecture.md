# Архитектура Rose UI

## Цели

1. **Своя кодовая база.** Ориентир по составу и ощущению — TailAdmin, но без заимствования кода,
   разметки, иконок и палитры.
2. **Шаблонизатор, а не SPA-кит.** Основной сценарий — серверные шаблоны и HTML-партиалы. Поэтому
   стили — классы CSS, а поведение — data-атрибуты; фреймворки подключаются тонкими адаптерами поверх.
3. **Tailwind v4 как основа**, а не как зависимость компонентов: компоненты используют токены темы,
   а утилиты Tailwind остаются инструментом точечной доработки.

## Монорепозиторий

```
packages/
  css/      @rose-ui/css    — токены, base, компоненты, утилиты
  js/       @rose-ui/js     — поведения (TypeScript, без зависимостей)
  icons/    @rose-ui/icons  — Rose Icons (SVG → ESM + спрайт)
apps/
  playground/               — демо-страницы (Vite + @tailwindcss/vite)
docs/
```

npm workspaces; сборка: `icons → js → css → playground`.

## @rose-ui/css

### Слои

| Слой | Файл | Назначение |
| --- | --- | --- |
| `theme` | `theme.css` (`@theme static`) | палитры и семантические цвета → утилиты Tailwind (`bg-surface`, `text-fg-muted`, `bg-brand-600`) |
| `base` | `theme.css`, `base.css` | «ручки» `--rose-*`, роли тонов, тёмная тема, стили документа |
| `components` | `components/*.css` | классы компонентов |
| `utilities` | `utilities.css` (`@utility`) | `tone-*`, `scrollbar-none`, `numeric` |

Компоненты лежат в `@layer components`, значит **любая утилита сильнее компонента** без `!important`:
`<button class="btn rounded-full">` работает предсказуемо.

### Токены: три уровня

1. **Ручки** — `--rose-<палитра>-h` / `-c` (оттенок и насыщенность в OKLCH) для `brand`, `gray`,
   `success`, `warning`, `danger`, `info`. Плюс геометрия каркаса: `--rose-sidebar-w`,
   `--rose-header-h`, `--rose-content-max`.
2. **Палитры** `--color-<палитра>-50…950` вычисляются из ручек единой формулой светлоты — все палитры
   визуально согласованы. Бренд по умолчанию — приглушённая красная роза (`h=12, c=0.13`);
   `danger` сдвинут в тёплую киноварь (`h=33`) и сделан насыщеннее, чтобы не спорить с брендом.
   Серые слегка тёплые.
3. **Семантика** — то, что используют компоненты и что меняется в тёмной теме:
   - поверхности: `canvas` (фон страницы), `surface` (карточки), `surface-2/3` (ховер, подложки);
   - линии: `line`, `line-strong`; текст: `fg`, `fg-muted`, `fg-subtle`; `ring`, `overlay`;
   - роли тонов: `--rose-<тон>-solid | solid-hover | on | soft | soft-fg | line`.

В тёмной теме мягкие (`soft`) цвета смешиваются с поверхностью, а не с прозрачностью, — они
непрозрачны, и наложения (стопки аватаров, липкие ячейки) не просвечивают.

### Тоны

Один механизм окраски для всех компонентов:

```html
<button class="btn tone-danger">          <!-- сплошная красная -->
<button class="btn btn-soft tone-success"> <!-- мягкая зелёная -->
<span class="badge badge-outline tone-warning">
```

`tone-*` записывает в элемент переменные `--tone-solid`, `--tone-soft` и т.д.; компоненты только читают
их. Тон по умолчанию задаётся через `:where()` (нулевая специфичность) прямо на компоненте, поэтому
тон родителя **не протекает** во вложенные компоненты. Свой элемент можно окрасить так же:
`<div class="tone-info bg-(--tone-soft) text-(--tone-soft-fg)">`.

### Стили оформления: «Лепесток» и «Рельс»

Один набор компонентов, два характера (`src/styles.css`). Выбор — атрибутом на `<html>`, который
сервер ставит из конфигурации приложения:

```html
<html data-style="petal">                         <!-- «Лепесток», по умолчанию -->
<html data-style="rail" data-sidebar="collapsed"> <!-- «Рельс», по умолчанию свёрнут в иконки -->
```

| | `petal` — «Лепесток» | `rail` — «Рельс» |
| --- | --- | --- |
| Каркас | сайдбар и карточки «парят» над фоном-камнем | тёмный графитовый рельс, шапка с поиском по центру |
| Шрифты | Manrope + Lora для заголовков | Onest |
| Геометрия | таблетки, скругление карточек 1.5rem, без рамок | скругление 0.625–0.875rem, тонкие рамки |
| Активный пункт меню | графитовая таблетка | светлая подложка + винная метка слева |

Компоненты читают только токены стиля (`--rose-radius-btn/-input/-card/-pop`, `--rose-card-*`,
`--rose-sidebar-*`, `--rose-topbar-*`, `--rose-font-body/-display`, `--rose-shell-gap` …), поэтому
третий стиль — это ещё один блок `[data-style='…']` в своём CSS. Шрифты подключает приложение
(в плейграунде — `@fontsource-variable/manrope`, `lora`, `onest`).

Пользователю можно разрешить менять стиль: кнопки `data-rose-style-set="petal|rail"` (пустое значение —
сброс к конфигурации). Выбор хранится в `localStorage` (`rose:style`) и применяется `headScript` до
первой отрисовки; исходное значение из конфигурации остаётся в `data-style-config`.

Красного мало намеренно: винный бренд — только у главных кнопок, фокуса и логотипа; прогресс,
переключатели, чекбоксы, иконки-плитки и активное меню по умолчанию графитовые (`tone.css`).

### Тёмная тема

`@custom-variant dark` переключён на атрибут: `<html data-theme="dark">`. Это работает и для
вариантов Tailwind (`dark:hidden`), и для токенов. Атрибут можно ставить на любой контейнер.

### Именование

- Компонент — существительное (`card`), части — через дефис (`card-header`), варианты — суффиксом
  (`btn-soft`, `btn-sm`). Префикса нет — коротко, как в TailAdmin/daisyUI.
- Имена проверены на пересечение с утилитами Tailwind (из-за этого `list-item` переименован в
  `list-row`). Единственное пересечение — `table`, оно безвредно на элементе `<table>`.
- Состояния — атрибутами ARIA и data: `aria-current="page"`, `aria-selected`, `aria-invalid`,
  `aria-busy`, `aria-pressed`, `data-state="open"`. Отдельных `.is-*` классов нет: доступность
  и стили синхронизированы сами собой.

## @rose-ui/js

- Каждый модуль экспортирует `mount<Name>(root): Cleanup` и императивное API
  (`openModal`, `toggleSidebar`, `setTheme` …).
- `initRose({ root, modules })` монтирует все модули; вызов идемпотентный.
- **Делегирование событий** на `document`: разметка, добавленная позже (htmx, Turbo, `innerHTML`),
  работает без повторной инициализации.
- **Нативные примитивы, где возможно:** модалки — `<dialog>` (фокус-ловушка, Esc, top-layer),
  подменю сайдбара — `<details>`, подсказки — чистый CSS.
- События `rose:<модуль>:<действие>` (`rose:dropdown:open`, `rose:tabs:change`, `rose:dismiss` …).
  Отменяемые — через `preventDefault()`.
- Состояние сайдбара, темы и стиля хранится в `localStorage` (`rose:sidebar` = `collapsed|expanded`,
  `rose:theme`, `rose:style`); `headScript` применяет его до первой отрисовки. Явный выбор
  пользователя перекрывает значения по умолчанию из разметки.

| Атрибут | Действие |
| --- | --- |
| `data-rose-theme-toggle` / `data-rose-theme-set="light\|dark\|system"` | тема |
| `data-rose-style-set="petal\|rail"` | стиль оформления (`setStyle()`, событие `rose:style:change`) |
| `data-rose-sidebar-toggle` / `data-rose-sidebar-close` | сайдбар (≥ lg — свернуть, < lg — выдвинуть) |
| `data-rose-dropdown` + `data-rose-dropdown-trigger` | выпадающее меню, клавиатура, клик вне |
| `data-rose-modal-open="id"` / `data-rose-modal-close[="value"]` / `data-rose-static` | `<dialog>` |
| `data-rose-tabs` + `role="tab"` / `role="tabpanel"` | вкладки, стрелки/Home/End |
| `data-rose-dismissible` + `data-rose-dismiss[="#selector"]` | закрываемые блоки |
| `data-rose-toast='{"title","text","tone","timeout"}'` или строка; JS `toast()` | всплывающие уведомления |
| `<dialog data-rose-command>` + `.command-item[data-keywords]` | палитра команд, Ctrl/⌘ K, стрелки, Enter |
| `input.range` + `<output for="id">` | заливка дорожки (`--value`) и вывод значения |
| `.btn-group[data-rose-toggle[="multiple"]]` | группа переключателей с `aria-pressed`, `rose:toggle:change` |
| `data-rose-chips="name"` | ввод чипов: Enter/запятая, Backspace, скрытые поля формы |
| `.dropzone` с `input[type=file]` | перетаскивание файлов, `data-dragover`, имена в `[data-rose-dropzone-files]` |

## Плейграунд

- `apps/playground` — Vite, многостраничный: каждый `*.html` в корне — страница; общие куски —
  `partials/*.html` через `<!-- @include file.html key="value" -->`.
- `preview.html?page=…&device=phone|tablet|laptop|desktop&landscape=1` показывает страницу во
  фрейме устройства с масштабированием под окно; тема синхронизируется с фреймом. Кнопка
  «Просмотр на устройствах» в шапке открывает его для текущей страницы.

## @rose-ui/icons

- Исходники — `svg/*.svg`, правила рисования — [`GUIDELINES.md`](../packages/icons/GUIDELINES.md):
  сетка 24×24, обводка 1.75, `currentColor`, только примитивы, никаких `transform`/`g`.
- `scripts/validate.mjs` проверяет формат каждой иконки (входит в `npm test`);
  `scripts/build.mjs` собирает `dist/index.js` (`icons`, `icon()`, `renderIcons()`), типы `IconName`
  и спрайт `dist/sprite.svg` (`<use href="sprite.svg#rose-bell">`).
- Набор нарисован с нуля и сверен с Lucide на совпадение геометрии: совпадают только элементарные
  отрезки (плюс, крестик, прямые линии).
- Компоненты к набору не привязаны: они стилизуют любой вложенный `<svg>`.

## Дальнейшие шаги

1. **Слой шаблонов** (`packages/templates`): партиалы/макросы для выбранного движка — каркас
   страницы, поля форм, таблица с пагинацией. Нужно выбрать движок (Nunjucks/Twig/Blade/Go templates…).
2. Компоненты третьей волны: combobox/select с поиском, date picker, перетаскивание карточек канбана,
   недельный вид календаря. Уже есть: тосты, палитра команд, аккордеон, шаги, таймлайн, чипы, ползунок,
   загрузка файлов, канбан, календарь месяца, чат, страницы ошибок.
3. Графики: тонкая обёртка над выбранной библиотекой с цветами из токенов.
4. Адаптеры React/Vue поверх тех же классов и `@rose-ui/js`.
5. Визуальные регрессионные тесты страниц плейграунда (Playwright, обе темы).
