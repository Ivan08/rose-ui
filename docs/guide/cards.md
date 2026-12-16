---
title: Карточки, KPI и уведомления
nav: Карточки и KPI
description: Карточки, KPI-плитки, уведомления с закрытием, прогресс, спиннер, скелетон, CSS-подсказки, пустые состояния, списки «ключ — значение», панель деталей, акции с промокодом и лента событий.
group: Компоненты
order: 34
---

Блоки, которые показывают содержимое и состояние страницы: карточки, KPI-плитки, уведомления, индикаторы загрузки и прогресса,
подсказки, пустые состояния, панель деталей, акции и лента событий. Почти всё здесь — чистый CSS; JS нужен только для закрытия
уведомлений (`dismiss`).

Вкладки, аккордеон, шаги, хлебные крошки и пагинация описаны на странице [Навигация](/docs/navigation.html), выпадающие меню,
модальные окна, тосты и палитра команд — на странице [Меню, окна и уведомления](/docs/overlays.html).

> **Совет.** Тонируемые компоненты (`alert`, `progress`, `badge`, `stat-icon`, `timeline-item`, `icon-tile`) принимают класс `tone-brand`, `tone-neutral`, `tone-success`, `tone-warning`, `tone-danger` или `tone-info`. Без него тон нейтральный (графитовый), бренд (красный) нужен только главному действию. Подробнее — на странице [Темы и тоны](/docs/theming.html).

> **Агенту.** Не придумывай классы `card-sm`, `card-bordered`, `stat-card`, `alert-info`, `tooltip`: их нет. Тон задаётся классом `tone-*`, а не суффиксом компонента; всё лишнее (ширина, отступы, сетка) — утилитами Tailwind.

## Карточка {#card}

Карточка — основной контейнер содержимого: шапка (`card-header`), тело (`card-body`) и подвал (`card-footer`). Все три части необязательны.

```html preview
<div class="card max-w-md">
  <div class="card-header">
    <div>
      <h3 class="card-title">Заказ #1048</h3>
      <p class="card-description">Создан сегодня в 14:20</p>
    </div>
    <div class="card-actions">
      <button class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Ещё"><i data-icon="ellipsis"></i></button>
    </div>
  </div>
  <div class="card-body">Содержимое карточки: отступы зависят от плотности стиля оформления.</div>
  <div class="card-footer justify-between">
    <span class="text-xs text-fg-muted">Обновлено сегодня</span>
    <a class="link-arrow" href="#card">Подробнее <i data-icon="arrow-right"></i></a>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `card` | Контейнер: поверхность, рамка, скругление и тень берутся из стиля оформления («Лепесток» или «Рельс»). Колонка flex, `min-width: 0` |
| `card-header` | Шапка: ряд с переносом, содержимое разнесено по краям, снизу разделитель |
| `card-header-plain` | Добавляется к `card-header`: без разделителя и без нижнего отступа |
| `card-title` | Заголовок карточки (шрифт с засечками в «Лепестке») |
| `card-description` | Приглушённая строка под заголовком |
| `card-actions` | Ряд кнопок в шапке, прижат вправо |
| `card-body` | Тело с отступами; растягивается на всю свободную высоту |
| `card-body-flush` | Тело без отступов — для таблиц, списков и графиков «на всю ширину» |
| `card-footer` | Подвал: ряд с переносом, сверху разделитель |
| `card-feature` | Акцентная карточка. В «Лепестке» — тёмная графитовая плитка (внутри действуют токены тёмной темы), в «Рельсе» — обычная карточка |
| `card-danger` | Рамка и заголовок в тоне `danger` — для «опасной зоны» (удаление, сброс данных) |
| `link-arrow` | Ссылка-действие со стрелкой: «Все заказы →». Стрелка — `<i data-icon="arrow-right">` внутри |

### Варианты и строки внутри карточки {#card-variants}

`list` с `list-row` — строки на всю ширину карточки (разделители между строками, `justify-between` и `badge` справа задаются утилитами);
`agenda` с `agenda-time` — повестка «время — событие».

```html preview
<div class="grid gap-4 md:grid-cols-2">
  <div class="card card-feature">
    <div class="card-header card-header-plain">
      <div>
        <h3 class="card-title">Сегодня</h3>
        <p class="card-description">Акцентная карточка</p>
      </div>
      <span class="badge">3 события</span>
    </div>
    <ul class="card-body agenda">
      <li><time class="agenda-time">09:30</time><span>Созвон с ООО «Вектор»</span></li>
      <li><time class="agenda-time">12:00</time><span>Выгрузка отчёта за ноябрь</span></li>
      <li><time class="agenda-time">15:45</time><span>Ревью новых тарифов</span></li>
    </ul>
  </div>

  <div class="card">
    <div class="card-header card-header-plain">
      <h3 class="card-title">Список строк</h3>
    </div>
    <ul class="list card-body-flush pt-2">
      <li class="list-row justify-between"><span>Заказ #1048</span><span class="badge badge-dot tone-success">Оплачен</span></li>
      <li class="list-row justify-between"><span>Заказ #1047</span><span class="badge badge-dot tone-warning">Ожидает</span></li>
      <li class="list-row justify-between"><span>Заказ #1046</span><span class="badge badge-dot tone-danger">Возврат</span></li>
    </ul>
  </div>
</div>

<section class="card card-danger mt-4" aria-labelledby="cards-danger-title">
  <div class="card-header">
    <div>
      <h3 class="card-title" id="cards-danger-title">Опасная зона</h3>
      <p class="card-description">Действия, которые нельзя отменить</p>
    </div>
  </div>
  <div class="card-body flex flex-wrap items-center justify-between gap-4">
    <p>Проект и вся его история будут удалены.</p>
    <button class="btn tone-danger">Удалить проект</button>
  </div>
</section>
```

**Доступность.** Если карточка — самостоятельный блок страницы, делайте её `<section>` или `<article>` и связывайте с заголовком через
`aria-labelledby`. Кнопки без текста (`…`, значки) — всегда с `aria-label`.

**Частые ошибки**

- Выдуманные модификаторы размера (`card-sm`, `card-lg`): плотность задаёт стиль оформления, отступы — утилиты на `card-body`.
- Таблица или список внутри `card-body` с отступами: получается «двойная» рамка. Для содержимого на всю ширину нужен `card-body-flush`
  (или таблица без `card-body`, см. [Таблицы](/docs/tables.html)).
- `card-header-plain` без `card-header`: класс только отключает разделитель и нижний отступ у шапки.

## KPI-плитки {#stat}

`stat` — плитка с одним показателем: подпись, значение, динамика. Плитки кладутся в `stat-group`, а число колонок задают утилитами
Tailwind (сам `stat-group` — одна колонка).

```html preview
<div class="stat-group sm:grid-cols-2 xl:grid-cols-3">
  <div class="card stat">
    <p class="stat-label">Выручка</p>
    <p class="stat-value">2,48 млн ₽</p>
    <div class="stat-footer"><span class="stat-delta" data-trend="up"><i data-icon="trending-up"></i>+12,4%</span>к прошлому месяцу</div>
    <svg class="stat-spark" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,22 16,21 32,17 48,15 64,12 80,9 96,3" /></svg>
  </div>
  <div class="card stat">
    <p class="stat-label">Возвраты</p>
    <p class="stat-value">38</p>
    <div class="stat-footer"><span class="stat-delta" data-trend="down"><i data-icon="trending-down"></i>−3,2%</span>к прошлому месяцу</div>
    <svg class="stat-spark" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,8 16,10 32,13 48,14 64,18 80,20 96,21" /></svg>
  </div>
  <div class="card stat">
    <span class="stat-icon tone-info"><i data-icon="users"></i></span>
    <p class="stat-label">Клиенты</p>
    <p class="stat-value">312</p>
    <div class="stat-footer"><span class="stat-delta">0,0%</span>без изменений</div>
  </div>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `stat-group` | Сетка плиток (`display: grid`, отступы по размеру экрана). Колонки — `sm:grid-cols-2 xl:grid-cols-4` и т. п. |
| `card stat` | Плитка: карточка с сеткой внутри. `stat` ставится вместе с `card` |
| `stat-icon` | Необязательная плитка с иконкой сверху; красится `tone-*` |
| `stat-label` | Название показателя (приглушённое) |
| `stat-value` | Крупное значение |
| `stat-footer` | Нижняя строка: динамика и пояснение |
| `stat-delta` | «Пилюля» с изменением; без `data-trend` — нейтральная |
| `data-trend="up"` | На `stat-delta`: зелёная пилюля. `"down"` — красная |
| `stat-spark` | `<svg viewBox="0 0 96 28" preserveAspectRatio="none">` с `<polyline points="…">` внутри — мини-график тренда |

Что из иконки и спарклайна показывается и как, решает стиль оформления; разметку можно держать одинаковой.

**Доступность.** Направление изменения не должно передаваться только цветом: пишите знак (`+12,4%`, `−3,2%`) и добавляйте иконку
`trending-up` / `trending-down`. Декоративный спарклайн — `aria-hidden="true"`.

**Частые ошибки**

- Забыть колонки у `stat-group`: плитки встанут в один столбец на любой ширине.
- Ставить `data-trend` по знаку числа, а не по смыслу: для «Возвратов» падение — хорошо, но `down` красный. Если рост плох — выбирайте `up`/`down` под нужный цвет и поясняйте текстом.
- Класс `stat` без `card`: плитка останется без рамки и фона.

## Уведомления {#alert}

`alert` — сообщение в потоке страницы: информация, успех, предупреждение, ошибка. Кнопка закрытия работает через модуль `dismiss`.

```html preview
<div class="grid gap-4">
  <div class="alert tone-info" role="status" data-rose-dismissible>
    <i data-icon="info"></i>
    <div class="alert-content">
      <p class="alert-title">Новая версия доступна</p>
      <p class="alert-text">Обновление 2.4 добавляет экспорт в XLSX и фильтры по датам.</p>
    </div>
    <button class="alert-close" data-rose-dismiss aria-label="Закрыть"><i data-icon="x"></i></button>
  </div>
  <div class="alert tone-warning" role="alert" data-rose-dismissible>
    <i data-icon="alert-triangle"></i>
    <div class="alert-content">
      <p class="alert-title">Заканчивается место</p>
      <p class="alert-text">Использовано 92% хранилища. Удалите старые выгрузки или расширьте тариф.</p>
    </div>
    <button class="alert-close" data-rose-dismiss aria-label="Закрыть"><i data-icon="x"></i></button>
  </div>
  <div class="alert tone-danger" role="alert">
    <i data-icon="circle-x"></i>
    <div class="alert-content">
      <p class="alert-title">Не удалось списать оплату</p>
      <p class="alert-text">Карта отклонена банком. Проверьте реквизиты или выберите другой способ.</p>
    </div>
  </div>
  <div class="alert alert-solid tone-brand">
    <i data-icon="megaphone"></i>
    <div class="alert-content">
      <p class="alert-title">Сплошной баннер</p>
      <p class="alert-text">Для важных объявлений на всю ширину страницы.</p>
    </div>
    <button class="btn btn-sm bg-white/15 text-white hover:bg-white/25">Подробнее</button>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `alert` | Блок: иконка слева, содержимое, кнопка справа. Цвета берёт из `tone-*` |
| `alert-solid` | Сплошная заливка тоном — баннер. Текст и иконка становятся светлыми |
| `alert-content` | Колонка с заголовком и текстом (занимает всё свободное место) |
| `alert-title` | Жирный заголовок |
| `alert-text` | Основной текст (приглушённый) |
| `alert-close` | Кнопка-крестик справа; внутри `<i data-icon="x">` |
| `tone-info`, `tone-success`, `tone-warning`, `tone-danger`, `tone-brand`, `tone-neutral` | Тон: цвет фона, рамки, иконки и заголовка |

Иконка — первый дочерний элемент `.alert` (правило `.alert > svg`): рекомендуются `info` (информация), `circle-check` (успех),
`alert-triangle` (предупреждение), `circle-x` (ошибка), `megaphone` (объявление).

### Закрытие уведомлений {#alert-dismiss}

Закрытие работает у любого блока, а не только у `alert`: так же закрываются баннеры, карточки и панель деталей.

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-dismissible` | Закрываемый блок | Помечает блок, который закроется по кнопке внутри него |
| `data-rose-dismiss` | Кнопка (без значения) | Закрывает ближайший предок `[data-rose-dismissible]` |
| `data-rose-dismiss="#selector"` | Любая кнопка на странице | Закрывает элемент по CSS-селектору; `data-rose-dismissible` на цели не нужен |
| `data-rose-dismiss-mode="hide"` | Закрываемый блок | Вместо удаления из DOM ставит `hidden` — блок можно показать снова, сняв атрибут |

События и функции:

| Что | Описание |
| --- | --- |
| `rose:dismiss` | Всплывающее событие на закрываемом элементе, **отменяемое** (`preventDefault()` оставляет блок на месте). `detail` нет |
| `dismiss(target: HTMLElement): boolean` | Из `@rose-ui/js`: то же из кода. Возвращает `false`, если закрытие отменили |

```ts
import { dismiss } from '@rose-ui/js';

// «Запомнить закрытие» — в библиотеку не входит, это дело приложения
document.addEventListener('rose:dismiss', (event) => {
  const el = event.target as HTMLElement;
  if (el.id === 'promo-banner') localStorage.setItem('promo-banner:closed', '1');
});

dismiss(document.getElementById('promo-banner')!); // закрыть программно
```

**Доступность.** `role="alert"` озвучивается сразу — для ошибок и сбоев; для спокойных сообщений берите `role="status"` или не
ставьте роль. У кнопки закрытия всегда `aria-label="Закрыть"`. Иконка — декоративная, смысл несёт заголовок.

**Частые ошибки**

- Кнопка с `data-rose-dismiss` без `data-rose-dismissible` у предка и без селектора в значении: ничего не происходит.
- Ждать, что закрытие запомнится после перезагрузки: модуль только убирает блок из DOM. Храните состояние сами (см. пример выше).
- Красить вложенные элементы: тон ставится на сам `alert`; иконка, заголовок и рамка берут цвет из него.
- Сплошной баннер с обычной `btn`: она красная на красной; для кнопки на `alert-solid` используйте полупрозрачную заливку, как в примере.

## Прогресс {#progress}

`progress` — полоса выполнения. Значение лежит в CSS-переменной `--value` (с процентом), смысл для скринридера — в `aria-valuenow`.

```html preview
<div class="grid max-w-sm gap-4">
  <div class="progress progress-sm" role="progressbar" aria-label="Загрузка файла" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100" style="--value: 25%"><div class="progress-bar"></div></div>
  <div class="progress tone-success" role="progressbar" aria-label="План продаж" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100" style="--value: 60%"><div class="progress-bar"></div></div>
  <div class="progress progress-lg tone-warning" role="progressbar" aria-label="Хранилище" aria-valuenow="85" aria-valuemin="0" aria-valuemax="100" style="--value: 85%"><div class="progress-bar"></div></div>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `progress` | Дорожка (высота 0,5 rem, скруглена). Тон по умолчанию нейтральный |
| `progress-bar` | Заполнение внутри `progress`; ширина = `var(--value)`, меняется плавно (300 мс) |
| `progress-sm` / `progress-lg` | Высота 0,25 rem / 0,75 rem |
| `tone-*` | Цвет заполнения |
| `style="--value: 60%"` | Значение на `.progress`. Обязательно с `%` |

JS-модуля у прогресса нет: при обновлении данных приложение меняет и `--value`, и `aria-valuenow`.

```ts
const bar = document.getElementById('upload') as HTMLElement;
bar.style.setProperty('--value', `${percent}%`);
bar.setAttribute('aria-valuenow', String(percent));
```

**Частые ошибки**

- `--value: 60` без `%`: ширина не применится.
- Забыть `role="progressbar"` и `aria-valuenow`: без них полоса для скринридера пуста. Если полоса чисто декоративная (внутри акции), её можно оставить без роли.
- Ждать «бесконечного» режима: его нет. Для неопределённого ожидания берите [спиннер](#spinner) или [скелетон](#skeleton).

## Спиннер {#spinner}

`spinner` — вращающееся кольцо. Цвет — `currentColor`, размер — `spinner-lg` или переменная `--spinner-size`.

```html preview
<div class="flex flex-wrap items-center gap-4">
  <span class="spinner" role="status" aria-label="Загрузка"></span>
  <span class="spinner spinner-lg text-brand-600" role="status" aria-label="Загрузка"></span>
  <button class="btn" aria-busy="true" disabled><span class="spinner"></span>Сохраняем…</button>
</div>
```

| Класс | Что делает |
| --- | --- |
| `spinner` | Кольцо 1 rem, вращается; цвет текста родителя (`text-*` меняет цвет) |
| `spinner-lg` | Кольцо 2 rem с более толстой линией |
| `--spinner-size` | Своя переменная размера: `style="--spinner-size: 1.5rem"` |

**Доступность.** Одинокому спиннеру нужны `role="status"` и `aria-label="Загрузка"`. Внутри кнопки он декоративен: состояние передают
`aria-busy="true"` и `disabled` на самой кнопке, а текст говорит, что происходит («Сохраняем…»).

**Частые ошибки**

- Красить спиннер классом `tone-*`: он берёт `currentColor`, цвет задаётся утилитой `text-*`.
- Оставлять кнопку активной во время загрузки: добавьте `disabled`, иначе пользователь отправит запрос дважды.

## Скелетон {#skeleton}

Заглушка на время загрузки. Два способа: отдельные блоки `skeleton` или пометка `data-skeleton` на настоящих элементах внутри
контейнера с `aria-busy="true"`.

```html preview
<div class="grid max-w-sm gap-4">
  <div class="card">
    <div class="card-body flex items-center gap-3" aria-busy="true">
      <span class="skeleton size-10 rounded-full"></span>
      <div class="grid flex-1 gap-2">
        <span class="skeleton h-3 w-2/3"></span>
        <span class="skeleton h-3 w-1/2"></span>
      </div>
    </div>
  </div>

  <div class="card stat" aria-busy="true">
    <p class="stat-label" data-skeleton>Выручка</p>
    <p class="stat-value" data-skeleton>2,48 млн ₽</p>
    <div class="stat-footer" data-skeleton>к прошлому месяцу</div>
  </div>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `skeleton` | Блок-заглушка с «бегущим» бликом, `min-height: 0.75rem`. Размер и форму задавайте утилитами (`h-3 w-2/3`, `size-10 rounded-full`) |
| `data-skeleton` | Атрибут на элементе внутри `[aria-busy="true"]`: текст становится прозрачным, вложенное скрывается, элемент рисуется заглушкой **тех же размеров** — раскладка не прыгает |
| `aria-busy="true"` | На самом блоке или на любом предке: включает `data-skeleton`-заглушки |

Когда данные пришли, уберите `aria-busy` (или поставьте `"false"`) и подставьте значения: разметка остаётся той же.

**Частые ошибки**

- `data-skeleton` без `aria-busy="true"` выше по дереву: ничего не происходит, это штатно.
- Скелетон без размеров: блок растянется на всю ширину и будет низким. Задайте `w-*` и `h-*`.
- Не снять `aria-busy` после загрузки: скринридер будет считать блок «занятым», а заглушки останутся.

## Подсказка {#tooltip}

Подсказка на чистом CSS: атрибут `data-tooltip` на любом элементе. JS не нужен.

```html preview
<div class="flex flex-wrap items-center gap-3 py-10">
  <button class="btn btn-ghost btn-icon tone-neutral" aria-label="Сохранить" data-tooltip="Сохранить"><i data-icon="check"></i></button>
  <button class="btn btn-ghost tone-neutral" data-tooltip="Подсказка сверху">Сверху</button>
  <button class="btn btn-ghost tone-neutral" data-tooltip="Подсказка снизу" data-tooltip-side="bottom">Снизу</button>
</div>
```

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-tooltip="Текст"` | Любой элемент (кнопка, ссылка, значок) | Текст подсказки. Появляется над элементом через 300 мс при наведении и при `:focus-visible` |
| `data-tooltip-side="bottom"` | Тот же элемент | Показывает подсказку снизу (по умолчанию — сверху) |

Подсказка однострочная (`white-space: nowrap`), не принимает указатель и в тёмной теме инвертируется.

**Доступность.** Подсказка не заменяет имя: у кнопки-значка обязателен `aria-label` (как в примере). На сенсорных экранах наведения нет,
поэтому важный текст в подсказку не прячьте.

**Частые ошибки**

- Подсказка на `<input>`, `<select>`, `<img>`: у них не рисуются псевдоэлементы. Ставьте `data-tooltip` на обёртку.
- Подсказка у края контейнера с `overflow: hidden` или прокруткой (`.tab-list`, `.table-wrap`, тело окна): её обрежет. Короткий текст вынесите в видимую подпись.
- Длинный текст: подсказка не переносит строки. Для развёрнутых пояснений нужен текст рядом или выпадающая панель (см. [Меню, окна и уведомления](/docs/overlays.html#dropdown)).

## Клавиши {#kbd}

`kbd` — «клавиша» для подсказок о сочетаниях.

```html preview
<p class="text-fg-muted">Открыть палитру: <kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd></p>
```

Внутри `dropdown-item` и `command-item` класс `kbd` автоматически прижимается вправо; в `input-group` его можно класть как подсказку клавиши.

## Пустое состояние {#empty}

`empty` — заглушка «здесь пока ничего нет» или «ничего не найдено»: иконка, заголовок, пояснение и действие.

```html preview
<div class="rounded-lg border border-dashed">
  <div class="empty">
    <i data-icon="inbox"></i>
    <p class="empty-title">Пока нет заказов</p>
    <p class="empty-text">Когда клиенты начнут покупать, заказы появятся здесь. Можно создать первый вручную.</p>
    <button class="btn btn-sm mt-2"><i data-icon="plus"></i>Создать заказ</button>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `empty` | Центрированная колонка с отступами 3 rem сверху и снизу. Иконка (прямой потомок-`svg`) — 2,5 rem, приглушённая |
| `empty-title` | Заголовок |
| `empty-text` | Пояснение (до 24 rem шириной) |

Рамки у `empty` нет: если нужна «пунктирная» область, оберните его (`rounded-lg border border-dashed`). В таблицах пустой результат —
строка `<tr data-rose-table-empty hidden>` с блоком `empty` внутри, подробности на странице [Таблицы](/docs/tables.html).

**Доступность.** Для «ничего не найдено» после поиска или фильтра добавьте `role="status"`, чтобы результат озвучился.

**Частые ошибки**

- Обернуть иконку в `<span>`: стили `empty > svg` работают только на прямом потомке.
- Оставить пустое состояние без действия: если пользователь может что-то сделать (создать, сбросить фильтры), положите кнопку под текстом.

## Список «ключ — значение» {#desc-list}

`desc-list` — пары «название — значение» (реквизиты, свойства, карточка клиента). Это `<dl>`, в котором каждая пара обёрнута в `<div>`.

```html preview
<div class="card card-body max-w-lg">
  <dl class="desc-list">
    <div><dt>Покупатель</dt><dd>Ирина Соколова</dd></div>
    <div><dt>Способ оплаты</dt><dd>Карта •• 4417</dd></div>
    <div><dt>Статус</dt><dd><span class="badge tone-success badge-dot">Оплачен</span></dd></div>
  </dl>
</div>
```

На ширине от `sm` пара раскладывается в две колонки (название 8–12 rem, значение занимает остальное), на узких — в одну. Строки
разделены линиями, последняя без линии. Внутри `detail` название и значение стоят в одной строке, значение выравнивается вправо.

**Частые ошибки**

- `dt` и `dd` прямо в `dl` без `<div>`: селектор `.desc-list > div` не сработает, раскладки не будет.
- Использовать для табличных данных: для них — [таблица](/docs/tables.html).

## Панель деталей {#detail}

`detail` — карточка выбранной записи (заказ, клиент, товар) рядом со списком. Раскладка `detail-layout` измеряет ширину **своего
контейнера**, а не окна: от 52 rem панель встаёт колонкой справа (по умолчанию 21,5 rem), уже — уходит под список.

```html preview
<div class="detail-layout">
  <div class="detail-layout-body">
    <div class="card">
      <ul class="list">
        <li><a class="list-row" href="#detail"><span class="avatar">ВК</span><span class="min-w-0 flex-1"><span class="block font-medium">ООО «Вектор»</span><span class="block text-xs text-fg-muted">Заказ #1047 · 118 000 ₽</span></span><span class="badge tone-warning">Ожидает</span></a></li>
        <li><a class="list-row" href="#detail"><span class="avatar">МС</span><span class="min-w-0 flex-1"><span class="block font-medium">Мария Соколова</span><span class="block text-xs text-fg-muted">Заказ #1048 · 12 990 ₽</span></span><span class="badge tone-success">Оплачен</span></a></li>
      </ul>
    </div>
    <aside class="detail" aria-labelledby="cards-detail-title" data-rose-dismissible data-rose-dismiss-mode="hide">
      <header class="detail-header">
        <h3 class="detail-eyebrow" id="cards-detail-title">Заказ #1047</h3>
        <button class="btn btn-ghost btn-icon btn-sm tone-neutral detail-close" data-rose-dismiss aria-label="Закрыть панель"><i data-icon="x"></i></button>
      </header>
      <div class="detail-summary">
        <div class="detail-client">
          <span class="avatar">ВК</span>
          <div>
            <p class="detail-title">ООО «Вектор»</p>
            <p class="detail-sub">billing@vector.ru</p>
          </div>
        </div>
        <p class="detail-value">118&nbsp;000&nbsp;₽</p>
        <span class="badge detail-status tone-warning"><i data-icon="clock"></i>Ожидает оплаты · 5 дней</span>
      </div>
      <section class="detail-section" aria-label="Характеристики">
        <dl class="desc-list">
          <div><dt>Менеджер</dt><dd>Иван Петров</dd></div>
          <div><dt>Оплатить до</dt><dd>21 декабря</dd></div>
        </dl>
      </section>
      <section class="detail-section">
        <h4 class="detail-section-title">Позиции</h4>
        <ul class="detail-lines">
          <li>Лицензии «Команда» ×&nbsp;12 <span class="detail-line-sum">106&nbsp;800&nbsp;₽</span></li>
          <li>Внедрение и настройка <span class="detail-line-sum">11&nbsp;200&nbsp;₽</span></li>
        </ul>
      </section>
      <section class="detail-section">
        <h4 class="detail-section-title">История</h4>
        <ol class="timeline">
          <li class="timeline-item"><span class="timeline-dot"></span><div class="timeline-body"><p class="timeline-title">Счёт № 1047 отправлен</p><p class="timeline-meta">14 дек, 10:31</p></div></li>
          <li class="timeline-item" data-state="pending"><span class="timeline-dot"></span><div class="timeline-body"><p class="timeline-title">Напоминание об оплате</p><p class="timeline-meta">запланировано на 18 дек</p></div></li>
        </ol>
      </section>
      <footer class="detail-actions">
        <button class="btn"><i data-icon="send"></i>Напомнить</button>
        <a class="btn btn-outline tone-neutral" href="#detail"><i data-icon="file-text"></i>Открыть счёт</a>
      </footer>
    </aside>
  </div>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `detail-layout` | Корень раскладки; объявляет контейнер для `@container` |
| `detail-layout-body` | Сетка «список + панель». Если панель скрыта (`hidden`), список занимает всю ширину |
| `detail` | Сама панель (`<aside>`): карточка с секциями. Ширину задаёт `style="--detail-w: 24rem"` на `detail-layout-body` |
| `detail-header`, `detail-eyebrow`, `detail-close` | Шапка: заголовок-«надпись» и кнопка закрытия |
| `detail-summary` | Блок «главного»: `detail-client` (аватар + `detail-title` и `detail-sub`), `detail-value` (крупная сумма), `detail-status` (бейдж статуса) |
| `detail-section`, `detail-section-title` | Секция панели и её заголовок |
| `detail-lines` + `detail-line-sum` | Позиции: название слева, сумма справа |
| `detail-actions` | Кнопки в ряд; в узкой панели встают друг под друга |
| `data-rose-dismissible` + `data-rose-dismiss-mode="hide"` | На `detail`: закрытие прячет панель (`hidden`), список растягивается. Показать снова — снять `hidden` |
| `data-state="pending"` | На `timeline-item` внутри `detail`: запланированное событие — пустая точка и приглушённый текст |
| `aria-current="true"` | На `<tr>` таблицы, открытой в панели: строка подсвечивается стилем |

Открытие панели по клику на строку, подстановка данных и фокус — код приложения: библиотека даёт только разметку, раскладку и закрытие.

**Доступность.** Панель — `<aside aria-labelledby="…">`, где `id` стоит на `detail-eyebrow`. У кнопки закрытия — `aria-label`. При
открытии панели переносите фокус на её заголовок или первую кнопку, при закрытии возвращайте на строку списка.

**Частые ошибки**

- Положить список и панель не в `detail-layout-body`: раскладка по контейнеру не включится.
- Закрывать панель без `data-rose-dismiss-mode="hide"`: блок удалится из DOM, и открыть его снова будет нечем.
- Опираться на ширину окна: от 52 rem считается ширина `detail-layout`, поэтому в узкой колонке с боковыми панелями панель деталей лежит под списком даже на большом экране.

## Акция и промокод {#promo}

`promo-card` — карточка акции со скидкой, периодом, шкалой использования и промокодом. Ставится вместе с `card`.

```html preview
<div class="grid gap-4 md:grid-cols-2">
  <article class="card promo-card tone-neutral card-feature">
    <div class="promo-top">
      <span class="badge badge-dot tone-success">Активна</span>
      <span class="promo-period"><i data-icon="calendar"></i>1–31 декабря</span>
    </div>
    <p class="promo-value">−20<span class="promo-unit">%</span></p>
    <h3 class="promo-title">Зимняя распродажа</h3>
    <p class="promo-text">На всю одежду и аксессуары, без минимальной суммы заказа.</p>
    <div class="promo-usage">
      <p class="promo-usage-label"><span>Использовано</span><span><b>1 842</b> из 3 000</span></p>
      <div class="progress progress-sm tone-neutral" role="progressbar" aria-label="Использовано" aria-valuenow="61" aria-valuemin="0" aria-valuemax="100" style="--value: 61%"><div class="progress-bar"></div></div>
    </div>
    <div class="mt-3">
      <span class="promo-code"><code>WINTER20</code><button type="button" class="promo-code-copy" data-copy="WINTER20" data-rose-toast='{"title":"Код скопирован","text":"WINTER20 — вставьте его в корзине","tone":"success","timeout":3000}' aria-label="Скопировать код WINTER20"><i data-icon="copy"></i></button></span>
    </div>
  </article>

  <article class="card promo-card tone-warning">
    <div class="promo-top">
      <span class="badge badge-dot tone-warning">Скоро закончится</span>
      <span class="promo-period"><i data-icon="calendar"></i>до 20 декабря</span>
    </div>
    <p class="promo-value">−15<span class="promo-unit">%</span></p>
    <h3 class="promo-title">Набор из трёх</h3>
    <p class="promo-text">Три товара из одной категории — скидка на весь набор.</p>
    <div class="promo-usage">
      <p class="promo-usage-label"><span>Использовано</span><span><b>288</b> из 300</span></p>
      <div class="progress progress-sm tone-warning" role="progressbar" aria-label="Использовано" aria-valuenow="96" aria-valuemin="0" aria-valuemax="100" style="--value: 96%"><div class="progress-bar"></div></div>
    </div>
  </article>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `promo-card` | Карточка акции (на `.card`): отступы и расстояния между частями. В «Рельсе» тон `tone-*` на ней красит левую кромку |
| `card-feature` | В «Лепестке» делает акцию тёмной плиткой |
| `promo-top` | Верхняя строка: бейдж статуса и `promo-period` (период с иконкой `calendar`) |
| `promo-value` + `promo-unit` | Размер скидки крупно: `−20<span class="promo-unit">%</span>` |
| `promo-title`, `promo-text` | Название и условия |
| `promo-usage` + `promo-usage-label` | Низ карточки: подпись «Использовано … из …» (числа в `<b>`) и `progress progress-sm` |
| `promo-code` | «Таблетка» с кодом: `<code>` и кнопка `promo-code-copy`. Годится и в ячейке таблицы |
| `promo-code-copy` | Кнопка-значок копирования внутри `promo-code` |
| `data-copy="КОД"` | На кнопке: хранит текст кода. Сам по себе ничего не копирует |

Копирование в буфер — на стороне приложения. Из коробки можно подключить модуль `copy` из `@rose-ui/js`: добавьте кнопке
`data-rose-copy-text="WINTER20"` — текст попадёт в буфер, а кнопка получит `data-copied` и объявит «Скопировано». Сообщение
«Код скопирован» показывает `data-rose-toast` (см. [Тосты](/docs/overlays.html#toast)). Подробнее о модуле — на странице [JS](/docs/js.html).

**Частые ошибки**

- Кнопка копирования без `aria-label`: иконка не имеет имени. В подписи называйте сам код.
- Считать, что `data-copy` копирует текст: это только хранилище значения.
- `promo-card` без `card`: пропадёт поверхность и рамка.

## Лента событий {#timeline}

`timeline` — вертикальная лента «что и когда произошло». Каждый пункт можно окрасить тоном; точка либо пустая (кружок), либо с иконкой.

```html preview
<ol class="timeline">
  <li class="timeline-item tone-success">
    <span class="timeline-dot"><i data-icon="check"></i></span>
    <div class="timeline-body"><p class="timeline-title">Заказ #1048 оплачен</p><p class="timeline-meta">Сегодня, 14:20 · карта •• 4417</p></div>
  </li>
  <li class="timeline-item tone-info">
    <span class="timeline-dot"><i data-icon="truck"></i></span>
    <div class="timeline-body"><p class="timeline-title">Передан в доставку</p><p class="timeline-meta">Сегодня, 16:05 · СДЭК, трек 1029 3384</p></div>
  </li>
  <li class="timeline-item">
    <span class="timeline-dot"></span>
    <div class="timeline-body"><p class="timeline-title">Заказ создан</p><p class="timeline-meta">Вчера, 21:31</p></div>
  </li>
</ol>
```

| Класс | Что делает |
| --- | --- |
| `timeline` | Список (`<ol>`/`<ul>`) |
| `timeline-item` | Пункт: две колонки (точка и текст), вертикальная линия до следующего пункта. Красится `tone-*`; без тона — серый |
| `timeline-dot` | Кружок 2 rem. Пустой — рисует маленькую точку; с `<i data-icon="…">` — иконку |
| `timeline-body` | Колонка текста |
| `timeline-title` | Название события |
| `timeline-meta` | Время и пояснения (мелкий приглушённый текст) |

В панели `detail` лента становится компактной: точка и линия тоньше, а `data-state="pending"` на пункте показывает запланированное событие.

**Частые ошибки**

- `timeline-dot` не первым потомком пункта: сетка из двух колонок сломается.
- Красить `timeline` целиком: тон ставится на каждый `timeline-item`.

## Где искать остальное {#see-also}

| Нужно | Страница |
| --- | --- |
| Вкладки, хлебные крошки, пагинация, панель инструментов | [Навигация](/docs/navigation.html) |
| Аккордеон, шаги (`steps`) | [Навигация](/docs/navigation.html#accordion), [шаги](/docs/navigation.html#steps) |
| Выпадающие меню, модальные окна, тосты, палитра команд | [Меню, окна и уведомления](/docs/overlays.html) |
| Кнопки, бейджи, аватары | [Кнопки и бейджи](/docs/buttons.html) |
| Поля форм | [Формы](/docs/forms.html) |
| Таблицы и их пустые состояния | [Таблицы](/docs/tables.html) |
