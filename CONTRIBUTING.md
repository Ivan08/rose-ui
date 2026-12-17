# Как участвовать в Rose UI

## Подготовка

Нужен Node.js 20.19 или новее; в CI используется версия из `.nvmrc`.

```bash
npm install
npm run dev      # демо и документация на http://localhost:5173
```

## Где что лежит

| Папка | Что там |
| --- | --- |
| `packages/css/src` | Токены, базовые стили, компоненты, стили «Лепесток» (`styles/petal.css`) и «Рельс» (`styles/rail.css`) |
| `packages/js/src` | `initRose()` и модули поведений, тесты — в `packages/js/test` |
| `packages/icons/svg` | Исходники иконок; правила рисования — `packages/icons/GUIDELINES.md` |
| `apps/playground` | Демо-страницы, партиалы, сборка документации (`docs-md.ts`) |
| `docs/guide` | Страницы документации в Markdown; формат — `docs/guide/README.md` |

Устройство библиотеки и соглашения описаны в `docs/architecture.md` и `docs/components.md`.

## Перед отправкой изменений

```bash
npm run check    # форматирование, сборка, типы, тесты — то же, что в CI
```

- Новый класс, атрибут `data-rose-*` или событие `rose:*` описывайте в документации (`docs/guide`) в том же изменении:
  документацию читают и люди, и ИИ-агенты, поэтому в ней должно быть всё, что есть в библиотеке, и ничего сверх этого.
- Поведение покрывайте тестом в `packages/js/test`.
- Проверяйте оба стиля оформления (`petal` и `rail`) и обе темы.

## Сайт на GitHub Pages

Каждый push в `main` собирает демо и документацию и публикует их на https://ivan08.github.io/rose-ui/
(`.github/workflows/pages.yml`). Сайт лежит в подпапке, поэтому при сборке задаётся `ROSE_BASE=/rose-ui/`. Ссылки
в разметке и документации пишутся от корня (`/docs/install.html`), базовый путь сборка добавляет сама
(`apps/playground/base-path.ts`). В коде демо адреса строятся через `site()` из `apps/playground/src/base.ts`.

Проверить сборку для подпапки локально:

```bash
npm run build -w @rose-ui/icons -w @rose-ui/js -w @rose-ui/css
ROSE_BASE=/rose-ui/ npm run build -w @rose-ui/playground
ROSE_BASE=/rose-ui/ npm run preview -w @rose-ui/playground   # http://localhost:4173/rose-ui/
```

## Выпуск версии в npm

Публикует `.github/workflows/release.yml` по тегу `v*`. Нужен секрет репозитория `NPM_TOKEN`.

```bash
npm version 0.2.0 -w @rose-ui/css -w @rose-ui/js -w @rose-ui/icons --no-git-tag-version
# обновите CHANGELOG.md
git commit -am "Rose UI 0.2.0"
git tag v0.2.0
git push --follow-tags
```

Тег должен совпадать с версией всех трёх пакетов, иначе публикация остановится (`scripts/check-release.mjs`).
