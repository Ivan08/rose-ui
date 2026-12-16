import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountDropdown } from '../src/modules/dropdown';
import { click, key, render } from './setup';

const markup = `
  <div class="dropdown" data-rose-dropdown id="d1">
    <button data-rose-dropdown-trigger>Открыть</button>
    <div class="dropdown-menu" role="menu">
      <button class="dropdown-item" role="menuitem">Один</button>
      <button class="dropdown-item" role="menuitem" aria-disabled="true">Выкл</button>
      <button class="dropdown-item" role="menuitem">Два</button>
    </div>
  </div>
  <div class="dropdown" data-rose-dropdown id="d2">
    <button data-rose-dropdown-trigger>Второе</button>
    <div class="dropdown-menu" role="menu"><a class="dropdown-item" role="menuitem">Х</a></div>
  </div>
  <p id="outside">вне</p>`;

describe('dropdown', () => {
  let cleanup = () => {};
  beforeEach(() => {
    render(markup);
    cleanup = mountDropdown(document);
  });
  afterEach(() => cleanup());

  const d1 = () => document.getElementById('d1')!;
  const d2 = () => document.getElementById('d2')!;
  const trigger = (d: HTMLElement) => d.querySelector('[data-rose-dropdown-trigger]')!;

  it('проставляет ARIA при монтировании', () => {
    expect(trigger(d1()).getAttribute('aria-expanded')).toBe('false');
    expect(trigger(d1()).getAttribute('aria-haspopup')).toBe('menu');
  });

  it('открывается и закрывается по клику на триггер', () => {
    click(trigger(d1()));
    expect(d1().dataset.state).toBe('open');
    expect(trigger(d1()).getAttribute('aria-expanded')).toBe('true');
    click(trigger(d1()));
    expect(d1().dataset.state).toBe('closed');
  });

  it('закрывается кликом вне и при открытии другого меню', () => {
    click(trigger(d1()));
    click(trigger(d2()));
    expect(d1().dataset.state).toBe('closed');
    expect(d2().dataset.state).toBe('open');
    click(document.getElementById('outside'));
    expect(d2().dataset.state).toBe('closed');
  });

  it('закрывается по клику на пункт и по Escape', () => {
    click(trigger(d1()));
    click(d1().querySelector('.dropdown-item'));
    expect(d1().dataset.state).toBe('closed');

    click(trigger(d1()));
    key(trigger(d1()), 'Escape');
    expect(d1().dataset.state).toBe('closed');
    expect(document.activeElement).toBe(trigger(d1()));
  });

  it('клавиатура: стрелки открывают меню и ходят по доступным пунктам', () => {
    const items = d1().querySelectorAll<HTMLElement>('.dropdown-item');
    key(trigger(d1()), 'ArrowDown');
    expect(d1().dataset.state).toBe('open');
    expect(document.activeElement).toBe(items[0]);

    key(items[0]!, 'ArrowDown');
    expect(document.activeElement).toBe(items[2]); // отключённый пропущен
    key(items[2]!, 'ArrowDown');
    expect(document.activeElement).toBe(items[0]); // по кругу
    key(items[0]!, 'End');
    expect(document.activeElement).toBe(items[2]);
  });

  it('событие rose:dropdown:open можно отменить', () => {
    d1().addEventListener('rose:dropdown:open', (e) => e.preventDefault());
    click(trigger(d1()));
    expect(d1().dataset.state).not.toBe('open');
  });

  it('сдвигает меню, если оно вылезает за край окна', () => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(390);
    const menu = d1().querySelector<HTMLElement>('.dropdown-menu')!;
    Object.defineProperty(menu, 'offsetWidth', { value: 280 });
    const rect = (left: number, right: number) =>
      vi.spyOn(menu, 'getBoundingClientRect').mockReturnValue({ left, right } as DOMRect);

    rect(-100, 180); // ушло влево
    click(trigger(d1()));
    expect(menu.style.translate).toBe('108px');
    click(trigger(d1()));

    rect(200, 480); // вправо
    click(trigger(d1()));
    expect(menu.style.translate).toBe('-98px');
    click(trigger(d1()));

    rect(40, 300); // помещается — сдвига нет, прежний сдвиг сброшен
    click(trigger(d1()));
    expect(menu.style.translate).toBe('');
  });

  describe('панель с полями (role="dialog")', () => {
    const panel = () => document.getElementById('p1')!;
    const boxes = () => [...panel().querySelectorAll<HTMLInputElement>('input')];

    beforeEach(() => {
      cleanup();
      render(`
        <div class="dropdown" data-rose-dropdown id="p1">
          <button data-rose-dropdown-trigger>Фильтры</button>
          <div class="dropdown-menu" role="dialog" aria-label="Фильтры" data-rose-keep-open>
            <label class="dropdown-item"><input type="checkbox" /> Один</label>
            <label class="dropdown-item"><input type="checkbox" /> Два</label>
            <button>Сбросить</button>
          </div>
        </div>
        <button id="after">Дальше</button>`);
      cleanup = mountDropdown(document);
    });

    const focusOut = (from: Element, to: Element | null) =>
      from.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: to }));

    it('называет всплывающий элемент диалогом и не закрывается по клику на поле', () => {
      expect(trigger(panel()).getAttribute('aria-haspopup')).toBe('dialog');
      click(trigger(panel()));
      click(boxes()[0]!.closest('label'));
      expect(panel().dataset.state).toBe('open');
    });

    it('Tab и стрелки не закрывают панель и не перехватываются', () => {
      click(trigger(panel()));
      const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      boxes()[0]!.dispatchEvent(tab);
      const arrow = new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      });
      boxes()[0]!.dispatchEvent(arrow);
      expect(panel().dataset.state).toBe('open');
      expect(arrow.defaultPrevented).toBe(false);
    });

    it('ArrowDown на кнопке открывает панель и ставит фокус на первое поле', () => {
      key(trigger(panel()), 'ArrowDown');
      expect(panel().dataset.state).toBe('open');
      expect(document.activeElement).toBe(boxes()[0]);
    });

    it('закрывается, когда фокус уходит за пределы панели, и остаётся при переходе внутри', () => {
      click(trigger(panel()));
      focusOut(boxes()[0]!, boxes()[1]!);
      expect(panel().dataset.state).toBe('open');
      focusOut(boxes()[1]!, document.getElementById('after'));
      expect(panel().dataset.state).toBe('closed');
    });

    it('Escape возвращает фокус на кнопку', () => {
      click(trigger(panel()));
      boxes()[0]!.focus();
      key(boxes()[0]!, 'Escape');
      expect(panel().dataset.state).toBe('closed');
      expect(document.activeElement).toBe(trigger(panel()));
    });
  });
});

describe('dropdown внутри обрезающего контейнера', () => {
  it('всплывает (position: fixed) и возвращается на место при закрытии', async () => {
    const { mountDropdown, openDropdown, closeDropdown } = await import('../src/modules/dropdown');
    document.body.innerHTML = `
      <div style="overflow:auto">
        <div class="dropdown" data-rose-dropdown id="dd">
          <button data-rose-dropdown-trigger>…</button>
          <div class="dropdown-menu" role="menu"><button class="dropdown-item">Пункт</button></div>
        </div>
      </div>`;
    const cleanup = mountDropdown(document);
    const dd = document.getElementById('dd')!;
    const menu = dd.querySelector<HTMLElement>('.dropdown-menu')!;
    openDropdown(dd);
    expect(menu.style.position).toBe('fixed');
    expect('floating' in dd.dataset).toBe(true);
    window.dispatchEvent(new Event('resize'));
    expect(dd.dataset.state).toBe('closed');
    expect(menu.style.position).toBe('');
    openDropdown(dd);
    closeDropdown(dd);
    expect('floating' in dd.dataset).toBe(false);
    cleanup();
  });
});
