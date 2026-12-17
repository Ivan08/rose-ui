import { emit, type Cleanup, type Root } from '../core/dom';

/**
 * Подсветка пункта навигации по разделу, который сейчас на экране.
 *
 * <nav data-rose-scrollspy>              ← aria-current="true" (по умолчанию)
 * <nav data-rose-scrollspy="page">       ← aria-current="page" — как у активного пункта меню
 *   <a href="#buttons">…</a> или <a href="/components.html#buttons">…</a>
 *
 * Учитываются ссылки на разделы ТЕКУЩЕЙ страницы, у которых есть элемент с таким id.
 * Текущим считается последний раздел, чей верх поднялся выше линии отсечки
 * (`data-rose-scrollspy-offset`, по умолчанию 30% высоты окна); у самого низа
 * страницы — последний раздел. Пока ни один раздел не дошёл до линии, ничего не отмечено.
 * Активный пункт прокручивается в видимую часть своего меню (без прокрутки страницы).
 * Событие `rose:scrollspy:change` { link, target } на контейнере.
 */

const SPY = '[data-rose-scrollspy]';

interface Item {
  link: HTMLAnchorElement;
  target: HTMLElement;
}

function itemsOf(spy: HTMLElement): Item[] {
  const items: Item[] = [];
  for (const link of spy.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')) {
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2)
      continue;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (target) items.push({ link, target });
  }
  return items;
}

/** Ближайший прокручиваемый по вертикали предок ссылки внутри контейнера-шпиона. */
function scrollerOf(link: HTMLElement, spy: HTMLElement): HTMLElement | null {
  for (let el = link.parentElement; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight)
      return el;
    if (el === spy) break;
  }
  return null;
}

function revealInScroller(link: HTMLElement, scroller: HTMLElement | null): void {
  if (!scroller) return;
  const box = scroller.getBoundingClientRect();
  const r = link.getBoundingClientRect();
  const pad = 8;
  if (r.top < box.top + pad) scroller.scrollTop -= box.top + pad - r.top;
  else if (r.bottom > box.bottom - pad) scroller.scrollTop += r.bottom - (box.bottom - pad);
}

function offsetOf(spy: HTMLElement): number {
  const raw = spy.dataset.roseScrollspyOffset;
  if (raw && /^\d+(\.\d+)?$/.test(raw)) return Number(raw);
  return Math.round(innerHeight * 0.3);
}

function update(spy: HTMLElement): void {
  const items = itemsOf(spy);
  if (!items.length) return;
  const value = spy.dataset.roseScrollspy || 'true';
  const line = offsetOf(spy);
  const doc = document.scrollingElement ?? document.documentElement;
  const atBottom =
    Math.ceil(doc.scrollTop + innerHeight) >= doc.scrollHeight - 2 && doc.scrollTop > 0;

  let active: Item | undefined;
  if (atBottom) active = items.at(-1);
  else for (const item of items) if (item.target.getBoundingClientRect().top <= line) active = item;

  const current = items.find((i) => i.link.getAttribute('aria-current') === value);
  if (current?.link === active?.link) return;

  for (const { link } of items) if (link !== active?.link) link.removeAttribute('aria-current');
  if (!active) return;
  active.link.setAttribute('aria-current', value);
  active.link.closest('details')?.setAttribute('open', '');
  revealInScroller(active.link, scrollerOf(active.link, spy));
  emit(spy, 'scrollspy:change', { link: active.link, target: active.target });
}

/** Пересчитать подсветку (например, после того как разделы добавлены скриптом). */
export function refreshScrollspy(root: Root = document): void {
  for (const spy of root.querySelectorAll<HTMLElement>(SPY)) update(spy);
}

export function mountScrollspy(root: Root): Cleanup {
  if (!root.querySelector(SPY)) return () => {};
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      refreshScrollspy(root);
    });
  };
  // capture: ловим прокрутку и страницы, и внутренних контейнеров
  addEventListener('scroll', schedule, { capture: true, passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', schedule);
  schedule();
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('scroll', schedule, { capture: true });
    removeEventListener('resize', schedule);
    removeEventListener('hashchange', schedule);
  };
}
