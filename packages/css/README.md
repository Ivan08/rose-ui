# @rose-ui/css

Стили Rose UI для **Tailwind CSS v4**: дизайн-токены, базовые стили, компоненты админ-панели и утилиты `tone-*`.
Два стиля оформления — «Лепесток» и «Рельс», светлая и тёмная темы, фирменный цвет из двух чисел.

```bash
npm install @rose-ui/css
npm install -D tailwindcss
```

```css
@import 'tailwindcss';
@import '@rose-ui/css';
```

```html
<button class="btn">Сохранить</button>
<button class="btn btn-outline tone-neutral">Отмена</button>
```

Без сборщика есть готовый файл `@rose-ui/css/dist/rose.css`. В нём только те утилиты Tailwind, что использует демо.

- Документация: https://ivan08.github.io/rose-ui/docs/
- Подключение к React, Next.js, Vue, Nuxt, Angular, SvelteKit, Astro, Laravel, Symfony и Django: https://ivan08.github.io/rose-ui/docs/integrations.html
- Демо: https://ivan08.github.io/rose-ui/

Поведение компонентов — пакет [`@rose-ui/js`](https://www.npmjs.com/package/@rose-ui/js), иконки — [`@rose-ui/icons`](https://www.npmjs.com/package/@rose-ui/icons).

Лицензия MIT.
