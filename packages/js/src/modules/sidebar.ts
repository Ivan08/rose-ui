import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';
import { DESKTOP_QUERY, matches, mediaQuery } from '../core/media';
import { storage } from '../core/storage';

export const SIDEBAR_STORAGE_KEY = 'rose:sidebar';

const html = () => document.documentElement;

export function isSidebarCollapsed(): boolean {
  return html().dataset.sidebar === 'collapsed';
}

export function isSidebarOpen(): boolean {
  return html().hasAttribute('data-sidebar-open');
}

function syncToggles(): void {
  const expanded = matches(DESKTOP_QUERY) ? !isSidebarCollapsed() : isSidebarOpen();
  for (const el of document.querySelectorAll('[data-rose-sidebar-toggle]')) {
    el.setAttribute('aria-expanded', String(expanded));
  }
}

/**
 * Свернуть/развернуть закреплённый сайдбар (≥ lg). Выбор сохраняется явно ('collapsed' или
 * 'expanded'), поэтому перекрывает значение по умолчанию из разметки — например,
 * <html data-style="rail" data-sidebar="collapsed">, где рельс по умолчанию свёрнут.
 */
export function setSidebarCollapsed(collapsed: boolean): void {
  if (collapsed) html().dataset.sidebar = 'collapsed';
  else delete html().dataset.sidebar;
  storage.set(SIDEBAR_STORAGE_KEY, collapsed ? 'collapsed' : 'expanded');
  syncToggles();
  emit(document, 'sidebar:collapse', { collapsed });
}

/** Открыть/закрыть выезжающий сайдбар (< lg). */
export function setSidebarOpen(open: boolean): void {
  if (open === isSidebarOpen()) return;
  html().toggleAttribute('data-sidebar-open', open);
  syncToggles();
  emit(document, open ? 'sidebar:open' : 'sidebar:close');
  if (open) {
    document
      .querySelector<HTMLElement>('.sidebar a[href], .sidebar button, .sidebar summary')
      ?.focus();
  }
}

/** Одна кнопка на все экраны: на десктопе сворачивает, на мобильных — открывает панель. */
export function toggleSidebar(): void {
  if (matches(DESKTOP_QUERY)) setSidebarCollapsed(!isSidebarCollapsed());
  else setSidebarOpen(!isSidebarOpen());
}

export function mountSidebar(root: Root): Cleanup {
  const saved = storage.get(SIDEBAR_STORAGE_KEY);
  if (saved === 'collapsed') html().dataset.sidebar = 'collapsed';
  else if (saved === 'expanded') delete html().dataset.sidebar;
  syncToggles();

  const cleanups = [
    delegate(root, 'click', '[data-rose-sidebar-toggle]', () => toggleSidebar()),
    delegate(root, 'click', '[data-rose-sidebar-close]', () => setSidebarOpen(false)),
    // На мобильных переход по ссылке меню закрывает панель.
    delegate(root, 'click', '.sidebar a[href]', () => {
      if (!matches(DESKTOP_QUERY)) setSidebarOpen(false);
    }),
    listen(root, 'keydown', (event) => {
      if ((event as KeyboardEvent).key === 'Escape' && isSidebarOpen()) setSidebarOpen(false);
    }),
  ];

  const mql = mediaQuery(DESKTOP_QUERY);
  if (mql) {
    cleanups.push(
      listen(mql, 'change', () => {
        if (mql.matches) setSidebarOpen(false);
        syncToggles();
      }),
    );
  }

  return combine(cleanups);
}
