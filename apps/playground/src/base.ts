/**
 * Базовый путь сайта: «/» локально, «/rose-ui/» на GitHub Pages (опция `base` в vite.config.ts).
 * Ссылки, которые собираются в коде, строим через site(), а не строкой от корня.
 */
export const BASE: string = import.meta.env.BASE_URL;

/** Адрес страницы сайта с учётом базового пути: site('orders.html') → /rose-ui/orders.html. */
export const site = (path: string): string => BASE + path.replace(/^\//, '');

/** Путь страницы без базового: /rose-ui/docs/install.html → docs/install.html. */
export const sitePath = (pathname: string): string =>
  (pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '')) ||
  'index.html';
