---
title: Формы
description: Поля, подписи и подсказки, состояния, флажки и переключатели, раскладка больших форм, ползунок, чипы, загрузка файлов и группа переключателей.
group: Компоненты
order: 32
---

Формы в Rose UI — это обычные HTML-поля с классами. Стили лежат в `form.css`, `form-layout.css` и `inputs-extra.css`, поведение ползунка, чипов, загрузки файлов и группы переключателей — в модулях `range`, `chips`, `dropzone`, `toggle` из `@rose-ui/js`. Для остального скрипты не нужны.

## Поле {#field}

### Минимальная разметка {#field-basic}

Поле — это блок `.field`: подпись, контрол и (по желанию) подсказка. Подпись связана с контролом через `for` и `id`.

```html preview
<div class="field">
  <label class="label" for="forms-email">E-mail</label>
  <input class="input" id="forms-email" type="email" placeholder="you@company.ru" autocomplete="email" aria-describedby="forms-email-hint" />
  <p class="hint" id="forms-email-hint">Пришлём ссылку для входа</p>
</div>
```

Обязательное поле: добавьте атрибут `required`. Если контрол стоит сразу после подписи, к ней дорисуется красная звёздочка. Когда между ними другой элемент (группа, обёртка), пишите `class="label label-required"`.

```html preview
<div class="form-grid sm:grid-cols-2">
  <div class="field">
    <label class="label" for="forms-name">Название</label>
    <input class="input" id="forms-name" value="ООО «Роза»" required />
  </div>
  <div class="field">
    <label class="label label-required" for="forms-inn">ИНН</label>
    <div class="input-group">
      <i data-icon="building"></i>
      <input class="input" id="forms-inn" inputmode="numeric" placeholder="10 или 12 цифр" required />
    </div>
  </div>
</div>
```

### Классы поля {#field-classes}

| Класс | Что делает |
| --- | --- |
| `field` | Контейнер поля: сетка с зазором 0.375rem между подписью, контролом и подсказкой |
| `label` | Подпись. В «Лепестке» с отступом под текст поля, в «Рельсе» капителью |
| `label-required` | Принудительная красная звёздочка после подписи |
| `hint` | Подсказка под контролом: мелкий приглушённый текст |
| `hint-error` | Подсказка-ошибка (цвет `danger`) |
| `hint-success` | Подсказка-успех (цвет `success`) |
| `hint-row` | Строка «подсказка слева, счётчик справа» |
| `label-row` | Строка «подпись слева, ссылка справа» (например, «Забыли пароль?») |

### Доступность поля {#field-a11y}

- Каждому контролу нужна подпись: `<label for="id">` или `aria-label`, если видимой подписи нет (поле поиска в шапке, диапазон «от и до»).
- Подсказку и текст ошибки связывайте с полем через `aria-describedby="id-подсказки"`.
- Требование к полю выражайте атрибутами `required`, `minlength`, `pattern`, `type`: браузер сам проверит и озвучит. Класс красит, но ничего не проверяет.
- Подпись не заменяйте `placeholder`: он исчезает при вводе и плохо читается скринридерами.

### Частые ошибки {#field-mistakes}

- Подпись без `for` или `id` не совпадает с `for`: клик по подписи не ставит курсор в поле, скринридер не называет контрол.
- Подпись стоит не вплотную к полю, а `required` ждёт звёздочку: правило срабатывает только когда контрол идёт сразу после `.label`. Иначе `label-required`.
- Контролы без обёртки `.field` склеиваются без зазоров: даже для одного поля берите `.field`.
- `placeholder` вместо подписи: смысл теряется после ввода первой буквы.

## Текстовые поля {#inputs}

### Input, select, textarea {#inputs-basic}

```html preview
<div class="form-grid sm:grid-cols-2">
  <div class="field">
    <label class="label" for="forms-text">Текст</label>
    <input class="input" id="forms-text" placeholder="Введите значение" />
  </div>
  <div class="field">
    <label class="label" for="forms-city">Список</label>
    <select class="select" id="forms-city">
      <option>Москва</option>
      <option selected>Новосибирск</option>
      <option>Казань</option>
    </select>
  </div>
  <div class="field">
    <label class="label" for="forms-date">Дата</label>
    <input class="input" id="forms-date" type="date" value="2026-12-17" />
  </div>
  <div class="field">
    <label class="label" for="forms-num">Сумма</label>
    <input class="input numeric" id="forms-num" inputmode="numeric" value="250 000" />
  </div>
  <div class="field sm:col-span-2">
    <label class="label" for="forms-note">Комментарий</label>
    <textarea class="textarea" id="forms-note" placeholder="Что важно знать менеджеру"></textarea>
  </div>
</div>
```

### Размеры {#inputs-sizes}

```html preview
<div class="grid gap-3 sm:grid-cols-3">
  <input class="input input-sm" placeholder="input-sm" aria-label="Маленькое поле" />
  <input class="input" placeholder="input" aria-label="Обычное поле" />
  <input class="input input-lg" placeholder="input-lg" aria-label="Большое поле" />
</div>
```

### Классы и атрибуты полей {#inputs-classes}

| Класс или атрибут | Что делает |
| --- | --- |
| `input` | Текстовое поле. Подходит для `text`, `email`, `password`, `search`, `tel`, `url`, `number`, `date`, `time` |
| `select` | Нативный `<select>` со своей стрелкой. С `multiple` становится списком без стрелки и растёт по высоте |
| `textarea` | Многострочное поле: минимум 6rem высоты, тянется по вертикали |
| `input-sm`, `input-lg` | Высота 2.125rem и 3rem. Работают и вместе с `select`: `class="select input-sm"`. Обычная высота — `--rose-control-h` (2.75rem в «Лепестке», 2.25rem в «Рельсе») |
| `numeric` | Утилита: цифры одной ширины, для сумм и кодов |
| `disabled` | Поле недоступно, серый фон, курсор «нельзя» |
| `readonly` | Только чтение: серый фон, но фокус работает и значение копируется |
| `required` | Обязательное: звёздочка у подписи и нативная проверка |

Стиль оформления меняет форму: в «Лепестке» поля — залитые таблетки без рамки, в «Рельсе» — белые с рамкой и «вдавленной» тенью, подписи капителью, у `select` двойная стрелка. Разметка одна.

### Частые ошибки {#inputs-mistakes}

- `<input>` без `type="email"`, `tel` и подобных: мобильная клавиатура не подстраивается. Задавайте `type`, `inputmode`, `autocomplete`.
- Кнопка с классом `.input` вместо поля (как «Поиск и команды» в шапке, открывающий палитру): это кнопка, а не поле, поэтому ей нужен `aria-label`.
- Высоту поля правят `style="height: …"`: используйте `input-sm`, `input-lg` или утилиту `h-*`; она сильнее компонента.
- Ширину поля внутри строки не ограничили (`input` занимает 100% ширины контейнера): задайте утилиту `w-48`, `max-w-xs` и т. п.

## Состояния {#states}

Состояние задаётся атрибутами, а не классами: тогда доступность и вид не расходятся.

```html preview
<div class="form-grid sm:grid-cols-2">
  <div class="field">
    <label class="label" for="forms-err">Ошибка</label>
    <input class="input" id="forms-err" value="ro" aria-invalid="true" aria-describedby="forms-err-hint" />
    <p class="hint hint-error" id="forms-err-hint">Не короче четырёх символов</p>
  </div>
  <div class="field">
    <label class="label" for="forms-ok">Успех</label>
    <input class="input" id="forms-ok" value="rose-team" data-valid aria-describedby="forms-ok-hint" />
    <p class="hint hint-success" id="forms-ok-hint">Адрес свободен</p>
  </div>
  <div class="field">
    <label class="label" for="forms-ro">Только чтение</label>
    <input class="input" id="forms-ro" value="INV-2026-1048" readonly />
  </div>
  <div class="field">
    <label class="label" for="forms-dis">Отключено</label>
    <input class="input" id="forms-dis" value="Корпоративный" disabled aria-describedby="forms-dis-hint" />
    <p class="hint" id="forms-dis-hint">Меняется в разделе «Оплата»</p>
  </div>
  <div class="field sm:col-span-2">
    <label class="label" for="forms-about">О компании</label>
    <textarea class="textarea" id="forms-about" maxlength="200" aria-describedby="forms-about-hint"></textarea>
    <div class="hint-row" id="forms-about-hint"><span class="hint">Не больше 200 знаков</span><span class="hint numeric">0/200</span></div>
  </div>
</div>
```

| Атрибут и класс | Где | Что делает |
| --- | --- | --- |
| `aria-invalid="true"` | `input`, `select`, `textarea` | Красная рамка и красное кольцо фокуса. Озвучивается скринридером |
| `.hint.hint-error` | под полем | Текст ошибки; свяжите с полем через `aria-describedby` |
| `data-valid` | `input`, `select`, `textarea` | Зелёная рамка: поле проверено. Только визуально, на проверку не влияет |
| `.hint.hint-success` | под полем | Текст успеха |
| `disabled` | любой контрол | Недоступно: не получает фокус, не отправляется с формой |
| `readonly` | `input`, `textarea` | Только чтение: фокус есть, значение отправляется |
| `.hint-row` | под полем | Подсказка и счётчик знаков в одной строке; счётчик обновляет ваш скрипт |

Счётчик знаков библиотека сама не ведёт (модуля нет): в плейграунде он пишется в три строки на странице формы.

```js
const about = document.getElementById('forms-about');
const counter = document.querySelector('#forms-about-hint .numeric');
about.addEventListener('input', () => (counter.textContent = `${about.value.length}/${about.maxLength}`));
```

> **Совет.** Ошибку показывайте текстом и рамкой одновременно: цвет сам по себе читают не все. Когда ошибка появляется после отправки, добавьте подсказке `role="alert"`, и скринридер её зачитает.

### Частые ошибки {#states-mistakes}

- Класс-«ошибка» вручную вместо `aria-invalid="true"`: вид и озвучивание расходятся.
- Текст ошибки без `aria-describedby` на поле: скринридер не читает его при фокусе.
- `disabled` там, где нужен `readonly`: отключённое значение не уходит на сервер вместе с формой.
- `data-valid` оставляют после того, как значение стало неверным: обновляйте атрибут при каждой проверке.

## Иконки, приставки, подсказки клавиш {#input-group}

`.input-group` объединяет поле с иконкой, приставкой или подсказкой клавиши.

```html preview
<div class="form-grid sm:grid-cols-2">
  <div class="field">
    <label class="label" for="forms-search">Иконка слева и подсказка клавиши</label>
    <div class="input-group">
      <i data-icon="search"></i>
      <input class="input" id="forms-search" type="search" placeholder="Клиент, заказ или e-mail" />
      <kbd class="kbd">/</kbd>
    </div>
  </div>
  <div class="field">
    <label class="label" for="forms-mail">Иконка справа</label>
    <div class="input-group">
      <input class="input" id="forms-mail" type="email" value="billing@rose.ru" />
      <i data-icon="mail"></i>
    </div>
  </div>
  <div class="field">
    <label class="label" for="forms-site">Приставка</label>
    <div class="input-group">
      <span class="input-addon">https://</span>
      <input class="input" id="forms-site" placeholder="example.ru" />
    </div>
  </div>
  <div class="field">
    <label class="label" for="forms-limit">Суффикс</label>
    <div class="input-group">
      <input class="input numeric" id="forms-limit" inputmode="numeric" value="250 000" />
      <span class="input-addon">₽</span>
    </div>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `input-group` | Контейнер: поле и его украшения в одной строке |
| `<svg>` (иконка) первым | Иконка слева внутри поля: у поля появляется левый отступ |
| `<svg>` (иконка) после `.input` | Иконка справа внутри поля |
| `input-addon` | Приставка или суффикс (`https://`, `.ru`, `₽`): блок вплотную к полю, с общей рамкой. Ставится до или после `.input`, можно с обеих сторон |
| `kbd` после `.input` | Подсказка клавиши справа, поле получает под неё отступ |

Иконка — `<i data-icon="имя">`: после `renderIcons()` на её месте оказывается `<svg>`, и стили `.input-group` относятся именно к нему.

Подпись и ссылка в одной строке:

```html
<div class="field">
  <div class="label-row">
    <label class="label" for="forms-pass">Пароль</label>
    <a class="auth-link text-xs" href="/forgot">Забыли пароль?</a>
  </div>
  <input class="input" id="forms-pass" type="password" autocomplete="current-password" required />
</div>
```

### Частые ошибки {#input-group-mistakes}

- Иконка в `.input-group` не отзывается на клик: она не интерактивна (`pointer-events: none`). Кнопку «показать пароль» ставьте отдельно, рядом с группой.
- Иконка не отрисована (остался `<i data-icon>`): отступ у поля не появится, потому что правила смотрят на `<svg>`. Вызовите `renderIcons()` или вставляйте `icon()` на сервере.
- Звёздочка у подписи не появилась, хотя поле `required`: контрол стоит внутри `.input-group`, а не сразу после подписи. Нужен `label-required`.
- Иконка слева должна идти в группе первой (`svg:first-child`): если перед ней что-то стоит, отступ у поля не появится и текст наедет на иконку.

## Флажки, радио, переключатели {#choices}

Флажок, радио и переключатель — обычные `<input>`, оформленные классами `checkbox`, `radio`, `switch`. Подпись — обёртка `label.choice`: клик по тексту тоже переключает.

```html preview
<div class="grid gap-8 md:grid-cols-3">
  <div class="grid content-start gap-3">
    <span class="label">Флажки</span>
    <label class="choice"><input type="checkbox" class="checkbox" checked /> Включён</label>
    <label class="choice"><input type="checkbox" class="checkbox tone-success" checked /> Успех</label>
    <label class="choice"><input type="checkbox" class="checkbox" /> Выключен</label>
    <label class="choice"><input type="checkbox" class="checkbox" disabled /> Недоступен</label>
  </div>
  <div class="grid content-start gap-3" role="radiogroup" aria-labelledby="forms-radio-label">
    <span class="label" id="forms-radio-label">Радио</span>
    <label class="choice"><input type="radio" name="forms-freq" class="radio" checked /> Сразу</label>
    <label class="choice"><input type="radio" name="forms-freq" class="radio" /> Раз в день</label>
    <label class="choice"><input type="radio" name="forms-freq" class="radio tone-warning" /> Раз в неделю</label>
  </div>
  <div class="grid content-start gap-3">
    <span class="label">Переключатели</span>
    <label class="choice"><input type="checkbox" role="switch" class="switch" checked /> Включён</label>
    <label class="choice"><input type="checkbox" role="switch" class="switch tone-success" checked /> Успех</label>
    <label class="choice"><input type="checkbox" role="switch" class="switch tone-danger" /> Опасность</label>
    <label class="choice"><input type="checkbox" role="switch" class="switch" disabled /> Недоступен</label>
  </div>
</div>
```

| Класс или атрибут | Что делает |
| --- | --- |
| `choice` | Обёртка `<label>`: контрол и текст в одной строке, курсор «рука», у отключённого полупрозрачный |
| `checkbox` | Флажок. Состояния `:checked` и `:indeterminate` (задаётся из JS: `input.indeterminate = true`) |
| `radio` | Радиокнопка: одна из группы с общим `name` |
| `switch` | Переключатель. Обязательно `role="switch"` на `<input type="checkbox">` |
| `tone-*` | Цвет отмеченного состояния. По умолчанию графит; бренд не используется |
| `disabled` | Недоступен |
| `checked` | Отмечен по умолчанию |

### Строки настроек {#choices-settings}

Когда у переключателя есть заголовок и пояснение, используйте `setting-list` > `setting-row`: подпись слева, переключатель справа. Строка-`<label>` кликабельна целиком.

```html preview
<div class="setting-list">
  <label class="setting-row">
    <span class="setting-text">
      <span class="setting-title">Уведомления на e-mail</span>
      <span class="setting-hint">Сводка заказов раз в день</span>
    </span>
    <input type="checkbox" role="switch" class="switch" checked />
  </label>
  <label class="setting-row">
    <span class="setting-text">
      <span class="setting-title">Компактные таблицы</span>
      <span class="setting-hint">Меньше отступов, больше данных на экране</span>
    </span>
    <input type="checkbox" role="switch" class="switch" />
  </label>
</div>
```

| Класс | Что делает |
| --- | --- |
| `setting-list` | Список строк с линиями между ними |
| `setting-row` | Строка: подпись и контрол по краям, с переносом на узких экранах. `<label>` кликабельна целиком, строка с отключённым контролом гаснет |
| `setting-text` | Левая часть: заголовок и пояснение |
| `setting-title`, `setting-hint` | Заголовок строки и приглушённое пояснение |
| `setting-group` | Подпись группы строк |

### Доступность {#choices-a11y}

- `role="switch"` у переключателя обязателен: без него это обычный флажок для скринридера.
- Радио группируйте: `role="radiogroup"` и `aria-labelledby` на подпись группы (или `<fieldset>` с `<legend>`).
- Подпись должна быть привязана: контрол внутри `label.choice`, либо `for`/`id`, либо `aria-label` (переключатель в таблице без текста).
- `indeterminate` — только визуальное «частично» для флажка-«выбрать все»; значение формы оно не меняет.

### Частые ошибки {#choices-mistakes}

- Переключатель без `role="switch"` и без подписи: не читается как переключатель.
- Радио без общего `name`: каждая кнопка независима, отметить можно все.
- Тон «бренд» на флажках ради цвета: по умолчанию они графитовые намеренно, красный оставлен главной кнопке.
- `.switch` на `<button>`: класс рассчитан на `<input type="checkbox">`.

## Раскладка формы {#form-layout}

### Стопка и строки {#form-grid}

`.form-grid` — вертикальная стопка полей с зазором 1.25rem; колонки добавляйте утилитами: `form-grid sm:grid-cols-2`. `.form-row` — строка «подпись слева, контрол справа» от `md`, ниже друг под другом; для групп флажков и радио.

```html preview
<div class="form-grid">
  <div class="form-row">
    <span class="label">Каналы</span>
    <div class="grid gap-3">
      <label class="choice"><input type="checkbox" class="checkbox" checked /> E-mail</label>
      <label class="choice"><input type="checkbox" class="checkbox" /> SMS</label>
    </div>
  </div>
  <div class="form-row">
    <label class="label" for="forms-quiet">Тихие часы</label>
    <div class="grid grid-cols-2 gap-2">
      <input class="input" id="forms-quiet" type="time" value="22:00" />
      <input class="input" type="time" value="08:00" aria-label="До" />
    </div>
  </div>
</div>
```

### Разделы формы {#form-section}

В больших формах поля собираются в разделы: слева заголовок и пояснение (от `lg`; ниже `lg` сверху), справа поля. Разделы разделены линией. «Рельс» нумерует их («01 Основное»).

```html preview
<section class="form-section">
  <header>
    <h3 class="form-section-title">Контакты</h3>
    <p class="form-section-text">Куда отправлять счета и уведомления.</p>
  </header>
  <div class="form-grid">
    <div class="field">
      <label class="label" for="forms-billing">E-mail для счетов</label>
      <input class="input" id="forms-billing" type="email" placeholder="billing@company.ru" />
    </div>
    <div class="field">
      <label class="label" for="forms-phone">Телефон</label>
      <div class="input-group">
        <span class="input-addon">+7</span>
        <input class="input" id="forms-phone" type="tel" inputmode="tel" placeholder="999 123-45-67" />
      </div>
    </div>
  </div>
</section>
```

| Класс | Что делает |
| --- | --- |
| `form-section` | Раздел формы: сетка «заголовок и поля». У первого нет верхней линии |
| `form-section-title` | Заголовок раздела (шрифт стиля) |
| `form-section-text` | Пояснение под заголовком |
| `form-fields` | Сетка полей для карточек настроек: колонки сами подбираются (от 18rem); `field-wide` растягивает поле на всю ширину. В «Рельсе» подпись слева, между полями линии |
| `field-wide` | Класс на `.field` внутри `.form-fields`: поле на всю ширину |

### Панель действий {#form-actions}

`.form-actions` — липкая панель: прилипает к нижнему краю окна, пока форма не закончилась. Ставится последним элементом формы.

```html
<form class="grid gap-6" action="/company" method="post">
  <!-- карточки с полями -->
  <div class="form-actions">
    <p class="form-actions-note"><i data-icon="alert-circle"></i>Есть несохранённые изменения</p>
    <button type="reset" class="btn btn-ghost tone-neutral">Сбросить</button>
    <button type="button" class="btn btn-outline tone-neutral">Сохранить черновик</button>
    <button class="btn"><i data-icon="check"></i>Сохранить</button>
  </div>
</form>
```

| Класс | Что делает |
| --- | --- |
| `form-actions` | Липкая панель, кнопки прижаты вправо, переносятся. В «Лепестке» плавающая таблетка, в «Рельсе» прямоугольная и стыкуется с краем страницы |
| `form-actions-note` | Пояснение слева («Есть несохранённые изменения»). Скрыта на узких экранах |

Отступ панели от нижнего края задаёт `--rose-actions-offset` (у стиля своё значение). В «Рельсе» панель стыкуется с краем страницы, если она последний прямой потомок `<form>`, а `<form>` — прямой потомок `.page`.

Для формы внутри карточки действия кладут в подвал карточки: `<div class="card-footer justify-end">…</div>`.

### Полная форма {#form-full}

Каркас формы в карточке: вставьте и замените поля.

```html
<form class="card" action="/company" method="post">
  <div class="card-header">
    <div>
      <h2 class="card-title">Профиль компании</h2>
      <p class="card-description">Данные видны в счетах и карточке клиента</p>
    </div>
  </div>
  <div class="card-body">
    <section class="form-section">
      <header>
        <h3 class="form-section-title">Основное</h3>
        <p class="form-section-text">Название и реквизиты.</p>
      </header>
      <div class="form-grid">
        <div class="grid gap-5 sm:grid-cols-2">
          <div class="field">
            <label class="label" for="co-name">Название</label>
            <input class="input" id="co-name" name="name" required />
          </div>
          <div class="field">
            <label class="label" for="co-inn">ИНН</label>
            <input class="input" id="co-inn" name="inn" inputmode="numeric" />
          </div>
        </div>
        <div class="field">
          <label class="label" for="co-about">О компании</label>
          <textarea class="textarea" id="co-about" name="about"></textarea>
        </div>
      </div>
    </section>
  </div>
  <div class="card-footer justify-end">
    <button type="reset" class="btn btn-ghost tone-neutral">Отмена</button>
    <button class="btn">Сохранить</button>
  </div>
</form>
```

### Группы и fieldset {#form-groups}

Группу связанных контролов (радио, флажки, диапазон «от и до») озаглавьте так, чтобы название звучало на каждом контроле. Проверенный в библиотеке способ: контейнер с `role="group"` или `role="radiogroup"` и `aria-labelledby` на подпись. Нативный `<fieldset>` с `<legend>` тоже подходит, но классы библиотеки к нему ничего не добавляют, а Preflight Tailwind обнуляет его рамку и отступы: оформляйте `legend` классом `label`, а раскладку задавайте утилитами.

### Частые ошибки {#form-layout-mistakes}

- `.form-actions` вложена в контейнер с `overflow: hidden` или `overflow: auto`: `position: sticky` не работает, панель остаётся в конце формы.
- `.form-actions` стоит не последней в форме: в «Рельсе» стыковка с краем страницы включается только для последнего элемента (`:last-child`), иначе это отдельная плавающая панель.
- `form-section` без `header` и `form-grid`: колонки заголовка и полей не собираются.
- Кнопка «Сохранить» в карточке лежит в `card-body`, а не в `card-footer`: она теряет линию подвала и выравнивание вправо.
- Кнопка «Отмена» без `type="reset"` или `type="button"` отправляет форму.

## Ползунок {#range}

`input.range` — ползунок. Значение показывает `<output for="id">` рядом.

```html preview
<div class="grid gap-5 sm:grid-cols-2">
  <div class="field">
    <div class="flex items-center justify-between">
      <label class="label" for="forms-discount">Скидка постоянным клиентам</label>
      <span class="numeric font-semibold"><output for="forms-discount">15</output>%</span>
    </div>
    <input class="range" id="forms-discount" type="range" min="0" max="50" value="15" />
  </div>
  <div class="field">
    <div class="flex items-center justify-between">
      <label class="label" for="forms-stock">Порог остатков</label>
      <span class="numeric font-semibold"><output for="forms-stock">40</output> шт.</span>
    </div>
    <input class="range tone-warning" id="forms-stock" type="range" min="0" max="200" step="10" value="40" />
  </div>
</div>
```

| Атрибут и класс | Где | Что делает |
| --- | --- | --- |
| `class="range"` | `<input type="range">` | Оформление дорожки и ручки. Цвет заливки: `tone-*` (по умолчанию графит) |
| `--value` | на самом `input` | Доля заполнения дорожки в процентах. Ставит модуль `range`: при подключении для всех `input.range` и затем на каждое событие `input` |
| `<output for="id-ползунка">` | рядом | Модуль пишет в него текущее значение ползунка |
| `min`, `max`, `step`, `value` | `input` | Обычные атрибуты |

| Что | Описание |
| --- | --- |
| `syncRange(input)` | Пересчитывает `--value` и обновляет `<output>`. Вызовите после того, как поменяли `input.value` из кода, или после вставки ползунка в страницу |
| события | Своих нет: слушайте обычные `input` и `change` |

> **Важно.** `id` у ползунка обязателен, если рядом есть `<output>`: модуль находит вывод по `for`. Подпись связывайте с тем же `id`.

### Частые ошибки {#range-mistakes}

- Ползунок добавили в DOM позже (htmx, `innerHTML`): заливка дорожки стоит на 50%, пока пользователь его не тронет. Вызовите `syncRange(input)` или напишите `style="--value: 30%"` в разметке.
- `input.value = 30` из кода не вызывает событие `input`: заливка и `<output>` не обновятся, нужен `syncRange(input)`.
- `<output>` без `for` или с чужим `id`: число не обновляется.
- Ждут `rose:`-события: у ползунка их нет, это нативный `input`.

## Чипы и ввод тегов {#chips}

`.chip` — маленькая метка (тег, фильтр). `.chip-input` с атрибутом `data-rose-chips` превращает поле в ввод тегов: Enter или запятая добавляют чип, Backspace в пустом поле убирает последний, кнопка `.chip-remove` убирает свой.

```html preview
<div class="field">
  <label class="label" for="forms-cities">Города доставки</label>
  <div class="chip-input" data-rose-chips="cities">
    <span class="chip" data-value="Москва">Москва<button type="button" class="chip-remove" aria-label="Убрать «Москва»"><i data-icon="x"></i></button><input type="hidden" name="cities" value="Москва" /></span>
    <span class="chip" data-value="Казань">Казань<button type="button" class="chip-remove" aria-label="Убрать «Казань»"><i data-icon="x"></i></button><input type="hidden" name="cities" value="Казань" /></span>
    <input id="forms-cities" placeholder="Добавить город…" />
  </div>
  <p class="hint">Enter или запятая добавляют, Backspace убирает последний</p>
</div>
```

Просто метки, без ввода:

```html preview
<div class="flex flex-wrap gap-2">
  <span class="chip">Нейтральный</span>
  <span class="chip tone-brand">Бренд</span>
  <span class="chip tone-success">Оплачен</span>
  <span class="chip tone-warning">Ожидает</span>
  <span class="chip tone-danger">Возврат</span>
  <span class="chip tone-info">Новый</span>
</div>
```

| Класс или атрибут | Где | Что делает |
| --- | --- | --- |
| `chip` | `<span>` | Метка. Нейтральная по умолчанию, красится `tone-*` |
| `chip-remove` | `<button type="button">` внутри `.chip` | Крестик: по клику модуль убирает чип (если у кнопки нет `data-rose-dismiss`) |
| `chip-input` | контейнер | Поле с чипами внутри: рамка, перенос чипов, нативное поле ввода занимает остаток строки. В фокусе подсвечивается как обычное поле |
| `data-rose-chips="name"` | `.chip-input` | Включает ввод тегов. Значение — `name` для скрытых полей формы; без значения чипы работают, но в форму не отправляются |
| `data-value="Москва"` | `.chip` | Значение чипа: по нему модуль отсекает повторы и сообщает в событии. У созданных модулем ставится сам |
| `<input type="hidden" name="…">` | внутри `.chip` | Значение для отправки формы: у созданных модулем чипов добавляется само (имя берётся из `data-rose-chips`) |

Как ведёт себя ввод:

- **Enter и запятая** добавляют чип из текста поля (пробелы по краям срезаются) и очищают поле. Enter в таком поле **не отправляет форму**.
- **Повторы** (без учёта регистра) и пустая строка игнорируются.
- **Backspace** в пустом поле убирает последний чип.
- **Клик по свободному месту** контейнера ставит курсор в поле.
- **Вставка** списка через запятую одной строкой добавит один чип: модуль реагирует на нажатия клавиш, а не на вставку.
- На отправке форма получает по одному скрытому полю на чип: `cities=Москва&cities=Казань`; на сервере это массив.

| Что | Описание |
| --- | --- |
| событие `rose:chips:change` | На `.chip-input` (всплывает). `event.detail` равен `{ added: 'Текст' }` или `{ removed: 'Текст' }` |
| `addChip(container, label)` | Добавляет чип программно (создаёт скрытое поле, шлёт событие). Возвращает элемент чипа или `null`, если пусто или повтор |
| `removeChip(chip)` | Убирает чип и шлёт событие |

```js
document.addEventListener('rose:chips:change', (event) => {
  const { added, removed } = event.detail;
  if (added) console.log('Добавлен', added);
  if (removed) console.log('Убран', removed);
});
```

### Доступность чипов {#chips-a11y}

- `label for` указывайте на внутренний `<input>` (у него есть `id`), а не на контейнер `.chip-input`.
- У `chip-remove` обязателен `aria-label` с названием чипа: «Убрать «Москва»». Созданные модулем получают его сами.
- Чипы добавляются и убираются без озвучивания: если важно, выводите результат в `aria-live`-область по событию `rose:chips:change`.

### Частые ошибки {#chips-mistakes}

- Чипы нарисованы в разметке без `data-value` и без скрытого `<input type="hidden">`: повторы не отсекаются, а значения не уходят в форму. Нужна пара «`data-value` и скрытое поле» (как в примере) либо чипы создавайте через `addChip()`.
- `data-rose-chips` без значения: чипы работают, но скрытых полей нет, форма пуста.
- Ждут отправки формы по Enter в поле тегов: модуль отменяет Enter, отправляйте кнопкой.
- Вставляют DOM чипа руками: события и скрытые поля теряются. Берите `addChip()`.
- `label for` указывает на `.chip-input` (у `<div>` нет связи с подписью): точкой привязки должен быть `<input>` внутри.

## Загрузка файлов {#dropzone}

`.dropzone` — область для выбора файлов кликом или перетаскиванием. Это `<label>`, внутри которого скрытый визуально `<input type="file">`.

```html preview
<div class="field">
  <span class="label">Логотип</span>
  <label class="dropzone">
    <input type="file" class="sr-only" accept="image/*" />
    <i data-icon="upload"></i>
    <span><strong>Выберите файл</strong> или перетащите сюда</span>
    <span class="text-xs text-fg-subtle" data-rose-dropzone-files aria-live="polite">PNG или SVG до 2 МБ</span>
  </label>
</div>
```

| Класс и атрибут | Где | Что делает |
| --- | --- | --- |
| `dropzone` | `<label>` | Область: пунктирная рамка, подсветка при наведении, фокусе и перетаскивании. Модуль привязан именно к этому классу |
| `sr-only` | `<input type="file">` | Прячет поле визуально, но оставляет его в потоке и доступным с клавиатуры |
| `multiple`, `accept` | `<input type="file">` | Обычные атрибуты поля |
| `data-rose-dropzone-files` | элемент внутри зоны | Сюда модуль пишет имена выбранных файлов: один файл — имя, несколько — «имя и ещё N». Без выбранных возвращается исходный текст |
| `data-dragover` | ставит модуль на `.dropzone` | Пока файл «над» зоной |
| `data-filled` | ставит модуль на `.dropzone` | Когда файлы выбраны |

| Что | Описание |
| --- | --- |
| событие `rose:dropzone:change` | На `.dropzone` (всплывает), срабатывает при выборе и при сбросе файлов. `event.detail` равен `{ files }` — массив `File` |
| `describeFiles(files)` | Строка для подписи: `''`, одно имя или «имя и ещё N» |

Атрибут `aria-live="polite"` на элементе с именами файлов заставляет скринридер озвучить выбор. Модуль не загружает файлы на сервер и не проверяет их: загрузкой и проверкой типа и размера занимается приложение (форма с `enctype="multipart/form-data"` или `fetch` по `rose:dropzone:change`).

### Частые ошибки {#dropzone-mistakes}

- Поле файла спрятано через `hidden` или `display: none`: пропадает фокус с клавиатуры. Нужен `sr-only`.
- `<div class="dropzone">` вместо `<label>`: клик по области не открывает диалог выбора.
- Слушают `change` у `<input>` и пропускают перетаскивание: при броске файла модуль подставляет файлы в поле сам и обычное `change` не вызывает. Слушайте `rose:dropzone:change`.
- Ждут, что `accept` ограничит перетаскиваемые файлы: при броске он не применяется, проверяйте тип в приложении.
- При каждом броске список файлов заменяется, а не дополняется.

## Группа переключателей {#toggle}

Модуль `toggle` превращает ряд кнопок в переключатель: одна выбрана, или каждая независимо. Это тот же `.btn-group`, подробнее про кнопки: [Кнопки, бейджи, аватары](/docs/buttons.html#buttons-group).

```html preview
<div class="flex flex-wrap items-center gap-6">
  <div class="btn-group" role="group" aria-label="Группировка" data-rose-toggle>
    <button type="button" class="btn btn-outline btn-sm tone-neutral" aria-pressed="false" data-value="day">День</button>
    <button type="button" class="btn btn-outline btn-sm tone-neutral" aria-pressed="true" data-value="week">Неделя</button>
    <button type="button" class="btn btn-outline btn-sm tone-neutral" aria-pressed="false" data-value="month">Месяц</button>
  </div>
  <div class="btn-group" role="group" aria-label="Показывать" data-rose-toggle="multiple">
    <button type="button" class="btn btn-outline btn-sm tone-neutral" aria-pressed="true" data-value="paid">Оплаченные</button>
    <button type="button" class="btn btn-outline btn-sm tone-neutral" aria-pressed="true" data-value="waiting">Ожидающие</button>
    <button type="button" class="btn btn-outline btn-sm tone-neutral" aria-pressed="false" data-value="refund">Возвраты</button>
  </div>
</div>
```

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-toggle` | группа (родитель кнопок) | Выбор одной кнопки: клик ставит `aria-pressed="true"` ей и `false` остальным |
| `data-rose-toggle="multiple"` | группа | Каждая кнопка переключается сама, выбранных может быть сколько угодно |
| `aria-pressed` | `<button>` | Состояние кнопки. Стартовое значение пишите в разметке |
| `data-value` | `<button>` | Значение в событии; без него берётся текст кнопки |

| Что | Описание |
| --- | --- |
| событие `rose:toggle:change` | На группе (всплывает). `event.detail` равен `{ value, pressed }`: `value` — `data-value` или текст кнопки, `pressed` — новое состояние кнопки |

Обрабатываются только **прямые** дочерние `<button>` группы; недоступные (`disabled`) пропускаются. Тот же механизм используют быстрые фильтры (`filter-chips`) и пункты панели раздела с `data-rose-toggle="multiple"`.

Переключатель — не поле формы: ничего не отправляется. Если значение нужно серверу, перекладывайте его из события в скрытое поле:

```js
document.addEventListener('rose:toggle:change', (event) => {
  if (event.target.id !== 'period') return; // id группы
  document.querySelector('input[name=period]').value = event.detail.value;
});
```

Для выбора, который должен уйти с формой без скриптов, используйте радио или `<select>`.

### Частые ошибки {#toggle-mistakes}

- Кнопки обёрнуты в `<li>` или `<div>` внутри группы: модуль видит только прямых детей.
- `<a>` вместо `<button>`: ссылки в группе не обрабатываются.
- Нет стартового `aria-pressed`: пока пользователь не нажал, выбранной кнопки нет. Для режима с одним выбором отметьте одну `aria-pressed="true"`.
- Значение берут из текста кнопки, а текст потом переводят или меняют: задайте `data-value`.
