---
title: Подключение к фреймворкам
nav: Фреймворки
description: Пошаговое подключение Rose UI к десяти популярным стекам — React, Next.js, Vue, Nuxt, Angular, SvelteKit, Astro, Laravel, Symfony и Django: команды, все файлы целиком и проверка. Каждый рецепт проверен в браузере на версиях декабря 2026.
group: Начало
order: 11
---

Здесь — готовые рецепты подключения Rose UI для десяти популярных стеков. Каждый рецепт проверен на свежем проекте в режиме
разработки и в собранном виде. Проверялось одно и то же:
- скрипт темы в `<head>` до стилей;
- стили и утилиты Tailwind из шаблонов;
- иконки;
- модальное окно;
- переключатель темы, который переживает перезагрузку;
- отсутствие ошибок в консоли.

Что делает каждый шаг и почему, объясняет [Установка и подключение](/docs/install.html). Компоненты на React, Vue и Svelte и обновление
виджетов после рендера — на странице [Фреймворки подробно](/docs/frameworks.html).

> **Агенту.** Порядок: определи стек по таблице [Как узнать стек](#detect) → выполни [команды](#commands) своего стека
> (в существующем проекте пропусти создание проекта) → создай или замени файлы из раздела стека **целиком**, как они написаны →
> пройди [проверку](#verify). Не смешивай рецепты разных стеков, не добавляй `data-theme` в `<html>`, не вызывай `initRose()` больше одного раза.

## Пакеты до публикации в npm {#packages-now}

> **Важно.** Пакеты `@rose-ui/*` версии 0.1.0 ещё не опубликованы в npm. Во всех командах ниже указана будущая форма:
> `npm install @rose-ui/css @rose-ui/js @rose-ui/icons`. Пока вместо неё ставьте пакеты из архивов (tarball), собранных в клоне репозитория.

```bash
# один раз: клон репозитория и сборка пакетов
git clone https://github.com/Ivan08/rose-ui.git rose-ui && cd rose-ui
npm install
npm run build -w @rose-ui/icons && npm run build -w @rose-ui/js && npm run build -w @rose-ui/css
npm pack -w @rose-ui/css -w @rose-ui/js -w @rose-ui/icons --pack-destination ../vendor

# в своём проекте (рядом с папкой rose-ui) вместо «npm install @rose-ui/css @rose-ui/js @rose-ui/icons»
npm install ../vendor/rose-ui-css-0.1.0.tgz ../vendor/rose-ui-js-0.1.0.tgz ../vendor/rose-ui-icons-0.1.0.tgz
```

Пути к архивам поправьте под своё расположение. Остальные шаги от способа установки не зависят. Подробнее — [Установка из tarball](/docs/install.html#install-tarball).

## Как узнать стек {#detect}

| Признак в проекте | Стек | Раздел |
| --- | --- | --- |
| `vite.config.*` и `@vitejs/plugin-react` в `package.json` | React + Vite | [React](#react) |
| `next.config.*`, папка `app/` | Next.js (App Router) | [Next.js](#nextjs) |
| `vite.config.*` и `@vitejs/plugin-vue`, файлы `*.vue` | Vue 3 + Vite | [Vue](#vue) |
| `nuxt.config.*` | Nuxt | [Nuxt](#nuxt) |
| `angular.json` | Angular | [Angular](#angular) |
| `@sveltejs/kit` в `package.json`, `src/app.html` | SvelteKit | [SvelteKit](#sveltekit) |
| `astro.config.*`, файлы `*.astro` | Astro | [Astro](#astro) |
| `artisan`, `resources/views/*.blade.php` | Laravel | [Laravel](#laravel) |
| `bin/console`, `templates/*.html.twig` | Symfony | [Symfony](#symfony) |
| `manage.py`, `settings.py` | Django | [Django](#django) |

## Шпаргалка: куда что положить {#map}

Rose подключается в любом стеке одинаково, за пять шагов. Таблица показывает, в какой файл какого стека кладётся каждый шаг.

| Стек | Tailwind | CSS с `@import '@rose-ui/css'` | Скрипт темы `headScript` | `initRose()` | Иконки |
| --- | --- | --- | --- | --- | --- |
| React + Vite | `@tailwindcss/vite` | `src/main.css` | плагин в `vite.config.ts` | `useEffect` в `App.tsx` | компонент `Icon.tsx` |
| Next.js | `@tailwindcss/turbopack` (ставит шаблон) | `app/globals.css` | `app/layout.tsx` | клиентский компонент `RoseInit` | компонент `Icon.tsx` |
| Vue + Vite | `@tailwindcss/vite` | `src/main.css` | плагин в `vite.config.ts` | `src/main.ts` после `mount()` | компонент `Icon.vue` |
| Nuxt | `@tailwindcss/vite` | `app/assets/css/main.css` | `app.head` в `nuxt.config.ts` | плагин `app/plugins/rose.client.ts` | компонент `Icon.vue` |
| Angular | `@tailwindcss/postcss` | `src/styles.css` | вставлен в `src/index.html` | `afterNextRender` в `app.ts` | компонент `svg[icon]` |
| SvelteKit | `@tailwindcss/vite` | `src/routes/layout.css` | хук `hooks.server.ts` | `onMount` в `+layout.svelte` | компонент `Icon.svelte` |
| Astro | `@tailwindcss/vite` | `src/styles/global.css` | `set:html` в `Layout.astro` | `<script>` в `Layout.astro` | компонент `Icon.astro` |
| Laravel | `@tailwindcss/vite` | `resources/css/app.css` | Blade-партиал | `resources/js/app.js` | `<i data-icon>` + `renderIcons()` |
| Symfony | `@tailwindcss/vite` | `assets/app.css` | Twig-партиал | `assets/app.js` | `<i data-icon>` + `renderIcons()` |
| Django | `@tailwindcss/cli` | `static_src/app.css` | шаблон-партиал | `rose.iife.js` запускается сам | `<i data-icon>` + `renderIcons()` |

Правила для всех стеков:

1. **CSS.** В одном файле сначала `@import 'tailwindcss';`, затем `@import '@rose-ui/css';`. Стили шаблона проекта
   (`body { … }`, `:root { … }`, `@theme { --font-sans … }`) удалите: они перебивают Rose.
2. **Скрипт темы.** `headScript` — встроенный `<script>` в `<head>` **до** стилей, в HTML, который отдаёт сервер.
   Он ставит `data-theme` до первой отрисовки, поэтому нет вспышки светлой темы. Где можно, текст берётся импортом из `@rose-ui/js`.
   Где нельзя, он вставлен строкой. Получить актуальную строку:
   `node -e "import('@rose-ui/js').then((m) => console.log(m.headScript))"`.
3. **`<html lang="ru" data-style="petal">`.** Вместо `petal` можно `rail`. `data-theme` не задавайте: его ставит скрипт.
4. **`initRose()` — один раз, только в браузере, после монтирования приложения.** Кнопки, окна и меню работают через делегирование,
   поэтому разметка, отрисованная позже, тоже работает. Исключения — таблицы, вкладки, графики, чат и канбан:
   [что обновлять после рендера](/docs/frameworks.html#after-render).
5. **Иконки.**
   - В компонентных фреймворках — компонент, который выводит `<svg data-icon="имя">` с содержимым из `icons[имя]`.
     `renderIcons()` по их разметке не запускайте: он заменяет узлы, которыми управляет фреймворк.
   - В серверных шаблонах — `<i data-icon="имя"></i>` и `renderIcons()` в браузере.

**Шрифты необязательны.** Без них работают системные шрифты. Для фирменных поставьте пакеты и импортируйте их рядом со стилями:

```bash
npm install @fontsource-variable/manrope @fontsource-variable/lora @fontsource-variable/onest
```

| Где импортировать | Как |
| --- | --- |
| Vite, Next.js, SvelteKit, Astro, Laravel, Symfony | В JS-точке входа или корневом layout: `import '@fontsource-variable/manrope';` и так же `lora`, `onest` |
| Nuxt | В массив `css` конфигурации перед `main.css`: `'@fontsource-variable/manrope'` и так же `lora`, `onest` |
| Angular | В `src/styles.css` после Rose: `@import '@fontsource-variable/manrope';` и так же `lora`, `onest` |
| Django | Скопировать `index.css` и `files/` каждого пакета в `static/` — [подробно](/docs/frameworks.html#django-static) |

## Команды {#commands}

Новый проект плюс все пакеты, по стекам. В уже существующем проекте пропустите первые строки, которые создают проект.
Флаги генераторов выбраны так, чтобы они не задавали вопросов — это удобно агенту.

**React + Vite** — [файлы](#react)

```bash
npm create vite@latest my-admin -- --template react-ts --no-interactive
cd my-admin
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
```

**Next.js** — [файлы](#nextjs)

```bash
npx create-next-app@latest my-admin --ts --app --tailwind --eslint --no-src-dir --import-alias '@/*' --use-npm --yes
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
```

**Vue 3 + Vite** — [файлы](#vue)

```bash
npm create vue@latest my-admin -- --ts --bare
cd my-admin
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
```

**Nuxt** — [файлы](#nuxt)

```bash
npm create nuxt@latest my-admin -- --template minimal --packageManager npm --no-gitInit --modules=
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
```

**Angular** — [файлы](#angular)

```bash
npx @angular/cli@latest new my-admin --style=tailwind --ssr=false --routing=false --skip-tests --ai-config=none --defaults
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
```

**SvelteKit** — [файлы](#sveltekit)

```bash
npx sv@latest create my-admin --template minimal --types ts --add tailwindcss="plugins:none" --install npm
cd my-admin
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
```

**Astro** — [файлы](#astro)

```bash
npm create astro@latest my-admin -- --template minimal --install --no-git --yes
cd my-admin
npx astro add tailwind --yes
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
```

**Laravel** — [файлы](#laravel)

```bash
composer create-project laravel/laravel my-admin --no-interaction
cd my-admin
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
```

**Symfony** — [файлы](#symfony)

```bash
composer create-project symfony/skeleton my-admin --no-interaction
cd my-admin
composer config extra.symfony.allow-contrib true
composer require symfony/twig-bundle pentatrion/vite-bundle --no-interaction
npm install
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/vite
```

**Django** — [файлы](#django)

```bash
mkdir my-admin && cd my-admin
python3 -m venv .venv
.venv/bin/pip install django
.venv/bin/django-admin startproject config .
npm init -y
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
npm install -D tailwindcss @tailwindcss/cli
```

## Проверено на версиях {#versions}

Рецепты проверены в декабре 2026 года на Node.js 22. У более новых мажорных версий может измениться структура шаблона проекта.
Тогда смысл шагов остаётся прежним, меняются только имена файлов.

| Стек | Версии |
| --- | --- |
| React | Vite 8.4, React 19.3, create-vite 9.4 |
| Next.js | Next.js 16.5 (Turbopack), React 19.3 |
| Vue | Vue 3.5, Vite 8.4, create-vue 3 |
| Nuxt | Nuxt 4.7, Vite 8.4, Vue 3.5 |
| Angular | Angular 22.3, Angular CLI 22.3 |
| SvelteKit | SvelteKit 3.5, Svelte 5.61, Vite 8.4, sv 1.10 |
| Astro | Astro 7.5 (нужен Node.js 22.23.4 или новее) |
| Laravel | Laravel 13, PHP 8.5 |
| Symfony | Symfony 8.2, pentatrion/vite-bundle 8.2 |
| Django | Django 6.1, Python 3.14 |
| Везде | Tailwind CSS 4.3, Rose UI 0.1.0 |

## Разметка для проверки {#demo}

Во всех разделах главная страница выводит одну и ту же разметку, переписанную под синтаксис стека: кнопку темы, кнопку окна и само окно.
Утилита `tracking-wide` в тексте окна проверяет, что Tailwind находит классы в шаблонах проекта: в CSS Rose её нет.
Если всё это работает, подключение сделано правильно.

```html
<main class="page">
  <div class="page-header">
    <h1 class="page-title">Rose UI</h1>
    <div class="page-actions">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><i data-icon="moon"></i>Тема</button>
      <button type="button" class="btn" data-rose-modal-open="hello"><i data-icon="plus"></i>Открыть окно</button>
    </div>
  </div>
  <dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
    <div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
    <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
    <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
  </dialog>
</main>
```

## React + Vite {#react}

[Команды](#commands). После установки удалите стили и картинки шаблона:

```bash
rm -r src/index.css src/App.css src/assets public/icons.svg
```

**`vite.config.ts`** — Tailwind и маленький плагин, который ставит `headScript` первым в `<head>`. Строка берётся из пакета,
копировать её руками не нужно.

```ts
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

const roseHead = (): Plugin => ({
  name: 'rose-head-script',
  transformIndexHtml: () => [{ tag: 'script', children: headScript, injectTo: 'head-prepend' }],
});

export default defineConfig({
  plugins: [react(), tailwindcss(), roseHead()],
});
```

**`index.html`** — в шаблоне замените только открывающий тег `<html>`:

```html
<html lang="ru" data-style="petal">
```

**`src/main.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/main.tsx`**:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './main.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**`src/Icon.tsx`**. В `ICON_ATTRS` имена атрибутов SVG (`stroke-width`), а React ждёт camelCase (`strokeWidth`), поэтому
имена переводятся один раз при загрузке модуля.

```tsx
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

const svgProps = Object.fromEntries(
  Object.entries(ICON_ATTRS).map(([key, value]) => [key.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), value]),
);

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      {...svgProps}
      aria-hidden="true"
      data-icon={name}
      className={className}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
```

**`src/App.tsx`** — `initRose()` в эффекте корневого компонента. Эффект возвращает функцию очистки, поэтому двойной запуск
в `StrictMode` безопасен. Атрибут без значения в JSX пишется как `=""`, иначе React выведет `"true"`.

```tsx
import { useEffect } from 'react';
import { initRose } from '@rose-ui/js';
import { Icon } from './Icon';

export default function App() {
  useEffect(() => initRose(), []);

  return (
    <main className="page">
      <div className="page-header">
        <h1 className="page-title">Rose UI</h1>
        <div className="page-actions">
          <button type="button" className="btn btn-outline tone-neutral" data-rose-theme-toggle="">
            <Icon name="moon" />
            Тема
          </button>
          <button type="button" className="btn" data-rose-modal-open="hello">
            <Icon name="plus" />
            Открыть окно
          </button>
        </div>
      </div>
      <dialog id="hello" className="modal modal-sm" aria-labelledby="hello-title">
        <div className="modal-header">
          <h2 className="modal-title" id="hello-title">Rose UI подключена</h2>
        </div>
        <div className="modal-body">
          <p className="tracking-wide">Стили, скрипты и иконки работают.</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn" data-rose-modal-close="">
            Закрыть
          </button>
        </div>
      </dialog>
    </main>
  );
}
```

**Запуск:** `npm run dev`, сборка — `npm run build && npm run preview`.

## Next.js (App Router) {#nextjs}

[Команды](#commands). Next.js 16 с `--tailwind` подключает Tailwind правилом `@tailwindcss/turbopack` в `next.config.ts`,
отдельного `postcss.config.mjs` нет. Rose работает через это правило, конфигурацию менять не нужно. Если проект собирается webpack
или Tailwind в нём нет, поставьте `npm install -D tailwindcss @tailwindcss/postcss` и создайте `postcss.config.mjs`:

```js
export default {
  plugins: { '@tailwindcss/postcss': {} },
};
```

**`app/globals.css`** — замените целиком. Правила шаблона (`:root { --background … }`, `@theme inline`, `body { … }`) удалите:
они перебивают Rose.

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`app/layout.tsx`** — замените целиком. Шрифты Geist из `next/font/google` и классы шаблона на `<html>` и `<body>` уберите.
`headScript` импортируется в серверном компоненте. `suppressHydrationWarning` на `<html>` обязателен: скрипт ставит атрибуты `<html>`
до гидратации, и без этого флага React сообщит о несовпадении.

```tsx
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { headScript } from '@rose-ui/js';
import './globals.css';
import { RoseInit } from './rose-init';

export const metadata: Metadata = { title: 'Rose UI' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-style="petal" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        {children}
        <RoseInit />
      </body>
    </html>
  );
}
```

React 19 сам переносит `<link rel="stylesheet">` в начало `<head>`, поэтому скрипт в HTML окажется после ссылок на стили. Вспышки
это не даёт: скрипт встроенный и выполняется до разбора `<body>`, то есть до первой отрисовки.

**`app/rose-init.tsx`** — клиентский компонент, который запускает Rose. Страница гидратируется отдельным проходом уже после корневого layout
(Cache Components, `Suspense`, `loading.tsx`). Если вызвать `initRose()` прямо в эффекте, Rose изменит ещё не гидратированную разметку,
и React сообщит о несовпадении атрибутов. Поэтому запуск откладывается до момента, когда браузер свободен.

```tsx
'use client';

import { useEffect } from 'react';
import { initRose } from '@rose-ui/js';

export function RoseInit() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const start = () => {
      cleanup = initRose();
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start);
      return () => {
        cancelIdleCallback(id);
        cleanup?.();
      };
    }
    const id = setTimeout(start, 1);
    return () => {
      clearTimeout(id);
      cleanup?.();
    };
  }, []);
  return null;
}
```

**`components/Icon.tsx`** — тот же компонент, что в разделе [React](#react). В нём нет хуков, поэтому он работает и в серверных, и в клиентских
компонентах. Не называйте файл `app/icon.tsx`: в App Router это зарезервированное имя значка сайта.

```tsx
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

const svgProps = Object.fromEntries(
  Object.entries(ICON_ATTRS).map(([key, value]) => [key.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), value]),
);

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      {...svgProps}
      aria-hidden="true"
      data-icon={name}
      className={className}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
```

**`app/page.tsx`** — серверный компонент. Окно и переключатель темы работают на атрибутах, `'use client'` не нужен.

```tsx
import { Icon } from '@/components/Icon';

export default function Page() {
  return (
    <main className="page">
      <div className="page-header">
        <h1 className="page-title">Rose UI</h1>
        <div className="page-actions">
          <button type="button" className="btn btn-outline tone-neutral" data-rose-theme-toggle="">
            <Icon name="moon" />
            Тема
          </button>
          <button type="button" className="btn" data-rose-modal-open="hello">
            <Icon name="plus" />
            Открыть окно
          </button>
        </div>
      </div>
      <dialog id="hello" className="modal modal-sm" aria-labelledby="hello-title">
        <div className="modal-header">
          <h2 className="modal-title" id="hello-title">Rose UI подключена</h2>
        </div>
        <div className="modal-body">
          <p className="tracking-wide">Стили, скрипты и иконки работают.</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn" data-rose-modal-close="">
            Закрыть
          </button>
        </div>
      </dialog>
    </main>
  );
}
```

**Запуск:** `npm run dev`, сборка — `npm run build && npm run start`. С Cache Components недавно открытые страницы остаются в DOM скрытыми,
поэтому делайте `id` окон уникальными в пределах приложения, а не только страницы.

## Vue 3 + Vite {#vue}

[Команды](#commands). Флаг `--bare` создаёт проект без демо-компонентов и стилей шаблона, удалять ничего не нужно.

**`vite.config.ts`** — к сгенерированному файлу добавьте Tailwind и плагин `roseHead`:

```ts
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

const roseHead = (): Plugin => ({
  name: 'rose-head-script',
  transformIndexHtml: () => [{ tag: 'script', children: headScript, injectTo: 'head-prepend' }],
});

export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), roseHead()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
```

**`index.html`** — замените открывающий тег `<html>`:

```html
<html lang="ru" data-style="petal">
```

**`src/main.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/main.ts`** — `mount()` синхронный, поэтому сразу после него разметка уже в DOM:

```ts
import { createApp } from 'vue';
import { initRose } from '@rose-ui/js';
import './main.css';
import App from './App.vue';

createApp(App).mount('#app');
initRose();
```

**`src/components/Icon.vue`**:

```vue
<script setup lang="ts">
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

defineProps<{ name: IconName }>();
</script>

<template>
  <svg v-bind="ICON_ATTRS" aria-hidden="true" :data-icon="name" v-html="icons[name]" />
</template>
```

**`src/App.vue`** — атрибуты без значения шаблоны Vue выводят как `=""`, это правильно. Динамическое значение — через `:`
(`:data-rose-modal-open="id"`).

```vue
<script setup lang="ts">
import Icon from './components/Icon.vue';
</script>

<template>
  <main class="page">
    <div class="page-header">
      <h1 class="page-title">Rose UI</h1>
      <div class="page-actions">
        <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><Icon name="moon" />Тема</button>
        <button type="button" class="btn" data-rose-modal-open="hello"><Icon name="plus" />Открыть окно</button>
      </div>
    </div>
    <dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
      <div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
      <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
      <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
    </dialog>
  </main>
</template>
```

**Запуск:** `npm run dev`, сборка — `npm run build && npm run preview`.

## Nuxt {#nuxt}

[Команды](#commands). В Nuxt 4 исходники лежат в папке `app/`, а псевдоним `~` указывает на неё.

```bash
mkdir -p app/assets/css app/plugins app/components
```

**`nuxt.config.ts`** — Tailwind как плагин Vite, стили в `css`, скрипт темы в `<head>`. Конфигурация выполняется в Node, поэтому `headScript`
импортируется из пакета. В `htmlAttrs` — только `lang`, `data-style` задаёт серверный плагин ниже.

```ts
import tailwindcss from '@tailwindcss/vite';
import { headScript } from '@rose-ui/js';

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      script: [{ innerHTML: headScript, tagPosition: 'head', tagPriority: 'critical' }],
    },
  },
});
```

**`app/assets/css/main.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`app/plugins/rose-style.server.ts`** — `data-style` только в серверном HTML. Если задать его в `htmlAttrs` конфигурации, Nuxt
управляет атрибутом и в браузере. Тогда любое изменение `<head>` (например, заголовка страницы) вернёт `petal` поверх стиля,
который выбрал пользователь.

```ts
export default defineNuxtPlugin(() => {
  useHead({ htmlAttrs: { 'data-style': 'petal' } });
});
```

**`app/plugins/rose.client.ts`** — суффикс `.client` запускает плагин только в браузере. Хук `app:suspense:resolve` срабатывает, когда гидратация
закончена, в том числе у страниц, которые ждут данные. Более ранний `app:mounted` для них приходит раньше, и Vue перезаписывает то,
что поставил Rose.

```ts
import { initRose } from '@rose-ui/js';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    initRose();
  });
});
```

**`app/components/Icon.vue`** — тот же компонент, что в разделе [Vue](#vue). Nuxt подключит его сам, импорт не нужен.

```vue
<script setup lang="ts">
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

defineProps<{ name: IconName }>();
</script>

<template>
  <svg v-bind="ICON_ATTRS" aria-hidden="true" :data-icon="name" v-html="icons[name]" />
</template>
```

**`app/app.vue`** — замените `<NuxtWelcome />`:

```vue
<template>
  <main class="page">
    <div class="page-header">
      <h1 class="page-title">Rose UI</h1>
      <div class="page-actions">
        <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><Icon name="moon" />Тема</button>
        <button type="button" class="btn" data-rose-modal-open="hello"><Icon name="plus" />Открыть окно</button>
      </div>
    </div>
    <dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
      <div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
      <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
      <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
    </dialog>
  </main>
</template>
```

**Запуск:** `npm run dev`, сборка — `npm run build && node .output/server/index.mjs`.

## Angular {#angular}

[Команды](#commands). Флаг `--style=tailwind` — штатный вариант Angular CLI: он ставит `tailwindcss` и `@tailwindcss/postcss`,
создаёт `.postcssrc.json` и подключает Tailwind в `src/styles.css`. В существующем проекте сделайте то же вручную:
`npm install -D tailwindcss @tailwindcss/postcss postcss` и файл `.postcssrc.json`:

```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

Удалите `src/app/app.css` и строку `styleUrl` в `src/app/app.ts`.

**`src/styles.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/index.html`** — у сборщика Angular нет хука, чтобы вставить скрипт из пакета, поэтому `headScript` вставлен строкой первым в `<head>`.
После обновления Rose вставьте строку заново (команда — в [шпаргалке](#map)).

```html
<!doctype html>
<html lang="ru" data-style="petal">
<head>
  <script>(function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()</script>
  <meta charset="utf-8">
  <title>Rose UI</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body>
  <app-root></app-root>
</body>
</html>
```

**`src/app/icon.ts`** — компонент стоит прямо на `<svg>` (`<svg icon="plus">`). Обёртка-элемент не подходит: стили Rose
находят иконку как прямого потомка (`.btn > svg`). Через `[innerHTML]` вставить иконку нельзя: санитайзер Angular вырезает SVG.
Поэтому разметка вставляется напрямую. Это безопасно: это константа из пакета, а не ввод пользователя.

```ts
import { afterRenderEffect, Component, ElementRef, inject, input, Renderer2 } from '@angular/core';
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

@Component({
  selector: 'svg[icon]',
  template: '',
  host: {
    'aria-hidden': 'true',
    '[attr.data-icon]': 'icon()',
  },
})
export class Icon {
  readonly icon = input.required<IconName>();

  constructor() {
    const svg: SVGSVGElement = inject(ElementRef).nativeElement;
    const renderer = inject(Renderer2);
    for (const [name, value] of Object.entries(ICON_ATTRS)) {
      if (name !== 'xmlns') renderer.setAttribute(svg, name, value);
    }
    afterRenderEffect(() => {
      svg.innerHTML = icons[this.icon()];
    });
  }
}
```

**`src/app/app.ts`** — `afterNextRender` выполняется один раз, после первой отрисовки и только в браузере.
Поэтому тот же код работает и с включённым SSR.

```ts
import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import { initRose } from '@rose-ui/js';
import { Icon } from './icon';

@Component({
  selector: 'app-root',
  imports: [Icon],
  templateUrl: './app.html',
})
export class App {
  protected readonly modalId = 'hello';

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stop = initRose();
      destroyRef.onDestroy(stop);
    });
  }
}
```

**`src/app/app.html`** — замените шаблон целиком. Динамическое значение `data-rose-*` задаётся привязкой к атрибуту:
`[attr.data-rose-modal-open]`. Запись `[data-rose-modal-open]` — ошибка компиляции NG8002.

```html
<main class="page">
  <div class="page-header">
    <h1 class="page-title">Rose UI</h1>
    <div class="page-actions">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><svg icon="moon"></svg>Тема</button>
      <button type="button" class="btn" [attr.data-rose-modal-open]="modalId"><svg icon="plus"></svg>Открыть окно</button>
    </div>
  </div>
  <dialog [id]="modalId" class="modal modal-sm" [attr.aria-labelledby]="modalId + '-title'">
    <div class="modal-header"><h2 class="modal-title" [id]="modalId + '-title'">Rose UI подключена</h2></div>
    <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
    <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
  </dialog>
</main>
```

**`angular.json`** — CSS Rose весит около 245 КБ без сжатия (около 30 КБ при передаче). Пустое приложение со шрифтами или с SSR
уже выходит за стандартный лимит бюджета `initial` в 500 КБ, и сборка предупреждает. Поднимите лимит в
`projects.<имя>.architect.build.configurations.production.budgets`:

```json
{
  "type": "initial",
  "maximumWarning": "1MB",
  "maximumError": "2MB"
}
```

**Запуск:** `npx ng serve`, сборка — `npx ng build` (статичные файлы в `dist/my-admin/browser`).

**С SSR** (`ng new --ssr` или `ng add @angular/ssr`):
- `headScript` и `initRose()` остаются как есть: `index.html` служит шаблоном серверного ответа, а `afterNextRender` на сервере не выполняется;
- иконки приходят с сервера пустыми `<svg>` нужного размера и заполняются после гидратации;
- не вызывайте `initRose()` в конструкторе, `ngOnInit` или инициализаторе приложения: там он сработает до отрисовки или на сервере;
- сервер Angular 22 отвечает 400 на незнакомый домен, пока он не указан в `NG_ALLOWED_HOSTS` или в `security.allowedHosts` в `angular.json`.

## SvelteKit {#sveltekit}

[Команды](#commands). Аддон Tailwind уже добавил `tailwindcss()` в `vite.config.ts` перед `sveltekit()` и создал `src/routes/layout.css`.
В SvelteKit 3 нет `svelte.config.js` (настройки — в `vite.config.ts`), а вместо псевдонима `$lib` — `#lib`.

**`src/routes/layout.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/app.html`** — метка `%rose.headScript%` первой в `<head>`. Её заменит хук ниже.

```html
<!doctype html>
<html lang="ru" data-style="petal">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<script>%rose.headScript%</script>
		%sveltekit.head%
	</head>
	<body data-sveltekit-preload-data="hover">
		<div style="display: contents">%sveltekit.body%</div>
	</body>
</html>
```

**`src/hooks.server.ts`** — вставляет `headScript` из пакета. Работает в разработке, в `vite preview`, с `adapter-node` и при пререндере.

```ts
import type { Handle } from '@sveltejs/kit/hooks';
import { headScript } from '@rose-ui/js';

export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%rose.headScript%', headScript),
	});
```

**`src/routes/+layout.svelte`** — к файлу шаблона добавлены импорт CSS и `initRose()`. `onMount` выполняется только в браузере,
а корневой layout живёт всё время работы приложения, поэтому `initRose()` вызывается один раз.

```svelte
<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { initRose } from '@rose-ui/js';

	let { children } = $props();

	onMount(() => initRose());
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
```

**`src/lib/Icon.svelte`**:

```svelte
<script lang="ts">
	import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

	let { name, class: className }: { name: IconName; class?: string } = $props();
</script>

<svg {...ICON_ATTRS} aria-hidden="true" data-icon={name} class={className}>{@html icons[name]}</svg>
```

**`src/routes/+page.svelte`**:

```svelte
<script lang="ts">
	import Icon from '#lib/Icon.svelte';
</script>

<main class="page">
	<div class="page-header">
		<h1 class="page-title">Rose UI</h1>
		<div class="page-actions">
			<button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><Icon name="moon" />Тема</button>
			<button type="button" class="btn" data-rose-modal-open="hello"><Icon name="plus" />Открыть окно</button>
		</div>
	</div>
	<dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
		<div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
		<div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
		<div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
	</dialog>
</main>
```

**Запуск:** `npm run dev`, сборка — `npm run build && npm run preview`. `adapter-auto` при сборке предупреждает, что не узнал
платформу. Для своего Node-сервера поставьте `@sveltejs/adapter-node` и укажите его в `vite.config.ts`.

## Astro {#astro}

[Команды](#commands). Astro 7.5 требует Node.js 22.23.4 или новее: на более старом любая команда `astro` завершится ошибкой.
`npx astro add tailwind` подключил `@tailwindcss/vite` в `astro.config.mjs` и создал `src/styles/global.css`.

**`src/styles/global.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

**`src/layouts/Layout.astro`** — `headScript` импортируется в серверной части (frontmatter) и выводится через `is:inline`, без обработки.
Обычный `<script>` Astro собирает в модуль, и он выполняется в браузере один раз.

```astro
---
import { headScript } from '@rose-ui/js';
import '../styles/global.css';

interface Props {
	title?: string;
}
const { title = 'Rose UI' } = Astro.props;
---

<!doctype html>
<html lang="ru" data-style="petal">
	<head>
		<meta charset="utf-8" />
		<script is:inline set:html={headScript} />
		<meta name="viewport" content="width=device-width" />
		<title>{title}</title>
	</head>
	<body>
		<slot />
		<script>
			import { initRose } from '@rose-ui/js';
			initRose();
		</script>
	</body>
</html>
```

**`src/components/Icon.astro`** — иконка рисуется на сервере, данные иконок в браузер не попадают:

```astro
---
import { icons, ICON_ATTRS, type IconName } from '@rose-ui/icons';

interface Props {
	name: IconName;
	class?: string;
}
const { name, class: className } = Astro.props;
---

<svg {...ICON_ATTRS} aria-hidden="true" data-icon={name} class={className} set:html={icons[name]} />
```

**`src/pages/index.astro`**:

```astro
---
import Layout from '../layouts/Layout.astro';
import Icon from '../components/Icon.astro';
---

<Layout>
	<main class="page">
		<div class="page-header">
			<h1 class="page-title">Rose UI</h1>
			<div class="page-actions">
				<button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><Icon name="moon" />Тема</button>
				<button type="button" class="btn" data-rose-modal-open="hello"><Icon name="plus" />Открыть окно</button>
			</div>
		</div>
		<dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
			<div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
			<div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
			<div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
		</dialog>
	</main>
</Layout>
```

**С плавными переходами** (`<ClientRouter />` из `astro:transitions`). При переходе Astro заменяет все атрибуты `<html>` атрибутами новой страницы,
а встроенный скрипт повторно не выполняет — сохранённая тёмная тема пропадёт до перезагрузки. Повторите `headScript` на событии `astro:after-swap`:
оно срабатывает до показа новой страницы, поэтому вспышки нет.

```astro
<script is:inline set:html={`${headScript};document.addEventListener('astro:after-swap',function(){${headScript}})`} />
```

Окна, меню и переключатель темы после перехода работают без повторного `initRose()`. Таблицы, вкладки и другие виджеты со стартовым состоянием
обновляйте на `astro:page-load` — [что обновлять](/docs/frameworks.html#after-render).

**Запуск:** `npm run dev`, сборка — `npm run build && npm run preview`.

> **Агенту.** Если `astro dev` и `astro preview` запущены без терминала (из скрипта или агентом), они уходят в фон и сразу возвращают управление.
> Останавливайте их командами `npx astro dev stop` и `npx astro preview stop`.

## Laravel {#laravel}

[Команды](#commands). В свежем Laravel уже есть Vite, Tailwind v4 и `@tailwindcss/vite`. `create-project` сам создаёт `.env` и `APP_KEY`.
Удалите `resources/views/welcome.blade.php`.

**`resources/css/app.css`** — замените целиком. Блок `@theme { --font-sans: 'Instrument Sans' … }` из шаблона удалите обязательно:
он перебивает шрифты Rose.

```css
@import 'tailwindcss';
@import '@rose-ui/css';

@source '../views';
```

**`vite.config.js`** — из шаблона уберите импорт `bunny` и опцию `fonts` (шрифт шаблона), остальное как было:

```js
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
        }),
        tailwindcss(),
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
```

**`resources/js/app.js`** — замените целиком:

```js
import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons();
initRose();
```

**`resources/views/partials/rose-head.blade.php`** — `headScript` строкой. В ней нет `{{` и `@`, поэтому Blade её не трогает.

```blade
<script>
  (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
</script>
```

**`resources/views/layouts/app.blade.php`** — партиал до `@vite`:

```blade
<!DOCTYPE html>
<html lang="ru" data-style="petal">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    @include('partials.rose-head')
    <title>@yield('title', config('app.name'))</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    @yield('content')
</body>
</html>
```

**`resources/views/home.blade.php`**:

```blade
@extends('layouts.app')

@section('content')
    <main class="page">
        <div class="page-header">
            <h1 class="page-title">Rose UI</h1>
            <div class="page-actions">
                <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><i data-icon="moon"></i>Тема</button>
                <button type="button" class="btn" data-rose-modal-open="hello"><i data-icon="plus"></i>Открыть окно</button>
            </div>
        </div>
        <dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
            <div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
            <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
            <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
        </dialog>
    </main>
@endsection
```

**`routes/web.php`**:

```php
<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'home');
```

**Запуск:** `npm run dev` и `php artisan serve` в двух терминалах. Для продакшна: `npm run build`, затем `php artisan serve` или ваш веб-сервер.
Пока не выполнен `npm run dev` или `npm run build`, страница с `@vite` отвечает ошибкой: нет манифеста.

## Symfony {#symfony}

[Команды](#commands). Основной вариант — Vite через `pentatrion/vite-bundle`. Его рецепт Flex лежит в `recipes-contrib`, поэтому нужен
`allow-contrib`. Рецепт сам регистрирует бандл и создаёт `vite.config.js`, `package.json`, `assets/app.js`, `assets/app.css`, а также
`templates/base.html.twig` с тегами Vite.

**`vite.config.js`** — добавьте Tailwind:

```js
import { defineConfig } from 'vite';
import symfonyPlugin from 'vite-plugin-symfony';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [symfonyPlugin(), tailwindcss()],
    build: {
        rollupOptions: {
            input: {
                app: './assets/app.js',
            },
        },
    },
});
```

**`assets/app.css`** — замените целиком. `@source` нужен, чтобы Tailwind нашёл утилиты в шаблонах Twig.

```css
@import 'tailwindcss';
@import '@rose-ui/css';

@source '../templates';
```

**`assets/app.js`** — замените целиком:

```js
import './app.css';
import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons();
initRose();
```

**`templates/_rose_head.html.twig`** — `headScript` строкой. В ней нет `{{`, `{%` и `{#`, поэтому Twig её не трогает.

```twig
<script>
  (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
</script>
```

**`templates/base.html.twig`** — по сравнению с файлом рецепта два изменения: `<html lang="ru" data-style="petal">` и подключение партиала **до** блока стилей.
Ниже файл в минимальном виде; `<link rel="icon">` замените своим значком. Блок FrankenPHP из рецепта можно оставить.

```twig
<!DOCTYPE html>
<html lang="ru" data-style="petal">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        {{ include('_rose_head.html.twig') }}
        <title>{% block title %}Rose UI{% endblock %}</title>
        <link rel="icon" href="data:,">
        {% block stylesheets %}
            {{ vite_entry_link_tags('app') }}
        {% endblock %}
        {% block javascripts %}
            {{ vite_entry_script_tags('app') }}
        {% endblock %}
    </head>
    <body>
        {% block body %}{% endblock %}
    </body>
</html>
```

**`src/Controller/HomeController.php`**:

```php
<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class HomeController extends AbstractController
{
    #[Route('/', name: 'home')]
    public function index(): Response
    {
        return $this->render('home/index.html.twig');
    }
}
```

**`templates/home/index.html.twig`**:

```twig
{% extends 'base.html.twig' %}

{% block body %}
    <main class="page">
        <div class="page-header">
            <h1 class="page-title">Rose UI</h1>
            <div class="page-actions">
                <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><i data-icon="moon"></i>Тема</button>
                <button type="button" class="btn" data-rose-modal-open="hello"><i data-icon="plus"></i>Открыть окно</button>
            </div>
        </div>
        <dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
            <div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
            <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
            <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
        </dialog>
    </main>
{% endblock %}
```

**Запуск в разработке:** `npm run dev` и `symfony serve` (или `php -S 127.0.0.1:8000 -t public`) в двух терминалах. В разработке CSS вставляет
скрипт Vite, поэтому при загрузке возможна короткая вспышка без стилей. В продакшне это обычный `<link>`, и вспышки нет.

**Продакшн:**

```bash
npm run build
composer dump-env prod        # или APP_ENV=prod и APP_DEBUG=0 в .env.local
php bin/console cache:clear
```

> **Важно.** `APP_ENV=prod php -S …` молча оставляет режим разработки: по умолчанию PHP не передаёт переменные окружения в `$_SERVER`.
> Задавайте окружение через `.env.local` или `composer dump-env prod`.

### Symfony с AssetMapper {#symfony-assetmapper}

AssetMapper — стек Symfony по умолчанию (`symfony/webapp-pack`), он обходится без Vite. Rose работает и с ним: Tailwind собирает
`symfonycasts/tailwind-bundle` (отдельная программа Tailwind CLI), а JS-пакеты подключаются через importmap из `node_modules`.
Node.js всё равно нужен, чтобы установить пакеты.

```bash
composer require symfony/twig-bundle symfony/asset-mapper symfonycasts/tailwind-bundle
php bin/console tailwind:init
npm init -y
npm install @rose-ui/css @rose-ui/js @rose-ui/icons
# сначала добавьте пути в config/packages/asset_mapper.yaml (ниже), затем:
php bin/console importmap:require @rose-ui/js --path=rose-ui/js/rose.js
php bin/console importmap:require @rose-ui/icons --path=rose-ui/icons/index.js
```

**`config/packages/asset_mapper.yaml`** — папки `dist` пакетов становятся источниками ассетов:

```yaml
asset_mapper:
    paths:
        assets/: ''
        node_modules/@rose-ui/js/dist/: rose-ui/js
        node_modules/@rose-ui/icons/dist/: rose-ui/icons
```

**`assets/styles/app.css`**:

```css
@import 'tailwindcss';
@import '@rose-ui/css';

@source '../../templates';
```

**`assets/app.js`**:

```js
import './styles/app.css';
import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons();
initRose();
```

В `templates/base.html.twig` — то же, что выше: `<html lang="ru" data-style="petal">` и `{{ include('_rose_head.html.twig') }}` перед
блоком стилей. Блок `{{ importmap('app') }}` остаётся из рецепта.

**Запуск:** `php bin/console tailwind:build --watch` во втором терминале. Для продакшна — `php bin/console tailwind:build --minify`
и `php bin/console asset-map:compile`. Если в разработке осталась папка `public/assets/` от прошлой компиляции, удалите её:
иначе сервер отдаёт устаревшие файлы, и скрипты не загружаются.

## Django {#django}

[Команды](#commands). Без Vite: CSS собирает Tailwind CLI, а JS берётся готовым из пакетов — `rose.iife.js` (запускает Rose сам)
и модуль иконок.

```bash
mkdir -p static/rose templates/partials
cp node_modules/@rose-ui/js/dist/rose.iife.js node_modules/@rose-ui/js/dist/rose.iife.js.map static/rose/
cp node_modules/@rose-ui/icons/dist/index.js static/rose/rose-icons.js
```

Файл `.map` копируйте вместе со скриптом. Иначе `collectstatic` с хешированием имён (`ManifestStaticFilesStorage`, whitenoise) остановится с ошибкой
на ссылке `sourceMappingURL`.

**`config/settings.py`** — папка шаблонов и статики проекта:

```python
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        # OPTIONS — без изменений
    },
]

STATIC_URL = 'static/'
STATICFILES_DIRS = [BASE_DIR / 'static']
```

**`static_src/app.css`** — вход для Tailwind CLI:

```css
@import 'tailwindcss';
@import '@rose-ui/css';

@source '../templates';
```

Сборка CSS (в разработке вместо `--minify` — `--watch`):

```bash
npx @tailwindcss/cli -i static_src/app.css -o static/rose/app.css --minify
```

**`templates/partials/rose_head.html`** — `headScript` строкой. В ней нет `{{`, `{%` и `{#`, поэтому шаблонизатор Django её не трогает.

```jinja
<script>
  (function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);var b=s.getItem('rose:sidebar');if((y==='petal'||y==='rail')&&y!==d.dataset.style){d.dataset.style=y;if(!b)b=y==='rail'?'collapsed':'expanded'}if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()
</script>
```

**`templates/base.html`**:

```jinja
{% load static %}
<!doctype html>
<html lang="ru" data-style="petal">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  {% include "partials/rose_head.html" %}
  <title>{% block title %}Rose UI{% endblock %}</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="{% static 'rose/app.css' %}">
</head>
<body>
  {% block content %}{% endblock %}
  <script src="{% static 'rose/rose.iife.js' %}"></script>
  <script type="module">
    import { renderIcons } from "{% static 'rose/rose-icons.js' %}";
    renderIcons();
  </script>
</body>
</html>
```

**`templates/home.html`**:

```jinja
{% extends "base.html" %}

{% block content %}
<main class="page">
  <div class="page-header">
    <h1 class="page-title">Rose UI</h1>
    <div class="page-actions">
      <button type="button" class="btn btn-outline tone-neutral" data-rose-theme-toggle><i data-icon="moon"></i>Тема</button>
      <button type="button" class="btn" data-rose-modal-open="hello"><i data-icon="plus"></i>Открыть окно</button>
    </div>
  </div>
  <dialog id="hello" class="modal modal-sm" aria-labelledby="hello-title">
    <div class="modal-header"><h2 class="modal-title" id="hello-title">Rose UI подключена</h2></div>
    <div class="modal-body"><p class="tracking-wide">Стили, скрипты и иконки работают.</p></div>
    <div class="modal-footer"><button type="button" class="btn" data-rose-modal-close>Закрыть</button></div>
  </dialog>
</main>
{% endblock %}
```

**`config/urls.py`**:

```python
from django.contrib import admin
from django.urls import path
from django.views.generic import TemplateView

urlpatterns = [
    path('', TemplateView.as_view(template_name='home.html')),
    path('admin/', admin.site.urls),
]
```

**Запуск:** `.venv/bin/python manage.py runserver`. Для продакшна (`DEBUG = False`) статику раздаёт веб-сервер или whitenoise после
`python manage.py collectstatic`. Сам `runserver` при `DEBUG = False` статику не отдаёт.

С Vite в Django (пакет `django-vite`) — на странице [Фреймворки подробно](/docs/frameworks.html#django-vite). Jinja2 вместо шаблонов Django —
[там же](/docs/frameworks.html#django).

## Другие стеки {#other}

Ruby on Rails, ASP.NET, Go, Express, Flask, Phoenix, WordPress и любые серверные шаблоны подключаются одним из двух способов:

| Способ | Когда | Как |
| --- | --- | --- |
| Сборщик проекта | В стеке уже есть Vite, esbuild или PostCSS (например, `vite_rails`, `jsbundling-rails`) | Как в разделе [Laravel](#laravel): CSS с двумя `@import` и `@source` на папку шаблонов, JS-точка входа с `initRose()` и `renderIcons()`, `headScript` строкой в layout |
| Готовые файлы | Сборщика нет | Как в разделе [Django](#django): CSS собирает Tailwind CLI (`@tailwindcss/cli` или отдельная программа Tailwind), `rose.iife.js` и `rose-icons.js` — статикой |

Для статичных страниц и прототипов можно взять готовый `rose.css` целиком —
[Чистый HTML без сборщика](/docs/frameworks.html#plain-html). В нём есть только те утилиты Tailwind, что использует плейграунд.

## Проверка {#verify}

После подключения откройте главную страницу и проверьте пять пунктов:

| Что проверить | Как выглядит правильный результат | Если нет |
| --- | --- | --- |
| Стили | Кнопка «Открыть окно» залита фирменным цветом, шрифт не браузерный | CSS не подключён, или стили шаблона проекта перебивают Rose |
| Иконки | В кнопках видны луна и плюс | Нет компонента `Icon` или вызова `renderIcons()` |
| Окно | По кнопке открывается окно, «Закрыть» его закрывает | `initRose()` не вызван или вызван на сервере |
| Тема | «Тема» переключает светлую и тёмную, после перезагрузки выбор сохраняется без вспышки | `headScript` не в `<head>` или стоит после стилей |
| Консоль | Нет ошибок и предупреждений о гидратации | Смотрите текст ошибки и раздел [Частые ошибки](#mistakes). Ошибка 404 на `/favicon.ico` к Rose не относится: у страницы нет значка, добавьте `<link rel="icon">` |

Быстрая проверка в консоли браузера:

```js
({
  theme: document.documentElement.dataset.theme, // 'light' или 'dark'
  styled: getComputedStyle(document.querySelector('.btn')).backgroundColor, // не 'rgba(0, 0, 0, 0)'
  icons: document.querySelectorAll('svg[data-icon]').length, // больше 0
});
```

Скрипт темы должен быть в HTML, который отдаёт сервер, а не появляться позже из JS:

```bash
curl -s http://localhost:5173/ | grep -c "rose:theme"   # 1 и больше; порт — вашего сервера
```

## Частые ошибки {#mistakes}

- **Стили шаблона проекта остались.** `body { … }`, `:root { --background … }` или `@theme { --font-sans … }` из стартового CSS стоят вне слоёв
  и перебивают Rose. Файл CSS должен содержать только `@import 'tailwindcss';`, `@import '@rose-ui/css';` и при необходимости `@source`.
- **`headScript` после стилей или в JS-бандле.** Тогда пользователь с тёмной темой видит вспышку светлой. Скрипт — встроенный, первым в `<head>`.
- **`data-theme` в разметке `<html>`.** Он перебивает сохранённый выбор. Задавайте только `lang` и `data-style`.
- **`initRose()` в компоненте, который монтируется много раз**, или на сервере. Нужен один вызов на всё приложение — в корне, после монтирования, в браузере.
- **`renderIcons()` по разметке React, Vue, Angular или Svelte.** Он заменяет `<i>` на `<svg>`, и фреймворк теряет свои узлы. Используйте компонент `Icon`.
- **`data-rose-modal-close` без значения в JSX.** React выведет `"true"`, и окно закроется с `returnValue === "true"`. Пишите `=""`.
- **Утилиты Tailwind из серверных шаблонов не собираются.** Добавьте `@source` с путём к шаблонам относительно CSS-файла (`'../views'`, `'../templates'`).
