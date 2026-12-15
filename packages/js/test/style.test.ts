import { afterEach, describe, expect, it } from 'vitest';
import { getStyle, mountStyle, setStyle, STYLE_STORAGE_KEY } from '../src/modules/style';
import { mountSidebar, setSidebarCollapsed } from '../src/modules/sidebar';
import { click, render } from './setup';

const html = document.documentElement;

describe('style', () => {
  let cleanup = () => {};
  afterEach(() => {
    cleanup();
    html.removeAttribute('data-style');
    html.removeAttribute('data-style-config');
    localStorage.clear();
  });

  it('по умолчанию petal; кнопки переключают и запоминают выбор', () => {
    render(
      `<button id="p" data-rose-style-set="petal"></button><button id="r" data-rose-style-set="rail"></button>`,
    );
    cleanup = mountStyle(document);
    expect(getStyle()).toBe('petal');
    const events: string[] = [];
    document.addEventListener('rose:style:change', (e) =>
      events.push((e as CustomEvent).detail.style),
    );
    click(document.getElementById('r'));
    expect(html.dataset.style).toBe('rail');
    expect(localStorage.getItem(STYLE_STORAGE_KEY)).toBe('rail');
    expect(document.getElementById('r')!.getAttribute('aria-pressed')).toBe('true');
    expect(document.getElementById('p')!.getAttribute('aria-pressed')).toBe('false');
    expect(events).toEqual(['rail']);
  });

  it('сохранённый выбор перекрывает конфигурацию, сброс возвращает к ней', () => {
    html.dataset.style = 'rail';
    localStorage.setItem(STYLE_STORAGE_KEY, 'petal');
    cleanup = mountStyle(document);
    expect(getStyle()).toBe('petal');
    setStyle(null);
    expect(getStyle()).toBe('rail');
    expect(localStorage.getItem(STYLE_STORAGE_KEY)).toBeNull();
  });
});

describe('sidebar: значение по умолчанию из разметки', () => {
  afterEach(() => localStorage.clear());

  it('явно развёрнутый пользователем сайдбар не сворачивается конфигурацией', () => {
    setSidebarCollapsed(false);
    expect(localStorage.getItem('rose:sidebar')).toBe('expanded');
    html.dataset.sidebar = 'collapsed'; // как пришло с сервера
    const cleanup = mountSidebar(document);
    expect(html.dataset.sidebar).toBeUndefined();
    cleanup();
  });
});

describe('style: сайдбар по умолчанию для стиля', () => {
  afterEach(() => {
    html.removeAttribute('data-style');
    delete html.dataset.sidebar;
    localStorage.clear();
  });

  it('«Рельс» сворачивает сайдбар, если пользователь его не трогал', () => {
    setStyle('rail');
    expect(html.dataset.sidebar).toBe('collapsed');
    setStyle('petal');
    expect(html.dataset.sidebar).toBeUndefined();
  });

  it('явный выбор пользователя важнее', () => {
    localStorage.setItem('rose:sidebar', 'expanded');
    setStyle('rail');
    expect(html.dataset.sidebar).toBeUndefined();
  });
});
