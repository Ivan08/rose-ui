---
title: Меню, окна и уведомления
nav: Меню и окна
description: Выпадающие меню и панели, модальные окна на dialog и боковая панель, тосты из разметки и из JS, палитра команд на Ctrl K — разметка, data-атрибуты, события rose:* и функции @rose-ui/js.
group: Компоненты
order: 38
---

Всё, что появляется поверх страницы: меню у кнопки, окна, всплывающие сообщения и палитра команд. Поведение даёт `@rose-ui/js`
(модули `dropdown`, `modal`, `toast`, `command`), разметка работает на data-атрибутах и подхватывается без привязки обработчиков —
в том числе у блоков, добавленных на страницу позже. Как подключить модули, см. страницу [JS](/docs/js.html).

| Нужно | Что взять |
| --- | --- |
| Действия над объектом, меню профиля | [Выпадающее меню](#dropdown) (`role="menu"`) |
| Фильтры или поля, которые открываются у кнопки | [Выпадающая панель](#dropdown-panel) (`role="dialog"`) |
| Подтверждение, форма, предпросмотр поверх страницы | [Модальное окно](#modal) |
| Боковая панель с формой или фильтрами | [`modal modal-drawer`](#modal-sizes) |
| Короткое сообщение после действия («Сохранено») | [Тост](#toast) |
| Быстрый переход и команды по Ctrl K | [Палитра команд](#command-palette) |
| Подсказка у значка при наведении | `data-tooltip` — [Карточки, KPI и уведомления](/docs/cards.html#tooltip) |
| Сообщение, которое остаётся на странице | `alert` — [Карточки, KPI и уведомления](/docs/cards.html#alert) |

## Выпадающее меню {#dropdown}

Корень — `.dropdown[data-rose-dropdown]`; внутри кнопка-триггер `[data-rose-dropdown-trigger]` и **прямой потомок** `.dropdown-menu`.
Модуль открывает и закрывает меню, ведёт фокус, закрывает по клику вне и по Escape.

```html preview
<div class="dropdown" data-rose-dropdown>
  <button type="button" class="btn btn-outline tone-neutral" data-rose-dropdown-trigger>
    Действия<i data-icon="chevron-down"></i>
  </button>
  <div class="dropdown-menu" role="menu">
    <p class="dropdown-label">Документ</p>
    <button type="button" class="dropdown-item" role="menuitem"><i data-icon="pencil"></i>Редактировать<span class="kbd">E</span></button>
    <button type="button" class="dropdown-item" role="menuitem"><i data-icon="copy"></i>Дублировать<span class="kbd">D</span></button>
    <button type="button" class="dropdown-item" role="menuitem" aria-disabled="true"><i data-icon="external-link"></i>Поделиться</button>
    <div class="dropdown-divider"></div>
    <button type="button" class="dropdown-item dropdown-item-danger" role="menuitem"><i data-icon="trash"></i>Удалить</button>
  </div>
</div>
```

| Класс | Что делает |
| --- | --- |
| `dropdown` | Корень: `position: relative`, `inline-flex` |
| `dropdown-menu` | Всплывающее меню (скрыто, пока у корня нет `data-state="open"`): белая поверхность, тень, прокрутка при нехватке высоты, ширина от 12 rem |
| `dropdown-item` | Пункт: `<button>` или `<a>`; иконка слева, `.kbd` и `.badge` внутри прижимаются вправо |
| `dropdown-item-danger` | Добавляется к пункту: опасное действие (тон `danger`) |
| `dropdown-label` | Заголовок группы пунктов (мелкий, приглушённый) |
| `dropdown-divider` | Разделитель между группами |
| `dropdown-header` | Шапка меню (имя и почта в меню профиля) с линией снизу |

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-dropdown` | `.dropdown` | Включает модуль для этого блока |
| `data-rose-dropdown-trigger` | Кнопка внутри `.dropdown` | Открывает и закрывает меню. Если не заданы, модуль сам ставит `aria-expanded` и `aria-haspopup` (`menu` или `dialog`) |
| `data-state="open\|closed"` | `.dropdown` | Состояние. Ведёт модуль; в разметке можно написать `open`, чтобы меню было открыто сразу |
| `data-align="start\|end"` | `.dropdown-menu` | Выравнивание по левому (по умолчанию) или правому краю кнопки |
| `data-side="top"` | `.dropdown-menu` | Открыть вверх, а не вниз (CSS). Внутри обрезающего контейнера сторону выбирает сам модуль |
| `data-rose-keep-open` | `.dropdown-menu` (или любой предок пунктов) | Клик по пункту не закрывает меню — для флажков и переключателей |
| `data-floating` | `.dropdown` (ставит модуль) | Признак, что меню временно «всплыло» на `position: fixed`, см. [ниже](#dropdown-clipped) |
| `aria-disabled="true"` | `.dropdown-item` | Недоступный пункт: полупрозрачный, указатель отключён, клавиатура его пропускает |

Пункт может делать что угодно: ссылка, обработчик клика или другой data-атрибут. Например, `data-rose-modal-open="confirm"` открывает
окно, `data-rose-toast='…'` показывает тост. Клик по `.dropdown-item` закрывает меню и возвращает фокус на кнопку.

### Клавиатура {#dropdown-keyboard}

| Клавиша | Где | Что делает |
| --- | --- | --- |
| `Enter`, `Пробел` | Кнопка-триггер | Открыть или закрыть (обычный клик по кнопке) |
| `↓` | Триггер | Открыть меню и перейти на первый пункт |
| `↑` | Триггер | Открыть меню и перейти на последний пункт |
| `↓` / `↑` | В меню | Следующий / предыдущий пункт по кругу; `aria-disabled` и `disabled` пропускаются |
| `Home` / `End` | В меню | Первый / последний пункт |
| `Escape` | Где угодно | Закрыть меню и вернуть фокус на кнопку |
| `Tab` | В меню | Закрыть меню; фокус идёт дальше по странице |

Открывается меню и по клику вне — все открытые меню, не содержащие цель клика, закрываются; открытие одного меню закрывает остальные.

### Выпадающая панель с полями {#dropdown-panel}

Панель с флажками, диапазонами и кнопками — то же `.dropdown`, но у `.dropdown-menu` стоит `role="dialog"` и `aria-label`. Тогда клавиши
работают как в обычной форме: `Tab` и `Shift+Tab` ходят по полям, `↓`/`↑` на кнопке открывают панель и переводят фокус на первое/последнее
поле, `Escape` закрывает, а когда фокус уходит за пределы панели — она закрывается сама. Кнопке модуль выставит `aria-haspopup="dialog"`.

```html preview
<div class="dropdown" data-rose-dropdown>
  <button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-dropdown-trigger><i data-icon="list-filter"></i>Фильтры</button>
  <div class="dropdown-menu" role="dialog" aria-label="Фильтры" data-rose-keep-open>
    <p class="dropdown-label">Статус</p>
    <label class="dropdown-item"><input type="checkbox" class="checkbox" checked /> Оплачен</label>
    <label class="dropdown-item"><input type="checkbox" class="checkbox" /> Ожидает</label>
    <label class="dropdown-item"><input type="checkbox" class="checkbox" /> Возврат</label>
    <div class="dropdown-divider"></div>
    <button type="button" class="btn btn-sm">Применить</button>
  </div>
</div>
```

`data-rose-keep-open` обязателен, если внутри флажки: иначе первый же клик закроет панель. Закрыть её из кода — `closeDropdown(dropdown)`.
Меню с флажками без полей можно оставить `role="menu"`, пункты — `role="menuitemcheckbox"`.

### Меню в обрезаемых контейнерах {#dropdown-clipped}

Меню внутри блока с `overflow` (`.table-wrap`, карточка с прокруткой) обрезалось бы его краем. Модуль проверяет всех предков до `<body>`:
если у какого-то `overflow-x` или `overflow-y` не `visible`, меню на время открытия «всплывает» — получает `position: fixed` рядом с
кнопкой и `data-floating` на корне. Вниз, а если снизу не хватает места и сверху его больше — вверх; по горизонтали остаётся в окне
(отступ 8 px), `data-align="end"` выравнивает по правому краю кнопки. Пока меню всплыло, прокрутка страницы или контейнера снаружи меню и
изменение размера окна его **закрывают**: оно не должно отрываться от кнопки. В обычных (не обрезаемых) контейнерах меню, вылезающее за
край окна, просто сдвигается по горизонтали. Дополнительной разметки для этого не нужно.

### События и функции {#dropdown-api}

| Что | Описание |
| --- | --- |
| `rose:dropdown:open` | Перед открытием, всплывает от `.dropdown`, **отменяемое**: `preventDefault()` оставляет меню закрытым. `detail` нет |
| `rose:dropdown:close` | После закрытия, всплывает от `.dropdown`. `detail` нет |
| `openDropdown(dropdown, focus?)` | Открыть. `focus`: `'first'`, `'last'` или `false` (по умолчанию) — куда перевести фокус |
| `closeDropdown(dropdown, { restoreFocus? })` | Закрыть. `restoreFocus: true` возвращает фокус на кнопку |
| `toggleDropdown(dropdown)` | Переключить |

```ts
import { openDropdown, closeDropdown } from '@rose-ui/js';

const menu = document.querySelector<HTMLElement>('#actions')!; // элемент .dropdown
openDropdown(menu, 'first');
closeDropdown(menu, { restoreFocus: true });

document.addEventListener('rose:dropdown:open', (event) => {
  if (!canOpen()) event.preventDefault();
});
```

**Доступность.** Меню — `role="menu"`, пункты — `role="menuitem"` (`menuitemcheckbox`, `menuitemradio` для переключаемых); панель с полями — `role="dialog"`
с `aria-label`. Кнопка без текста — с `aria-label`. Пункты делайте `<button type="button">` или `<a href>`, не `<div>`.

**Частые ошибки**

- `.dropdown-menu` не прямой потомок `.dropdown` (обёрнут в `<div>`): правило `.dropdown[data-state="open"] > .dropdown-menu` его не покажет.
- Нет `data-rose-dropdown` на корне или `data-rose-dropdown-trigger` на кнопке: меню не откроется.
- Поля и кнопки формы в меню с `role="menu"`: стрелки и `Tab` перехватываются как навигация по пунктам. Для таких панелей нужен `role="dialog"`.
- Ждать, что кнопка внутри меню закроет его: закрывает клик только по `.dropdown-item`. Остальное закрывайте `closeDropdown()`.
- Ставить `data-align="end"` на `.dropdown` вместо `.dropdown-menu`: атрибут читается только на меню.

## Модальное окно {#modal}

Окно — нативный `<dialog class="modal">`: фокус-ловушка, `Escape` и слой «поверх всего» обеспечивает браузер, модуль `modal` добавляет
открытие и закрытие по data-атрибутам, закрытие по клику на фон и события. Кнопка и окно связываются по `id`.

```html preview
<button type="button" class="btn" data-rose-modal-open="overlays-invite">Пригласить участника</button>

<dialog id="overlays-invite" class="modal" aria-labelledby="overlays-invite-title">
  <div class="modal-header">
    <div>
      <h2 class="modal-title" id="overlays-invite-title">Пригласить участника</h2>
      <p class="modal-description">Приглашение придёт на почту и будет действовать 7 дней.</p>
    </div>
    <button type="button" class="modal-close" data-rose-modal-close aria-label="Закрыть"><i data-icon="x"></i></button>
  </div>
  <div class="modal-body grid gap-4">
    <div class="field">
      <label class="label" for="overlays-invite-email">E-mail</label>
      <input class="input" id="overlays-invite-email" type="email" placeholder="name@company.ru" autofocus />
    </div>
    <div class="field">
      <label class="label" for="overlays-invite-role">Роль</label>
      <select class="select" id="overlays-invite-role"><option>Наблюдатель</option><option>Редактор</option><option>Администратор</option></select>
    </div>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
    <button type="button" class="btn" data-rose-modal-close="invite"><i data-icon="send"></i>Отправить</button>
  </div>
</dialog>
```

| Класс | Что делает |
| --- | --- |
| `modal` | Само окно (на `<dialog>`): ширина 32 rem (не шире экрана минус поля), по центру, колонка flex, затемнённый фон с лёгким размытием |
| `modal-sm` / `modal-lg` / `modal-xl` | Ширина 24 / 44 / 64 rem. Любая другая — `style="--modal-w: 50rem"` на `<dialog>` |
| `modal-drawer` | Боковая панель справа во всю высоту (28 rem), выезжает от правого края |
| `modal-header` | Шапка: заголовок слева, кнопка закрытия справа |
| `modal-title` | Заголовок окна (`<h2>`) |
| `modal-description` | Пояснение под заголовком |
| `modal-close` | Кнопка-крестик в шапке |
| `modal-body` | Тело; прокручивается, если не помещается по высоте |
| `modal-footer` | Подвал: кнопки справа, с переносом; подложка и линия сверху зависят от стиля оформления |
| `icon-tile` | Круглая плитка-иконка (тонируется `tone-*`) — маркер в окнах подтверждения |

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-modal-open="id"` | Любой элемент (чаще `<button>`) | Открывает `<dialog>` с этим `id` (значение `#id` тоже подходит). Может стоять на пункте меню и палитры команд |
| `data-rose-modal-close` | Элемент внутри `<dialog>` | Закрывает ближайшее окно. Значение, если есть, становится `dialog.returnValue`. Вне `<dialog>` ничего не делает |
| `data-rose-static` | `<dialog>` | Клик по затемнённому фону окно не закрывает (Escape по-прежнему закрывает) |
| `autofocus` | Элемент внутри `<dialog>` | Получает фокус при открытии. Для подтверждений ставьте на безопасную кнопку «Отмена» |
| `aria-labelledby="id"` | `<dialog>` | `id` заголовка окна (или `aria-label`) |

Закрытие: кнопка с `data-rose-modal-close`, `Escape`, клик по фону (`returnValue` становится `"dismiss"`), `form[method="dialog"]` или
`closeModal()`. Клик по фону срабатывает, только если и нажатие мыши началось на фоне: выделение текста «за край» окно не закроет.
После закрытия браузер возвращает фокус на кнопку, которая открыла окно.

### Размеры и боковая панель {#modal-sizes}

Размер — модификатор на `<dialog>`; боковая панель (например, фильтры) — тот же `<dialog>` с `modal-drawer`:

```html
<dialog id="filters" class="modal modal-drawer" aria-labelledby="filters-title">
  <div class="modal-header">
    <div><h2 class="modal-title" id="filters-title">Фильтры</h2><p class="modal-description">Уточните выборку заказов</p></div>
    <button type="button" class="modal-close" data-rose-modal-close aria-label="Закрыть"><i data-icon="x"></i></button>
  </div>
  <div class="modal-body grid content-start gap-5">…</div>
  <div class="modal-footer">
    <button type="button" class="btn btn-ghost tone-neutral" data-rose-modal-close>Сбросить</button>
    <button type="button" class="btn" data-rose-modal-close>Применить</button>
  </div>
</dialog>
```

### Подтверждение {#modal-confirm}

Окно подтверждения: `modal-sm`, иконка `icon-tile` с тоном, короткий вопрос и две кнопки. Результат читают из `returnValue` события `rose:modal:close`.

```html preview
<button type="button" class="btn btn-soft tone-danger" data-rose-modal-open="overlays-confirm">Удалить документ</button>

<dialog id="overlays-confirm" class="modal modal-sm" aria-labelledby="overlays-confirm-title" aria-describedby="overlays-confirm-text" data-rose-static>
  <div class="modal-body grid justify-items-center gap-3 pt-6 text-center">
    <span class="icon-tile tone-danger"><i data-icon="trash"></i></span>
    <h2 class="modal-title" id="overlays-confirm-title">Удалить документ?</h2>
    <p class="text-fg-muted" id="overlays-confirm-text">Документ и вся история изменений будут удалены без возможности восстановления.</p>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close autofocus>Отмена</button>
    <button type="button" class="btn tone-danger" data-rose-modal-close="delete">Удалить</button>
  </div>
</dialog>
```

```ts
import { toast } from '@rose-ui/js';

document.addEventListener('rose:modal:close', async (event) => {
  const dialog = event.target as HTMLDialogElement;
  const { returnValue } = (event as CustomEvent<{ returnValue: string }>).detail;
  if (dialog.id !== 'overlays-confirm' || returnValue !== 'delete') return;
  await deleteDocument();
  toast({ title: 'Документ удалён', tone: 'success' });
});
```

### Форма в окне {#modal-form}

Для формы оберните содержимое окна в `<form method="dialog" class="contents">`. `contents` нужен, чтобы шапка, тело и подвал остались
прямыми элементами flex-колонки окна. Обычная кнопка отправки валидирует поля (`required`, `pattern`), закрывает окно и записывает в
`returnValue` свой `value`; кнопки «Отмена» и крестик — `type="button"` с `data-rose-modal-close`.

```html preview
<button type="button" class="btn" data-rose-modal-open="overlays-promo"><i data-icon="plus"></i>Новый промокод</button>

<dialog id="overlays-promo" class="modal" aria-labelledby="overlays-promo-title">
  <form method="dialog" class="contents">
    <div class="modal-header">
      <div>
        <h2 class="modal-title" id="overlays-promo-title">Новый промокод</h2>
        <p class="modal-description">Покупатель вводит код в корзине — скидка применится к заказу.</p>
      </div>
      <button type="button" class="modal-close" data-rose-modal-close aria-label="Закрыть"><i data-icon="x"></i></button>
    </div>
    <div class="modal-body grid gap-4">
      <div class="field">
        <label class="label label-required" for="overlays-promo-code">Код</label>
        <input class="input" id="overlays-promo-code" name="code" placeholder="SPRING15" autocomplete="off" pattern="[A-Za-z0-9_\-]+" title="Латиница и цифры, без пробелов" required />
        <p class="hint">Латиница и цифры, без пробелов.</p>
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-modal-close>Отмена</button>
      <button class="btn" value="save">Сохранить</button>
    </div>
  </form>
</dialog>
```

```ts
import { toast } from '@rose-ui/js';

document.addEventListener('rose:modal:close', (event) => {
  const dialog = event.target as HTMLDialogElement;
  const { returnValue } = (event as CustomEvent<{ returnValue: string }>).detail;
  if (dialog.id !== 'overlays-promo' || returnValue !== 'save') return;
  const form = dialog.querySelector('form')!;
  save(new FormData(form));
  form.reset();
  toast({ title: 'Промокод создан', tone: 'success' });
});
```

> **Важно.** Атрибута `data-toast` на формах в библиотеке нет: в плейграунде тост после отправки показывает код страницы (`form.addEventListener('submit', …)` и вызов `toast(...)`). Делайте так же, как в примере выше.

### События и функции {#modal-api}

| Что | Описание |
| --- | --- |
| `rose:modal:open` | Перед открытием, всплывает от `<dialog>`, **отменяемое**: `preventDefault()` оставляет окно закрытым. `detail` нет |
| `rose:modal:close` | После закрытия любым способом (в том числе `Escape` и отправка формы). `detail`: `{ returnValue: string }` |
| `openModal(idOrDialog)` | Открыть окно; принимает `id` (с `#` или без) или элемент. Возвращает `<dialog>` или `null`, если такого нет. Использует `showModal()` |
| `closeModal(idOrDialog, returnValue?)` | Закрыть окно с необязательным значением |

```ts
import { openModal, closeModal } from '@rose-ui/js';

openModal('overlays-invite');
closeModal('overlays-invite', 'invite');
```

`returnValue` бывает такой: значение `data-rose-modal-close="…"`, `"dismiss"` (клик по фону), `value` отправившей кнопки формы, значение
из `closeModal()`, `"command"` (выбран пункт палитры). По спецификации `<dialog>` закрытие через `Escape` значения не меняет — там остаётся то,
что было при прошлом закрытии. Поэтому сбрасывайте его при открытии:

```js
document.addEventListener('rose:modal:open', (event) => {
  event.target.returnValue = '';
});
```

**Доступность.** Окну нужно имя: `aria-labelledby` на `modal-title` (или `aria-label`); пояснению — `aria-describedby`. Крестик — с `aria-label`.
Фокус при открытии уходит в окно (на `autofocus` или первый элемент), на фоне страница становится недоступной, после закрытия фокус
возвращается на кнопку, открывшую окно. В диалогах удаления отдавайте `autofocus` кнопке «Отмена».

**Частые ошибки**

- `data-rose-modal-open="x"` без `<dialog id="x">` (опечатка, окно ещё не вставлено): кнопка молча ничего не делает.
- Окно с атрибутом `open` в разметке: оно откроется как обычный блок, без затемнения и ловушки фокуса. Открывайте только через `openModal()` или `data-rose-modal-open`; `dialog.show()` тоже не годится.
- `data-rose-modal-close` на кнопке отправки формы: модуль отменяет отправку и просто закрывает окно, поля не проверяются и `returnValue` — только значение атрибута. Кнопке «Сохранить» нужен обычный `type="submit"` с `value`.
- Кнопка «Отмена» без `type="button"` в форме: нажатие отправляет форму.
- Чтобы окно нельзя было закрыть по `Escape`, мало `data-rose-static` (он отключает только клик по фону): отмените нативное событие `cancel` у `<dialog>`.

## Тосты {#toast}

Тост — короткое всплывающее сообщение в правом нижнем углу: «Сохранено», «Не удалось отправить». Пропадает само. Контейнер
`<section class="toast-region" aria-label="Уведомления">` модуль создаёт при первом тосте, его не нужно писать в разметке.

```html preview
<div class="flex flex-wrap gap-2">
  <button type="button" class="btn btn-soft tone-success btn-sm" data-rose-toast='{"title":"Изменения сохранены","text":"Настройки применятся в течение минуты","tone":"success"}'>Успех</button>
  <button type="button" class="btn btn-soft tone-info btn-sm" data-rose-toast='{"title":"Новая версия","text":"Обновление 0.2 доступно для установки","tone":"info","action":{"label":"Обновить"}}'>С действием</button>
  <button type="button" class="btn btn-soft tone-danger btn-sm" data-rose-toast='{"title":"Не удалось отправить","text":"Проверьте подключение и повторите попытку","tone":"danger"}'>Ошибка</button>
  <button type="button" class="btn btn-outline tone-neutral btn-sm" data-rose-toast="Ссылка скопирована">Просто текст</button>
</div>
```

### Из разметки {#toast-markup}

`data-rose-toast` на любом элементе: по клику показывается тост. Значение — либо JSON с теми же полями, что у `toast()`, либо просто
строка (она станет заголовком). JSON в атрибуте пишите в одинарных кавычках, внутри — двойные; если JSON не разобрался, значение
показывается как обычный текст. Функцию-обработчик в атрибуте не передать — у действия из разметки только подпись, клик по нему закрывает тост.

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-toast='{"title":"…","tone":"success"}'` | Любой кликабельный элемент | Показать тост с параметрами из JSON |
| `data-rose-toast="Текст"` | Любой кликабельный элемент | Показать тост с этим заголовком, тон нейтральный |

Подходит и пунктам меню, и пунктам палитры команд, и кнопке копирования промокода.

### Из JS {#toast-js}

```ts
import { toast, dismissToast } from '@rose-ui/js';

const el = toast({
  title: 'Заказ удалён',
  text: '#1048 перемещён в корзину',
  tone: 'success',
  timeout: 8000,
  action: { label: 'Отменить', onClick: () => restoreOrder(1048) },
});

toast('Сохранено');   // строка — это заголовок
dismissToast(el);     // закрыть раньше времени
```

Без сборщика: `<script src="rose.iife.js">` даёт глобальный `Rose.toast({ … })`.

| Параметр `toast()` | Тип | Что делает |
| --- | --- | --- |
| `title` | `string` | Жирный заголовок. Текст вставляется как текст, не как HTML |
| `text` | `string` | Пояснение под заголовком |
| `tone` | `'brand' \| 'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` | Тон и встроенная иконка. По умолчанию `neutral` |
| `timeout` | `number` | Миллисекунды до автозакрытия; `0` — не закрывать. По умолчанию 5000, для `danger` — 8000 |
| `action` | `{ label: string, onClick?: () => void }` | Кнопка-ссылка в тосте: вызывает `onClick` и закрывает тост |

`toast()` возвращает элемент тоста. Пока курсор над тостом, таймер стоит; после ухода курсора тост закроется через 2 секунды.
У тоста `role="status"`, у `danger` — `role="alert"`; иконка выбирается по тону. Тоны выводятся классами `tone-*` на `.toast`.

### Разметка и классы {#toast-classes}

Модуль строит такую разметку (её же можно показать статически, например в каталоге компонентов):

```html preview
<div class="toast tone-info" role="status">
  <i data-icon="info"></i>
  <div class="toast-content">
    <p class="toast-title">Новая версия</p>
    <p class="toast-text">Обновление 0.2 доступно для установки</p>
    <button type="button" class="toast-action">Обновить</button>
  </div>
  <button type="button" class="toast-close" aria-label="Закрыть"><i data-icon="x"></i></button>
</div>
```

| Класс | Что делает |
| --- | --- |
| `toast-region` | Контейнер в правом нижнем углу (`position: fixed`, ширина до 24 rem). Создаёт модуль |
| `toast` | Один тост: иконка тона, содержимое и крестик. Появляется и исчезает с анимацией; `data-state="closing"` — исчезает |
| `toast-content` | Колонка с заголовком, текстом и действием |
| `toast-title`, `toast-text` | Заголовок и пояснение |
| `toast-action` | Кнопка-ссылка действия |
| `toast-close` | Крестик закрытия |

### События и функции {#toast-api}

| Что | Описание |
| --- | --- |
| `rose:toast:open` | Всплывает от элемента тоста после показа. `detail` — объект параметров (`ToastOptions`; строка превращается в `{ title }`) |
| `rose:toast:close` | Всплывает от тоста в начале закрытия (по таймеру, крестику, действию, `dismissToast()`). `detail` нет |
| `toast(options)` | Показать тост; возвращает `HTMLElement`. Принимает объект `ToastOptions` или строку |
| `dismissToast(element)` | Закрыть тост анимацией |

**Доступность.** Тост исчезает сам, поэтому важное в нём не оставляйте: итог операции должен быть виден и на странице (статус,
`alert`), а в тост — дублироваться. Таймер ставится на паузу только при наведении мыши, не при фокусе клавиатурой: для тоста с действием
ставьте `timeout: 0` или повышайте его. Крестик закрытия подписан `aria-label="Закрыть"` модулем.

**Частые ошибки**

- Поместить в тост единственную копию важного сообщения или ошибки валидации: через 5–8 секунд оно пропадёт.
- Написать `onClick` в JSON атрибута: функции в JSON нет, кнопка только закроет тост. Нужен обработчик — вызывайте `toast()` из JS.
- Использовать двойные кавычки вокруг JSON в атрибуте: `data-rose-toast="{"title":…}"` ломает HTML. Снаружи — одинарные.
- Вызывать `toast()` в цикле: тосты складываются стопкой, дедупликации нет. Сохраните ссылку и закройте предыдущий `dismissToast()`.
- Вставлять HTML в `title` и `text`: он будет показан как текст (тег не сработает).

## Палитра команд {#command-palette}

Палитра — поиск по переходам и действиям поверх страницы, открывается по `Ctrl K` (на macOS `⌘ K`). Это обычное модальное окно:
`<dialog class="modal command" data-rose-command>`, которое оживляет модуль `command`.

```html preview
<button type="button" class="btn btn-outline tone-neutral" data-rose-modal-open="overlays-command"><i data-icon="search"></i>Палитра команд</button>

<dialog class="modal command" id="overlays-command" data-rose-command aria-label="Поиск и команды">
  <div class="command-search">
    <i data-icon="search"></i>
    <input class="command-input" type="text" placeholder="Куда перейти или что сделать?" aria-label="Команда" autocomplete="off" />
    <kbd class="kbd">Esc</kbd>
  </div>
  <div class="command-list" role="listbox" aria-label="Результаты">
    <p class="command-group">Переходы</p>
    <a class="command-item" role="option" id="overlays-cmd-dashboard" href="#command-palette" data-keywords="главная обзор dashboard"><i data-icon="layout-dashboard"></i>Дашборд</a>
    <a class="command-item" role="option" id="overlays-cmd-orders" href="#command-palette" data-keywords="заказы orders магазин продажи"><i data-icon="shopping-cart"></i>Заказы</a>
    <p class="command-group">Действия</p>
    <button type="button" class="command-item" role="option" id="overlays-cmd-new" data-rose-toast='{"title":"Заказ создан","text":"Черновик #1049 открыт для редактирования","tone":"success"}' data-keywords="new order создать"><i data-icon="plus"></i>Создать заказ<span class="kbd">N</span></button>
    <button type="button" class="command-item" role="option" id="overlays-cmd-theme" data-rose-theme-toggle data-keywords="dark light тёмная светлая"><i data-icon="moon"></i>Переключить тему</button>
  </div>
  <p class="command-empty" hidden>Ничего не найдено</p>
  <div class="command-footer">
    <span><kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> выбор</span>
    <span><kbd class="kbd">Enter</kbd> открыть</span>
  </div>
</dialog>
```

| Класс | Что делает |
| --- | --- |
| `modal command` | Окно палитры: ширина 38 rem, отступ сверху 12% высоты экрана |
| `command-search` | Строка поиска: иконка, поле и подсказка `kbd` |
| `command-input` | Поле ввода (без рамки) |
| `command-list` | Прокручиваемый список (`role="listbox"`). Группы и пункты — **прямые потомки** |
| `command-group` | Заголовок группы пунктов; скрывается, если в группе ничего не найдено |
| `command-item` | Пункт: `<a>` (переход) или `<button>` (действие); иконка слева, `.kbd` или `.command-hint` справа. Выбранный — `aria-selected="true"` |
| `command-hint` | Приглушённая подсказка справа в пункте |
| `command-empty` | «Ничего не найдено»; показывается, когда пунктов не осталось (держите `hidden`) |
| `command-footer` | Подвал с подсказками клавиш |

| Атрибут | Где | Что делает |
| --- | --- | --- |
| `data-rose-command` | `<dialog>` | Делает окно палитрой: `Ctrl K`, поиск, выбор стрелками. Нужен `.command-input` |
| `data-keywords="слова"` | `.command-item` | Дополнительные слова для поиска (синонимы, латиница) |
| `aria-selected="true"` | `.command-item` | Выбранный пункт; ведёт модуль, при открытии выбран первый |
| `role="listbox"` / `role="option"` | `.command-list` / `.command-item` | Роли списка и пунктов |

Как работает палитра:

- **Открытие.** `Ctrl K` / `⌘ K` открывает первое окно `dialog[data-rose-command]` на странице (повторное нажатие закрывает), а кнопка
  с `data-rose-modal-open="id"` или функция `openCommand()` открывают любое. Каждое открытие очищает поле, заново показывает все пункты и
  выбирает первый.
- **Поиск.** Запрос целиком (без пробелов по краям, без учёта регистра) ищется как подстрока в тексте пункта и в `data-keywords`.
  Пустые группы прячутся, при нуле совпадений показывается `.command-empty`. Фильтр можно вызвать из кода: `filterCommand(dialog, 'запрос')` вернёт число найденных.
- **Выбор.** Пункт выбирает наведение мыши и стрелки; `Enter` «кликает» по выбранному, а клик по пункту закрывает окно с `returnValue = "command"`
  и дальше работает как обычный клик: переход по ссылке, `data-rose-toast`, `data-rose-theme-toggle`, `data-rose-modal-open`, свой обработчик.

| Клавиша | Что делает |
| --- | --- |
| `Ctrl K` / `⌘ K` | Открыть палитру или закрыть, если открыта |
| Ввод текста | Фильтр пунктов |
| `↓` / `↑` | Следующий / предыдущий пункт по кругу |
| `Enter` | Активировать выбранный пункт и закрыть окно |
| `Escape` | Закрыть окно |

| Функция | Описание |
| --- | --- |
| `openCommand(dialog?)` | Открыть палитру (по умолчанию первую на странице) |
| `filterCommand(dialog, query)` | Отфильтровать пункты и вернуть число найденных |

У палитры нет собственных событий: открытие и закрытие — события [модального окна](#modal-api) (`rose:modal:open`, `rose:modal:close`).

**Доступность.** Окну — `aria-label`, полю — `aria-label`, списку — `role="listbox"` с `aria-label`, пунктам — `role="option"`. Модуль ведёт
`aria-selected` и `aria-activedescendant` на поле ввода (и сам проставит пунктам без `id` идентификаторы `rose-command-N`).

**Частые ошибки**

- Пункты вложены в обёртки внутри `.command-list`: фильтр и скрытие групп обходят только прямых потомков списка, вложенные пункты не отфильтруются.
- Две палитры на странице: `Ctrl K` открывает только первую; остальные открывайте кнопкой `data-rose-modal-open`. Дайте пунктам явные уникальные `id`, иначе автоматические `rose-command-N` повторятся.
- Искать по нескольким словам: запрос «создать заказ» не найдёт пункт «Заказ: создать» (совпадение — по подстроке целиком). Складывайте синонимы в `data-keywords`.
- Забыть `hidden` на `.command-empty`: текст «Ничего не найдено» будет виден сразу.
