import { afterEach, describe, expect, it } from 'vitest';
import { mountTheme, setTheme, THEME_STORAGE_KEY } from '../src/modules/theme';
import { click, mockMatchMedia, render } from './setup';

describe('theme', () => {
  let cleanup = () => {};
  afterEach(() => cleanup());

  it('по умолчанию следует системной теме', () => {
    mockMatchMedia({ '(prefers-color-scheme: dark)': true });
    cleanup = mountTheme(document);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('восстанавливает сохранённый выбор', () => {
    mockMatchMedia({ '(prefers-color-scheme: dark)': true });
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    cleanup = mountTheme(document);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('переключает тему кнопкой, сохраняет и обновляет aria-pressed', () => {
    mockMatchMedia();
    render('<button data-rose-theme-toggle>Тема</button>');
    cleanup = mountTheme(document);
    const btn = document.querySelector('button')!;

    click(btn);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(btn.getAttribute('aria-pressed')).toBe('true');

    click(btn);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('на время печати включает светлую тему и потом возвращает тёмную', () => {
    mockMatchMedia();
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    cleanup = mountTheme(document);
    expect(document.documentElement.dataset.theme).toBe('dark');

    window.dispatchEvent(new Event('beforeprint'));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    window.dispatchEvent(new Event('afterprint'));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('режим system очищает хранилище и шлёт событие', () => {
    mockMatchMedia();
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    document.documentElement.dataset.theme = 'dark';
    const events: unknown[] = [];
    document.addEventListener('rose:theme:change', (e) => events.push((e as CustomEvent).detail));

    setTheme('system');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(events).toEqual([{ mode: 'system', theme: 'light' }]);
  });
});
