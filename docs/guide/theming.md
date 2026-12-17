---
title: Темы и стили
description: Светлая и тёмная тема, стили оформления «Лепесток» и «Рельс», фирменный цвет, токены, тоны tone-*, шрифты и рецепт своей темы.
group: Основы
order: 20
---

Внешний вид Rose UI складывается из трёх независимых настроек. Каждая меняется отдельно и не ломает остальные.

| Что | Чем задаётся | Где ставится | Где запоминается |
| --- | --- | --- | --- |
| Тема: светлая или тёмная | `data-theme="light"` или `data-theme="dark"` | `<html>` (можно и на контейнер) | `localStorage`, ключ `rose:theme` |
| Стиль оформления | `data-style="petal"` или `data-style="rail"` | `<html>` | `localStorage`, ключ `rose:style` |
| Фирменный цвет | переменные `--rose-brand-h` и `--rose-brand-c` | `:root` в вашем CSS | нигде, это код |

Всё остальное (токены, шрифты, тоны) — подстройка поверх этих трёх.

## Светлая и тёмная тема {#theme}

### Как включается {#theme-attr}

Тёмная тема — это атрибут `data-theme="dark"`. Он переключает семантические токены (`--color-canvas`, `--color-surface`, `--color-fg`, `--rose-brand-soft` и т. д.), поэтому все компоненты перекрашиваются сами.

```html
<html lang="ru" data-theme="dark">
```

Вариант Tailwind `dark:` настроен на тот же атрибут, так что `dark:hidden` и `dark:bg-gray-900` работают и на `<html>`, и внутри любого контейнера с `data-theme="dark"`.

> **Важно.** Атрибут на контейнере (не на `<html>`) даёт тёмные токены только внутри него. Нативные элементы (полосы прокрутки, `<input type="date">`) останутся светлыми: `color-scheme: dark` библиотека ставит только на `html[data-theme='dark']`. Для контейнера добавьте `style="color-scheme: dark"`.

Тему, которую выбрал пользователь, подключает модуль `theme` из `@rose-ui/js`: он ставит `data-theme` на `<html>` при загрузке, по умолчанию следует системной настройке (`prefers-color-scheme`) и реагирует на её смену, пока режим «как в системе».

### Кнопки переключения {#theme-controls}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-theme-toggle` | любая `<button>` | Клик переключает светлую и тёмную тему и запоминает выбор. Модуль ведёт `aria-pressed`: `true`, когда тема тёмная |
| `data-rose-theme-set="light"`, `"dark"` или `"system"` | любая `<button>` | Клик ставит режим. `system` — «как в системе», запись в `localStorage` стирается. `aria-pressed="true"` получает кнопка, чей режим сейчас выбран |
| `data-theme` | `<html>` | Результат: фактическая тема. Руками его менять не нужно |

Живой пример: переключение применяется к этой странице.

```html preview
<div class="btn-group" role="group" aria-label="Тема страницы">
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-theme-set="light"><i data-icon="sun"></i>Светлая</button>
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-theme-set="dark"><i data-icon="moon"></i>Тёмная</button>
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-theme-set="system"><i data-icon="monitor"></i>Как в системе</button>
</div>
```

Одна кнопка с двумя иконками, как в шапке плейграунда:

```html
<button type="button" class="btn btn-ghost btn-icon tone-neutral" data-rose-theme-toggle aria-label="Переключить тему">
  <i data-icon="moon" class="dark:hidden"></i>
  <i data-icon="sun" class="hidden dark:block"></i>
</button>
```

### Функции и события {#theme-api}

| Что | Описание |
| --- | --- |
| `getThemeMode()` | Сохранённый режим: `'light'`, `'dark'` или `'system'` (по умолчанию `'system'`) |
| `resolveTheme(mode?)` | Режим в фактическую тему: `'light'` или `'dark'` |
| `getTheme()` | Текущая тема по атрибуту `data-theme` на `<html>` |
| `setTheme(mode, { persist })` | Применяет режим и запоминает его; `persist: false` — только на эту страницу |
| `toggleTheme()` | Светлая и тёмная по очереди, с запоминанием |
| `THEME_STORAGE_KEY` | Ключ `localStorage`: `'rose:theme'` |
| событие `rose:theme:change` | На `document`, когда тема изменилась. `event.detail` равен `{ mode, theme }` |

```js
import { setTheme } from '@rose-ui/js';

setTheme('dark');                       // тёмная, запомнить
setTheme('system', { persist: false }); // как в системе, не запоминать

document.addEventListener('rose:theme:change', (event) => {
  const { mode, theme } = event.detail; // например 'system', 'dark'
});
```

На время печати (`beforeprint` … `afterprint`) тёмная тема временно заменяется светлой, без записи в `localStorage` и без событий: бумага всегда светлая.

### Тема без мерцания {#theme-headscript}

Модуль работает после загрузки скриптов, и страница на мгновение могла бы мигнуть светлой. Чтобы этого не было, экспортируется строка `headScript`: положите её в `<script>` в `<head>` до подключения CSS. Она применяет сохранённые тему, стиль и состояние сайдбара до первой отрисовки.

```ts
import { headScript } from '@rose-ui/js';

const head = `<script>${headScript}</script><link rel="stylesheet" href="/app.css">`;
```

> **Агенту.** Если серверный шаблон не пропускает `headScript` через сборщик, скопируйте готовую строку из `packages/js/src/head-script.ts`: это самодостаточный IIFE в одну строку.

### Тёмная тема в своей разметке {#theme-own-markup}

- Красьте семантическими токенами: `bg-surface`, `bg-canvas`, `text-fg`, `text-fg-muted`, `border-line`. Они сами меняются в тёмной теме.
- Палитры (`bg-gray-100`, `text-brand-700`, `bg-white`) от темы **не зависят**: на тёмном фоне такой элемент останется светлым.
- Картинку или логотип, у которых две версии, показывайте парой: `dark:hidden` и `hidden dark:block`.
- Мягкие цвета тонов (`--rose-<тон>-soft`) в тёмной теме смешаны с цветом поверхности и непрозрачны, поэтому стопки аватаров и липкие ячейки не просвечивают.

### Частые ошибки {#theme-mistakes}

- Положили `bg-white` или `text-gray-900` вместо `bg-surface` и `text-fg`: в тёмной теме получается белая плашка с тёмным текстом.
- Поставили `data-theme` на `<body>` и ждёте `color-scheme: dark`: он действует только на `<html>`.
- Подключили `headScript` в конце `<body>` или после CSS: страница успевает отрисоваться светлой.
- Ждут, что `setTheme('system')` вызовет `rose:theme:change` всегда: событие приходит, только если тема действительно поменялась.

## Стили оформления {#styles}

Один набор компонентов, два характера. Стиль выбирается атрибутом `data-style` на `<html>`; без атрибута действует «Лепесток».

```html
<html lang="ru" data-style="petal">                          <!-- «Лепесток», по умолчанию -->
<html lang="ru" data-style="rail" data-sidebar="collapsed">  <!-- «Рельс», рельс свёрнут в иконки -->
```

### «Лепесток» и «Рельс» {#styles-compare}

| | `petal` — «Лепесток» | `rail` — «Рельс» |
| --- | --- | --- |
| Общее впечатление | Мягкий, «бумажный»: таблетки, заливки вместо рамок, заголовки с засечками | Инженерный, точный: малые радиусы, тонкие рамки, плотные строки |
| Серые | Тёплый камень (`--rose-gray-h: 70`) | Холодный графит (`--rose-gray-h: 255`) |
| Шрифты | Manrope для текста, Lora для заголовков | Onest везде |
| Размер текста, высота поля | 15px, поля 2.75rem | 14px, поля 2.25rem |
| Радиусы | кнопки — таблетки, карточки 1.5rem, меню 1.125rem | кнопки и поля 0.625rem, карточки 0.875rem, меню 0.75rem |
| Карточки | без рамки, отступ 1.75rem | тонкая рамка, отступ 1.125rem |
| Каркас | сайдбар и карточки «парят» с отступом 1rem над фоном-камнем | тёмный графитовый рельс вплотную к краю, шапка с поиском по центру |
| Сайдбар по умолчанию | развёрнутая панель | свёрнут в рельс иконок (раскрывается наведением) |
| Активный пункт меню | графитовая таблетка | светлая подложка и метка цвета бренда на кромке рельса |
| Кнопки | таблетки; вторичная прозрачная с графитовой обводкой | «приподнятые» с бликом и тенью; вторичная белая с рамкой |
| Поля ввода | залитые таблетки без рамки | белые с рамкой и «вдавленной» тенью, подписи капителью |
| Флажки, радио, переключатель | круглые флажки, крупный переключатель-таблетка | маленькие квадратные флажки, прямоугольный тумблер |
| Бейджи, аватары | бейдж-таблетка; статус в таблицах — цветная точка и текст; аватары круглые | малое скругление; статус в таблицах — плашка; аватары квадратные |
| Акцентная карточка `.card-feature` | тёмная графитовая плитка | обычная карточка |

Подробнее про формы компонентов в каждом стиле — на страницах самих компонентов. Здесь важно одно: **разметка у стилей одна и та же**. Переключение стиля не требует менять классы.

### Как выбрать стиль {#styles-select}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-style="petal"` или `"rail"` | `<html>` | Базовый выбор. Его ставит сервер из конфигурации приложения |
| `data-style-config` | `<html>` | Исходное значение из конфигурации. Пишет `headScript` при загрузке; к нему возвращает сброс |
| `data-rose-style-set="petal"` или `"rail"` | любая `<button>` | Клик включает стиль и запоминает выбор (`localStorage`, ключ `rose:style`). Кнопка получает `aria-pressed="true"`, когда её стиль активен |
| `data-rose-style-set=""` (пусто) | любая `<button>` | Сбрасывает выбор пользователя к значению из конфигурации |
| `data-sidebar="collapsed"` | `<html>` | Рельс свёрнут. См. [Каркас страницы](/docs/layout.html#app-sidebar) |

Живой пример: стиль переключится у этой страницы.

```html preview
<div class="btn-group" role="group" aria-label="Стиль оформления">
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-style-set="petal">Лепесток</button>
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-style-set="rail">Рельс</button>
</div>
```

| Что | Описание |
| --- | --- |
| `getStyle()` | `'petal'` или `'rail'`; неизвестное значение атрибута читается как `'petal'` |
| `setStyle(style, { persist })` | Включает стиль; `setStyle(null)` возвращает значение из конфигурации и стирает выбор |
| `STYLES`, `isRoseStyle(value)` | Список допустимых стилей и проверка значения |
| `STYLE_SIDEBAR` | Сайдбар по умолчанию: `petal` — `'expanded'`, `rail` — `'collapsed'` |
| `STYLE_STORAGE_KEY` | `'rose:style'` |
| событие `rose:style:change` | На `document`, `event.detail` равен `{ style }` |

При смене стиля сайдбар получает значение по умолчанию нового стиля, но **только если пользователь сам не сворачивал и не разворачивал меню** (иначе его выбор в `rose:sidebar` сильнее).

### Что внутри стиля {#styles-internals}

Стиль — это два слоя:

1. Токены в `packages/css/src/styles.css`: шрифты, радиусы, плотность, цвета панелей. Компоненты читают только их.
2. Форма компонентов в `packages/css/src/styles/petal.css` и `rail.css`: как выглядят флажки, календарь, меню. Файлы подключаются после компонентов и перекрывают их правила; утилиты Tailwind по-прежнему сильнее.

> **Важно.** `.btn` и `.card` читают `--rose-radius-btn` и `--rose-radius-card`. А вот у полей ввода, вкладок, меню и модальных окон «Лепесток» задаёт радиусы значениями прямо в `petal.css`, и `--rose-radius-input` на них не влияет (в «Рельсе» поля токен читают). Для точечной правки используйте утилиты Tailwind (`rounded-lg`): они сильнее любого компонента.

> **Важно.** `data-rose-style-set` и `headScript` знают только `petal` и `rail`. Свой третий стиль (блок `[data-style='my']` в CSS) можно включить атрибутом с сервера, но кнопки переключения стилей и запоминание выбора его не поддерживают.

### Частые ошибки {#styles-mistakes}

- Пишут в разметке `class="rail"` или `class="petal"`: стиль задаётся атрибутом `data-style`, а не классом.
- Ставят `data-style` на контейнер: стиль рассчитан на `<html>`, а сайдбар, `headScript` и модуль `style` работают только с атрибутом на `<html>`.
- Меняют `data-style` руками в JS: правильнее `setStyle()` или кнопка `data-rose-style-set`, тогда обновятся `aria-pressed`, сайдбар и запись выбора.
- Для «Рельса» не ставят `data-sidebar="collapsed"` на `<html>` и получают развёрнутую панель: сайдбар «свёрнутым по умолчанию» делает именно этот атрибут (сам `data-style="rail"` его не добавляет).

## Фирменный цвет {#brand}

Бренд задают две переменные OKLCH: оттенок `--rose-brand-h` (0–360) и насыщенность `--rose-brand-c`. Из них вычисляется вся палитра `--color-brand-50 … 950` по единой формуле светлоты, поэтому при любом оттенке ступени сохраняют одинаковую светлоту и кнопки с белым текстом читаются примерно одинаково.

```css
@import 'tailwindcss';
@import '@rose-ui/css';

:root {
  --rose-brand-h: 255; /* синий */
  --rose-brand-c: 0.15;
}
```

По умолчанию бренд — приглушённая красная роза (`h = 12`, `c = 0.13`). Ориентиры для старта:

| Оттенок | `--rose-brand-h` | `--rose-brand-c` |
| --- | --- | --- |
| Роза (по умолчанию) | 12 | 0.13 |
| Янтарь | 70 | 0.15 |
| Изумруд | 165 | 0.12 |
| Бирюза | 195 | 0.11 |
| Синий | 255 | 0.15 |
| Индиго | 275 | 0.16 |
| Фиолетовый | 300 | 0.15 |

Это отправные точки, а не проверенные значения: посмотрите результат в обеих темах и обоих стилях.

Где бренд виден: главная кнопка `.btn` (тон по умолчанию), кольцо фокуса, логотип, выделение текста, `tone-brand` и утилиты `bg-brand-600`, `text-brand-700` и им подобные. Намеренно **не** брендовые: активный пункт меню, прогресс, переключатели, флажки, плитки с иконками: они графитовые. Красного должно быть мало.

Остальные палитры настраиваются так же: `--rose-gray-h` и `--rose-gray-c` (серые: поверхности, линии, текст), `--rose-success-h/-c`, `--rose-warning-h/-c`, `--rose-danger-h/-c`, `--rose-info-h/-c`. Серый тон у стилей разный (70 и 255), поэтому для «Рельса» заводите отдельное правило (см. [Как переопределять](#tokens-override)).

> **Важно.** Ручки палитр действуют только на `:root` (то есть на `<html>`). Палитры вычисляются один раз там, а вложенные элементы получают готовые цвета. Задать другой бренд для одного блока через `--rose-brand-h` на контейнере нельзя; для блока используйте тоны (`tone-info` и др.) или [свой тон](#tones-custom).

## Токены {#tokens}

Токены трёх уровней: ручки (оттенок и насыщенность), палитры (`--color-<палитра>-50 … 950`, вычисляются из ручек) и семантика (то, что читают компоненты и что меняется в тёмной теме). Правьте ручки и семантику, палитры не трогайте.

### Поверхности {#tokens-surfaces}

| Токен | Утилита Tailwind | Что это |
| --- | --- | --- |
| `--color-canvas` | `bg-canvas` | Фон страницы: в светлой теме `gray-100` (в «Лепестке» тёплый, в «Рельсе» холодный), в тёмной `gray-950` |
| `--color-surface` | `bg-surface` | Карточки, меню, поля в фокусе |
| `--color-surface-2` | `bg-surface-2` | Подложки, наведение в списках |
| `--color-surface-3` | `bg-surface-3` | Глубже: трек прогресса, нажатые элементы |
| `--color-ring` | `ring-ring`, `outline-ring` | Кольцо фокуса (по умолчанию `brand-500`, в тёмной `brand-400`) |
| `--color-overlay` | `bg-overlay` | Затемнение под окнами и сайдбаром |
| `--shadow-card`, `--shadow-pop` | `shadow-card`, `shadow-pop` | Тени карточки и всплывающих панелей |
| `--rose-well` | `bg-(--rose-well)` | «лунка»: заливка треков и вложенных областей, у стиля своя |

### Текст {#tokens-text}

| Токен | Утилита | Что это |
| --- | --- | --- |
| `--color-fg` | `text-fg` | Основной текст |
| `--color-fg-muted` | `text-fg-muted` | Вторичный: подписи, подсказки |
| `--color-fg-subtle` | `text-fg-subtle` | Третичный: плейсхолдеры, иконки в покое |

### Линии {#tokens-lines}

| Токен | Утилита | Что это |
| --- | --- | --- |
| `--color-line` | `border-line` | Тонкие разделители. Это же цвет рамки по умолчанию у всех элементов |
| `--color-line-strong` | `border-line-strong` | Рамки полей и флажков |

### Радиусы, плотность, карточки {#tokens-shape}

Задаются стилем (`styles.css`), у «Лепестка» и «Рельса» значения разные.

| Токен | Что задаёт |
| --- | --- |
| `--rose-radius-btn` | Скругление кнопок (петал: `9999px`, рельс: `0.625rem`) |
| `--rose-radius-input` | Скругление полей |
| `--rose-radius-card` | Скругление карточек |
| `--rose-radius-pop` | Скругление меню и всплывающих панелей |
| `--rose-radius-badge` | Скругление бейджей |
| `--rose-control-h` | Высота кнопки и поля (2.75rem и 2.25rem) |
| `--rose-btn-px`, `--rose-btn-weight` | Поля внутри кнопки и жирность текста |
| `--rose-body-size` | Размер основного текста (15px и 14px) |
| `--rose-card-pad` | Внутренний отступ карточки |
| `--rose-card-border`, `--rose-card-shadow`, `--rose-card-divider` | Рамка, тень и разделитель внутри карточки |
| `--rose-cell-py` | Вертикальный отступ ячеек таблицы |
| `--rose-input-bg`, `--rose-input-border`, `--rose-input-shadow` | Заливка, рамка и тень полей |
| `--rose-page-title-size`, `--rose-card-title-size`, `--rose-stat-size` | Размеры заголовка страницы, карточки и числа KPI |

### Шрифты {#tokens-fonts}

| Токен | Что это |
| --- | --- |
| `--rose-font-body` | Шрифт текста (в Tailwind: `font-sans`) |
| `--rose-font-display` | Шрифт заголовков (`font-display`): Lora в «Лепестке», как `body` в «Рельсе» |
| `--rose-display-weight` | Жирность заголовков (500 и 700) |
| `--font-mono` | Моноширинный шрифт (`font-mono`), по умолчанию JetBrains Mono или системный |

### Каркас, сайдбар и шапка {#tokens-shell}

| Токен | Что это |
| --- | --- |
| `--rose-sidebar-w` | Ширина сайдбара, `17rem` |
| `--rose-sidebar-w-collapsed` | Ширина свёрнутого сайдбара, `4.75rem` |
| `--rose-header-h` | Высота шапки, `4rem` |
| `--rose-content-max` | Максимальная ширина `.page`, `96rem` |
| `--rose-shell-gap` | Отступ каркаса от края окна (петал `1rem`, рельс `0`) |
| `--rose-subnav-w` | Ширина панели раздела `.subnav` (по умолчанию `15rem`; переменной в `:root` нет, задайте сами) |
| `--rose-sidebar-bg`, `--rose-sidebar-fg`, `--rose-sidebar-muted`, `--rose-sidebar-subtle` | Фон и три уровня текста сайдбара |
| `--rose-sidebar-hover`, `--rose-sidebar-active-bg`, `--rose-sidebar-active-fg` | Наведение и активный пункт |
| `--rose-sidebar-indicator` | Цвет метки активного пункта на кромке |
| `--rose-sidebar-line`, `--rose-sidebar-card`, `--rose-sidebar-border`, `--rose-sidebar-radius` | Линии, плашка внизу, рамка и скругление |
| `--rose-nav-radius` | Скругление пунктов меню |
| `--rose-logo-bg`, `--rose-logo-fg` | Подложка и цвет логотипа |
| `--rose-topbar-bg`, `--rose-topbar-border`, `--rose-topbar-control`, `--rose-topbar-btn` | Шапка: фон, рамка, поле поиска, кнопки |
| `--rose-search-max` | Ширина поиска в шапке |

### Как переопределять {#tokens-override}

Пишите правила **вне `@layer`**, после `@import`. Неслоёные правила сильнее любых слоёв библиотеки, `!important` не нужен.

```css
@import 'tailwindcss';
@import '@rose-ui/css';

/* Бренд и серые: только на :root */
:root {
  --rose-brand-h: 255;
  --rose-brand-c: 0.15;
}

/* Форма: оба стиля сразу */
:root {
  --rose-radius-card: 1rem;
}

/* Форма: только «Рельс» / только «Лепесток» */
[data-style='rail'] {
  --rose-card-pad: 1.25rem;
}
:root:not([data-style='rail']) {
  --rose-card-pad: 2rem;
}

/* Цвета поверхностей: пара «светлая и тёмная» обязательна */
:root {
  --color-surface: oklch(0.995 0.003 250);
}
:root[data-theme='dark'] {
  --color-surface: oklch(0.22 0.015 250);
}

/* Тёмный рельс отдельно от светлого */
[data-style='rail'][data-theme='dark'] {
  --rose-sidebar-bg: oklch(0.1 0.01 250);
}
```

Правила по порядку:

1. **Ручки палитр и всё, что из них вычисляется** (`--rose-brand-*`, `--rose-gray-*` и др.): только `:root`.
2. **Семантические цвета** (`--color-canvas`, `--color-surface`, `--color-fg`, `--color-line`, роли тонов): задавайте парой. Если написать только `:root { --color-surface: … }`, это значение перебьёт и тёмную тему, потому что тёмные токены лежат в слое, а ваше правило нет.
3. **Токены стиля** (`--rose-radius-*`, `--rose-card-pad`, сайдбар): `:root` меняет оба стиля, `[data-style='rail']` только «Рельс», `:root:not([data-style='rail'])` только «Лепесток».
4. Серые у «Рельса» заданы на `[data-style='rail']` (`--rose-gray-h: 255`). Неслоёный `:root { --rose-gray-h: … }` перебьёт их у обоих стилей; нужно разное: два правила, как выше.

> **Агенту.** Не правьте файлы в `packages/css/src` ради темы приложения. Весь ребрендинг делается неслоёными переменными в CSS приложения после `@import '@rose-ui/css'`.

### Частые ошибки {#tokens-mistakes}

- Написали `--rose-brand-h` в `.my-block`: палитра на контейнере не пересчитывается. Положили в `@layer base`: правило сравнивается со слоями библиотеки по специфичности и порядку, результат ненадёжен. Пишите на `:root` и вне слоёв.
- Задали `--color-surface` только в `:root` и удивляются светлой «карточке» в тёмной теме: нужна пара с `:root[data-theme='dark']`.
- Меняют `--rose-gray-h` и не видят эффекта в «Рельсе»: правило стиля `[data-style='rail']` перебивает слойный `:root`, пишите неслоёное правило.
- Пишут `--tone-solid: …` в `:root`, чтобы перекрасить все кнопки: переменные `--tone-*` ставятся на самом элементе (классом `tone-*` или значением компонента по умолчанию) и перебьют унаследованное. Перекрашивайте роли `--rose-<тон>-solid` и остальные `--rose-<тон>-*`.

## Тоны `tone-*` {#tones}

Один механизм окраски для всех компонентов: класс `tone-*` на элементе записывает в него шесть переменных `--tone-*`, а компонент их читает. Работает для любого сочетания варианта и тона.

| Утилита | Смысл | Заливка (`--tone-solid`) в светлой теме |
| --- | --- | --- |
| `tone-brand` | Главное действие, акцент бренда | `brand-600` |
| `tone-neutral` | Спокойное, вторичное | `gray-900` (графит) |
| `tone-success` | Успех, завершено | `success-600` |
| `tone-warning` | Внимание, ожидание | `warning-500` (текст на заливке тёмный) |
| `tone-danger` | Ошибка, удаление | `danger-600` |
| `tone-info` | Нейтральная информация | `info-600` |

```html preview
<div class="grid gap-3">
  <div class="flex flex-wrap gap-2">
    <button type="button" class="btn tone-brand">brand</button>
    <button type="button" class="btn tone-neutral">neutral</button>
    <button type="button" class="btn tone-success">success</button>
    <button type="button" class="btn tone-warning">warning</button>
    <button type="button" class="btn tone-danger">danger</button>
    <button type="button" class="btn tone-info">info</button>
  </div>
  <div class="flex flex-wrap gap-2">
    <button type="button" class="btn btn-soft tone-brand">brand</button>
    <button type="button" class="btn btn-soft tone-neutral">neutral</button>
    <button type="button" class="btn btn-soft tone-success">success</button>
    <button type="button" class="btn btn-soft tone-warning">warning</button>
    <button type="button" class="btn btn-soft tone-danger">danger</button>
    <button type="button" class="btn btn-soft tone-info">info</button>
  </div>
  <div class="flex flex-wrap gap-2">
    <span class="badge badge-dot tone-brand">brand</span>
    <span class="badge badge-dot tone-neutral">neutral</span>
    <span class="badge badge-dot tone-success">success</span>
    <span class="badge badge-dot tone-warning">warning</span>
    <span class="badge badge-dot tone-danger">danger</span>
    <span class="badge badge-dot tone-info">info</span>
  </div>
</div>
```

### Переменные тона {#tones-vars}

| Переменная | Откуда | Для чего |
| --- | --- | --- |
| `--tone-solid` | `--rose-<тон>-solid` | Сплошная заливка, цвет иконки, кромка |
| `--tone-solid-hover` | `--rose-<тон>-solid-hover` | Заливка при наведении |
| `--tone-on` | `--rose-<тон>-on` | Текст поверх `solid` |
| `--tone-soft` | `--rose-<тон>-soft` | Мягкий фон |
| `--tone-soft-fg` | `--rose-<тон>-soft-fg` | Текст на мягком фоне |
| `--tone-line` | `--rose-<тон>-line` | Рамка |

Роли `--rose-<тон>-solid | -solid-hover | -on | -soft | -soft-fg | -line` описаны для тонов `brand`, `neutral`, `success`, `warning`, `danger`, `info` в `theme.css` и переопределены в тёмной теме. Именно их правят при перекраске; `--tone-*` лишь копии для элемента.

### Где тоны действуют {#tones-where}

| Компонент | Тон по умолчанию | Что окрашивается |
| --- | --- | --- |
| `.btn` | `brand` | Заливка (solid), мягкий фон (`btn-soft`), рамка и текст (`btn-outline`), текст (`btn-ghost`, `btn-link`) |
| `.badge`, `.chip` | `neutral` | Мягкий фон и текст; `badge-solid` — заливка; `badge-outline` — рамка; `badge-dot` — точка |
| `.alert` | `neutral` | Фон, рамка и иконка |
| `.progress` | `neutral` | Полоса `.progress-bar` |
| `.checkbox`, `.radio`, `.switch`, `.range` | `neutral` | Отмеченное состояние, дорожка, ручка |
| `.stat-icon`, `.icon-tile` | `neutral` | Подложка и иконка |
| `.toast` | графит | Иконка |
| `.timeline-item` | серый | Точка `.timeline-dot` |
| `.board-label`, `.board-column-dot`, `.task-dot`, `.gantt-bar` | серый | Метка, точки статуса, полоса таймлайна |
| `.calendar-event`, `.calendar-week-event`, `.event-row` | `neutral` | Кромка, фон и текст события |
| `.nav-swatch` | серый | Квадратик цвета проекта в меню |
| `.product-card` | `neutral` | Плашка `.product-media` |

Тон по умолчанию задан на самом компоненте через `:where()` (нулевая специфичность), поэтому `tone-*` на элементе всегда сильнее, а тон родителя **не протекает** во вложенные компоненты: кнопка внутри `.alert.tone-danger` остаётся брендовой, пока ей не задан свой тон.

Аватар класса `tone-*` сам не читает, цвет задают утилитами: `avatar bg-(--rose-success-soft) text-(--rose-success-soft-fg)`. См. [Кнопки, бейджи, аватары](/docs/buttons.html#avatars).

### Свой тон и окраска своих элементов {#tones-custom}

Свой элемент красится теми же переменными:

```html
<div class="tone-info bg-(--tone-soft) text-(--tone-soft-fg) rounded-xl p-4">
  Подсказка в тоне info
</div>
```

Новый тон (например, фиолетовый) описывается утилитой Tailwind, как делает сама библиотека. Мягкие цвета смешиваются с поверхностью, поэтому подходят и светлой, и тёмной теме:

```css
@utility tone-violet {
  --tone-solid: oklch(0.55 0.2 300);
  --tone-solid-hover: oklch(0.49 0.2 300);
  --tone-on: white;
  --tone-soft: color-mix(in oklab, var(--tone-solid) 12%, var(--color-surface));
  --tone-soft-fg: color-mix(in oklab, var(--tone-solid) 75%, var(--color-fg));
  --tone-line: color-mix(in oklab, var(--tone-solid) 35%, var(--color-surface));
}
```

После этого работает `<button class="btn btn-soft tone-violet">`. Проверьте контраст `--tone-soft-fg` на `--tone-soft` в обеих темах.

### Частые ошибки {#tones-mistakes}

- Ждут, что `tone-danger` на карточке перекрасит кнопки внутри: тон на родителе во вложенные компоненты не передаётся.
- Ставят `tone-*` на элемент без компонента (`<div class="tone-info">`) и не видят цвета: тон лишь выставляет переменные, цвет нужно прочитать (`bg-(--tone-soft)`).
- Делают главной кнопкой не `tone-brand`: у `.btn` без тона уже бренд. Вторичные кнопки красят `tone-neutral`, иначе экран заливается красным.
- Берут для текста `--tone-solid` на светлом фоне: для текста на мягком фоне есть `--tone-soft-fg`, он подобран по контрасту.

## Шрифты {#fonts}

Библиотека **не поставляет шрифты**: она ссылается на семейства, а подключает их приложение. Если шрифта нет, работает системный стек (`ui-sans-serif`, `system-ui` и т. д.), вёрстка не ломается.

| Стиль | Текст (`--rose-font-body`) | Заголовки (`--rose-font-display`) |
| --- | --- | --- |
| «Лепесток» | `'Manrope Variable', 'Manrope'` и системный запасной | `'Lora Variable', 'Lora'`, затем `Georgia`, `serif` |
| «Рельс» | `'Onest Variable', 'Onest'` и системный запасной | то же, что текст |

В плейграунде шрифты берутся из пакетов Fontsource и подключаются ссылкой в `<head>`, а не импортом из JS (иначе в dev-режиме мелькает страница без шрифтов):

```css
/* src/fonts.css */
@import '@fontsource-variable/manrope';
@import '@fontsource-variable/lora';
@import '@fontsource-variable/onest';
```

```html
<link rel="stylesheet" href="/src/fonts.css" />
```

### Как заменить шрифт {#fonts-swap}

1. Подключите нужный шрифт (Fontsource, свой `@font-face`, CDN) отдельным CSS, лучше ссылкой в `<head>`.
2. Переопределите переменные неслоёным правилом.

```css
/* src/fonts.css */
@import '@fontsource-variable/inter';
```

```css
/* app.css, после @import '@rose-ui/css' */
:root {
  --rose-font-body: 'Inter Variable', ui-sans-serif, system-ui, sans-serif;
  --rose-font-display: var(--rose-font-body); /* без засечек и в «Лепестке» */
  --rose-display-weight: 600;
  --font-mono: 'JetBrains Mono Variable', ui-monospace, monospace;
}
```

Имя семейства для переменных шрифтов Fontsource заканчивается на `Variable`: `'Inter Variable'`.

Утилиты Tailwind `font-sans`, `font-display`, `font-mono` берут значения из тех же токенов, поэтому свои элементы поменяются вместе с ними. Для таблиц и KPI есть утилита `numeric` (цифры одной ширины).

### Частые ошибки {#fonts-mistakes}

- Подключили шрифт, но не поменяли `--rose-font-body`: компоненты продолжают брать Manrope или Onest.
- Поменяли только `--rose-font-body` и удивились, что заголовки «Лепестка» остались с засечками: заголовки читают `--rose-font-display`.
- Импортируют шрифты из JS-бандла: страница сначала рисуется без них. Подключайте `<link rel="stylesheet">` в `<head>`.

## Своя тема за 5 минут {#recipe}

Рецепт для приложения на Tailwind v4. Результат: своя палитра бренда, свой шрифт и форма, обе темы и оба стиля работают без правок разметки.

1. **Подключите CSS.** Пакет `@rose-ui/css` кладёт токены и компоненты в слои, ваш CSS идёт после.
2. **Задайте бренд.** Две цифры.
3. **Подберите серые.** Один оттенок тонирует поверхности, линии и текст в обеих темах.
4. **Подключите шрифт** и укажите его в токенах.
5. **Подправьте форму**, если нужно (радиусы, плотность).
6. **Добавьте `headScript` и `initRose()`**, чтобы темы и стиль применялись без мерцания.
7. **Проверьте** все четыре сочетания: светлая и тёмная × «Лепесток» и «Рельс».

```css
/* app.css */
@import 'tailwindcss';
@import '@rose-ui/css';

/* 1–2. Бренд: оттенок и насыщенность OKLCH, палитра пересчитается сама */
:root {
  --rose-brand-h: 255;
  --rose-brand-c: 0.15;
}

/* 3. Серые: холодные оттенки для «Лепестка»; «Рельс» уже холодный, свой оттенок ему не нужен */
:root:not([data-style='rail']) {
  --rose-gray-h: 250;
  --rose-gray-c: 0.01;
}

/* 4. Шрифт (подключён отдельно через fonts.css) */
:root {
  --rose-font-body: 'Inter Variable', ui-sans-serif, system-ui, sans-serif;
  --rose-font-display: var(--rose-font-body);
  --rose-display-weight: 600;
}

/* 5. Форма: радиусы кнопок и карточек, оба стиля */
:root {
  --rose-radius-btn: 0.5rem;
  --rose-radius-card: 0.875rem;
}
```

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <!-- 6. Тема, стиль и состояние сайдбара до первой отрисовки -->
    <script>/* сюда строка headScript из @rose-ui/js */</script>
    <link rel="stylesheet" href="/fonts.css" />
    <link rel="stylesheet" href="/app.css" />
  </head>
  <body>…</body>
</html>
```

```ts
// main.ts
import { initRose } from '@rose-ui/js';
initRose();
```

> **Совет.** Готовый CSS без сборщика: `packages/css/dist/rose.css`. Переопределения для него пишутся в отдельном `<style>` или файле после него, по тем же правилам: вне слоёв.

Установка пакетов и подключение к фреймворкам: [Установка](/docs/install.html) и [Подключение к фреймворкам](/docs/integrations.html). Каркас страницы, в котором всё это работает: [Каркас страницы](/docs/layout.html).

### Частые ошибки {#recipe-mistakes}

- Обернули свои переменные в `@layer base`: они встают в один слой с библиотекой и спорят с её правилами по специфичности (например, у `:root:not([data-style='rail']):not([data-theme='dark'])` она выше). Пишите после `@import` и вне слоёв.
- Поменяли `--rose-brand-h` и не проверили тёмную тему и «Рельс»: цвета `solid` и `soft` в тёмной теме собираются из тех же палитр, но смотреть нужно обязательно.
- Оставили в `<head>` favicon со старым цветом: он задан вручную (в плейграунде это `fill='%23a8475a'` в `data:`-ссылке) и сам не меняется.
