/**
 * Витрина компонентов: демо-поведение примеров, которое не входит в библиотеку, —
 * пагинация переключает страницы на месте, кнопка загрузки показывает сохранение.
 * Ссылки примеров ведут на настоящие страницы плейграунда (см. разметку).
 */
import { renderIcons } from '@rose-ui/icons';

// ── Пагинация ────────────────────────────────────────────────────────────

/** Номера страниц и «…»: 1 2 3 4 … 12 / 1 … 5 6 7 … 12 / 1 … 9 10 11 12 (как у модуля table). */
function pageItems(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, pages];
  if (page >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, page - 1, page, page + 1, null, pages];
}

function renderPager(nav: HTMLElement, page: number): void {
  const pages = Number(nav.dataset.pages) || 1;
  const link = (target: number, label: string, content: string, extra = '') =>
    `<a class="page-link" href="?page=${target}#pagination" data-page="${target}" aria-label="${label}"${extra}>${content}</a>`;

  let html = link(
    page - 1,
    'Назад',
    '<i data-icon="chevron-left"></i>',
    page <= 1 ? ' aria-disabled="true"' : '',
  );
  for (const item of pageItems(page, pages)) {
    html +=
      item === null
        ? '<span class="page-gap" aria-hidden="true">…</span>'
        : link(item, `Страница ${item}`, String(item), item === page ? ' aria-current="page"' : '');
  }
  html += link(
    page + 1,
    'Вперёд',
    '<i data-icon="chevron-right"></i>',
    page >= pages ? ' aria-disabled="true"' : '',
  );

  // Фокус остаётся на той же ссылке: после нажатия клавишей Tab человек продолжает с того же места
  const focused = nav.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).dataset.page
    : undefined;
  nav.innerHTML = html;
  nav.dataset.page = String(page);
  renderIcons(nav, { selector: 'i[data-icon]' });
  if (focused)
    nav.querySelector<HTMLElement>(`[data-page="${focused}"]:not([aria-disabled])`)?.focus();
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest<HTMLElement>('[data-demo-pager] a.page-link');
  if (!link) return;
  event.preventDefault(); // страница не перезагружается и не прыгает: номер меняется на месте
  const nav = link.closest<HTMLElement>('[data-demo-pager]')!;
  const target = Number(
    new URL(link.getAttribute('href') ?? '', location.href).searchParams.get('page'),
  );
  const pages = Number(nav.dataset.pages) || 1;
  if (target >= 1 && target <= pages) renderPager(nav, target);
});

// ── Кнопка с состоянием загрузки ─────────────────────────────────────────

const SAVING = 1000;
const SAVED = 2000;

/** Нажали «Сохранить»: секунду крутится спиннер (aria-busy), затем «Сохранено» и возврат к исходному виду. */
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-demo-save]');
  if (!button || button.getAttribute('aria-busy') === 'true' || button.dataset.saved !== undefined)
    return;

  const initial = button.innerHTML;
  button.setAttribute('aria-live', 'polite');
  button.setAttribute('aria-busy', 'true');
  button.innerHTML = '<span class="spinner" aria-hidden="true"></span>Сохранение…';

  setTimeout(() => {
    button.removeAttribute('aria-busy');
    button.dataset.saved = '';
    button.classList.add('tone-success');
    button.innerHTML = '<i data-icon="check"></i>Сохранено';
    renderIcons(button, { selector: 'i[data-icon]' });

    setTimeout(() => {
      delete button.dataset.saved;
      button.classList.remove('tone-success');
      button.innerHTML = initial;
    }, SAVED);
  }, SAVING);
});
