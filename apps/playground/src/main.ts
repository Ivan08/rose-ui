import '@fontsource-variable/inter';
import './main.css';

import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons();
markActiveNav();
initRose();

/** Подсвечивает текущий пункт меню (в реальном приложении это делает бэкенд/роутер). */
function markActiveNav() {
  const normalize = (path: string) => (path.endsWith('/') ? `${path}index.html` : path);
  const here = normalize(location.pathname);
  const links = document.querySelectorAll<HTMLAnchorElement>('.sidebar .nav a[href]');
  const candidates = [...links].filter(
    // href="#" — заглушки, а не ссылки на текущую страницу
    (a) => !a.getAttribute('href')!.startsWith('#') && normalize(new URL(a.href).pathname) === here,
  );
  const active =
    candidates.find((a) => a.hash && a.hash === location.hash) ??
    candidates.find((a) => !a.hash) ??
    candidates[0];
  if (!active) return;
  active.setAttribute('aria-current', 'page');
  active.closest('details')?.setAttribute('open', '');
}
