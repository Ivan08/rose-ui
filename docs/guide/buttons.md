---
title: Кнопки, бейджи, аватары
nav: Кнопки и бейджи
description: Кнопки и их варианты, размеры, состояния, группы; бейджи и статусы; аватары и стопки аватаров; сочетания тонов и кнопка «Скопировать».
group: Компоненты
order: 30
---

Три самых частых мелких компонента. Все они красятся одним механизмом: классом `tone-*` (подробно: [Темы и стили](/docs/theming.html#tones)). Тон по умолчанию у кнопки бренд, у бейджа нейтральный (графит).

## Кнопки {#buttons}

### Минимальная разметка {#buttons-basic}

`.btn` — сплошная кнопка в тоне бренда. Это главное действие экрана, такая кнопка на странице должна быть одна. Работает на `<button>` и на `<a>`.

```html preview
<button type="button" class="btn">Сохранить</button>
<a class="btn btn-outline tone-neutral" href="#">Перейти</a>
```

Действие (сохранить, удалить, открыть окно) — `<button type="button">`. Переход на другую страницу — `<a href>`.

### Варианты {#buttons-variants}

Вариант отвечает за вид заливки, тон — за цвет. Вторичные кнопки красят в `tone-neutral`, иначе экран заливается брендовым цветом.

```html preview
<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn">Сплошная</button>
  <button type="button" class="btn btn-soft">Мягкая</button>
  <button type="button" class="btn btn-outline tone-neutral">Контурная</button>
  <button type="button" class="btn btn-ghost tone-neutral">Прозрачная</button>
  <button type="button" class="btn btn-link tone-neutral">Ссылка</button>
</div>
```

### Размеры {#buttons-sizes}

```html preview
<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn btn-xs">Очень малая</button>
  <button type="button" class="btn btn-sm">Малая</button>
  <button type="button" class="btn">Обычная</button>
  <button type="button" class="btn btn-lg">Крупная</button>
</div>
```

Высоты: `btn-xs` 1.75rem, `btn-sm` 2.125rem, обычная `--rose-control-h` (2.75rem в «Лепестке», 2.25rem в «Рельсе»), `btn-lg` 3rem. Кнопка тех же размеров, что и поле рядом, выглядит ровно в строке с ним.

### Иконки {#buttons-icons}

Иконка — `<i data-icon="имя"></i>` внутри кнопки, до или после текста. Кнопка только с иконкой — `btn-icon` (квадрат по высоте кнопки) и обязательный `aria-label`.

```html preview
<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn"><i data-icon="plus"></i>Создать</button>
  <button type="button" class="btn btn-soft">Далее<i data-icon="arrow-right"></i></button>
  <button type="button" class="btn btn-outline btn-icon tone-neutral" aria-label="Настройки"><i data-icon="settings"></i></button>
  <button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral" aria-label="Удалить" data-tooltip="Удалить"><i data-icon="trash"></i></button>
</div>
```

`data-tooltip="…"` добавляет подсказку при наведении (чистый CSS, `data-tooltip-side="bottom"` — снизу). Она дополняет `aria-label`, а не заменяет его.

### Загрузка и недоступность {#buttons-states}

```html preview
<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn" aria-busy="true" disabled><span class="spinner"></span>Сохранение…</button>
  <button type="button" class="btn btn-outline tone-neutral" disabled>Недоступна</button>
  <a class="btn btn-outline tone-neutral" href="#" aria-disabled="true" tabindex="-1">Ссылка недоступна</a>
</div>
```

- **Загрузка:** `aria-busy="true"` вместе с `disabled` и `<span class="spinner"></span>` перед текстом. Кнопка перестаёт реагировать на указатель. Текст меняйте на процесс («Сохранение…»).
- **Недоступна:** `disabled` у `<button>`. У `<a>` атрибута `disabled` нет: ставьте `aria-disabled="true"` и `tabindex="-1"`. CSS гасит мышь, но Enter на ссылке с клавиатуры сработает без `tabindex="-1"`.

### На всю ширину {#buttons-block}

```html preview
<div class="grid max-w-xs gap-2">
  <button type="button" class="btn btn-block">На всю ширину</button>
  <button type="button" class="btn btn-outline btn-block tone-neutral">Вторичная на всю ширину</button>
</div>
```

### Группа кнопок {#buttons-group}

`.btn-group` склеивает кнопки в одну полосу. Кнопка с `aria-pressed="true"` внутри группы выглядит выбранной (графитовая «клавиша»): так собирается сегментированный переключатель.

```html preview
<div class="flex flex-wrap items-center gap-4">
  <div class="btn-group" role="group" aria-label="Период">
    <button type="button" class="btn btn-outline tone-neutral">День</button>
    <button type="button" class="btn btn-outline tone-neutral" aria-pressed="true">Неделя</button>
    <button type="button" class="btn btn-outline tone-neutral">Месяц</button>
  </div>
  <div class="btn-group" role="group" aria-label="Публикация">
    <button type="button" class="btn">Опубликовать</button>
    <button type="button" class="btn btn-icon" aria-label="Другие варианты"><i data-icon="chevron-down"></i></button>
  </div>
</div>
```

Чтобы клик сам переставлял `aria-pressed` (одна кнопка выбрана или несколько), добавьте группе `data-rose-toggle`. Это модуль `toggle`: [Формы, группа переключателей](/docs/forms.html#toggle).

### Кнопки в других компонентах {#buttons-behavior}

Кнопка становится управляющей через data-атрибуты модулей `@rose-ui/js`. Класс остаётся тем же:

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-modal-open="id"` | кнопка | Открывает `<dialog id="…">`. См. [Окна и меню](/docs/overlays.html) |
| `data-rose-dropdown-trigger` | кнопка внутри `.dropdown[data-rose-dropdown]` | Открывает выпадающее меню |
| `data-rose-toast='{"title":"…","tone":"success"}'` | кнопка | Показывает всплывающее уведомление |
| `data-rose-theme-toggle`, `data-rose-theme-set`, `data-rose-style-set` | кнопка | Тема и стиль: [Темы и стили](/docs/theming.html) |
| `data-rose-sidebar-toggle` | кнопка | Меню: [Каркас страницы](/docs/layout.html#sidebar-behavior) |
| `data-rose-copy` | кнопка | Копирование в буфер: [ниже](#copy) |

### Классы кнопок {#buttons-classes}

| Класс | Что делает |
| --- | --- |
| `btn` | Сплошная кнопка в тоне бренда (`tone-brand` по умолчанию) |
| `btn-soft` | Мягкая заливка тона, текст в цвет тона |
| `btn-outline` | Рамка тона, фон поверхности. В «Лепестке» прозрачная с графитовой обводкой, в «Рельсе» белая |
| `btn-ghost` | Без заливки и рамки, при наведении мягкая подложка |
| `btn-link` | Текст-ссылка: высота и поля нулевые, при наведении подчёркивание |
| `btn-xs`, `btn-sm`, `btn-lg` | Размеры. Без модификатора — средний |
| `btn-icon` | Квадратная кнопка под одну иконку; нужен `aria-label` |
| `btn-block` | На всю ширину контейнера |
| `btn-group` | Склеенная группа кнопок; `aria-pressed="true"` у кнопки — выбранная |
| `tone-brand`, `tone-neutral`, `tone-success`, `tone-warning`, `tone-danger`, `tone-info` | Цвет |

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `disabled` | `<button>` | Недоступна: полупрозрачна, указатель не реагирует |
| `aria-disabled="true"` | `<a class="btn">` | То же для ссылки; добавьте `tabindex="-1"` |
| `aria-busy="true"` | `.btn` | Состояние загрузки: указатель не реагирует. Вместе с `disabled` и `.spinner` внутри |
| `aria-pressed` | кнопка в `.btn-group` | Выбранная кнопка группы или переключатель |
| `type="button"` | `<button>` | Не отправлять форму (по умолчанию у `<button>` `type="submit"`) |

### Доступность кнопок {#buttons-a11y}

- Кнопка только с иконкой: `aria-label` по действию («Удалить», а не «Корзина»).
- Не заменяйте `<button>` на `<div>` или `<a href="#">`: пропадут фокус и Enter с пробелом.
- Фокус показывает кольцо тона кнопки (`:focus-visible`); не отключайте `outline` и `box-shadow`.
- Для `btn-group` с выбором задайте `role="group"` и `aria-label`, а у кнопок стартовое `aria-pressed`.
- Состояние загрузки сообщайте текстом внутри кнопки, а не только спиннером.

### Частые ошибки {#buttons-mistakes}

- `<button class="btn">` внутри `<form>` без `type`: нажатие отправляет форму. Для не-отправляющих кнопок пишите `type="button"`.
- `btn-outline` или `btn-soft` без `tone-neutral` для второстепенных действий: получаются красные контуры, а красного должно быть мало.
- Две-три брендовые кнопки на одном экране: главная кнопка одна, остальные `tone-neutral`.
- `btn-icon` без `aria-label` или `aria-label` без `btn-icon` (кнопка с иконкой, но не квадратная).
- `disabled` на `<a class="btn">`: у ссылок такого атрибута нет, используйте `aria-disabled="true"` и `tabindex="-1"`.
- Выбранной кнопки в `btn-group` нет, хотя нужна: стартовое `aria-pressed="true"` пишется в разметке, модуль `toggle` только переставляет его по клику.

## Сочетания тонов {#tone-combos}

Любой вариант кнопки и бейджа сочетается с любым тоном. Одни и те же шесть тонов красят кнопки, бейджи, уведомления, флажки, прогресс и многое другое (список: [Темы и стили, где тоны действуют](/docs/theming.html#tones-where)).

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
    <button type="button" class="btn btn-outline tone-brand">brand</button>
    <button type="button" class="btn btn-outline tone-neutral">neutral</button>
    <button type="button" class="btn btn-outline tone-success">success</button>
    <button type="button" class="btn btn-outline tone-warning">warning</button>
    <button type="button" class="btn btn-outline tone-danger">danger</button>
    <button type="button" class="btn btn-outline tone-info">info</button>
  </div>
  <div class="flex flex-wrap gap-2">
    <button type="button" class="btn btn-ghost tone-brand">brand</button>
    <button type="button" class="btn btn-ghost tone-neutral">neutral</button>
    <button type="button" class="btn btn-ghost tone-success">success</button>
    <button type="button" class="btn btn-ghost tone-warning">warning</button>
    <button type="button" class="btn btn-ghost tone-danger">danger</button>
    <button type="button" class="btn btn-ghost tone-info">info</button>
  </div>
</div>
```

| Тон | Для чего |
| --- | --- |
| `tone-brand` (у `.btn` по умолчанию) | Одно главное действие экрана: «Сохранить», «Создать заказ» |
| `tone-neutral` | Всё второстепенное: «Отмена», «Экспорт», кнопки в панелях, таблицах и шапке |
| `tone-success` | Подтвердить, завершить, «Оплачено» |
| `tone-warning` | Требует внимания, «Проверить» |
| `tone-danger` | Удаление и другие необратимые действия |
| `tone-info` | Справка, нейтральные подсказки |

Типовые пары: главное и отмена, опасное действие.

```html preview
<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn btn-ghost tone-neutral">Отмена</button>
  <button type="button" class="btn">Сохранить</button>
  <button type="button" class="btn btn-soft tone-danger"><i data-icon="trash"></i>Удалить</button>
</div>
```

## Бейджи {#badges}

Бейдж — короткая неинтерактивная метка: статус, счётчик, категория. `.badge` по умолчанию нейтральный, цвет задаёт `tone-*`.

```html preview
<div class="flex flex-wrap items-center gap-2">
  <span class="badge">Черновик</span>
  <span class="badge tone-success">Оплачен</span>
  <span class="badge badge-solid tone-danger">Просрочен</span>
  <span class="badge badge-outline tone-info">Новый</span>
  <span class="badge badge-dot tone-warning">Ожидает</span>
  <span class="badge badge-square tone-brand">Бета</span>
  <span class="badge tone-success"><i data-icon="check"></i>Проверено</span>
</div>
```

| Класс | Что делает |
| --- | --- |
| `badge` | Плашка: мягкий фон тона, текст в цвет тона. Нейтральный по умолчанию |
| `badge-solid` | Сплошная заливка тона |
| `badge-outline` | Прозрачный фон, рамка тона |
| `badge-dot` | Точка цвета текста слева. Хорошо сочетается с мягким бейджем, как статус |
| `badge-square` | Малое скругление вместо таблетки |
| `tone-*` | Цвет: `brand`, `neutral`, `success`, `warning`, `danger`, `info` |

Иконка внутри бейджа — `<i data-icon>`, она уменьшается до 0.75rem. Цифры в бейдже выровнены по ширине, счётчики не «прыгают».

Бейдж-счётчик в меню и вкладках — просто `<span class="badge">24</span>` внутри `.nav-link` или `.tab`: в пункте он прижимается вправо и подстраивается под активное состояние.

Статусы одной системы красьте всегда одним и тем же тоном:

| Состояние | Бейдж |
| --- | --- |
| Оплачен, выполнен | `badge badge-dot tone-success` |
| Ожидает, на проверке | `badge badge-dot tone-warning` |
| Отклонён, возврат, ошибка | `badge badge-dot tone-danger` |
| Новый, в работе | `badge badge-dot tone-info` |
| Черновик, архив | `badge badge-dot tone-neutral` |

В таблицах `badge-dot` показывает вид статуса, принятый в стиле: в «Лепестке» цветная точка с текстом, в «Рельсе» плашка (см. [Таблицы](/docs/tables.html)).

### Доступность бейджей {#badges-a11y}

- Смысл не должен держаться на одном цвете: в бейдже всегда есть слово («Оплачен»), цвет только усиливает.
- Для счётчика добавьте скрытый текст: `<span class="badge tone-danger">3<span class="sr-only"> непрочитанных</span></span>`.
- Бейдж не кликается и не фокусируется. Нужна интерактивность — берите `.chip` с кнопкой или `.btn`.

### Частые ошибки {#badges-mistakes}

- Красят бейдж классами вроде `bg-green-100 text-green-700` вместо `tone-success`: цвета не поменяются в тёмной теме и при ребрендинге.
- Делают из бейджа кнопку (`<span class="badge" onclick>`): у неё нет фокуса и роли.
- Длинный текст в бейдже: он не переносится (`white-space: nowrap`) и растягивает строку. Сокращайте или берите `.alert`.
- Разным состояниям назначают тон по настроению, а не по смыслу: пользователь теряет привычную связь «зелёное значит хорошо».

## Аватары {#avatars}

Аватар — круглая плашка с инициалами или фото. Ставится на `<span>`; фото кладётся внутрь `.avatar` и обрезается по форме.

```html preview
<div class="flex flex-wrap items-center gap-4">
  <span class="avatar avatar-xs">ИП</span>
  <span class="avatar avatar-sm">ИП</span>
  <span class="avatar">ИП</span>
  <span class="avatar avatar-lg">ИП</span>
  <span class="avatar avatar-xl avatar-square">RS</span>
</div>
```

Фото:

```html
<span class="avatar avatar-lg"><img src="/img/ivan.jpg" alt="Иван Петров" /></span>
```

### Статус и цвет {#avatars-status}

`data-status` рисует точку статуса в углу. Цвет фона аватара задают утилитами (аватар сам `tone-*` не читает):

```html preview
<div class="flex flex-wrap items-center gap-4">
  <span class="avatar" data-status="online">АК</span>
  <span class="avatar" data-status="away">ДО</span>
  <span class="avatar" data-status="busy">ЕБ</span>
  <span class="avatar" data-status="offline">МС</span>
  <span class="avatar bg-(--rose-success-soft) text-(--rose-success-soft-fg)">ДО</span>
  <span class="avatar bg-(--rose-info-soft) text-(--rose-info-soft-fg)">ЕБ</span>
  <span class="avatar bg-(--rose-warning-soft) text-(--rose-warning-soft-fg)">ТК</span>
  <span class="avatar bg-(--rose-danger-soft) text-(--rose-danger-soft-fg)">ЛН</span>
  <span class="avatar bg-(--rose-neutral-solid) text-(--rose-neutral-on)">ВП</span>
</div>
```

| Класс или атрибут | Что делает |
| --- | --- |
| `avatar` | База: круг 2.5rem, нейтральный фон, инициалы заглавными. В «Рельсе» форма скруглённый квадрат |
| `avatar-xs`, `avatar-sm`, `avatar-lg`, `avatar-xl` | Размеры 1.5, 2, 3, 4rem. Шрифт инициалов масштабируется вместе с ним |
| `avatar-square` | Квадрат со скруглением (в «Рельсе» все аватары и так квадратные) |
| `data-status="online"`, `"away"`, `"busy"` | Точка статуса: зелёная, жёлтая, красная. Любое другое значение (например, `offline`) — серая |
| `bg-(--rose-<тон>-soft) text-(--rose-<тон>-soft-fg)` | Цветной аватар: тон `success`, `info`, `warning`, `danger` |
| `bg-(--rose-neutral-solid) text-(--rose-neutral-on)` | Тёмный аватар (инверсия) |
| `bg-surface-3 text-fg-muted` | Приглушённый, для счётчика «+9» |

### Группа аватаров {#avatars-group}

`.avatar-group` собирает стопку с наложением и кольцом цвета поверхности. Последним кладут счётчик.

```html preview
<div class="avatar-group" role="group" aria-label="Участники: Анна, Дмитрий, Елена и ещё 9">
  <span class="avatar" aria-hidden="true">АК</span>
  <span class="avatar bg-(--rose-success-soft) text-(--rose-success-soft-fg)" aria-hidden="true">ДО</span>
  <span class="avatar bg-(--rose-warning-soft) text-(--rose-warning-soft-fg)" aria-hidden="true">ЕБ</span>
  <span class="avatar bg-surface-3 text-fg-muted" aria-hidden="true">+9</span>
</div>
```

| Класс | Что делает |
| --- | --- |
| `avatar-group` | Стопка: каждый следующий аватар заходит на предыдущий на 16% своей ширины, у каждого кольцо цвета поверхности |

### Доступность аватаров {#avatars-a11y}

- Фото всегда с `alt` («Иван Петров»). Декоративные инициалы, когда имя написано рядом, скрывайте: `aria-hidden="true"`.
- Если рядом имени нет, дайте аватару имя: `role="img" aria-label="Иван Петров"`.
- Точка статуса только визуальная. Добавляйте текстовый эквивалент (`<span class="sr-only">в сети</span>`).
- Стопка аватаров: опишите группу целиком через `role="group"` и `aria-label` с перечислением, как в примере.

### Частые ошибки {#avatars-mistakes}

- Больше двух букв в аватаре: шрифт завязан на размер круга, текст вылезает. Берите инициалы.
- `<img>` без `alt` или с пустым `alt` там, где фото несёт смысл.
- Аватары разных размеров в одной `.avatar-group`: наложение считается от размера каждого, получается неровная стопка. Ставьте один размер на все.
- Ждут от аватара `tone-*`: он не читает тон. Цвет задают утилитами `bg-(--rose-…-soft)` и `text-(--rose-…-soft-fg)`, как выше.

## Кнопка «Скопировать» {#copy}

Шаблон для копирования в буфер: код, токен, ссылка, ИНН. Кнопка с двумя значками: «копировать» и «готово». CSS `.copy-btn` показывает только значок `copy`, а пока у кнопки стоит `data-copied` (две секунды после копирования), только значок `check`. Поведение даёт модуль `copy` из `@rose-ui/js`, подробно: [JS: copy](/docs/js.html#copy).

```html preview
<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
  <div class="flex items-center gap-2">
    <code id="buttons-token">rose_live_4f9a21c</code>
    <button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy="#buttons-token" aria-label="Скопировать"><i data-icon="copy"></i><i data-icon="check"></i></button>
  </div>
  <div class="flex items-center gap-2">
    <span>Скопировать команду</span>
    <button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy-text="npm i @rose-ui/css @rose-ui/js" aria-label="Скопировать команду установки"><i data-icon="copy"></i><i data-icon="check"></i></button>
  </div>
</div>
```

Разметка кнопки всегда одна и та же, меняется только источник текста:

```html
<!-- Текст элемента по селектору (value у input и textarea, иначе textContent) -->
<button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy="#target" aria-label="Скопировать"><i data-icon="copy"></i><i data-icon="check"></i></button>

<!-- Готовая строка -->
<button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy-text="ORD-1048" aria-label="Скопировать номер"><i data-icon="copy"></i><i data-icon="check"></i></button>

<!-- Ближайший <pre>: значение атрибута пустое -->
<pre>npm i @rose-ui/css<button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy aria-label="Скопировать"><i data-icon="copy"></i><i data-icon="check"></i></button></pre>
```

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-copy="#селектор"` | кнопка | Копирует текст элемента-цели: `value` у `input` и `textarea`, у `<template>` его содержимое, у остальных `textContent` |
| `data-rose-copy` (без значения) | кнопка | Копирует текст ближайшего `<pre>`: того, что содержит кнопку, или первого `<pre>` в её родителе |
| `data-rose-copy-text="строка"` | кнопка | Копирует саму строку |
| `data-copied` | ставит модуль | На кнопке две секунды после успешного копирования; по нему CSS меняет значок на галочку |
| `class="copy-btn"` | кнопка | Показывает один из двух значков: `copy` обычно, `check` при `data-copied` |

| Что | Описание |
| --- | --- |
| событие `rose:copy` | На кнопке (всплывает), `event.detail` равен `{ text }` — скопированный текст |
| событие `rose:copy:error` | На кнопке, `event.detail` равен `{ reason }`: `'no-target'` — селектор ничего не нашёл, `'denied'` — браузер не дал доступ к буферу |
| озвучивание | Невидимая область `aria-live="polite"` читает «Скопировано» |

Работает и без HTTPS: если `navigator.clipboard` недоступен (например, адрес по `http`), модуль копирует запасным способом.

### Доступность кнопки копирования {#copy-a11y}

- `aria-label` обязателен: у кнопки нет видимого текста. Уточняйте, что копируется («Скопировать токен»), если на экране несколько таких кнопок.
- Результат озвучивается автоматически, отдельный `aria-live` в разметке не нужен.
- Кнопка внутри `<form>` должна быть `type="button"`.

### Частые ошибки {#copy-mistakes}

- Забыли второй значок (`check`): после копирования кнопка выглядит пустой. Нужны оба `<i data-icon="copy">` и `<i data-icon="check">`.
- Селектор в `data-rose-copy` без `#` или с несуществующим `id`: событие `rose:copy:error` с `no-target`, а ничего не копируется.
- Убрали класс `copy-btn`: оба значка видны одновременно, галочка не появляется.
- Копируют форматированный блок и ждут, что сохранятся разметка и отступы: берётся `textContent`, то есть чистый текст; для кода кладите его в `<pre>`.
