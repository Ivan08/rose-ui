---
title: Каркас страницы
description: Оболочка приложения: сайдбар, шапка, содержимое страницы, панель раздела, свёрнутое и мобильное меню, готовый скелет страницы.
group: Основы
order: 22
---

Каркас — это то, что одинаково на каждой странице: боковое меню, верхняя панель, область содержимого и подвал. Его собирают несколько классов и один модуль `sidebar` из `@rose-ui/js`. Страницы входа и ошибок живут вне каркаса: см. [Страницы](/docs/pages.html).

## Схема {#shell}

```text
<html data-style data-theme data-sidebar data-sidebar-open>
└─ .app
   ├─ aside.sidebar#sidebar            фиксированное меню (на узких экранах выезжает)
   ├─ .sidebar-backdrop                затемнение под выехавшим меню (только < lg)
   └─ .app-content                     колонка содержимого; слева отступ под сайдбар
      ├─ header.topbar                 прилипающая шапка
      ├─ main.page                     страница
      │  ├─ .page-header               заголовок, подзаголовок, действия
      │  └─ …карточки, таблицы…
      └─ footer.app-footer
```

С панелью раздела между шапкой и подвалом ставится `.app-body`, а в нём `aside.subnav` и `main.page`: см. [Панель раздела](#subnav).

Брейкпоинт «десктоп» один: `lg` (64rem). Ниже него сайдбар выезжает поверх страницы, от него закреплён слева.

## Скелет страницы {#skeleton}

Короткая, но полная страница: вставьте, замените названия и ссылки. Иконки (`<i data-icon>`) подробно: [Иконки](/docs/icons.html), подключение CSS и JS: [Установка](/docs/install.html).

```html
<!doctype html>
<html lang="ru" data-style="petal">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>Заказы · Rose Admin</title>
    <!-- Тема, стиль и состояние сайдбара до первой отрисовки: сюда строка headScript из @rose-ui/js -->
    <script>/* headScript */</script>
    <link rel="stylesheet" href="/app.css" />
    <script type="module" src="/main.js"></script>
  </head>
  <body>
    <div class="app">
      <aside class="sidebar" id="sidebar" aria-label="Главное меню">
        <div class="sidebar-header">
          <a class="sidebar-brand" href="/">
            <span class="sidebar-logo"><i data-icon="rose"></i></span>
            <span class="sidebar-brand-text">Rose Admin</span>
          </a>
        </div>

        <nav class="sidebar-body" aria-label="Разделы">
          <div class="nav-section">
            <p class="nav-heading">Главное</p>
            <ul class="nav">
              <li>
                <a class="nav-link" href="/">
                  <i data-icon="layout-dashboard"></i><span class="nav-text">Дашборд</span>
                </a>
              </li>
              <li>
                <a class="nav-link" href="/orders" aria-current="page">
                  <i data-icon="shopping-cart"></i><span class="nav-text">Заказы</span>
                  <span class="badge">18</span>
                </a>
              </li>
              <li>
                <details class="nav-group">
                  <summary class="nav-link">
                    <i data-icon="package"></i><span class="nav-text">Каталог</span>
                    <i data-icon="chevron-down" class="nav-caret"></i>
                  </summary>
                  <ul class="nav-sub">
                    <li><a class="nav-sublink" href="/products">Товары</a></li>
                    <li><a class="nav-sublink" href="/discounts">Скидки</a></li>
                  </ul>
                </details>
              </li>
            </ul>
          </div>
          <div class="nav-section">
            <p class="nav-heading">Система</p>
            <ul class="nav">
              <li>
                <a class="nav-link" href="/settings">
                  <i data-icon="settings"></i><span class="nav-text">Настройки</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div class="sidebar-footer sidebar-collapsible">
          <div class="sidebar-card">
            <p class="font-semibold">Rose Admin 1.0</p>
            <p class="mt-0.5 text-xs">Подсказка или ссылка на справку</p>
          </div>
        </div>
      </aside>
      <div class="sidebar-backdrop" data-rose-sidebar-close></div>

      <div class="app-content">
        <header class="topbar">
          <button
            type="button"
            class="btn btn-ghost btn-icon tone-neutral"
            data-rose-sidebar-toggle
            aria-controls="sidebar"
            aria-label="Показать или скрыть меню"
          >
            <i data-icon="panel-left"></i>
          </button>

          <div class="topbar-actions">
            <button type="button" class="btn btn-ghost btn-icon tone-neutral" data-rose-theme-toggle aria-label="Переключить тему">
              <i data-icon="moon" class="dark:hidden"></i>
              <i data-icon="sun" class="hidden dark:block"></i>
            </button>
            <div class="dropdown" data-rose-dropdown>
              <button type="button" class="user-chip" data-rose-dropdown-trigger aria-label="Меню профиля">
                <span class="avatar avatar-sm">ИП</span>
                <span class="user-chip-name">Иван П.</span>
                <i data-icon="chevron-down" class="size-4 text-fg-subtle"></i>
              </button>
              <div class="dropdown-menu" role="menu" data-align="end">
                <a class="dropdown-item" role="menuitem" href="/settings"><i data-icon="settings"></i>Настройки</a>
                <div class="dropdown-divider"></div>
                <a class="dropdown-item dropdown-item-danger" role="menuitem" href="/logout"><i data-icon="log-out"></i>Выйти</a>
              </div>
            </div>
          </div>
        </header>

        <main class="page">
          <div class="page-header">
            <div>
              <h1 class="page-title">Заказы</h1>
              <p class="page-subtitle">18 новых ждут подтверждения</p>
            </div>
            <div class="page-actions">
              <button type="button" class="btn btn-outline tone-neutral"><i data-icon="download"></i>Экспорт</button>
              <button type="button" class="btn"><i data-icon="plus"></i>Новый заказ</button>
            </div>
          </div>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Последние заказы</h2>
            </div>
            <div class="card-body">Содержимое страницы</div>
          </section>
        </main>

        <footer class="app-footer">© 2026 Rose Admin</footer>
      </div>
    </div>
  </body>
</html>
```

Точка входа скриптов (`main.js` в примере выше): иконки и поведение.

```ts
import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons(document, { selector: 'i[data-icon]' }); // <i data-icon> становятся <svg>
initRose();                                          // тема, стиль, сайдбар, меню, окна и т. д.
```

> **Агенту.** `initRose()` ничего не рисует, он вешает делегированные обработчики на `document`, поэтому разметка, добавленная позже, работает без повторного вызова. Без него кнопка меню не реагирует. Состояние (`data-sidebar`, `data-sidebar-open`) ставится на `<html>`, а не на `.app` и не на `.sidebar`.

## Сайдбар {#app-sidebar}

Постоянное меню слева. Это `aside.sidebar` с тремя частями: шапка с логотипом, прокручиваемое тело с навигацией, подвал.

### Классы сайдбара {#sidebar-classes}

| Класс | Что делает |
| --- | --- |
| `sidebar` | Сам блок: `position: fixed`, ширина `--rose-sidebar-w` (17rem). Ниже `lg` уехал за левый край, от `lg` закреплён (в «Лепестке» «парит» с отступом `--rose-shell-gap`) |
| `sidebar-header` | Верхняя полоса высотой `--rose-header-h`, в ней логотип |
| `sidebar-brand` | Ссылка-логотип: значок и название |
| `sidebar-logo` | Квадрат под значок (иконка `rose` или свой `<svg>`), цвет задаёт стиль |
| `sidebar-brand-text` | Название; в свёрнутом сайдбаре скрыто |
| `sidebar-body` | Область с прокруткой: сюда `nav-section` |
| `sidebar-footer` | Подвал меню с верхней линией |
| `sidebar-collapsible` | Добавьте к блоку (например, к `sidebar-footer`), который должен исчезать в свёрнутом сайдбаре |
| `sidebar-card` | Плашка-подсказка внизу меню (внутри `sidebar-footer`) |
| `sidebar-backdrop` | Затемнение за выехавшим меню, только ниже `lg`. Ставится **рядом** с `.sidebar`, а не внутри |

### Пункты меню {#sidebar-nav}

| Класс | Что делает |
| --- | --- |
| `nav-section` | Раздел меню. Между соседними разделами отступ |
| `nav-heading` | Подпись раздела (`<p>`). В свёрнутом сайдбаре превращается в тонкую черту |
| `nav` | Список пунктов (`<ul>`), сетка с зазором 2px |
| `nav-link` | Пункт: `<a>`, `<button>` или `<summary>`. Иконка первым дочерним `<svg>`, затем `nav-text` |
| `nav-text` | Название пункта. Занимает всё свободное место, обрезается многоточием |
| `nav-caret` | Стрелка у пункта-группы, поворачивается, когда группа открыта |
| `nav-group` | Группа с подпунктами: нативный `<details>`, JS не нужен |
| `nav-sub` | Список подпунктов (`<ul>`) внутри группы |
| `nav-sublink` | Подпункт (`<a>`) |
| `badge` внутри `nav-link` | Счётчик прижимается вправо; на активном пункте подстраивается под цвет текста (если у бейджа нет своего `tone-*`) |

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `aria-current="page"` | `nav-link`, `nav-sublink` | Текущая страница: пункт подсвечивается. В приложении его ставит сервер или роутер |
| `open` | `<details class="nav-group">` | Группа раскрыта. Ставьте у группы, где лежит текущая страница: сама она не раскроется |
| `data-rose-scrollspy="page"` | `sidebar-body` | Необязательно: на странице с якорными разделами подсвечивает тот, что на экране (`aria-current`) |

### Атрибуты и поведение {#sidebar-behavior}

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-sidebar-toggle` | любая кнопка | От `lg` сворачивает и разворачивает сайдбар, ниже `lg` выдвигает и убирает. Модуль ведёт `aria-expanded` (развёрнут или открыт). Добавьте `aria-controls="sidebar"` |
| `data-rose-sidebar-close` | `.sidebar-backdrop`, любая кнопка | Закрывает выехавшее меню (ниже `lg`) |
| `data-sidebar="collapsed"` | `<html>` | Меню свёрнуто в «рельс» иконок (ширина `--rose-sidebar-w-collapsed`, 4.75rem). Атрибута нет: развёрнуто. Ставит модуль по выбору пользователя или сервер как значение по умолчанию |
| `data-sidebar-open` | `<html>` | Ниже `lg` меню выехало, под ним затемнение. Булев атрибут, его ведёт только модуль |
| `id="sidebar"` | `aside.sidebar` | Цель для `aria-controls`; модуль ищет меню по классу `.sidebar` |

Что делает модуль:

- **От `lg`, свёрнутое.** Меню остаётся узким; пока на нём курсор или фокус, оно раскрывается поверх содержимого с тенью. Содержимое при этом не сдвигается. В свёрнутом виде скрыты `sidebar-brand-text`, `nav-text`, `nav-caret`, бейджи в пунктах, `nav-sub` и всё с `sidebar-collapsible`.
- **Ниже `lg`.** Меню выезжает слева, остальная страница затемняется. Закрывают: клик по затемнению (`data-rose-sidebar-close`), Escape, клик по любой ссылке меню, переход на ширину `lg` и больше. При открытии фокус уходит на первую ссылку, кнопку или `summary` меню.
- **Запоминание.** Выбор пользователя лежит в `localStorage` (`rose:sidebar`, значения `collapsed` и `expanded`), восстанавливается при загрузке и сильнее значения по умолчанию из разметки. `headScript` применяет его до отрисовки.
- **Значение по умолчанию зависит от стиля:** «Лепесток» развёрнут, «Рельс» свёрнут, пока пользователь сам не выбрал. Серверу для «Рельса» нужно отдать `<html data-style="rail" data-sidebar="collapsed">`. См. [Темы и стили](/docs/theming.html#styles-select).

```html
<!-- «Рельс», свёрнутый по умолчанию -->
<html lang="ru" data-style="rail" data-sidebar="collapsed">
```

### Функции и события {#sidebar-api}

| Что | Описание |
| --- | --- |
| `isSidebarCollapsed()` | `true`, если на `<html>` стоит `data-sidebar="collapsed"` |
| `isSidebarOpen()` | `true`, если на `<html>` стоит `data-sidebar-open` |
| `setSidebarCollapsed(collapsed)` | Сворачивает или разворачивает закреплённый сайдбар и запоминает выбор |
| `setSidebarOpen(open)` | Открывает или закрывает выезжающее меню (ниже `lg`) |
| `toggleSidebar()` | То же, что кнопка `data-rose-sidebar-toggle`: от `lg` сворачивает, ниже открывает |
| `SIDEBAR_STORAGE_KEY` | `'rose:sidebar'` |
| событие `rose:sidebar:collapse` | На `document`, `event.detail` равен `{ collapsed }` |
| события `rose:sidebar:open`, `rose:sidebar:close` | На `document`, без данных |

### Доступность {#sidebar-a11y}

- У `aside` задайте `aria-label` («Главное меню»), у вложенной навигации `<nav aria-label="Разделы">`.
- Текущий пункт отмечайте `aria-current="page"`, а не только классом: на нём держится и подсветка.
- Кнопке меню нужны `aria-label` и `aria-controls="sidebar"`.
- В свёрнутом виде `nav-text` прячется только визуально — название пункта по-прежнему озвучивается, отдельный `aria-label` не нужен. Не убирайте `nav-text` из разметки: без него у пункта-иконки не будет имени.

### Частые ошибки {#sidebar-mistakes}

- Поставили `data-sidebar="collapsed"` на `.app` или `.sidebar`: стили смотрят на `:root`, то есть на `<html>`.
- Прописали `data-sidebar-open` в разметке: на узких экранах меню окажется открытым навсегда. Это состояние ведёт только модуль.
- Забыли `.sidebar-backdrop` или `data-rose-sidebar-close` на нём: на телефоне нечем закрыть меню касанием вне его.
- Положили `.sidebar-backdrop` внутрь `.sidebar`: затемнение должно быть соседом, иначе оно уедет вместе с меню.
- Текущая страница в подгруппе, но у `<details class="nav-group">` нет `open`: пункт спрятан внутри закрытой группы.
- Вызвали `toggleSidebar()` до `initRose()`: восстановленное из `localStorage` состояние ещё не применено.

## Шапка {#topbar}

`header.topbar` прилипает к верху (`position: sticky`), высота `--rose-header-h` (4rem). Слева кнопка меню, дальше необязательный поиск, справа `topbar-actions`.

| Класс | Что делает |
| --- | --- |
| `topbar` | Сама шапка: фон, размытие, высота |
| `topbar-search` | Блок поиска в середине шапки. Виден от `md`; в «Рельсе» по центру. Внутри `.input`, рядом можно положить `.kbd` с подсказкой клавиш |
| `topbar-actions` | Правая группа кнопок, прижата вправо (`margin-left: auto`). Ghost-кнопки с иконкой в ней становятся круглыми |
| `user-chip` | Кнопка-профиль: аватар, имя и стрелка. Имя (`user-chip-name`) видно от `sm` |
| `indicator` | Класс на кнопке (`btn-icon`): красная точка в углу, например «есть новые уведомления» |

Поиск в шапке открывает палитру команд (нужен `<dialog class="modal command" id="command" data-rose-command>`, см. [Окна и меню](/docs/overlays.html)):

```html
<div class="topbar-search">
  <button type="button" class="input flex items-center gap-2.5 text-left text-fg-subtle" data-rose-modal-open="command" aria-label="Поиск и команды">
    <i data-icon="search" class="size-[1.125rem]"></i>Поиск и команды…
  </button>
  <kbd class="kbd">Ctrl K</kbd>
</div>
```

Кнопка с индикатором:

```html
<button type="button" class="btn btn-ghost btn-icon tone-neutral indicator" aria-label="Уведомления: есть новые">
  <i data-icon="bell"></i>
</button>
```

> **Совет.** Точка `indicator` ничего не озвучивает. Состояние «есть новые» отразите в `aria-label` и убирайте класс, когда уведомления прочитаны.

## Содержимое страницы {#content}

### Колонка и страница {#app-content}

| Класс | Что делает |
| --- | --- |
| `app` | Корень приложения: минимальная высота окна |
| `app-content` | Колонка справа от сайдбара (flex-колонка на всю высоту). От `lg` слева отступ `--rose-sidebar-w` + `--rose-shell-gap`; при `data-sidebar="collapsed"` — под узкий рельс. Подвал прижимается вниз |
| `page` | `<main>`: ширина не больше `--rose-content-max` (96rem), по центру, поля 1rem, от `md` 1.5rem. Занимает свободную высоту |
| `app-body` | Обёртка для «панель раздела + страница»: колонка ниже `lg`, ряд от `lg` |
| `app-footer` | Подвал: мелкий приглушённый текст |
| `section-title` | Заголовок раздела внутри страницы, шрифтом стиля (как у заголовков карточек) |
| `divider` | Тонкая горизонтальная линия |

### Заголовок страницы {#page-header}

`.page-header` — строка над содержимым: слева заголовок с подзаголовком (и хлебными крошками), справа действия. Переносится на узких экранах.

| Класс | Что делает |
| --- | --- |
| `page-header` | Flex-строка с переносом, отступ вниз по стилю; в «Рельсе» с линией снизу |
| `page-title` | Заголовок: шрифт и размер задаёт стиль (в «Лепестке» крупный с засечками) |
| `page-subtitle` | Приглушённая подпись под заголовком |
| `page-actions` | Ряд кнопок справа; в печати скрыт |

```html preview
<div class="page-header">
  <div>
    <nav aria-label="Хлебные крошки">
      <ol class="breadcrumb mb-2">
        <li><a href="#">Главная</a></li>
        <li aria-current="page">Заказы</li>
      </ol>
    </nav>
    <h2 class="page-title">Заказы</h2>
    <p class="page-subtitle">18 новых ждут подтверждения · 9 ожидают оплаты</p>
  </div>
  <div class="page-actions">
    <button type="button" class="btn btn-outline tone-neutral"><i data-icon="download"></i>Экспорт</button>
    <button type="button" class="btn"><i data-icon="plus"></i>Новый заказ</button>
  </div>
</div>
```

В реальной странице заголовок страницы — `<h1 class="page-title">` (в примере `<h2>`, потому что `<h1>` на этой странице документации уже есть). Класс `page-title` задаёт только вид; уровень заголовка выбираете вы, но на странице должен быть один `<h1>`.

### Сетки внутри страницы {#grids}

Универсальных сеточных классов в `layout.css` нет: колонки собирайте утилитами Tailwind (`grid`, `gap-*`, `lg:grid-cols-*`). Готовые сетки есть у отдельных компонентов:

| Класс | Для чего |
| --- | --- |
| `stat-group` | Ряд плиток KPI: колонки задаёте утилитами, `stat-group sm:grid-cols-2 xl:grid-cols-4` |
| `form-grid`, `form-fields`, `form-section` | Поля форм: [Формы](/docs/forms.html#form-layout) |
| `choice-cards` | Карточки выбора |
| `product-grid` | Сетка карточек товара (сама подбирает число колонок по ширине) |
| `plans` | Тарифы |
| `detail-layout` | Список и панель деталей рядом (по ширине блока) |

Типовые раскладки:

```html
<!-- KPI одним рядом -->
<div class="stat-group sm:grid-cols-2 xl:grid-cols-4">…</div>

<!-- Основная колонка и узкая боковая -->
<div class="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
  <div class="grid gap-6">…</div>
  <div class="grid content-start gap-6">…</div>
</div>

<!-- Две карточки поровну -->
<div class="grid gap-6 lg:grid-cols-2">…</div>

<!-- Колонки по ширине самого блока, а не окна (контейнерные варианты Tailwind) -->
<div class="card @container">
  <div class="card-body grid gap-4 @2xl:grid-cols-2">…</div>
</div>
```

> **Совет.** Если у ребёнка grid-контейнера длинное содержимое (таблица, код), добавьте ему `min-w-0`, иначе колонка раздвинет страницу.

## Панель раздела {#subnav}

`.subnav` — вторая колонка навигации внутри страницы: фильтры, проекты, папки. Ставится рядом со страницей внутри `.app-body`.

```html
<div class="app-body">
  <aside class="subnav" aria-label="Статусы заказов">
    <p class="subnav-title">Заказы</p>
    <ul class="nav">
      <li><a class="nav-link" href="/orders" aria-current="page"><span class="nav-text">Все заказы</span><span class="nav-meta">48</span></a></li>
      <li><a class="nav-link" href="/orders?status=new"><span class="nav-text">Новые</span><span class="nav-meta">18</span></a></li>
    </ul>
    <p class="nav-heading">Сегменты</p>
    <ul class="nav">
      <li><a class="nav-link" href="#"><span class="nav-swatch tone-warning"></span><span class="nav-text">Крупные</span></a></li>
    </ul>
  </aside>
  <main class="page">…</main>
</div>
```

| Класс | Что делает |
| --- | --- |
| `app-body` | Обёртка: ниже `lg` колонка, от `lg` ряд |
| `subnav` | Панель. От `lg`: колонка шириной `--rose-subnav-w` (15rem), прилипает под шапкой. Ниже `lg`: горизонтальная полоса таблеток над страницей, заголовки скрыты. В «Лепестке» отдельная карточка, в «Рельсе» вплотную к рельсу с линией справа |
| `subnav-title` | Заголовок панели |
| `subnav-header` | Строка «заголовок и кнопка действия» вместо голого `subnav-title` |
| `subnav-search` | Строка поиска над списком |
| `nav`, `nav-link`, `nav-text`, `nav-heading` | Те же, что в сайдбаре |
| `nav-meta` | Счётчик справа в пункте (виден от `lg`) |
| `nav-swatch` | Квадратик цвета проекта; цвет — `tone-*` на нём |

Выбранный пункт — `aria-current="page"` (панель-ссылки) или `aria-pressed="true"` (пункты-переключатели с `data-rose-toggle="multiple"` на `.nav`).

> **Важно.** `.subnav` и `.page` должны быть прямыми детьми `.app-body`. Подвал `.app-footer` ставится после `.app-body`, а не внутри.

## Печать {#print}

При печати каркас убирается: скрыты `.sidebar`, `.sidebar-backdrop`, `.topbar`, `.subnav`, `.app-footer`, `.toast-region` и `.page-actions`, у `.app-content` нет левого отступа, у `.page` нет ограничения ширины и полей, у карточек нет тени и они не разрываются между листами. Тёмная тема на время печати заменяется светлой модулем `theme`.

## Геометрия и токены {#geometry}

| Токен | Значение | Что задаёт |
| --- | --- | --- |
| `--rose-sidebar-w` | `17rem` | Ширина развёрнутого сайдбара |
| `--rose-sidebar-w-collapsed` | `4.75rem` | Ширина свёрнутого |
| `--rose-header-h` | `4rem` | Высота шапки и шапки сайдбара |
| `--rose-content-max` | `96rem` | Максимальная ширина `.page` |
| `--rose-shell-gap` | `1rem` / `0` | Отступ каркаса от края окна («Лепесток» / «Рельс») |
| `--rose-subnav-w` | `15rem` | Ширина `.subnav` (переменной в `:root` нет, при необходимости задайте её сами) |

Остальные токены сайдбара и шапки (цвета, радиусы) и правила их переопределения: [Темы и стили](/docs/theming.html#tokens-shell).

## Частые ошибки {#mistakes}

- `.page` лежит вне `.app-content`: от `lg` содержимое оказывается под закреплённым сайдбаром (нет левого отступа).
- Два `<main>` или `.page` на `<div>`: оставьте один `<main class="page">`.
- Кнопка меню есть, а `initRose()` не вызван: клик ничего не делает.
- Предок `.topbar` или `.subnav` с `overflow: hidden`: `position: sticky` перестаёт работать, шапка уезжает вместе со страницей.
- `.subnav` вынесена из `.app-body`: ряд «панель плюс страница» не собирается, панель растягивается на всю ширину.
- Несколько `<h1>` на странице или `page-title` на не-заголовке: разметка выглядит правильно, но ломает структуру для скринридеров.
- Подвал положили внутрь `.page`: он не прижмётся к низу окна, потому что прижимает его `flex` колонки `.app-content`.
