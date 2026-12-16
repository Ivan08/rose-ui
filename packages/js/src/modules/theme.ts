import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';
import { DARK_QUERY, matches, mediaQuery } from '../core/media';
import { storage } from '../core/storage';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'rose:theme';

function isMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

/** Сохранённый выбор пользователя (по умолчанию — как в системе). */
export function getThemeMode(): ThemeMode {
  const saved = storage.get(THEME_STORAGE_KEY);
  return isMode(saved) ? saved : 'system';
}

export function resolveTheme(mode: ThemeMode = getThemeMode()): ResolvedTheme {
  if (mode === 'system') return matches(DARK_QUERY) ? 'dark' : 'light';
  return mode;
}

/** Текущая применённая тема — по атрибуту на <html>. */
export function getTheme(): ResolvedTheme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function syncControls(theme: ResolvedTheme, mode: ThemeMode): void {
  for (const el of document.querySelectorAll<HTMLElement>('[data-rose-theme-toggle]')) {
    el.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-rose-theme-set]')) {
    el.setAttribute('aria-pressed', String(el.dataset.roseThemeSet === mode));
  }
}

export function setTheme(mode: ThemeMode, { persist = true } = {}): ResolvedTheme {
  const theme = resolveTheme(mode);
  const html = document.documentElement;
  const changed = html.dataset.theme !== theme;
  html.dataset.theme = theme;
  if (persist) storage.set(THEME_STORAGE_KEY, mode === 'system' ? null : mode);
  syncControls(theme, mode);
  if (changed) emit(document, 'theme:change', { mode, theme });
  return theme;
}

export function toggleTheme(): ResolvedTheme {
  return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

/**
 * Печать всегда на светлой теме: на время печати подменяем атрибут, после — возвращаем.
 * Выбор пользователя при этом не меняется (ни хранилище, ни события).
 */
function mountPrintTheme(): Cleanup {
  let previous: string | undefined;
  const html = document.documentElement;
  return combine([
    listen(window, 'beforeprint', () => {
      if (html.dataset.theme !== 'dark') return;
      previous = 'dark';
      html.dataset.theme = 'light';
    }),
    listen(window, 'afterprint', () => {
      if (previous === undefined) return;
      html.dataset.theme = previous;
      previous = undefined;
    }),
  ]);
}

export function mountTheme(root: Root): Cleanup {
  setTheme(getThemeMode(), { persist: false });

  const cleanups = [
    mountPrintTheme(),
    delegate(root, 'click', '[data-rose-theme-toggle]', () => toggleTheme()),
    delegate(root, 'click', '[data-rose-theme-set]', (_event, el) => {
      const mode = el.dataset.roseThemeSet;
      if (isMode(mode)) setTheme(mode);
    }),
  ];

  const mql = mediaQuery(DARK_QUERY);
  if (mql) {
    cleanups.push(
      listen(mql, 'change', () => {
        if (getThemeMode() === 'system') setTheme('system', { persist: false });
      }),
    );
  }

  return combine(cleanups);
}
