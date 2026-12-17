---
title: Готовые страницы
description: Вход, страницы ошибок, тарифы, счёт и печатный документ, настройки, каталог товаров и акции — скелеты разметки, ключевые классы и страницы плейграунда, которые можно взять за образец.
group: Шаблоны
order: 62
---

Страницы собираются из тех же компонентов, что и всё остальное; здесь — готовые «скелеты» целых экранов и классы, которых нет на других страницах документации. Живой образец каждой страницы лежит в плейграунде (`npm run dev`): откройте его, переключите стиль «Лепесток» / «Рельс» и тему, затем сверяйтесь со скелетом из этого раздела.

| Страница | Для чего | Образец | CSS |
| --- | --- | --- | --- |
| [Вход](/docs/pages.html#signin) | Вход, регистрация, восстановление пароля | `/signin.html` | `auth.css` |
| [Страницы ошибок](/docs/pages.html#errors) | 400 … 504, «нет сети», «браузер устарел» | `/404.html`, `/errors.html` | `auth.css`, `error-page.css` |
| [Тарифы](/docs/pages.html#pricing) | Планы, переключатель периода, сравнение, FAQ | `/pricing.html` | `pricing.css` |
| [Счёт и документ](/docs/pages.html#invoice) | Печатная форма счёта, акта, накладной | `/invoice.html` | `document.css` |
| [Настройки](/docs/pages.html#settings) | Разделы настроек, строки-переключатели, опасная зона | `/settings.html` | `settings.css` |
| [Каталог товаров](/docs/pages.html#products) | Сетка карточек товара с фильтрами | `/products.html` | `product.css` |
| [Акции и промокоды](/docs/pages.html#promo) | Карточки акций, промокод с копированием | `/discounts.html` | `promo.css` |

Вход и ошибки — самостоятельные страницы без боковой панели и шапки (`<main class="auth …">`). Остальные живут внутри каркаса приложения: `.app` > `.sidebar` + `.app-content` > `.topbar` + `main.page` + подвал (см. [Каркас страницы](/docs/layout.html)). Шапка страницы — `page-header` с заголовком `page-title`, подзаголовком `page-subtitle` и блоком кнопок `page-actions`.

## Вход {#signin}

Страница входа, регистрации или восстановления пароля. Образец — `/signin.html`.

- «Лепесток»: одна мягкая карточка по центру на тёплом фоне с акварельными пятнами, заголовок с засечками, круглый знак.
- «Рельс»: от `lg` две колонки — графитовая панель с цитатой слева и строгая карточка справа; на узком экране панель скрыта.

### Разметка {#signin-markup}

```html
<main class="auth auth-split">
  <!-- Боковая панель: её показывает только «Рельс» от lg; для скринридеров она не нужна -->
  <aside class="auth-aside" aria-hidden="true">
    <a class="auth-aside-brand" href="/" tabindex="-1">
      <span class="auth-aside-logo"><i data-icon="rose"></i></span>Rose Admin
    </a>
    <figure class="auth-quote">
      <blockquote>«Кабинет собрали за две недели: всё на своих местах».</blockquote>
      <figcaption>Анна Ковалёва · руководитель продукта</figcaption>
    </figure>
    <p class="auth-aside-foot">Rose UI · защищённое соединение</p>
  </aside>

  <div class="auth-main">
    <div class="auth-card">
      <header class="auth-header">
        <span class="auth-logo"><i data-icon="rose"></i></span>
        <div>
          <h1 class="auth-title">Вход в Rose Admin</h1>
          <p class="auth-text">С возвращением! Введите данные учётной записи.</p>
        </div>
      </header>

      <form class="auth-form" method="post" action="/login">
        <div class="field">
          <label class="label" for="s-email">E-mail</label>
          <input class="input" id="s-email" name="email" type="email" autocomplete="email" required />
        </div>
        <div class="field">
          <div class="label-row">
            <label class="label" for="s-pass">Пароль</label>
            <a class="auth-link text-xs" href="/forgot">Забыли пароль?</a>
          </div>
          <input class="input" id="s-pass" name="password" type="password" autocomplete="current-password" required />
        </div>
        <label class="choice"><input type="checkbox" class="checkbox" name="remember" /> Запомнить меня</label>
        <button class="btn btn-lg btn-block">Войти</button>
        <div class="flex items-center gap-3 text-xs text-fg-subtle">
          <span class="divider flex-1"></span>или<span class="divider flex-1"></span>
        </div>
        <a class="btn btn-outline btn-block tone-neutral" href="/sso"><i data-icon="key"></i>Войти через SSO</a>
      </form>
    </div>

    <div class="auth-footer">
      <p>Нет аккаунта? <a class="auth-link" href="/register">Запросить доступ</a></p>
    </div>
  </div>
</main>
```

Карточка отдельно (для регистрации с длинной формой добавьте `auth-card-wide` — ширина 36rem вместо 26rem):

```html preview
<div class="auth-card">
  <header class="auth-header">
    <span class="auth-logo"><i data-icon="rose"></i></span>
    <div>
      <h2 class="auth-title">Вход в Rose Admin</h2>
      <p class="auth-text">С возвращением! Введите данные учётной записи.</p>
    </div>
  </header>
  <div class="auth-form">
    <div class="field">
      <label class="label" for="pages-signin-email">E-mail</label>
      <input class="input" id="pages-signin-email" type="email" autocomplete="email" placeholder="you@company.ru" />
    </div>
    <div class="field">
      <div class="label-row">
        <label class="label" for="pages-signin-pass">Пароль</label>
        <a class="auth-link text-xs" href="#">Забыли пароль?</a>
      </div>
      <input class="input" id="pages-signin-pass" type="password" autocomplete="current-password" placeholder="••••••••" />
    </div>
    <button type="button" class="btn btn-lg btn-block">Войти</button>
  </div>
</div>
```

В плейграунде «Забыли пароль?», «SSO» и «Запросить доступ» открывают небольшие окна `<dialog class="modal modal-sm">` через `data-rose-modal-open="forgot"` (см. [Окна и меню](/docs/overlays.html)); в приложении с настоящим сервером это обычно ссылки на отдельные страницы, как в скелете выше.

Ошибка входа показывается прямо над формой или в поле:

```html
<div class="alert tone-danger" role="alert">
  <i data-icon="alert-circle"></i>
  <div class="alert-content">
    <p class="alert-title">Не удалось войти</p>
    <p class="alert-text">Неверный e-mail или пароль.</p>
  </div>
</div>
<!-- или у конкретного поля -->
<input class="input" id="s-email" type="email" aria-invalid="true" aria-describedby="s-email-hint" />
<p class="hint hint-error" id="s-email-hint">Введите адрес полностью, например anna@company.ru</p>
```

### Классы {#signin-classes}

| Класс | Что делает |
| --- | --- |
| `auth` | Страница: сетка на всю высоту окна, содержимое по центру. |
| `auth-split` | Раскладка «панель + форма»: в «Рельсе» от `lg` две колонки; в «Лепестке» обычная страница. |
| `auth-aside` | Боковая панель (графитовая, с сеткой). Показывает только «Рельс» от `lg`; ставьте `aria-hidden="true"`. |
| `auth-aside-brand`, `auth-aside-logo` | Логотип-ссылка в панели. |
| `auth-quote` > `blockquote` + `figcaption` | Цитата в панели. |
| `auth-aside-foot` | Подпись внизу панели, моноширинная. |
| `auth-code` | Контурный код (используют страницы ошибок). |
| `auth-main` | Правая часть: карточка и подвал, выровнены по центру. |
| `auth-card` | Карточка формы (26rem). `auth-card-wide` — 36rem. |
| `auth-header` | Шапка карточки: знак, заголовок, пояснение. |
| `auth-logo` | Круглый знак бренда над заголовком. |
| `auth-title`, `auth-text` | Заголовок (с засечками в «Лепестке») и пояснение. |
| `auth-form` | Форма: поля через равные промежутки. |
| `auth-footer` | Ссылки под карточкой: «Нет аккаунта?» и кнопка смены темы (`data-rose-theme-toggle`). |
| `auth-link` | Ссылка в тоне бренда, жирная; подчёркивается при наведении. |
| `label-row` | Подпись поля и ссылка справа («Забыли пароль?»). |
| `auth-links-title`, `auth-links`, `auth-link-row` | Список «Возможно, вам сюда»: ссылки с `icon-tile` и подписью (подсказки на странице ошибки). |

### Частые ошибки {#signin-mistakes}

- **Показали боковую панель скринридеру.** Она декоративная: `aria-hidden="true"` и `tabindex="-1"` на ссылке-бренде.
- **`type="text"` вместо `type="email"` и `type="password"`, нет `autocomplete`.** Менеджеры паролей и мобильные клавиатуры тогда не помогают. Нужны `autocomplete="email"` / `"current-password"` / `"new-password"`.
- **Ошибка только цветом.** Сообщение — текстом в `alert` или `hint hint-error` с `aria-invalid="true"` и `aria-describedby`.
- **Вход внутри каркаса `.app`.** Страница входа — отдельный `<main class="auth auth-split">` без `.sidebar` и `.topbar`.

## Страницы ошибок {#errors}

Страница ошибки — просто страница ошибки: код, короткий понятный заголовок, **одна** фраза человеческим языком и не больше трёх кнопок: «Повторить», «Назад», «На главную» (на 401 и 419 — «Войти»). Без технических подробностей, таймеров, трассировок и форм.

- «Лепесток»: мягкая карточка по центру, в шапке — цифры кода со значком вместо средней цифры (`4 · 4` с розой у 404).
- «Рельс»: код — огромная бледная надпись фоном на всю страницу за полупрозрачной карточкой (заголовок и кнопки по центру); от `lg` цифры в самой карточке скрыты, меньше `lg` код остаётся в карточке компактным моноширинным. У страниц без кода вместо цифр фоном стоит огромный бледный значок.

Образцы: `/404.html` и `/error-400.html` … `/error-504.html` (числовые страницы, кроме 404, названы с префиксом `error-`: имена `400.html`, `429.html` и `503.html` на GitHub Pages заняты системными страницами), `/offline.html`, `/unsupported.html` и каталог `/errors.html`.

> **Важно.** Отдавайте страницу с настоящим HTTP-статусом (404, 500 …), а не `200`: статус нужен браузеру, поисковикам и мониторингу. Фраза — одна и без деталей: что случилось и, если уместно, что делать. Причину пишите в журнал, а не на страницу.

### Разметка {#errors-markup}

В плейграунде общий каркас — `partials/error.html` (начало) и `partials/error-end.html` (конец), между ними — кнопки. Параметры каркаса: `code` (цифры для фона «Рельса»; пусто — вместо них значок), `label` (текст для скринридеров), `lead` и `tail` (цифры вокруг значка; пустые — значок один), `icon`, `title`, `text`. В своём шаблонизаторе сделайте тот же блок — вот итоговая разметка 404:

```html
<main class="auth auth-split">
  <!-- Фон «Рельса»: огромный бледный код (без кода — значок); «Лепесток» его не показывает -->
  <aside class="auth-aside error-aside" aria-hidden="true">
    <a class="auth-aside-brand" href="/" tabindex="-1">
      <span class="auth-aside-logo"><i data-icon="rose"></i></span>Rose Admin
    </a>
    <p class="auth-code">404</p>
    <span class="error-aside-icon"><i data-icon="rose"></i></span>
  </aside>

  <div class="auth-main">
    <div class="auth-card auth-card-wide">
      <header class="auth-header">
        <div class="error-code" role="img" aria-label="Ошибка 404">
          <span aria-hidden="true">4</span><i data-icon="rose" aria-hidden="true"></i><span aria-hidden="true">4</span>
        </div>
        <div>
          <h1 class="auth-title">Страница не найдена</h1>
          <p class="auth-text mx-auto max-w-md">Возможно, ссылка устарела или в адресе опечатка.</p>
        </div>
      </header>

      <div class="auth-form">
        <div class="error-actions">
          <button type="button" class="btn btn-lg" data-error-back><i data-icon="arrow-left"></i>Назад</button>
          <a class="btn btn-lg btn-outline tone-neutral" href="/"><i data-icon="home"></i>На главную</a>
        </div>
      </div>
    </div>
  </div>
  <span id="rose-ready" hidden></span>
</main>
```

Метка `#rose-ready` нужна только при `<link rel="expect" href="#rose-ready" blocking="render">` в `<head>` (так сделан плейграунд); без этой ссылки её можно опустить.

Карточка отдельно:

```html preview
<div class="auth-card auth-card-wide">
  <header class="auth-header">
    <div class="error-code" role="img" aria-label="Ошибка 404">
      <span aria-hidden="true">4</span><i data-icon="rose" aria-hidden="true"></i><span aria-hidden="true">4</span>
    </div>
    <div>
      <h2 class="auth-title">Страница не найдена</h2>
      <p class="auth-text mx-auto max-w-md">Возможно, ссылка устарела или в адресе опечатка.</p>
    </div>
  </header>
  <div class="auth-form">
    <div class="error-actions">
      <button type="button" class="btn btn-lg"><i data-icon="arrow-left"></i>Назад</button>
      <a class="btn btn-lg btn-outline tone-neutral" href="#"><i data-icon="home"></i>На главную</a>
    </div>
  </div>
</div>
```

### Какие бывают {#errors-codes}

Цифры кода — «первая цифра, значок, последняя»: значок стоит на месте средней цифры (у 404 — роза вместо нуля).

| Страница | `lead` · `tail` | Значок | Заголовок | Фраза | Кнопки |
| --- | --- | --- | --- | --- | --- |
| 400 | 4 · 0 | `alert-circle` | Не удалось выполнить запрос | Вернитесь назад и попробуйте ещё раз. | Назад, На главную |
| 401 | 4 · 1 | `key` | Нужно войти | Чтобы открыть эту страницу, войдите в аккаунт. | **Войти**, На главную |
| 403 | 4 · 3 | `lock` | Нет доступа | У вас нет прав на эту страницу. Если доступ нужен — обратитесь к администратору. | Назад, На главную |
| 404 | 4 · 4 | `rose` | Страница не найдена | Возможно, ссылка устарела или в адресе опечатка. | Назад, На главную |
| 405 | 4 · 5 | `ban` | Действие недоступно | Это действие нельзя выполнить на этой странице. | Назад, На главную |
| 408 | 4 · 8 | `clock` | Страница долго не отвечает | Проверьте подключение и попробуйте ещё раз. | Повторить, На главную |
| 410 | 4 · 0 | `trash` | Страница удалена | Этой страницы больше нет. | Назад, На главную |
| 419 | 4 · 9 | `history` | Сессия истекла | Вы давно не заходили. Войдите снова, чтобы продолжить. | **Войти**, На главную |
| 429 | 4 · 9 | `timer` | Слишком много попыток | Подождите минуту и попробуйте снова. | Повторить, На главную |
| 500 | 5 · 0 | `alert-triangle` | Что-то пошло не так | Мы уже знаем о проблеме и исправляем её. Попробуйте чуть позже. | Повторить, На главную |
| 502 | 5 · 2 | `arrow-up-down` | Сервис временно недоступен | Попробуйте обновить страницу через пару минут. | Повторить, На главную |
| 503 | 5 · 3 | `settings` | Идут технические работы | Скоро всё заработает. Загляните чуть позже. | Повторить, На главную |
| 504 | 5 · 4 | `hourglass` | Сервис не ответил вовремя | Попробуйте обновить страницу через пару минут. | Повторить, На главную |
| `offline` | без кода | `wifi-off` | Нет подключения к интернету | Проверьте соединение и попробуйте снова. | Повторить, На главную |
| `unsupported` | без кода | `monitor` | Браузер устарел | Обновите браузер или откройте страницу в другом, чтобы продолжить. | На главную |

Кнопки одинаковы везде: первая — основная `btn btn-lg`, вторая — `btn btn-lg btn-outline tone-neutral`.

| Кнопка | Разметка |
| --- | --- |
| Повторить | `<button type="button" class="btn btn-lg" data-error-reload><i data-icon="refresh"></i>Повторить</button>` |
| Назад | `<button type="button" class="btn btn-lg" data-error-back><i data-icon="arrow-left"></i>Назад</button>` |
| Войти | `<a class="btn btn-lg" href="/signin"><i data-icon="log-in"></i>Войти</a>` |
| На главную | `<a class="btn btn-lg btn-outline tone-neutral" href="/"><i data-icon="home"></i>На главную</a>` |

### Классы {#errors-classes}

| Класс | Что делает |
| --- | --- |
| `auth auth-split` | Каркас страницы (как у входа). |
| `auth-aside error-aside` | Фон «Рельса»: бледный код на сетке, гаснущей к краям. В «Лепестке» не показывается. `aria-hidden="true"`. |
| `auth-code` | Бледный код фоном (пустой — скрыт, тогда виден значок). |
| `error-aside-icon` | Огромный бледный значок вместо кода (страницы без кода). |
| `auth-card auth-card-wide` | Карточка; в «Рельсе» полупрозрачная, цифры фона просвечивают. |
| `error-code` | Цифры в шапке карточки: `<div role="img" aria-label="Ошибка 404">` с двумя `<span aria-hidden="true">` и значком между ними. Пустые `<span>` скрываются — значок остаётся один. В «Рельсе» от `lg` скрыт. |
| `auth-title`, `auth-text` | Заголовок и фраза. |
| `error-actions` | Ряд из 1–3 кнопок по центру. |
| `error-card` (`-top`, `-code`, `-title`, `-text`, `-link`) | Карточка каталога `/errors.html`; ссылка `error-card-link` растянута на всю карточку. |
| `file-row` (`-name`, `-meta`, `-actions`) | Строка загруженного файла со статусом: `data-state="uploading\|done\|error"`. Внутри может лежать `.progress`. |

### Поведение кнопок {#errors-behavior}

«Повторить» и «Назад» — не часть `@rose-ui/js`: их поведение живёт в `apps/playground/src/pages/error.ts` (меньше двадцати строк). В своём приложении подключите то же:

```js
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('[data-error-reload]')) location.reload();
  else if (target?.closest('[data-error-back]')) {
    // Пришли с этого же сайта — возвращаемся; иначе (новая вкладка, внешняя ссылка) — на главную
    const fromHere = document.referrer && new URL(document.referrer).origin === location.origin;
    if (fromHere && history.length > 1) history.back();
    else location.href = '/';
  }
});
```

### Ошибки внутри интерфейса {#errors-inline}

Не каждая ошибка — отдельная страница: сбой загрузки данных, пустой поиск, нет прав, потеря сети, ошибки формы со сводкой, ошибка загрузки файла, отклонённый платёж, конфликт сохранения, лимит тарифа и тосты ошибок собираются из `alert`, `empty`, `skeleton`, `toast`, `modal` и `card` прямо на странице. Каталог всех страниц и живые примеры — `/errors.html` (раздел «Ошибки внутри интерфейса» — `/errors.html#inline`), сценарии — `apps/playground/src/pages/errors.ts`.

### Частые ошибки {#errors-mistakes}

- **Технические подробности на странице** (стек, SQL, внутренние адреса, таймеры, формы). На странице только код, заголовок, одна фраза и до трёх кнопок.
- **Статус `200` на странице «не найдено».** Отдавайте настоящий статус.
- **Кнопка «Назад» без запасного выхода.** Если пользователь открыл страницу по прямой ссылке, истории нет — `data-error-back` в примере ведёт на главную.
- **Забыли `aria-label` на `.error-code`.** Цифры и значок для скринридера — картинка: `role="img"` и `aria-label="Ошибка 404"` обязательны, а `<span>` с цифрами — `aria-hidden="true"`.
- **Фон «Рельса» не скрыт.** `.error-aside` декоративный: `aria-hidden="true"`.

## Тарифы {#pricing}

Страница выбора плана: вступление с переключателем периода, карточки планов, таблица сравнения и вопросы-ответы. Образец — `/pricing.html`.

- «Лепесток»: отдельные мягкие плитки, рекомендуемый план — тёмная плитка, цены с засечками.
- «Рельс»: планы склеены в одну рамку с линиями, шапка-полоса капителью, рекомендуемый — в рамке-акценте, цифры одной ширины.

### Разметка {#pricing-markup}

```html
<main class="page">
  <div class="page-header">
    <div>
      <h1 class="page-title">Тарифы</h1>
      <p class="page-subtitle">Сейчас у вас «Старт» — до 3 участников</p>
    </div>
  </div>

  <div data-pricing>
    <header class="plans-intro" aria-labelledby="pricing-intro">
      <div class="plans-intro-text">
        <span class="badge badge-dot tone-neutral"><span class="numeric">14 дней</span> бесплатно на любом тарифе</span>
        <h2 class="plans-title" id="pricing-intro">Простые тарифы без скрытых платежей</h2>
        <p class="plans-lead">Начните с малого и переходите на следующий план, когда команда вырастет.</p>
      </div>
      <div class="btn-group" role="group" aria-label="Период оплаты" data-rose-toggle data-pricing-period>
        <button type="button" class="btn btn-outline tone-neutral" data-value="month" aria-pressed="true">Ежемесячно</button>
        <button type="button" class="btn btn-outline tone-neutral" data-value="year" aria-pressed="false">Ежегодно<span class="badge badge-solid tone-success">−20%</span></button>
      </div>
    </header>

    <div class="plans mt-10 lg:mt-12">
      <!-- Текущий план -->
      <article class="card plan" aria-labelledby="plan-start">
        <div class="plan-head">
          <span class="icon-tile tone-neutral"><i data-icon="flag"></i></span>
          <h3 class="plan-name" id="plan-start">Старт</h3>
          <span class="plan-flag">Ваш тариф</span>
        </div>
        <p class="plan-desc">Для небольших команд и первых проектов.</p>
        <p class="plan-price">
          <span class="plan-amount" data-month="990" data-year="792">990</span>
          <span class="plan-currency">₽</span>
          <span class="plan-period">/мес</span>
        </p>
        <p class="plan-note" data-month="Оплата ежемесячно" data-year="9&#8239;504&nbsp;₽ за год · экономия 2&#8239;376&nbsp;₽">Оплата ежемесячно</p>
        <button class="btn btn-outline btn-lg btn-block tone-neutral" disabled>Текущий тариф</button>
        <ul class="plan-features" aria-label="Возможности тарифа «Старт»">
          <li><i data-icon="check"></i><span>До <span class="numeric font-medium">3</span> участников</span></li>
          <li data-off><i data-icon="x"></i><span>Экспорт отчётов</span></li>
        </ul>
      </article>

      <!-- Рекомендуемый план: plan-featured card-feature и метка в шапке -->
      <article class="card plan plan-featured card-feature" aria-labelledby="plan-team">
        <div class="plan-head">
          <span class="icon-tile tone-neutral"><i data-icon="users"></i></span>
          <h3 class="plan-name" id="plan-team">Команда</h3>
          <span class="plan-flag"><i data-icon="sparkles"></i>Популярный</span>
        </div>
        <!-- … те же части, что у «Старта» … -->
        <button class="btn btn-lg btn-block">Перейти на «Команда»</button>
      </article>
    </div>
  </div>

  <!-- Сравнение -->
  <section class="mt-12 lg:mt-16" aria-labelledby="compare-title">
    <h2 class="section-title text-2xl" id="compare-title">Сравнение тарифов</h2>
    <div class="card">
      <div class="table-wrap">
        <table class="table compare min-w-[40rem]">
          <caption class="sr-only">Сравнение возможностей тарифов</caption>
          <colgroup><col class="w-2/5" /><col /><col data-featured /><col /></colgroup>
          <thead>
            <tr><th scope="col">Возможности</th><th scope="col">Старт</th><th scope="col" data-featured>Команда</th><th scope="col">Бизнес</th></tr>
          </thead>
          <tbody>
            <tr><th scope="colgroup" colspan="4" class="compare-group">Участники и проекты</th></tr>
            <tr><td>Участников</td><td class="numeric">до 3</td><td class="numeric">до 25</td><td>Без лимита</td></tr>
            <tr>
              <td>Экспорт в PDF и XLSX</td>
              <td><i data-icon="minus" aria-label="Недоступно"></i></td>
              <td><i data-icon="check" aria-label="Включено"></i></td>
              <td><i data-icon="check" aria-label="Включено"></i></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- Вопросы и ответы: аккордеон (общий name — открыт один) -->
  <section class="mx-auto mt-12 max-w-3xl lg:mt-16" aria-labelledby="faq-title">
    <h2 class="section-title text-2xl" id="faq-title">Частые вопросы</h2>
    <div class="accordion">
      <details class="accordion-item" name="faq" open>
        <summary class="accordion-trigger">Можно ли сменить тариф в процессе подписки?<i data-icon="chevron-down" class="accordion-caret"></i></summary>
        <div class="accordion-content">Да, в любой момент.</div>
      </details>
    </div>
  </section>
</main>
```

Один план отдельно:

```html preview
<article class="card plan" aria-labelledby="pages-plan-team">
  <div class="plan-head">
    <span class="icon-tile tone-neutral"><i data-icon="users"></i></span>
    <h3 class="plan-name" id="pages-plan-team">Команда</h3>
    <span class="plan-flag"><i data-icon="sparkles"></i>Популярный</span>
  </div>
  <p class="plan-desc">Для растущих отделов: больше мест и интеграции.</p>
  <p class="plan-price">
    <span class="plan-amount">2&#8239;490</span>
    <span class="plan-currency">₽</span>
    <span class="plan-period">/мес</span>
  </p>
  <p class="plan-note">Оплата ежемесячно</p>
  <button class="btn btn-lg btn-block">Перейти на «Команда»</button>
  <ul class="plan-features" aria-label="Возможности тарифа «Команда»">
    <li><i data-icon="check"></i><span>До <span class="numeric font-medium">25</span> участников</span></li>
    <li><i data-icon="check"></i><span>Интеграции и API</span></li>
    <li data-off><i data-icon="x"></i><span>SSO и журнал аудита</span></li>
  </ul>
</article>
```

### Классы и поведение {#pricing-classes}

| Класс / атрибут | Что делает |
| --- | --- |
| `plans-intro` (`plans-intro-text`, `plans-title`, `plans-lead`) | Вступление по центру: плашка, крупный заголовок, пояснение. |
| `plans` | Сетка планов: одна колонка до `lg` (не шире 28rem), три колонки от `lg`. |
| `card plan` | Карточка плана. `plan-featured card-feature` — рекомендуемый (тёмная плитка в «Лепестке», рамка-акцент в «Рельсе»). |
| `plan-head`, `plan-name`, `plan-flag` | Шапка: значок, название, метка («Популярный», «Ваш тариф»). |
| `plan-desc` | Одна фраза о плане. |
| `plan-price` > `plan-amount`, `plan-currency`, `plan-period` | Цена. |
| `plan-note` | Пояснение под ценой («Оплата ежемесячно», «9 504 ₽ за год»). |
| `plan-features` > `li` | Список возможностей: иконка `check` + текст. `li[data-off]` — недоступная (иконка `x`, приглушённый текст). |
| `table compare` + `<colgroup>` | Таблица сравнения. `col[data-featured]` и `th[data-featured]` выделяют столбец рекомендуемого плана; в ячейках иконки `check` и `minus` с `aria-label`. |
| `compare-group` | Строка-раздел: `<th scope="colgroup" colspan="N" class="compare-group">`. |
| `accordion`, `accordion-item`, `accordion-trigger`, `accordion-content` | Вопросы и ответы; `<details name="faq">` с общим `name` держит открытым один. |
| `data-rose-toggle` + `data-value` | Переключатель периода: модуль шлёт `rose:toggle:change` (`detail.value`). |
| `data-month`, `data-year` | Значения цены и пояснения для каждого периода. |

Подмена цен при переключении периода — код страницы, а не библиотеки:

```js
document.addEventListener('rose:toggle:change', (event) => {
  if (!event.target.matches('[data-pricing-period]')) return;
  const mode = event.detail.value; // 'month' | 'year'
  document.querySelectorAll('[data-pricing] [data-month][data-year]').forEach((el) => {
    el.textContent = el.dataset[mode];
  });
});
```

### Частые ошибки {#pricing-mistakes}

- **Цены как обычные пробелы.** В `data-month` / `data-year` пишите `&#8239;` (узкий пробел) в разрядах и `&nbsp;` перед «₽», иначе число разорвётся при переносе.
- **Рекомендуемый план без `card-feature`.** Класс `plan-featured` один оформляет рамку в «Рельсе», а тёмную плитку «Лепестка» даёт `card-feature`.
- **Иконки в сравнении без `aria-label`.** `check` и `minus` для скринридера — картинки: подпишите «Включено» и «Недоступно».
- **Столбец сравнения выделен только в `<col>`.** Добавьте `data-featured` и на `<th>` — так выделяется и шапка.

## Счёт и печатный документ {#invoice}

Печатная форма счёта, акта или накладной — «лист» `.doc` рядом с боковой колонкой оплаты и истории. Образец — `/invoice.html`.

- «Лепесток»: лист бумаги с мягкой тенью, крупный номер на засечках, итог на засечках.
- «Рельс»: строгий бланк — залитая шапка, сетка ячеек с линиями, подписи капителью, итог — графитовая плашка.
- Печать: каркас (`.sidebar`, `.topbar`, `.subnav`, подвал, тосты, `.page-actions`) скрыт, бумага всегда светлая — тёмную тему на время печати `@rose-ui/js` подменяет сам (`beforeprint` … `afterprint`) — и плотнее, чтобы счёт умещался на A4.

### Разметка {#invoice-markup}

```html
<main class="page">
  <div class="page-header print:hidden">
    <div>
      <h1 class="page-title">Счёт № INV-2026-0142</h1>
      <p class="page-subtitle">Выставлен 10 декабря 2026 · ООО «Вектор»</p>
    </div>
    <div class="page-actions print:hidden">
      <button class="btn btn-outline tone-neutral"><i data-icon="download"></i>Скачать PDF</button>
      <button class="btn btn-outline tone-neutral" onclick="window.print()"><i data-icon="printer"></i>Печать</button>
      <button class="btn"><i data-icon="send"></i>Отправить</button>
    </div>
  </div>

  <div class="grid gap-4 md:gap-6 lg:grid-cols-3">
    <article class="doc lg:col-span-2 print:col-span-3" aria-labelledby="inv-title">
      <header class="doc-head">
        <div class="doc-brand">
          <span class="sidebar-logo size-11 rounded-xl"><i data-icon="rose" class="size-6"></i></span>
          <div>
            <p class="font-semibold">ООО «Роза Ветров»</p>
            <p class="text-xs text-fg-muted">Разработка интерфейсов</p>
          </div>
        </div>
        <div class="doc-id">
          <p class="doc-kind">Счёт на оплату</p>
          <h2 class="doc-title" id="inv-title">№ INV-2026-0142</h2>
          <span class="badge badge-dot tone-warning">Оплачен частично</span>
        </div>
      </header>

      <div class="doc-parties">
        <section class="doc-party" aria-labelledby="inv-seller">
          <h3 class="doc-label" id="inv-seller">Поставщик</h3>
          <p class="doc-party-name">ООО «Роза Ветров»</p>
          <p class="doc-line">ИНН 7701234567 · КПП 770101001</p>
          <p class="doc-line">billing@rosevetrov.ru</p>
        </section>
        <section class="doc-party" aria-labelledby="inv-buyer">
          <h3 class="doc-label" id="inv-buyer">Покупатель</h3>
          <p class="doc-party-name">ООО «Вектор»</p>
          <p class="doc-line">ИНН 7812345678 · КПП 781201001</p>
        </section>
      </div>

      <dl class="doc-meta">
        <div><dt class="doc-label">Выставлен</dt><dd>10 декабря 2026</dd></div>
        <div><dt class="doc-label">Срок оплаты</dt><dd>24 декабря 2026</dd></div>
        <div><dt class="doc-label">Основание</dt><dd>Договор № 17/2026 от 1 марта 2026</dd></div>
      </dl>

      <div class="doc-table">
        <table class="table">
          <caption class="sr-only">Позиции счёта</caption>
          <thead>
            <tr>
              <th scope="col">Наименование</th>
              <th scope="col" class="text-right">Кол-во</th>
              <th scope="col" class="hidden text-right sm:table-cell">Цена</th>
              <th scope="col" class="text-right">Сумма</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><p class="cell-title">Подписка Rose Admin «Бизнес»</p><p class="cell-sub">Годовая лицензия, 12 месяцев</p></td>
              <td class="cell-num whitespace-nowrap">1 шт.</td>
              <td class="cell-num hidden whitespace-nowrap sm:table-cell">57&#8239;504,00&nbsp;₽</td>
              <td class="cell-num whitespace-nowrap font-medium">57&#8239;504,00&nbsp;₽</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="doc-summary">
        <p class="doc-words">
          <span class="doc-label">Сумма прописью</span>
          <span>Двести двадцать девять тысяч восемьсот четыре рубля 80 копеек, в том числе НДС 20%</span>
        </p>
        <dl class="doc-totals">
          <div><dt>Подытог</dt><dd>191&#8239;504,00&nbsp;₽</dd></div>
          <div><dt>НДС 20%</dt><dd>38&#8239;300,80&nbsp;₽</dd></div>
          <div class="doc-total"><dt>Итого к оплате</dt><dd>229&#8239;804,80&nbsp;₽</dd></div>
        </dl>
      </div>

      <section class="doc-note" aria-labelledby="inv-bank">
        <h3 class="doc-label" id="inv-bank">Реквизиты для оплаты</h3>
        <p class="font-medium text-fg">Р/с 40702810400000012345 в АО «Роза-Банк», БИК 044525999.</p>
      </section>

      <div class="doc-sign">
        <div class="doc-sign-item"><span class="doc-sign-line"></span><span>Руководитель · И. С. Ветров</span></div>
        <div class="doc-sign-item"><span class="doc-sign-line"></span><span>Главный бухгалтер · М. А. Лисова</span></div>
      </div>

      <footer class="doc-foot">
        <span>Спасибо, что работаете с нами!</span>
        <span>Вопросы по счёту: billing@rosevetrov.ru</span>
      </footer>
    </article>

    <!-- Боковая колонка: на печать не выводится -->
    <div class="grid content-start gap-4 md:gap-6 print:hidden">
      <section class="card" aria-labelledby="pay-title">
        <div class="card-header"><h2 class="card-title" id="pay-title">Оплата</h2><span class="badge tone-warning">Частично</span></div>
        <div class="card-body">
          <div class="progress tone-warning" role="progressbar" aria-label="Оплачено от суммы счёта" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" style="--value: 40%"><div class="progress-bar"></div></div>
        </div>
      </section>
      <section class="card" aria-labelledby="hist-title">
        <div class="card-header"><h2 class="card-title" id="hist-title">История</h2></div>
        <div class="card-body">
          <ol class="timeline">
            <li class="timeline-item tone-neutral">
              <span class="timeline-dot"><i data-icon="file-text"></i></span>
              <div class="timeline-body"><p class="timeline-title">Счёт создан</p><p class="timeline-meta">10 дек 2026, 11:24 · Иван Петров</p></div>
            </li>
          </ol>
        </div>
      </section>
    </div>
  </div>
</main>
```

### Классы {#invoice-classes}

| Класс | Что делает |
| --- | --- |
| `doc` | Лист документа (колонка; боковые отступы `--doc-pad` у всех прямых детей). |
| `doc-head` > `doc-brand` + `doc-id` | Шапка: бренд слева, тип и номер справа. |
| `doc-kind`, `doc-title` | Тип документа («Счёт на оплату») и номер. |
| `doc-label` | Подпись-«капитель» над полем: «Поставщик», «Сумма прописью». |
| `doc-parties` > `doc-party` | Стороны в две колонки: `doc-party-name` (название), `doc-line` (реквизиты). |
| `doc-meta` (`<dl>` > `<div>` > `dt.doc-label` + `dd`) | Даты и условия сеткой. |
| `doc-table` | Обёртка таблицы позиций: внутри `table.table` с `cell-title`, `cell-sub`, `cell-num`. |
| `doc-summary` > `doc-words` + `doc-totals` | Итоги: сумма прописью и столбец сумм; `doc-total` — строка «Итого». |
| `doc-note` | Блок реквизитов и условий. |
| `doc-sign` > `doc-sign-item` > `doc-sign-line` | Подписи. |
| `doc-foot` | Подвал листа. |
| `print:hidden`, `print:col-span-3` | Утилиты Tailwind: скрыть кнопки и боковую колонку при печати, растянуть лист на всю ширину. |

Боковая колонка использует обычные компоненты: `progress` с `--value` (оплачено), `timeline` > `timeline-item` + `tone-*` > `timeline-dot`, `timeline-body`, `timeline-title`, `timeline-meta` (история), `icon-tile`. «Все события» в истории разворачивает код страницы `apps/playground/src/pages/invoice.ts`: старые записи лежат в разметке с `hidden data-history-more`, а кнопка с `data-history-toggle="Свернуть"` и `aria-controls` на список их показывает.

### Частые ошибки {#invoice-mistakes}

- **Кнопки и боковая колонка попадают на бумагу.** Каркас и `.page-actions` скрываются при печати сами; остальное прячьте `print:hidden`.
- **Суммы обычным пробелом.** Используйте `&#8239;` в разрядах и `&nbsp;` перед «₽», в ячейках — `cell-num whitespace-nowrap`.
- **Скрыли колонку «Цена» на телефоне и забыли на печати.** `hidden sm:table-cell` на печати тоже скроет столбец, если окно узкое; для печати проверяйте предпросмотр.
- **Цвета заданы вручную.** Лист использует токены темы и сам становится светлым при печати; свои цвета этого не получат.

## Настройки {#settings}

Страница с разделами: слева панель разделов, справа карточки с полями, строками-переключателями и «опасной зоной». Образец — `/settings.html`.

- «Лепесток»: поля сеткой с подписью над полем, строки настроек без линий — мягкая заливка при наведении.
- «Рельс»: «подпись слева» (колонка 9–13rem) и линии между полями; строки собраны в одну таблицу с рамкой, подписи групп — капителью.
- Меньше `lg` панель разделов превращается в полосу таблеток.

### Разметка {#settings-markup}

Разделы — вкладки (`data-rose-tabs`) с вертикальным списком в `.subnav`; панели лежат в `main.page`. Якорь адреса `#panel-profile` или `#tab-profile` открывает нужный раздел.

```html
<div class="app-body" data-rose-tabs>
  <aside class="subnav" aria-label="Разделы настроек">
    <p class="subnav-title">Настройки</p>
    <div class="nav" role="tablist" aria-orientation="vertical" aria-label="Разделы настроек">
      <p class="nav-heading first:mt-0" role="presentation">Личное</p>
      <button type="button" class="nav-link" role="tab" id="tab-profile" aria-controls="panel-profile" aria-selected="true"><i data-icon="user"></i><span class="nav-text">Профиль</span></button>
      <button type="button" class="nav-link" role="tab" id="tab-notifications" aria-controls="panel-notifications" aria-selected="false"><i data-icon="bell"></i><span class="nav-text">Уведомления</span></button>
      <p class="nav-heading" role="presentation">Осторожно</p>
      <button type="button" class="nav-link" role="tab" id="tab-danger" aria-controls="panel-danger" aria-selected="false"><i data-icon="alert-triangle"></i><span class="nav-text">Опасная зона</span></button>
    </div>
  </aside>

  <main class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Настройки</h1>
        <p class="page-subtitle">Профиль, уведомления, команда и оплата вашей организации</p>
      </div>
    </div>

    <!-- Профиль: форма -->
    <div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" class="grid content-start gap-6">
      <form class="card" method="post" action="/settings/profile">
        <div class="card-header">
          <div>
            <h2 class="card-title">Профиль</h2>
            <p class="card-description">Эти данные видят другие участники организации</p>
          </div>
        </div>
        <div class="card-body">
          <div class="form-fields">
            <div class="field">
              <label class="label" for="pr-first">Имя</label>
              <input class="input" id="pr-first" name="first" value="Иван" autocomplete="given-name" required />
            </div>
            <div class="field">
              <label class="label" for="pr-last">Фамилия</label>
              <input class="input" id="pr-last" name="last" value="Петров" autocomplete="family-name" />
            </div>
            <div class="field field-wide">
              <label class="label" for="pr-bio">О себе</label>
              <textarea class="textarea" id="pr-bio" name="bio" maxlength="280"></textarea>
              <p class="hint">Не более 280 символов</p>
            </div>
          </div>
        </div>
        <div class="card-footer justify-end">
          <button type="reset" class="btn btn-ghost tone-neutral">Отмена</button>
          <button class="btn">Сохранить</button>
        </div>
      </form>
    </div>

    <!-- Уведомления: строки-переключатели -->
    <div role="tabpanel" id="panel-notifications" aria-labelledby="tab-notifications" class="grid content-start gap-6" hidden>
      <form class="card" method="post" action="/settings/notifications">
        <div class="card-header"><h2 class="card-title">Уведомления</h2></div>
        <div class="card-body grid gap-7">
          <section aria-labelledby="nt-activity">
            <h3 class="setting-group" id="nt-activity">Активность</h3>
            <div class="setting-list">
              <label class="setting-row">
                <span class="setting-text">
                  <span class="setting-title">Комментарии и упоминания</span>
                  <span class="setting-hint">Когда вас упоминают или отвечают на ваш комментарий</span>
                </span>
                <input type="checkbox" role="switch" class="switch" name="mentions" checked />
              </label>
              <div class="setting-row">
                <span class="setting-text">
                  <span class="setting-title">Пароль</span>
                  <span class="setting-hint">Менялся 92 дня назад</span>
                </span>
                <button type="button" class="btn btn-outline btn-sm tone-neutral">Изменить</button>
              </div>
            </div>
          </section>
        </div>
        <div class="card-footer justify-end"><button class="btn">Сохранить</button></div>
      </form>
    </div>

    <!-- Опасная зона -->
    <div role="tabpanel" id="panel-danger" aria-labelledby="tab-danger" class="grid content-start gap-6" hidden>
      <section class="card card-danger" aria-labelledby="danger-title">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="danger-title">Опасная зона</h2>
            <p class="card-description">Эти действия нельзя отменить — проверьте дважды</p>
          </div>
        </div>
        <div class="card-body">
          <div class="setting-list">
            <div class="setting-row">
              <div class="setting-text">
                <p class="setting-title">Удалить аккаунт</p>
                <p class="setting-hint">Профиль, сообщения и личные настройки будут удалены без возможности восстановления</p>
              </div>
              <button type="button" class="btn tone-danger" data-rose-modal-open="delete-account"><i data-icon="trash"></i>Удалить аккаунт</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</div>
```

Строки-переключатели отдельно:

```html preview
<div class="card">
  <div class="card-body">
    <section aria-labelledby="pages-nt-activity">
      <h3 class="setting-group" id="pages-nt-activity">Активность</h3>
      <div class="setting-list">
        <label class="setting-row">
          <span class="setting-text">
            <span class="setting-title">Комментарии и упоминания</span>
            <span class="setting-hint">Когда вас упоминают или отвечают на ваш комментарий</span>
          </span>
          <input type="checkbox" role="switch" class="switch" checked />
        </label>
        <label class="setting-row">
          <span class="setting-text">
            <span class="setting-title">Готовность выгрузок</span>
            <span class="setting-hint">Отчёты и экспорт данных собраны и доступны</span>
          </span>
          <input type="checkbox" role="switch" class="switch" />
        </label>
        <div class="setting-row">
          <div class="setting-text">
            <p class="setting-title">Пароль</p>
            <p class="setting-hint">Менялся 92 дня назад</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm tone-neutral">Изменить</button>
        </div>
      </div>
    </section>
  </div>
</div>
```

### Классы {#settings-classes}

| Класс | Что делает |
| --- | --- |
| `app-body[data-rose-tabs]` | Контейнер раздела: панель разделов и страница. Вкладки управляют панелями `role="tabpanel"`. |
| `subnav`, `subnav-title`, `nav`, `nav-heading`, `nav-link`, `nav-text`, `nav-meta` | Панель разделов (см. [Навигация](/docs/navigation.html)). Здесь `nav-link` — `<button role="tab">`. |
| `form-fields` | Сетка полей (`auto-fit`, от 18rem); `field-wide` на всю ширину. В «Рельсе» — «подпись слева». |
| `setting-list` > `setting-row` | Список строк настроек. `setting-row` — `<div>` или `<label>`; `<label>` кликабелен целиком; отключённый элемент гасит строку. |
| `setting-text`, `setting-title`, `setting-hint` | Подпись и пояснение слева; справа — переключатель или кнопка. |
| `setting-group` | Подпись группы строк (`<h3>`). |
| `choice-cards` > `choice-card` | Карточки выбора (стиль, тема): кнопка, выбранная — `aria-pressed="true"`. Внутри `choice-card-preview`, `choice-card-body`, `choice-card-title`, `choice-card-text`, `choice-card-state` («Выбран»), `choice-card-mark`. Стиль выбирает `data-rose-style-set="petal\|rail"`, тему — `data-rose-theme-set="light\|dark\|system"` (см. [Темы и стили](/docs/theming.html)). |
| `card card-danger` | Карточка опасных действий: граница и заголовок в тоне danger. |
| `card-footer justify-end` | Подвал карточки с кнопками «Отмена» и «Сохранить». |
| `desc-list` | Список «ключ — значение» (данные аккаунта). |

Для длинных форм с нумерованными разделами и липкой панелью действий вместо отдельных карточек используйте `form-section` и `form-actions` (см. [Формы](/docs/forms.html)).

### Частые ошибки {#settings-mistakes}

- **Переключатель без `role="switch"`.** Нужен `<input type="checkbox" role="switch" class="switch">`; подпись — внутри `<label class="setting-row">` или через `for`.
- **Вкладки без `aria-controls` и `id` панелей.** Модуль `tabs` связывает вкладку и панель по ним; без них якорь `#panel-…` тоже не сработает.
- **Не-активные панели без `hidden`.** При загрузке мелькнут все разделы сразу.
- **Опасные действия без подтверждения.** Удаление и сброс открывайте через `<dialog class="modal modal-sm" data-rose-static>` с кнопкой `tone-danger` (см. [Окна и меню](/docs/overlays.html)).
- **Кнопка «Сохранить» с `type="button"` и тостом.** Так сделана демонстрация; в приложении — настоящая отправка формы (`<form method="post">` и `type="submit"`).

## Каталог товаров {#products}

Сетка карточек товара с категориями слева, поиском, фильтрами, сортировкой и переключателем «Плитка / Список». Образец — `/products.html`.

- «Лепесток»: мягкая карточка без рамки, плашка с иконкой в светлом круге, курсивная рубрика, цена на засечках.
- «Рельс»: карточка с рамкой, плашка на «миллиметровке», артикул капителью, показатели в трёх ячейках, действия — нижняя полоса.

### Разметка {#products-markup}

Данные карточки — в `data-*` на ней: по ним работают фильтры, сортировка и счётчики модуля `table` (см. [Таблицы и списки](/docs/tables.html)).

```html
<div class="app-body" data-rose-table=".product-card" data-rose-table-page-size="12">
  <aside class="subnav" aria-label="Категории">
    <p class="subnav-title">Категории</p>
    <ul class="nav" data-rose-filter-label="Категория">
      <li><a class="nav-link" href="/products" aria-current="page" data-rose-filter="category:all"><i data-icon="layout-grid"></i><span class="nav-text">Все товары</span><span class="nav-meta" data-rose-table-count="all">48</span></a></li>
      <li><a class="nav-link" href="#" data-rose-filter="category:audio"><span class="nav-swatch tone-info"></span><span class="nav-text">Аудио</span><span class="nav-meta" data-rose-table-count="category:audio">9</span></a></li>
    </ul>
  </aside>

  <main class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Товары</h1>
        <p class="page-subtitle">48 позиций</p>
      </div>
      <div class="page-actions">
        <button class="btn" data-rose-modal-open="product-form"><i data-icon="plus"></i>Добавить товар</button>
      </div>
    </div>

    <div class="toolbar mb-4 md:mb-6">
      <div class="toolbar-group w-full sm:w-auto">
        <div class="input-group toolbar-search">
          <i data-icon="search"></i>
          <input class="input input-sm" type="search" placeholder="Название или артикул" aria-label="Поиск товаров" data-rose-table-search />
        </div>
      </div>
      <div class="toolbar-group">
        <div class="btn-group" role="group" aria-label="Вид каталога" data-rose-toggle>
          <button class="btn btn-outline btn-sm tone-neutral" aria-pressed="true" data-value="grid" aria-label="Плитка"><i data-icon="layout-grid"></i></button>
          <button class="btn btn-outline btn-sm tone-neutral" aria-pressed="false" data-value="list" aria-label="Список"><i data-icon="list"></i></button>
        </div>
      </div>
    </div>

    <h2 class="sr-only">Каталог товаров</h2>
    <div class="product-grid" id="product-grid" data-view="grid">
      <article class="card product-card tone-info" data-category="audio" data-sort-price="12990" data-sort-stock="34">
        <div class="product-media"><i data-icon="headphones"></i></div>
        <div class="product-body">
          <div class="product-info">
            <p class="product-category">Аудио</p>
            <h3 class="product-title"><a href="/products/au-2041">Наушники Aura Pro</a></h3>
            <p class="product-sku">AU-2041</p>
          </div>
          <p class="product-price-row">
            <span class="product-price">12 990&nbsp;₽</span><s class="product-price-old">15 490&nbsp;₽</s>
          </p>
          <div class="product-meta">
            <span class="product-rating"><i data-icon="star"></i><b>4,8</b><small>рейтинг</small></span>
            <span><b>126</b><small>продаж</small></span>
            <span class="product-stock"><b>34</b><small>в наличии</small></span>
          </div>
        </div>
        <div class="product-actions">
          <button class="btn btn-outline btn-sm tone-neutral"><i data-icon="pencil"></i>Изменить</button>
        </div>
      </article>

      <!-- Остаток заканчивается: data-stock="low" + метка в product-flags -->
      <article class="card product-card tone-neutral" data-stock="low" data-category="electronics" data-sort-price="74900" data-sort-stock="6">
        <div class="product-media"><i data-icon="laptop"></i></div>
        <div class="product-body">
          <div class="product-info">
            <div class="product-flags"><span class="badge badge-dot tone-warning">Мало</span></div>
            <p class="product-category">Электроника</p>
            <h3 class="product-title"><a href="/products/nb-3320">Ноутбук Vertex 14</a></h3>
            <p class="product-sku">NB-3320</p>
          </div>
          <p class="product-price-row"><span class="product-price">74 900&nbsp;₽</span></p>
          <div class="product-meta">
            <span class="product-rating"><i data-icon="star"></i><b>4,9</b><small>рейтинг</small></span>
            <span><b>58</b><small>продаж</small></span>
            <span class="product-stock"><b>6</b><small>в наличии</small></span>
          </div>
        </div>
      </article>
    </div>
  </main>
</div>
```

Карточка отдельно:

```html preview
<div class="product-grid">
  <article class="card product-card tone-info" data-stock="low">
    <div class="product-media"><i data-icon="headphones"></i></div>
    <div class="product-body">
      <div class="product-info">
        <div class="product-flags"><span class="badge badge-dot tone-warning">Мало</span></div>
        <p class="product-category">Аудио</p>
        <h3 class="product-title"><a href="#">Наушники Aura Pro</a></h3>
        <p class="product-sku">AU-2041</p>
      </div>
      <p class="product-price-row">
        <span class="product-price">12 990&nbsp;₽</span><s class="product-price-old">15 490&nbsp;₽</s>
      </p>
      <div class="product-meta">
        <span class="product-rating"><i data-icon="star"></i><b>4,8</b><small>рейтинг</small></span>
        <span><b>126</b><small>продаж</small></span>
        <span class="product-stock"><b>6</b><small>в наличии</small></span>
      </div>
    </div>
    <div class="product-actions">
      <button class="btn btn-outline btn-sm tone-neutral"><i data-icon="pencil"></i>Изменить</button>
    </div>
  </article>
</div>
```

### Классы {#products-classes}

| Класс / атрибут | Что делает |
| --- | --- |
| `product-grid` | Сетка карточек (контейнер `@container`, колонки шириной от 15rem; в «Лепестке» 16rem, в «Рельсе» 13,5rem — переменная `--product-min`). `data-view="grid"` (по умолчанию) или `"list"` — одна строка на товар. |
| `card product-card` + `tone-*` | Карточка товара. Тон красит плашку `product-media` (по умолчанию графитовая). |
| `data-stock="low\|out"` | На карточке: остаток заканчивается (цифра остатка — предупреждающим цветом) или закончился (цифра красная, плашка и заголовок приглушены). |
| `product-media` | Плашка с крупной иконкой; вместо иконки можно `<img>`. |
| `product-flags` | Метки поверх плашки («Мало», «Нет в наличии»); в построчном виде идут под названием. |
| `product-body`, `product-info` | Тело карточки и блок названия. |
| `product-category`, `product-title`, `product-sku` | Рубрика, название (внутри ссылка), артикул. |
| `product-price-row` > `product-price`, `product-price-old` | Цена и старая цена (`<s>`). |
| `product-meta` > `product-rating`, `product-stock` | Показатели: рейтинг, продажи, остаток; число — `<b>`, подпись — `<small>`. |
| `product-actions` | Нижняя полоса: кнопка и меню действий. |
| `toolbar`, `toolbar-group`, `toolbar-search` | Панель инструментов над сеткой. |
| `data-rose-table=".product-card"` | Корень модуля `table` для сетки карточек (в значении — селектор строки); `data-rose-table-page-size` — размер страницы. |

Вид «Плитка / Список» — код страницы: группа `data-rose-toggle` только ставит `aria-pressed` и шлёт `rose:toggle:change`, а `data-view` на сетке выставляет приложение:

```js
document.addEventListener('rose:toggle:change', (event) => {
  const grid = document.getElementById('product-grid');
  if (grid) grid.dataset.view = event.detail.value; // 'grid' | 'list'
});
```

Действия «Изменить», «Дублировать», «В архив», «Удалить» — тоже код страницы (`apps/playground/src/pages/products.ts`, общая часть — `row-actions.ts`): в настоящем приложении данные меняет сервер.

### Частые ошибки {#products-mistakes}

- **Данные карточки не вынесены в `data-*`.** Фильтры, сортировка и счётчики читают `data-category`, `data-stock`, `data-sort-price` …; без них модуль `table` их не увидит.
- **Нет `data-stock` при малом остатке.** Метка «Мало» без атрибута не окрасит цифру остатка.
- **Переключатель вида не меняет `data-view`.** Модуль для этого ничего не делает — подпишитесь на `rose:toggle:change` (код выше).
- **`<img>` вместо иконки без размера.** `product-media` держит пропорцию 4:3; изображение кладётся внутрь и растягивается само (`object-fit: cover`).

## Акции и промокоды {#promo}

Карточка акции с размером скидки, периодом, шкалой использования и промокодом с копированием. Образец — `/discounts.html`.

### Разметка {#promo-markup}

```html preview
<div class="grid gap-4 sm:grid-cols-2">
  <article class="card promo-card tone-info">
    <div class="promo-top">
      <span class="badge badge-dot tone-success">Активна</span>
      <span class="promo-period"><i data-icon="calendar"></i>1–31 декабря</span>
    </div>
    <p class="promo-value">−20<span class="promo-unit">%</span></p>
    <h3 class="promo-title">Зимняя распродажа</h3>
    <p class="promo-text">На всю одежду и аксессуары, без минимальной суммы заказа.</p>
    <div class="promo-usage">
      <p class="promo-usage-label"><span>Использовано</span><span><b>1 842</b> из 3 000</span></p>
      <div class="progress progress-sm tone-neutral" role="progressbar" aria-label="Использовано 61%" aria-valuenow="61" aria-valuemin="0" aria-valuemax="100" style="--value: 61%"><div class="progress-bar"></div></div>
    </div>
    <div class="mt-3">
      <span class="promo-code"><code>WINTER20</code><button type="button" class="promo-code-copy" data-copy="WINTER20" aria-label="Скопировать код WINTER20"><i data-icon="copy"></i></button></span>
    </div>
  </article>
</div>
```

| Класс / атрибут | Что делает |
| --- | --- |
| `card promo-card` + `tone-*` | Карточка акции. `card-feature` делает её тёмной плиткой в «Лепестке». |
| `promo-top` | Верхняя строка: статус (`badge`) и период. |
| `promo-period` | Срок действия с иконкой. |
| `promo-value` > `promo-unit` | Размер скидки: «−20%», «500 ₽». В «Рельсе» — моноширинное «табло». |
| `promo-title`, `promo-text` | Название и условия в одну-две строки. |
| `promo-usage` > `promo-usage-label` + `.progress` | Шкала использования. |
| `promo-code` > `code` + `promo-code-copy` | Промокод с кнопкой копирования; в «Рельсе» — «купон» с пунктирной рамкой. |
| `data-copy="КОД"` | Текст для копирования — хранит кнопка. Копирование в буфер и уведомление — на стороне страницы (в плейграунде — `discounts.ts` и `data-rose-toast` на кнопке). |

Копирование — код страницы:

```js
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-copy]');
  if (button) navigator.clipboard.writeText(button.dataset.copy).catch(() => {});
});
```

### Частые ошибки {#promo-mistakes}

- **Кнопка копирования без `aria-label`.** Это иконка; подпишите «Скопировать код WINTER20».
- **Ожидание, что `data-copy` копирует само.** Атрибут только хранит текст; копирование пишет страница.
- **Статус только цветом.** Рядом с точкой `badge-dot` должен быть текст («Активна», «Завершена»).
