import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';
import { site, sitePath } from './base';

// Иконки страниц уже вставлены при сборке (html-includes.ts); здесь — только добавленные позже
renderIcons(document, { selector: 'i[data-icon]' });
markActiveNav();
setupDevicePreview();
setupShortcuts();
revealSubnavItem();
quietExampleLinks();
initRose();

/** Ссылки «на устройствах» ведут на текущую страницу; внутри рамки предпросмотра — скрыты. */
function setupDevicePreview() {
  const embedded = window.top !== window.self;
  const page = sitePath(location.pathname);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-device-preview]')) {
    // Внутри рамки ссылка уже скрыта стилями до отрисовки (data-embedded, см. head.html)
    if (!embedded) link.href = site(`preview.html?page=${encodeURIComponent(page)}&device=phone`);
  }
}

/**
 * Подсвечивает текущий пункт меню (в реальном приложении это делает бэкенд/роутер).
 * Обычные ссылки отмечены уже при сборке (html-includes.ts); здесь — пункты-якоря
 * вроде /components.html#buttons, которые зависят от адреса и меняются при переходе по якорю.
 */
function markActiveNav() {
  const normalize = (path: string) => (path.endsWith('/') ? `${path}index.html` : path);
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.sidebar .nav a[href]')].filter(
    // href="#" — заглушки, а не ссылки на страницы
    (a) => !a.getAttribute('href')!.startsWith('#'),
  );
  const update = () => {
    const here = normalize(location.pathname);
    const candidates = links.filter((a) => normalize(new URL(a.href).pathname) === here);
    const active =
      candidates.find((a) => !a.hash) ?? candidates.find((a) => a.hash && a.hash === location.hash);
    // Нет совпадения по адресу (страницы документации отмечают пункт «Документация») — оставляем разметку сборки
    if (!active) return;
    for (const a of links) if (a !== active) a.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'page');
    active.closest('details')?.setAttribute('open', '');
  };
  update();
  addEventListener('hashchange', update);
}

/** Ctrl/⌘ + , — настройки (подсказка есть в меню профиля). */
function setupShortcuts() {
  addEventListener('keydown', (event) => {
    if (event.key !== ',' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey)
      return;
    event.preventDefault();
    location.href = site('settings.html');
  });
}

/** На телефоне панель раздела — полоса-таблетки: текущий пункт прокручиваем в видимую часть (без прокрутки страницы). */
function revealSubnavItem() {
  const strip = document.querySelector<HTMLElement>('.subnav');
  const current = strip?.querySelector<HTMLElement>('[aria-current="page"]');
  if (!strip || !current || strip.scrollWidth <= strip.clientWidth) return;
  const left =
    current.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft;
  strip.scrollLeft = left - (strip.clientWidth - current.offsetWidth) / 2;
}

/** Ссылки-заглушки href="#" в живых примерах документации не прокручивают страницу наверх. */
function quietExampleLinks() {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('.docs-preview a[href="#"]');
    if (link) event.preventDefault();
  });
}
