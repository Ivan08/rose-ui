import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
});
