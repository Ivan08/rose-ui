import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountScrollspy, refreshScrollspy } from '../src/modules/scrollspy';
import { render } from './setup';

/** У happy-dom/jsdom нет раскладки — задаём верх разделов вручную. */
function placeSections(tops: Record<string, number>) {
  for (const [id, top] of Object.entries(tops)) {
    const el = document.getElementById(id)!;
    el.getBoundingClientRect = () =>
      ({
        top,
        bottom: top + 400,
        left: 0,
        right: 800,
        width: 800,
        height: 400,
        x: 0,
        y: top,
        toJSON() {},
      }) as DOMRect;
  }
}

describe('scrollspy', () => {
  let cleanup = () => {};
  beforeEach(() => {
    vi.stubGlobal('innerHeight', 1000); // линия отсечки — 300 px
    render(`
      <nav data-rose-scrollspy="page">
        <a id="l-other" href="/other.html#a">Другая страница</a>
        <a id="l-a" href="#a">A</a>
        <a id="l-b" href="${location.pathname}#b">B</a>
        <a id="l-missing" href="#nope">Нет раздела</a>
      </nav>
      <section id="a"></section>
      <section id="b"></section>`);
    cleanup = mountScrollspy(document);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const current = () =>
    [...document.querySelectorAll('[aria-current]')].map(
      (el) => `${el.id}=${el.getAttribute('aria-current')}`,
    );

  it('пока ни один раздел не дошёл до линии — ничего не отмечено', () => {
    placeSections({ a: 500, b: 1200 });
    refreshScrollspy();
    expect(current()).toEqual([]);
  });

  it('отмечает последний раздел выше линии отсечки значением из атрибута', () => {
    placeSections({ a: 100, b: 900 });
    refreshScrollspy();
    expect(current()).toEqual(['l-a=page']);
    placeSections({ a: -500, b: 250 });
    refreshScrollspy();
    expect(current()).toEqual(['l-b=page']);
  });

  it('шлёт событие при смене раздела и не трогает ссылки на другие страницы', () => {
    const spy = vi.fn();
    document.addEventListener('rose:scrollspy:change', spy);
    document.getElementById('l-other')!.setAttribute('aria-current', 'page');
    placeSections({ a: 0, b: 900 });
    refreshScrollspy();
    refreshScrollspy(); // без изменений — второго события нет
    expect(spy).toHaveBeenCalledTimes(1);
    expect((spy.mock.calls[0]![0] as CustomEvent).detail.target.id).toBe('a');
    expect(current()).toContain('l-other=page');
    document.removeEventListener('rose:scrollspy:change', spy);
  });
});
