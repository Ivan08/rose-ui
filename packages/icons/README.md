# @rose-ui/icons

Rose Icons — собственный набор иконок Rose UI: 132 контурные иконки 24×24 на `currentColor` и фирменный знак `rose`.

```bash
npm install @rose-ui/icons
```

```ts
import { renderIcons, icon, icons } from '@rose-ui/icons';

renderIcons(); // <i data-icon="bell"></i> → <svg>
const html = icon('bell', { class: 'size-5' }); // строка <svg>
```

Есть спрайт `@rose-ui/icons/sprite.svg` (`<use href="sprite.svg#rose-bell">`) и исходники `@rose-ui/icons/svg/*.svg`.

- Все иконки: https://ivan08.github.io/rose-ui/icons.html
- Документация: https://ivan08.github.io/rose-ui/docs/icons.html

Лицензия MIT.
