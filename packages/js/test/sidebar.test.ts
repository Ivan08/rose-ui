import { afterEach, describe, expect, it } from 'vitest';
import { mountSidebar, SIDEBAR_STORAGE_KEY } from '../src/modules/sidebar';
import { click, key, mockMatchMedia, render } from './setup';

const markup = `
  <button data-rose-sidebar-toggle>Меню</button>
  <aside class="sidebar"><a href="#a">A</a></aside>
  <div class="sidebar-backdrop" data-rose-sidebar-close></div>`;

describe('sidebar', () => {
  let cleanup = () => {};
  afterEach(() => cleanup());
  const html = document.documentElement;

  it('на десктопе сворачивает и запоминает состояние', () => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    render(markup);
    cleanup = mountSidebar(document);
    const toggle = document.querySelector('[data-rose-sidebar-toggle]')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    click(toggle);
    expect(html.dataset.sidebar).toBe('collapsed');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    click(toggle);
    expect(html.dataset.sidebar).toBeUndefined();
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('expanded');
  });

  it('на мобильных открывает панель; закрывает фон, Esc и переход по ссылке', () => {
    mockMatchMedia({ '(min-width: 64rem)': false });
    render(markup);
    cleanup = mountSidebar(document);
    const toggle = document.querySelector('[data-rose-sidebar-toggle]')!;

    click(toggle);
    expect(html.hasAttribute('data-sidebar-open')).toBe(true);
    click(document.querySelector('.sidebar-backdrop'));
    expect(html.hasAttribute('data-sidebar-open')).toBe(false);

    click(toggle);
    key(document.body, 'Escape');
    expect(html.hasAttribute('data-sidebar-open')).toBe(false);

    click(toggle);
    click(document.querySelector('.sidebar a'));
    expect(html.hasAttribute('data-sidebar-open')).toBe(false);
  });
});
