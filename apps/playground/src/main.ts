import '@fontsource-variable/manrope';
import '@fontsource-variable/lora';
import '@fontsource-variable/onest';
import './main.css';

import { initRose } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';

renderIcons();
markActiveNav();
setupDevicePreview();
initRose();

/** Ссылки «на устройствах» ведут на текущую страницу; внутри рамки предпросмотра — скрыты. */
function setupDevicePreview() {
  const embedded = window.top !== window.self;
  const page = location.pathname.replace(/^\//, '') || 'index.html';
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-device-preview]')) {
    if (embedded) link.hidden = true;
    else link.href = `/preview.html?page=${encodeURIComponent(page)}&device=phone`;
  }
}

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
  // Активный пункт внизу длинного меню не должен прятаться под карточкой в подвале
  const body = active.closest<HTMLElement>('.sidebar-body');
  if (body) {
    const top = active.offsetTop - body.offsetTop;
    if (top + active.offsetHeight > body.scrollTop + body.clientHeight) {
      body.scrollTop = top - body.clientHeight / 2;
    }
  }
}
